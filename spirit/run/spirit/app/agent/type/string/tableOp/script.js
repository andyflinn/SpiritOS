'use strict';
// spirit/run/spirit/app/agent/type/string/tableOp/script.js
// THE TYPE spirit.app.agent.type.string.tableOp (goal/G48.4, the box: "options for a multiple-choice will be held in a separate script file for each
// field type that has its own options. so that interpreters of data descriptions can use the same function for validation"):
// an operation on a table verb's one row or its search, one of its OPTIONS (the agent app's model, persona and job verbs, the icons verb, auth's bundle and branch verbs). The same file on the node and on a page: on the node it is this module,
// on a page it stands at spirit.required.spirit.app.agent.type.string.tableOp. Its test: ./test/tableOp.js.
(function (root) {
  var OPTIONS = ['add', 'set', 'delete', 'get', 'search'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of ' + OPTIONS.join(', '); },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('an operation on a table verb\'s one row or its search is one of ' + OPTIONS.join(', '));
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
