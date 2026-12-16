'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/path/script.js","kind":"spirit/type/string/word/script.js","status":"spirit/type/string/word/script.js","createdAt":"spirit/type/number/UTC/script.js","updatedAt":"spirit/type/number/UTC/script.js","log":[{"timestamp":"spirit/type/number/integer/script.js","message":"spirit/type/string/fileContent/script.js"}],"module":"spirit/type/string/path/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"spirit","kind":"word","status":"word","createdAt":1797393307054,"updatedAt":1797393307054,"log":[]}; },
    ruleDescription: function () { return "one job of this node as it is served: id, kind, status, when it was made and last changed, its log, and the module it runs"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a job is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a job is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("job", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
