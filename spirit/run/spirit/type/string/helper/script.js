'use strict';
(function (root) {
  var MAX_BYTES = 260;
  var STEP = /^[A-Za-z]+$/;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit'; },
    ruleDescription: function () { return 'a helper: spirit, then names joined by dots, each of letters a to z in either case, at most 260 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a helper is a string');
      if (bytes(v) > MAX_BYTES) no('a helper is at most ' + MAX_BYTES + ' bytes');
      var steps = v.split('.');
      if (steps[0] !== 'spirit') no('a helper starts with spirit: spirit.element.rowForm.create');
      steps.forEach(function (s) { if (!STEP.test(s)) no('a helper is names of letters a to z, in either case, joined by dots'); });
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
