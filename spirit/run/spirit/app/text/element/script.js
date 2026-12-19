'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([keepAnswer('spirit/element/fstat/script.js'), keepAnswer('spirit/element/rowForm/script.js'), keepAnswer('spirit/element/search/file/script.js'),
    keepAnswer('spirit/element/codeEditor/script.js'), keepAnswer('spirit/fs/script.js')]);

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var picker = null;
    var shown = null;
    var off = function () {};
    var saving = false;
    var title = typeof o.title === 'function' ? o.title : function () {};
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    box.style.overflow = 'hidden';
    container.appendChild(box);

    parts.then(function () {
      if (gone) return;
      var press = null;
      var row = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '✏️', button: 'Save', press: function () { return press ? press() : null; } });
      var status = document.createElement('div');
      status.className = 'job-manifest-note';
      status.setAttribute('data-text', 'status');
      box.appendChild(status);
      var place = document.createElement('div');
      place.className = 'text-view fill';
      place.setAttribute('data-text', 'view');
      box.appendChild(place);
      row.button.setAttribute('data-text', 'save');

      function edit(path, words, line) {
        off();
        if (shown) shown.destroy();
        shown = null;
        place.innerHTML = '';
        status.textContent = '';
        title({ file: path.split('/').pop() });
        var mine = {};
        off = keptRows('spirit/fs/script.js') ? keptRows('spirit/fs/script.js').watch(path, function (r) {
          if (!r || gone || shown !== mine) return;
          status.textContent = saving ? 'saved' : 'changed on disk';
          saving = false;
        }) : function () {};
        shown = mine;
        mine.path = path;
        mine.destroy = function () { if (mine.view && typeof mine.view.destroy === 'function') mine.view.destroy(); };
        ANSWER['spirit/element/fstat/script.js'].read(path).then(function (r) {
          if (gone || shown !== mine) return null;
          if (r.status !== 200) { status.textContent = 'not loaded: ' + r.status; return null; }
          return ANSWER['spirit/element/codeEditor/script.js'].create(place, { mode: 'edit', text: new TextDecoder().decode(r.bytes), words: words || '', line: line || 0, path: path });
        }).then(function (v) { if (v && shown === mine) { mine.view = v; status.textContent = 'loaded'; } }, function (e) {
          status.textContent = 'not loaded: ' + ((e && e.message) || e);
        });
      }

      press = function () {
        if (!shown || !shown.view) return null;
        status.textContent = 'saving…';
        saving = true;
        return Promise.resolve(ANSWER['spirit/fs/script.js'].saveFile(shown.path, shown.view.value())).then(function (r) { if (r && r.ok === false) { saving = false; status.textContent = 'save failed: ' + (r.reason || 'refused'); } },
          function (e) { saving = false; status.textContent = 'save failed: ' + ((e && e.message) || e); });
      };

      var placeholder = 'open a file…';
      picker = ANSWER['spirit/element/search/file/script.js'].create(row.span, {
        face: 'dropdown',
        placeholder: placeholder,
        name: function () { return placeholder; },
        accept: ['text/', 'application/json', 'application/javascript', '.md'],
        pick: function (r, key) {
          if (!r || r.kind !== 'file') return;
          var hit = r.line > 0;
          edit(key, hit ? picker.words() : '', hit ? r.line : 0);
        },
      });
      if (o.path) edit(String(o.path), o.words, o.line);
    }, function () { box.textContent = 'Text could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        off();
        if (shown) shown.destroy();
        if (picker) picker.destroy();
        shown = null;
        picker = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
