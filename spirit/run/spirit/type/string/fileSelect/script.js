'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var FILE = null;
  var askedFILE = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script.js') : null;
  if (askedFILE && typeof askedFILE.then === 'function') askedFILE.then(function (m) { FILE = m; }, function () {  }); else FILE = askedFILE;
  function file() { return FILE && typeof FILE.isValid === 'function' ? FILE : null; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: 1024,
    defaultValue: function () { return ''; },
    ruleDescription: function () { var F = file(); return 'empty for all, else ' + (F ? F.ruleDescription() : 'a file'); },
    isValid: function (v) {
      if (v === '') return true;
      var F = file();
      if (!F) no('a file select needs spirit.type.string.file, not loaded yet');
      return F.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
