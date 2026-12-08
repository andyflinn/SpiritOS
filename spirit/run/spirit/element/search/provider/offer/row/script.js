'use strict';
// spirit/run/spirit/element/search/provider/offer/row/script.js
// ONE PAIRING, AS A ROW ELEMENT (goal/G49.47): icon, label, api, the default button, and its
// Delete, which arms. It repaints from the branch's client as the node's stream changes the row.
//
//   create(row, { say }) -> a row of kind offer; say(error) shows a refusal, in the mounter's note
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/offer/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var BRANCH = 'spirit/provider/offer/script.js';
  if (window.spirit && typeof window.spirit.requireScript === 'function') { keepAnswer('spirit/element/row/script.js'); keepAnswer('spirit/element/armingButton/script.js'); }
  var ready = Promise.all([keepAnswer(BRANCH), Promise.resolve(window.spirit.readyPromise)]);
  function esc(s) { return window.spirit.escapeHtml(String(s == null ? '' : s)); }
  // THE ICON IS THE ICON ELEMENT (goal/G41.23; "every pictograph it draws lies inside the icon element"), handed on as its markup, since a cell is painted as text.
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  function iconHtml(glyph) {
    if (!ANSWER['spirit/element/icon/script.js']) return esc(glyph);
    var hold = document.createElement('span');
    ANSWER['spirit/element/icon/script.js'].create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function view(v) {
    return { id: String(v.id || ''), icon: String(v.icon || ''), label: String(v.label || ''), api: String(v.api || ''), default: !!v['default'] };
  }
  var kind = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    ready.then(function () {
      if (gone) return;
      off = ANSWER[BRANCH].client.watch(function (key, v) { if (key && v) idx.forKey(key).forEach(function (el) { el.apply(view(v)); }); });
    });
    return function () { gone = true; if (off) off(); off = null; };
  }
  function create(row, options) {
    var o = options || {};
    var r = view(row || {});
    function told(p) { return p.then(null, function (e) { if (typeof o.say === 'function') o.say(e); }); }
    kind = kind || ANSWER['spirit/element/row/script.js'].index(dispatch);
    var el = ANSWER['spirit/element/row/script.js'].create({
      kind: 'offer',
      key: r.id,
      index: kind,
      row: r,
      fields: [
        { name: 'icon', paint: function (v) { return iconHtml(v.icon); } },
        { name: 'label', paint: function (v) { return esc(v.label); } },
        { name: 'api', paint: function (v) { return esc(v.api); } },
        { name: 'default', paint: function (v) { return v['default'] ? '✅ default' : '<button type="button" data-action="default">Make default</button>'; } },
        { name: 'delete', paint: function () { return '<button type="button" class="cancel-btn" data-action="delete">Delete</button>'; } },
      ],
      actions: [
        { name: 'default', label: 'Make default', run: function (it) { return told(ANSWER[BRANCH].set({ id: it.row.id, default: true })); } },
        { name: 'delete', label: 'Delete', run: function (it) { return told(ANSWER[BRANCH].delete({ id: it.row.id })); } },
      ],
    });
    var mount = el.mount;
    el.mount = function (hosts) {
      var h = hosts || {};
      mount(h);
      var del = h['delete'] && typeof h['delete'].querySelector === 'function' ? h['delete'].querySelector('[data-action="delete"]') : null;
      if (del) ANSWER['spirit/element/armingButton/script.js'].attach(del, { label: 'Delete', run: function () { return el.act('delete', {}); } });
      return el;
    };
    return el;
  }
  module.exports = { create: create };
}());
