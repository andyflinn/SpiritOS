'use strict';
// spirit/run/spirit/app/agent/type/string/modelOp/script.js
// THE TYPE spirit.app.agent.type.string.modelOp (goal/G48.4, the box: "options for a multiple-choice will be held in a separate script file for each
// field type that has its own options."): an operation on the model verb: tableOp's words and fill (goal/G49.48, box v7), a type
// with exactly the words its verb takes. The same file on the node and on a page. Its test: ./test/script.js.
(function (root) {
  var OPTIONS = ['add', 'set', 'delete', 'get', 'search', 'fill'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of ' + OPTIONS.join(', '); },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('an operation on the model verb is one of ' + OPTIONS.join(', '));
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
