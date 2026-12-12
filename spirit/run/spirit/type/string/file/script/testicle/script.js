'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var SCRIPT = null;
  var askedSCRIPT = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/file/script/script.js') : null;
  if (askedSCRIPT && typeof askedSCRIPT.then === 'function') askedSCRIPT.then(function (m) { SCRIPT = m; }, function () {  }); else SCRIPT = askedSCRIPT;
  function script() { return SCRIPT && typeof SCRIPT.isValid === 'function' ? SCRIPT : null; }
  function no(why) { throw new Error(why); }
  var NAMED = ['spirit/testicle/run/none/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/browser/script.js'];
  var NAMED_FOLDERS = ['spirit/app/testicle/cognitive/job/gaps/'];
  var UNDER = /(^|\/)test\//;
  function underTest(path) { return UNDER.test(String(path)); }
  function ownTest(path) { var parts = String(path).split('/'); return parts[parts.length - 2] === 'test'; }
  var STAND_IN = 'spirit/app/testicle/temp/';
  function named(path) { var bare = String(path).indexOf(STAND_IN) === 0 ? String(path).slice(STAND_IN.length) : path; return NAMED.indexOf(bare) !== -1 || NAMED_FOLDERS.some(function (f) { return path.indexOf(f) === 0; }); }
  var T = {
    underTest: underTest,
    ownTest: ownTest,
    defaultValue: function () { return NAMED[0]; },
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
