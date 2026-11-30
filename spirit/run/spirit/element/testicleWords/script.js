'use strict';
// spirit/run/spirit/element/testicleWords/script.js
// TESTICLE'S WORDS, SAID IN ONE PLACE (goal/G47.1, Andy: "why is the formatting of the status messages etc not shared code?????",
// and "can you make sure this is shared code and not diverging separate shit before you bring it to me?"): every status line
// testicle shows, and the icon of every result, made here; its status box and its test row require this, and
// none of them words a status of its own. The server words nothing since the doing text went (goal/G47.4, the box:
// "the doing text goes: nothing reads it").
//
//   result(ok)                              '✅' for a result that held, '❌' for one that did not
//   counted(n, file)                        ["<n>:", " <file>"], a row of the status bar, its number and its words apart
//                                           (goal/G47.4, the box, ### status bar: row 1 "<suites owed>: <suite file name>", row 2
//                                           "<tests reported>: <script file name>"; Andy: "the two numbers, starting the two rows
//                                           must be fixed width, 6em, right aligned, and invisible when zero")
//   classified(n, total, script)            ["<n>", " of <total>: <script>"], row 2 while the classifier runs (the box: "precede
//                                           it with a constant 'of <total-number-of-scripts-being classified>' before <script-file-name>")
//   leadTest(n, test, suite)                ["<n>:", " <test> (<suite>)"], row 1 when idle: the test red for the most scripts
//                                           (goal/G48.4, Andy: "when idle, the status bar could show the most relevant
//                                           information regarding these priorities")
//   leadScript(n, script)                   ["<n>:", " <script>"], row 2 when idle: the script with the most reds
//   name(path)                              the folder's path, what tells a script or a suite apart (goal/G49.36, box v11: "testicle names a script or a suite by what tells it apart: a product script by its folder (spirit/app/desk/server for spirit/app/desk/server/script.js), a suite by the folder it tests; no column shows script.js"): a <folder>/script.js its folder, a
//                                           <folder>/test/script.js the folder it tests, each by its path; any other file its own name. Every
//                                           script and suite these words show is named by it.
//
// On a page it stands at spirit.required.spirit.element.testicleWords; on the node it is this module.
(function (root) {
  // The folder's path, as Andy wrote it: spirit/app/desk/server for spirit/app/desk/server/script.js and for its suite,
  // spirit/app/desk/server/test/script.js; any other file its own name.
  function name(p) {
    const s = String(p == null ? '' : p).split('\\').join('/');
    if (!/(^|\/)script\.js$/.test(s)) return s.slice(s.lastIndexOf('/') + 1);
    const folder = s.slice(0, Math.max(0, s.length - '/script.js'.length));
    return /(^|\/)test$/.test(folder) ? folder.slice(0, Math.max(0, folder.length - '/test'.length)) : folder;
  }
  const W = {
    name: name,
    result: function (ok) { return ok ? '✅' : '❌'; },
    counted: function (n, file) { return [n + ':', ' ' + (file ? name(file) : '')]; },
    classified: function (n, total, script) { return [String(n), ' of ' + total + ': ' + (script ? name(script) : '')]; },
    leadTest: function (n, test, suite) { return [n + ':', ' ' + String(test || '') + ' (' + (suite ? name(suite) : '') + ')']; },
    leadScript: function (n, script) { return [n + ':', ' ' + (script ? name(script) : '')]; },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = W;
}(typeof window !== 'undefined' ? window : globalThis));
