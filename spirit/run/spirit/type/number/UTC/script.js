'use strict';
// spirit/run/spirit/type/number/UTC/script.js
// THE TYPE spirit.type.number.UTC (goal/G48.4, the box: "a type script.js is an object containing static functions ... defaultValue()
// returns a default value that passes validation, and isValid(something) return boolean true if something is valid and throws
// and error if something is NOT valid."): a date as a number (the box: "YES, DATE IS A FUCKING NUMBER"): whole milliseconds since 1970-01-01 UTC, as Date.now() answers it.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.type.number.UTC.
// Its test: ./test/script.js. Promoted from the chat's and the desk's own copies, which were one file (goal/G49.59, box v21: "one shared type spirit/type/number/UTC").
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    // Its default is now (goal/G48.4, the box v33: "default: now").
    defaultValue: function () { return Date.now(); },
    ruleDescription: function () { return 'a UTC date: whole milliseconds since 1970'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a UTC date is a number, milliseconds since 1970');
      if (Math.floor(v) !== v) no('a UTC date is whole milliseconds');
      return true;
    },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
