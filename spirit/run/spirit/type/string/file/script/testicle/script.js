'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var SCRIPT = null;
  var askedSCRIPT = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script/script.js') : null;
  if (askedSCRIPT && typeof askedSCRIPT.then === 'function') askedSCRIPT.then(function (m) { SCRIPT = m; }, function () {  }); else SCRIPT = askedSCRIPT;
  function script() { return SCRIPT && typeof SCRIPT.isValid === 'function' ? SCRIPT : null; }
  var PATH = null;
  var askedPATH = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/path/script.js') : null;
  if (askedPATH && typeof askedPATH.then === 'function') askedPATH.then(function (m) { PATH = m; }, function () {  }); else PATH = askedPATH;
  function paths() { if (!PATH || typeof PATH.isUnderTest !== 'function') no('a testicle script needs spirit/path, not loaded yet'); return PATH; }
  function no(why) { throw new Error(why); }
  var NAMED_FOLDERS = ['spirit/app/testicle/cognitive/job/gaps/'];
  function underTest(path) { return paths().isUnderTest(path); }
  function ownTest(path) { return paths().isSuite(path); }
  function named(path) { return paths().isRunner(path) || NAMED_FOLDERS.some(function (f) { return String(path).indexOf(f) === 0; }); }
  var T = {
    underTest: underTest,
    ownTest: ownTest,
    defaultValue: function () { return 'spirit/testicle/run/none/script.js'; },
    ruleDescription: function () { return 'a script testicle runs to judge another: one under a test folder, a runner, or the doc job'; },
    isValid: function (v) {
      var X = script();
      if (!X) no('a testicle script needs spirit.type.string.file.script, not loaded yet');
      X.isValid(v);
      if (!underTest(v) && !named(v)) no('a testicle script is one testicle runs to judge another');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
