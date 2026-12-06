'use strict';
// spirit/run/spirit/type/object/textMap/script.js
// THE TYPE spirit.type.object.textMap (goal/G49.52): names, each with its text: an object whose every value is a string, the empty
// object included. What a header, a secret or a job's &variable is. The names are the caller's; the texts are texts.
// The same file on the node and on a page. Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a map of names, each with its text'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('a text map is an object');
      Object.keys(v).forEach(function (k) { if (typeof v[k] !== 'string') no('a text map holds texts, and ' + k + ' is not one'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
