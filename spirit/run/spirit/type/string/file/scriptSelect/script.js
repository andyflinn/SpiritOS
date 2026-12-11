'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var SCRIPT = null;
  var askedSCRIPT = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script/script.js') : null;
  if (askedSCRIPT && typeof askedSCRIPT.then === 'function') askedSCRIPT.then(function (m) { SCRIPT = m; }, function () {  }); else SCRIPT = askedSCRIPT;
  function script() { return SCRIPT && typeof SCRIPT.isValid === 'function' ? SCRIPT : null; }
  function no(why) { throw new Error(why); }
  var T = {
    face: 'spirit/element/search/script/script.js',
    defaultValue: function () { return ''; },
    ruleDescription: function () { var X = script(); return 'empty for all, else ' + (X ? X.ruleDescription() : 'a script'); },
    isValid: function (v) {
      if (v === '') return true;
      var X = script();
      if (!X) no('a script select needs spirit.type.string.file.script, not loaded yet');
      return X.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
