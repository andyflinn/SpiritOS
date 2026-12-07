'use strict';
// spirit/run/spirit/element/search/script/row/script.js
// THE SCRIPT ROW: A PRODUCTION SCRIPT IS A FILE, so its row is the file row, ../../file/row/script.js, which it loads itself (rule/26);
// the script list hands it to the file list to make each row (goal/G47.1: "no new list").
//
//   spirit.element.search.script.row.create(row) -> the file row's element, for that row ({ path, ... })
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/file/row/script.js');
  function create(row) {
    return ANSWER['spirit/element/search/file/row/script.js'].create(row);
  }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
