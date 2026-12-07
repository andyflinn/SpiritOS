'use strict';
// spirit/run/spirit/element/search/script/list/script.js
// THE SCRIPT LIST: THE FILE LIST WITH ITS FILTER FOR PRODUCTION SCRIPTS AND ITS FLAT LOOK (goal/G47.1, the box: "The file viewer is the
// existing file list with a filter for production *.js files: no new list", "testicle turns flat on": the scripts, by path, no folders),
// its rows made by ../row/script.js. A production script is a .js outside any test/ folder; vendored folders hold none (the file branch's
// mirror, spirit/fs/fileSystem/script.js, VENDORED_FOLDERS).
//
//   spirit.element.search.script.list.create(container, options) -> the file list's own answer
//     options        handed on as they are (face, placeholder, all, empty, name, pick); accept and flat are this list's, set here
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
  keepAnswer('spirit/element/search/file/script.js');
  keepAnswer('spirit/element/search/script/row/script.js');
  function production(row) {
    var p = String((row && row.path) || '');
    return /\.js$/.test(p) && !/(^|\/)test\//.test(p);
  }
  function create(container, options) {
    var o = Object.assign({}, options || {}, { accept: production, flat: true, makeRow: ANSWER['spirit/element/search/script/row/script.js'].create });
    return ANSWER['spirit/element/search/file/script.js'].create(container, o);
  }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, production: production };
}());
