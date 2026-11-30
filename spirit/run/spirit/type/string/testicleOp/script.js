'use strict';
// spirit/run/spirit/type/string/testicleOp/script.js
// THE TYPE spirit.type.string.testicleOp (goal/G49.36, box v11: "the op of the three tables by testicleOp, in spirit.type, taking get,
// set and search: by precedent, as agent's providerOp is tableOp's words plus ask, a type with exactly the words its verbs take, named
// after what it serves" (Andy: "box it according to \"precedent\""); "the server writes the rows from the tree, so no caller adds or
// deletes one"): an operation on one of testicle's three table verbs, script, suite and testicle, one of its OPTIONS. The same file on
// the node and on a page: on the node it is this module, on a page it stands at spirit.required.spirit.type.string.testicleOp.
// Its test: ./test/script.js.
(function (root) {
  var OPTIONS = ['get', 'set', 'search'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of ' + OPTIONS.join(', '); },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('an operation on one of testicle\'s tables is one of ' + OPTIONS.join(', '));
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
