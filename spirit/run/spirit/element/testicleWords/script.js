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
//   name(path)                              the last name (goal/G49.41, Andy: "the final ..../*.js name, and if that is script.js, display the
//                                           fucking folder name that comes before it"): a <folder>/script.js its folder's name, a
//                                           <folder>/test/script.js the name of the folder it tests; any other file its own name. The
//                                           columns name by it; the status lines above carry the full path (Andy: "the status box show
//                                           the fucking full names, the columns have limited horizontal space").
//
// On a page it stands at spirit.required.spirit.element.testicleWords; on the node it is this module.
(function (root) {
  // THE LAST NAME, NEVER A PATH (goal/G49.41; Andy, 2026-12-01, over box v11's folder path: "the name to display, is the final
  // ..../*.js name, and if that is script.js, display the fucking folder name that comes before it"): server for
  // spirit/app/desk/server/script.js and for its suite spirit/app/desk/server/test/script.js; any other file its own name.
  function name(p) {
    const parts = String(p == null ? '' : p).split('\\').join('/').split('/').filter(Boolean);
    if (parts[parts.length - 1] !== 'script.js') return parts[parts.length - 1] || '';
    parts.pop();
    if (parts[parts.length - 1] === 'test') parts.pop();
    return parts[parts.length - 1] || '';
  }
  // THE STATUS BOX SHOWS THE FULL NAME (goal/G49.41; Andy: "the status box show the fucking full names, the columns have limited
  // horizontal space, THAT was decided a LONG time ago"): its lines carry a file's whole path; name() is the columns' alone.
  function full(p) { return String(p == null ? '' : p).split('\\').join('/'); }
  const W = {
    name: name,
    result: function (ok) { return ok ? '✅' : '❌'; },
    counted: function (n, file) { return [n + ':', ' ' + full(file)]; },
    classified: function (n, total, script) { return [String(n), ' of ' + total + ': ' + full(script)]; },
    leadTest: function (n, test, suite) { return [n + ':', ' ' + String(test || '') + ' (' + full(suite) + ')']; },
    leadScript: function (n, script) { return [n + ':', ' ' + full(script)]; },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = W;
}(typeof window !== 'undefined' ? window : globalThis));
