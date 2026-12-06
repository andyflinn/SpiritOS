'use strict';
// spirit/run/spirit/app/desk/type/string/isoTime/script.js
// THE TYPE spirit.type.string.isoTime (goal/G49.51): a time as ISO 8601 text, with its zone, such as 2026-12-06T04:00:00.000Z.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.type.string.isoTime.
// Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return '1970-01-01T00:00:00.000Z'; },
    ruleDescription: function () { return 'a time in ISO 8601, such as 2026-12-06T04:00:00.000Z'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a time is a string');
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(v)) no('a time is ISO 8601, such as 2026-12-06T04:00:00.000Z');
      if (isNaN(Date.parse(v))) no('a time is a real time');
      return true;
    },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
