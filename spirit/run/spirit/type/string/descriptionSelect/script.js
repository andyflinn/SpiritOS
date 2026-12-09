'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var DESC = null;
  var askedDESC = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/description/script.js') : null;
  if (askedDESC && typeof askedDESC.then === 'function') askedDESC.then(function (m) { DESC = m; }, function () {  }); else DESC = askedDESC;
  function description() { return DESC && typeof DESC.isValid === 'function' ? DESC : null; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: 128,
    defaultValue: function () { return ''; },
    ruleDescription: function () { var D = description(); return 'empty for all, else ' + (D ? D.ruleDescription() : 'a description'); },
    isValid: function (v) {
      if (v === '') return true;
      var D = description();
      if (!D) no('a description select needs spirit.type.string.description, not loaded yet');
      return D.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
