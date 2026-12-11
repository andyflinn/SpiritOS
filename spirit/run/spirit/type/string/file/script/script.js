'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var FILE = null;
  var askedFILE = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script.js') : null;
  if (askedFILE && typeof askedFILE.then === 'function') askedFILE.then(function (m) { FILE = m; }, function () {  }); else FILE = askedFILE;
  function file() { return FILE && typeof FILE.isValid === 'function' ? FILE : null; }
  function no(why) { throw new Error(why); }
  var T = {
    face: 'spirit/element/search/script/script.js',
    defaultValue: function () { return 'spirit/script.js'; },
    ruleDescription: function () { return 'a script: a .js file, its path from the run folder'; },
    isValid: function (v) {
      var F = file();
      if (!F) no('a script needs spirit.type.string.file, not loaded yet');
      F.isValid(v);
      if (!/\.js$/.test(v)) no('a script is a .js file');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
