'use strict';
(function () {
  var MODES = {
    js: 'javascript', mjs: 'javascript', json: { name: 'javascript', json: true },
    css: 'css', html: 'htmlmixed', htm: 'htmlmixed', xml: 'xml', svg: 'xml', md: 'markdown',
  };
  function modeOf(p) {
    var name = String(p || '');
    var dot = name.lastIndexOf('.');
    return dot === -1 ? null : MODES[name.slice(dot + 1).toLowerCase()] || null;
  }
  function sp() { return window.spirit || {}; }

  function create(host, options) {
    var o = options || {};
    var editing = o.mode === 'edit';
    var mode = modeOf(o.path);
    return Promise.resolve(window.CodeMirror).then(function (CodeMirror) {
      if (typeof CodeMirror !== 'function') throw new Error('CodeMirror is not on this page');
      var place = document.createElement('div');
      place.className = 'text-view fill';
      if (place.style) place.style.marginTop = '0';
      host.appendChild(place);
      var cm = CodeMirror(place, {
        value: String(o.text == null ? '' : o.text),
        readOnly: !editing,
        lineNumbers: true,
        lineWrapping: true,
        mode: mode,
        theme: 'material-darker',
        inputStyle: 'contenteditable',
      });
      var marks = [];
      var firstAt = null;
      function mark(words) {
        marks.forEach(function (m) { m.clear(); });
        marks = [];
        var found = sp().element && sp().element.search;
        var ranges = found && typeof found.matchRanges === 'function' ? found.matchRanges(cm.getValue(), words) : [];
        var first = null;
        ranges.forEach(function (r) {
          var from = cm.posFromIndex(r[0]);
          marks.push(cm.markText(from, cm.posFromIndex(r[1]), { className: 'text-view-match' }));
          if (!first) first = from;
        });
        if (Number(o.line) > 0) first = { line: Number(o.line) - 1, ch: 0 };
        firstAt = first;
        if (first) {
          cm.setCursor(first);
          cm.scrollIntoView({ line: first.line, ch: first.ch }, 80);
        }
        return marks.length;
      }
      mark(o.words);
      setTimeout(function () {
        cm.refresh();
        if (firstAt) cm.scrollIntoView({ line: firstAt.line, ch: firstAt.ch }, 80);
      }, 0);
      var wrapper = place;
      var shown = false;
      function redraw() { cm.refresh(); }
      if (typeof IntersectionObserver === 'function') {
        new IntersectionObserver(function (entries) {
          var now = entries.some(function (e) { return e.isIntersecting; });
          if (now && !shown) redraw();
          shown = now;
        }).observe(wrapper);
      }
      if (typeof ResizeObserver === 'function') {
        var wasEmpty = true;
        new ResizeObserver(function (entries) {
          var r = entries[entries.length - 1].contentRect;
          var empty = !(r.width > 0 && r.height > 0);
          if (wasEmpty && !empty) redraw();
          wasEmpty = empty;
        }).observe(wrapper);
      }
      return { mode: editing ? 'edit' : 'read', cm: cm, value: function () { return cm.getValue(); }, mark: mark };
    });
  }

  module.exports = { create: create };
}());
