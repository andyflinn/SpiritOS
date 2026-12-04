'use strict';
// spirit/run/spirit/element/search/icon/row/script.js
// ONE ICON, AS A ROW ELEMENT (goal/G30.21). Its subject is a glyph, the icon itself (Andy: "it's the icon we store or
// use"); its fields the glyph and the keywords it is found by, from the system set (spirit/iconSet.json).
// row.js does the shared work; this file says what an icon is. The set is one file, not a stream, so there is no
// dispatch: a list built again from a changed set makes its rows again.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): its tree, through spirit.requireScript.
  // goal/G41.23: the glyph is the icon element (spirit/element/icon/script.js), loaded here too.
  if (window.spirit.requireScript) ['spirit/element/row/script.js', 'spirit/element/icon/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var icons = null;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // THE ICON IS THE ICON ELEMENT (goal/G41.23; Andy, goal/G41.21: "this element will replace icons painting all shell elements
  // and apps."): made by icon.create and handed on as its markup, since a cell is painted as text; the glyph as plain text
  // while icon.js has not loaded.
  function iconHtml(glyph) {
    var I = ANSWER['spirit/element/icon/script.js'];
    if (!I || typeof I.create !== 'function' || typeof document === 'undefined') return esc(glyph);
    var hold = document.createElement('span');
    I.create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function index() { icons = icons || ANSWER['spirit/element/row/script.js'].index(function () {}); return icons; }

  function create(row) {
    var r = row || {};
    var glyph = String(r.glyph || r.key || '');
    return ANSWER['spirit/element/row/script.js'].create({
      kind: 'icon',
      key: glyph,
      index: index(),
      row: { glyph: glyph, keywords: Array.isArray(r.keywords) ? r.keywords.slice() : [] },
      fields: [
        { name: 'glyph', paint: function (v) { return '<span style="font-size:1.3em">' + iconHtml(v.glyph) + '</span>'; } },
        { name: 'keywords', paint: function (v) { return esc(v.keywords.join(', ')); } },
      ],
      actions: [],
    });
  }

  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
