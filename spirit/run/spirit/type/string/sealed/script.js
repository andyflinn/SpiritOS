'use strict';
// spirit/run/spirit/type/string/sealed/script.js
// THE TYPE spirit.type.string.sealed (goal/G49.52): sealed bytes as a text, what a face's request is on its way through the relay, which
// reads none of it: any text with something in it. The same file on the node and on a page. Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 'c2VhbGVk'; },
    ruleDescription: function () { return 'sealed bytes as a text, never empty'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('sealed bytes are a text');
      if (!v) no('sealed bytes are not empty');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
