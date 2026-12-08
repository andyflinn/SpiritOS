'use strict';
// spirit/run/spirit/type/string/scriptSelect/script.js
// THE TYPE spirit.type.string.scriptSelect (goal/G49.58, step 5; Andy: "<type>Select.js requires <type>.js, when validating <type>Select.js FIRST
// checks for \"\", and returns true if the value is \"\", it otherwise it lets <type>.js handle the check"): the script a search narrows to, "" for all,
// else a script as spirit.type.string.script is. Its face is its sibling's, the script selector. The same file on the node and on a page.
// Its test: ./test/script.js.
// On the node the spirit object first, as every file of the tree takes it (the general rules).
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  // spirit.type.string.script, through spirit.requireScript: on the node its module at once, on a page what the spirit object holds.
  var S0 = root && root.spirit;
  var SCRIPT = null;
  var askedSCRIPT = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/script/script.js') : null;
  if (askedSCRIPT && typeof askedSCRIPT.then === 'function') askedSCRIPT.then(function (m) { SCRIPT = m; }, function () { /* not loaded */ }); else SCRIPT = askedSCRIPT;
  function script() { return SCRIPT && typeof SCRIPT.isValid === 'function' ? SCRIPT : null; }
  function no(why) { throw new Error(why); }
  var T = {
    face: 'spirit/element/search/script/script.js',
    defaultValue: function () { return ''; },
    ruleDescription: function () { var X = script(); return 'empty for all, else ' + (X ? X.ruleDescription() : 'a script'); },
    isValid: function (v) {
      if (v === '') return true;
      var X = script();
      if (!X) no('a script select needs spirit.type.string.script, not loaded yet');
      return X.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
