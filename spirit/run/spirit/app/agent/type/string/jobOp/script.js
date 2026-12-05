'use strict';
// spirit/run/spirit/app/agent/type/string/jobOp/script.js
// THE TYPE spirit.app.agent.type.string.jobOp (goal/G49.49; goal/G48.4, the box: "options for a multiple-choice will be held in a separate script file
// for each field type that has its own options"): an operation on the agent's job verb, one of its OPTIONS: its table's and run.
// The same file on the node and on a page: on the node it is this module, on a page it stands at spirit.app.agent.type.string.jobOp.
// Its test: ./test/jobOp.js.
(function (root) {
  var OPTIONS = ['add', 'set', 'delete', 'get', 'search', 'run'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of ' + OPTIONS.join(', '); },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('an operation on the agent\'s job verb is one of ' + OPTIONS.join(', '));
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
