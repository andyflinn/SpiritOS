'use strict';
// spirit/run/spirit/type/number/count/script.js
// THE TYPE spirit.type.number.count (goal/G49.51): a count: a whole number of at least 0, such as milliseconds or tokens.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.type.number.count.
// Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    // THE INPUT'S LENGTH (the browser rules: every input holds a maxlength): a count is typed as digits, fifteen of them at most.
    MAX_BYTES: 15,
    defaultValue: function () { return 0; },
    ruleDescription: function () { return 'a count: a whole number of at least 0'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a count is a number');
      if (Math.floor(v) !== v) no('a count is a whole number');
      if (v < 0) no('a count is at least 0');
      return true;
    },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
