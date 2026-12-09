'use strict';
// spirit/run/spirit/element/search/script/row/script.js
// A SCRIPT ROW, AN ELEMENT (goal/G49.58, box v54): one script row of testicle's script table as ../list/script.js draws it, on the shared row element
// (spirit/element/row/script.js). Its fields: the script's path, and the class the classifier gave it, "browser" or "node", empty for a script that
// runs on both. A script's contents are not here (Andy, 2026-12-09: "i don't give a fuck about the contents of the script files in script search").
//
//   spirit.element.search.script.row.create(row) -> the row element; row is { name, browserOnly, nodeOnly, ... }
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/row/script.js');
  var S = window.spirit = window.spirit || {};

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  // The class of a script, as the table says it: browser only, node only, or neither (both).
  function classOf(r) { return r && r.browserOnly ? 'browser' : r && r.nodeOnly ? 'node' : ''; }

  var index = null;
  function create(row) {
    var R = ANSWER['spirit/element/row/script.js'];
    var r = row || {};
    index = index || R.index(function () {});
    return R.create({
      kind: 'script',
      key: String(r.name || r.key || ''),
      index: index,
      row: r,
      fields: [
        { name: 'name', paint: function (v) { return esc(v.name); } },
        { name: 'class', paint: function (v) { var c = classOf(v); return c ? '<span class="script-class">' + esc(c) + '</span>' : ''; } },
      ],
      actions: [],
    });
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, classOf: classOf };
}());
