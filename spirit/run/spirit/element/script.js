'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  window.spirit.requireScript('spirit/app/script.js');
  function apps() { return window.spirit.requireScript('spirit/app/script.js').client; }
  function createAppSelector(options) {
    var o = options || { face: 'tiles' };
    var hide = ['app'].concat(Array.isArray(o.hide) ? o.hide : []);
    var face = o.face === 'pane' || o.face === 'tiles' ? o.face : 'dropdown';
    var isPane = face !== 'dropdown';
    var root = document.createElement('div');
    root.className = 'app-selector ' + (isPane ? 'app-selector-face-pane fill' : 'app-selector-face-dropdown');
    if (isPane) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var listBox = document.createElement('div');
    if (isPane) listBox.className = 'fill';
    var detailBox = document.createElement('div');
    detailBox.style.flex = 'none';
    root.appendChild(listBox);
    root.appendChild(detailBox);
    var made = null;
    var detail = null;
    var gone = false;
    var stack = null;
    var watches = [];

    function barOf(now, look) {
      return { label: String(now.label || '') + (look && look.file ? ': ' + look.file : ''), icon: (look && look.icon) || now.icon };
    }
    function open(kind, row, fill, look) {
      var S = window.spirit;
      var key = String(row.key);
      if (!stack) return;
      var known = stack.layer(kind + '/' + key);
      if (known) { known.show(); return; }
      var spec = { icon: row.icon, label: row.label, fill: fill };
      if (kind === 'app' && (row.nodeMount === true || row.cgi === true) && row.nodeRemote !== false) spec.remote = key;
      Promise.resolve(stack.open(kind + '/' + key, spec)).then(function (layer) {
        if (!layer || gone) return;
        if (look) {
          look.set = function () { layer.set(barOf(apps().rows()[key] || row, look)); };
          if (look.file) look.set();
        }
        watches.push(apps().watch(key, function (now) {
          if (!now) return;
          layer.set(barOf(now, look));
          if (kind === 'app' && now.active !== true && layer.shown()) layer.hide();
        }));
      });
    }
    function launch(row) {
      var S = window.spirit;
      var name = String(row.key);
      var dir = S.slashedPath(name);
      var look = {};
      function title(t) { look.file = t && t.file; look.icon = t && t.icon; if (look.set) look.set(); }
      function faceOf() {
        return Promise.resolve(S.appParts(dir).face);
      }
      open('app', row, function (pane, closed) {
        return faceOf().then(function (face) { return S.requireScript(face); }).then(function (got) {
          if (closed()) return null;
          var over = function (k, spec) { return stack ? stack.open('app/' + name + '/' + k, spec) : Promise.resolve(null); };
          var made = got && typeof got.create === 'function' ? got : null;
          if (!made) throw new Error(dir + '/element.js places no element with a create');
          return made.create(pane, { title: title, open: over });
        });
      }, look);
    }
    function detailReady() { return Promise.resolve(window.spirit.requireScript('spirit/element/search/app/detail/script.js')); }
    function panel(row) {
      open('detail', row, function (pane, closed) {
        return detailReady().then(function (D) {
          if (closed()) return null;
          if (D instanceof Error) { pane.textContent = D.message; return null; }
          return D.create(pane, { row: row, panel: true });
        });
      });
    }
    function clearDetail() { if (detail) detail.destroy(); detail = null; }
    function pick(row) {
      root.value = row && row.key ? String(row.key) : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
      clearDetail();
      if (row && face === 'tiles') { launch(row); return; }
      if (row && face === 'pane') { panel(row); return; }
      if (!row) return;
      var asked = root.row;
      detailReady().then(function (D) {
        if (gone || root.row !== asked) return;
        clearDetail();
        detailBox.textContent = D instanceof Error ? D.message : '';
        if (D instanceof Error) return;
        detail = D.create(detailBox, { row: row });
      });
    }
    function onFace(now) {
      face = now;
      clearDetail();
      if (stack) stack.close();
    }
    Promise.all([window.spirit.requireScript('spirit/element/search/app/script.js'), window.spirit.requireScript('spirit/element/panel/script.js')]).then(function () {
      if (gone) return;
      stack = window.spirit.requireScript('spirit/element/panel/script.js').create(root, listBox);
      made = window.spirit.requireScript('spirit/element/search/app/script.js').create(listBox, { face: face, onFace: onFace, pick: pick,
        visible: function (row) {
          if (row && hide.indexOf(String(row.key || '')) !== -1) return false;
          return face !== 'tiles' || (!!row && row.active === true);
        } });
    });

    root.refresh = function () { if (made) made.refresh(); };
    root.destroy = function () {
      gone = true;
      watches.forEach(function (off) { off(); });
      watches = [];
      if (stack) stack.destroy();
      stack = null;
      clearDetail();
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createAppSelector(options); container.appendChild(root); return root; } };
})();
