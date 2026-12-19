'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/entry/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var parts = Promise.all(['spirit/element/row/script.js', 'spirit/element/armingButton/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }));
  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function entryReads() { var b = window.spirit.requireScript('spirit/bundle/entry/script.js'); return (b && b.client) || null; }
  var authReady = Promise.all([window.spirit.requireScript('spirit/bundle/entry/script.js'), storeReady]).then(function () { return entryReads(); });
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label) + '\n' + String(r.path); }
  var entries = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(E) {
      if (gone || !E || off) return;
      off = E.watch(function (key, v) {
        if (!key || !v) return;
        idx.forKey(key).forEach(function (el) { el.apply({ path: String(v.path || '') }); });
      });
    }
    listen(entryReads());
    if (!off) authReady.then(listen);
    return function () { gone = true; if (off) off(); off = null; };
  }
  function index() {
    entries = entries || window.spirit.requireScript('spirit/element/row/script.js').index(dispatch);
    return entries;
  }

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function create(row) {
    var r = { owner: String((row && row.owner) || ''), label: String((row && row.label) || ''), path: String((row && row.path) || '') };
    var el = window.spirit.requireScript('spirit/element/row/script.js').create({
      kind: 'entry',
      key: keyOf(r),
      index: index(),
      row: r,
      fields: [
        { name: 'path', paint: function (v) { return esc(v.path); } },
        { name: 'delete', paint: function () { return '<button type="button" class="cancel-btn" data-action="delete">Delete</button>'; } },
      ],
      actions: [
        { name: 'delete', label: 'Delete', run: function (it) {
          return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/bundle/entry/script.js'); }).then(function (s) {
            return s.delete({ owner: it.row.owner, label: it.row.label, path: it.row.path });
          });
        } },
      ],
    });
    var mount = el.mount;
    el.mount = function (hosts) {
      var h = hosts || {};
      mount(h);
      function controls() {
        var del = h.delete && typeof h.delete.querySelector === 'function' ? h.delete.querySelector('[data-action="delete"]') : null;
        if (del) window.spirit.requireScript('spirit/element/armingButton/script.js').attach(del, { label: 'Delete', run: function () { return el.act('delete', {}); } });
      }
      if (typeof window.spirit.requireScript('spirit/element/armingButton/script.js').attach === 'function') controls(); else parts.then(controls);
      return el;
    };
    return el;
  }

  module.exports = { create: create };
}());
