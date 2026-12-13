'use strict';
(function (root) {
  var MAX_BYTES = 260;
  var FOLDER = /^[A-Za-z]+$/;
  var LEAF = /^[A-Za-z][A-Za-z0-9]*$/;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit.fs.loadFile'; },
    ruleDescription: function () { return 'a helper: names joined by dots, each of letters in either case (capitals and camel case allowed), the last one may hold digits after its first letter, at most 260 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a helper is a string');
      if (bytes(v) > MAX_BYTES) no('a helper is at most ' + MAX_BYTES + ' bytes');
      var steps = v.split('.');
      steps.forEach(function (s, i) {
        var last = i === steps.length - 1;
        if (!(last ? LEAF : FOLDER).test(s)) no('a helper is names of letters in either case joined by dots, the last with digits allowed after its first letter');
      });
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
