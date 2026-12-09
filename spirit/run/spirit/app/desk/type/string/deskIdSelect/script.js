'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var DESC = null;
  var asked = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/app/desk/type/string/deskId/script.js') : null;
  if (asked && typeof asked.then === 'function') asked.then(function (m) { DESC = m; }, function () {  }); else DESC = asked;
  function baseType() { return DESC && typeof DESC.isValid === 'function' ? DESC : null; }
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return ''; },
    ruleDescription: function () { var D = baseType(); return 'empty for none, else ' + (D ? D.ruleDescription() : 'a deskId'); },
    isValid: function (v) {
      if (v === '') return true;
      var D = baseType();
      if (!D) no('a deskId select needs spirit.app.desk.type.string.deskId, not loaded yet');
      return D.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
