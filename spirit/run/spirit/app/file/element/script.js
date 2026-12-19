'use strict';
(function () {
['spirit/app/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([window.spirit.requireScript('spirit/element/search/file/script.js'), window.spirit.requireScript('spirit/element/search/file/detail/script.js'), window.spirit.requireScript('spirit/element/fstat/script.js'), window.spirit.requireScript('spirit/element/panel/script.js'), window.spirit.requireScript('spirit/app/script.js')]).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  var OPENERS = { code: 'spirit/app/text', image: 'spirit/app/media', audio: 'spirit/app/media', video: 'spirit/app/media' };

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var mine = [];
    var list = null;
    var stack = null;
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    box.style.overflow = 'hidden';
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    box.appendChild(listBox);
    container.appendChild(box);

    function barOf(opener, name, t) {
      var app = (keptRows('spirit/app/script.js') ? keptRows('spirit/app/script.js').rows()[S.dottedPath(opener)] : null) || {};
      return { icon: (t && t.icon) || app.icon || '', label: (app.label ? app.label + ': ' : '') + name };
    }
    function open(key, words, line) {
      var FS = window.spirit.requireScript('spirit/element/fstat/script.js');
      if (FS instanceof Error || typeof (FS && FS.then) === 'function') FS = null;
      var name = String(key).split('/').pop();
      var opener = OPENERS[FS.kindOf(FS.mimeOf(key))];
      var layer = null;
      var told = null;
      function title(t) { told = t; if (layer) layer.set(barOf(opener, name, told)); }
      var look = opener ? barOf(opener, name, null) : { icon: FS.iconOf(key), label: name };
      var into = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
      Promise.resolve(into(key, { icon: look.icon, label: look.label, fill: function (pane, closed) {
        if (!opener) return window.spirit.requireScript('spirit/element/search/file/detail/script.js').create(pane, { path: key });
        var faceFile = S.appParts(opener).face;
        return Promise.resolve(S.requireScript(faceFile)).then(function (made) {
          if (closed()) return null;
          return made.create(pane, { path: key, words: words, line: line, title: title });
        });
      } })).then(function (l) {
        layer = l;
        if (!layer) return;
        if (mine.indexOf(layer) === -1) mine.push(layer);
        if (opener) layer.set(barOf(opener, name, told));
      });
    }

    parts.then(function () {
      if (gone) return;
      stack = window.spirit.requireScript('spirit/element/panel/script.js').create(box, listBox);
      list = window.spirit.requireScript('spirit/element/search/file/script.js').create(listBox, {
        face: 'pane',
        pick: function (row, key) {
          if (!row || row.kind !== 'file') return;
          var hit = row.line > 0;
          open(key, hit ? list.words() : '', hit ? row.line : 0);
        },
      });
    }, function (e) { listBox.textContent = (e && e.message) || 'Files could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        mine.forEach(function (l) { l.destroy(); });
        mine = [];
        if (stack) stack.destroy();
        if (list) list.destroy();
        stack = null;
        list = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
