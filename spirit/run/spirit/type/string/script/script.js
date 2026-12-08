'use strict';
// spirit/run/spirit/type/string/script/script.js
// THE TYPE spirit.type.string.script (goal/G49.58, step 5; Andy, 2026-12-08 14:02: "if there IS already a spirit/element/search/script/ why is
// that not the one specified in spirit/type/string/script/"): a production script, one string, its path from the run folder as spirit.type.string.file
// takes it, a .js file and not one of a test/ folder (what a production script is stays the testicle's; this judges only what is plainly not one).
// Its face is the script selector that exists, spirit/element/search/script (the member face, optional on any type). The same file on the node and
// on a page. Its test: ./test/script.js.
// On the node the spirit object first, as every file of the tree takes it (the general rules).
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  // spirit.type.string.file, through spirit.requireScript: on the node its module at once, on a page what the spirit object holds.
  var S0 = root && root.spirit;
  var FILE = null;
  var askedFILE = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script.js') : null;
  if (askedFILE && typeof askedFILE.then === 'function') askedFILE.then(function (m) { FILE = m; }, function () { /* not loaded */ }); else FILE = askedFILE;
  function file() { return FILE && typeof FILE.isValid === 'function' ? FILE : null; }
  function no(why) { throw new Error(why); }
  var T = {
    face: 'spirit/element/search/script/script.js',
    defaultValue: function () { return 'spirit/script.js'; },
    ruleDescription: function () { return 'a production script: a .js file, its path from the run folder, not one of a test/ folder'; },
    isValid: function (v) {
      var F = file();
      if (!F) no('a script needs spirit.type.string.file, not loaded yet');
      F.isValid(v);
      if (!/\.js$/.test(v)) no('a production script is a .js file');
      if (v.split('/').indexOf('test') !== -1) no('a production script is not one of a test/ folder');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
