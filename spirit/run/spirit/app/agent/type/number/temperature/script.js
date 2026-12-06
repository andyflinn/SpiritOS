'use strict';
// spirit/run/spirit/app/agent/type/number/temperature/script.js
// THE TYPE spirit.type.number.temperature (goal/G49.51): a sampling temperature: a number from 0 to 2, or -1 for none, the model own default.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.type.number.temperature.
// Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return -1; },
    ruleDescription: function () { return 'a temperature: 0 to 2, or -1 for none'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a temperature is a number');
      if (v !== -1 && (v < 0 || v > 2)) no('a temperature is from 0 to 2, or -1 for none');
      return true;
    },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
