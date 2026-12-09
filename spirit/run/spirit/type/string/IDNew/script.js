'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var IDT = null;
  var askedIDT = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/ID/script.js') : null;
  if (askedIDT && typeof askedIDT.then === 'function') askedIDT.then(function (m) { IDT = m; }, function () {  }); else IDT = askedIDT;
  function id() { return IDT && typeof IDT.isValid === 'function' ? IDT : null; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: 60,
    defaultValue: function () { var I = id(); return I ? I.defaultValue() : 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '='; },
    ruleDescription: function () { var I = id(); return 'a new ID: ' + (I ? I.ruleDescription() : 'a public key') + ', or a well-formed key nobody here knows yet'; },
    isValid: function (v) {
      var I = id();
      if (!I) no('a new ID needs spirit.type.string.ID, not loaded yet');
      try { return I.isValid(v); } catch (e) {
        if (typeof v === 'string' && I.FORM && I.FORM.test(v)) return true;
        throw e;
      }
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
