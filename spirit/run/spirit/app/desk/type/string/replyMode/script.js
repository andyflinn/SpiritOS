'use strict';
// spirit/run/spirit/app/desk/type/string/replyMode/script.js
// THE TYPE spirit.app.desk.type.string.replyMode (goal/G49.51): the mode of a job reply: answered, cut short or not answered.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.app.desk.type.string.replyMode.
// Its test: ./test/script.js.
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 'answered'; },
    ruleDescription: function () { return 'a mode: answered, cut short or not answered'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a mode is a string');
      if (['answered', 'cut short', 'not answered'].indexOf(v) === -1) no('a mode is answered, cut short or not answered');
      return true;
    },
  };
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
