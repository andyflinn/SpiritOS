'use strict';
// spirit/run/spirit/element/search/script/script.js
// THE SCRIPT SELECTOR, A THIN ELEMENT OVER ITS OWN LIST, ./list/script.js, WHICH IT LOADS ITSELF (rule/26). A search over testicle's SCRIPT TABLE
// (goal/G49.58, the box "Script search cleanup"; Andy, 2026-12-09), no longer the file list: testicle's left pane as a pane, and every place a script is chosen
// as a dropdown (the type scriptSelect's face), its detail in ./detail/script.js (Andy, 2026-12-07: "yes spirit/element/search/script/detail/script.js").
//
//   spirit.element.search.script.create(container, options) -> the list (value, row, words(), refresh(), redraw(), sort(), destroy())
//     options        handed to the list as they are (face, placeholder, all, empty, name, pick)
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): its list, as this file runs, so a caller's require waits for it.
  keepAnswer('spirit/element/search/script/list/script.js');
  function create(container, options) {
    return ANSWER['spirit/element/search/script/list/script.js'].create(container, options);
  }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
