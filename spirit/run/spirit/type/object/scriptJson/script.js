'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function type(p) { return ((root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null)).requireScript(p); }
  var ROOTS = { spec: 'spirit/type/object/doc/script.js', fact: 'spirit/type/object/scriptFact/script.js', cognitive: 'spirit/type/object/cognitive/script.js' };
  var T = {
    members: ROOTS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a test/script.json: up to three roots, spec (a doc), fact (the facts of the script) and cognitive (the judgement of a cognitive job), each written by its own writer, and nothing else'; },
    isValid: function (v) {
      if (!plain(v)) no('a test/script.json is an object');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(ROOTS, k)) no('a test/script.json holds no root ' + k); });
      Object.keys(v).forEach(function (k) { type(ROOTS[k]).isValid(v[k]); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
