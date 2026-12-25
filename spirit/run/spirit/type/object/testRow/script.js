'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/fileContent/script.js","id":"spirit/type/number/integer/script.js","script":"spirit/type/string/fileContent/script.js","suite":"spirit/type/string/fileContent/script.js","test":"spirit/type/string/fileContent/script.js","current":"spirit/type/boolean/script.js","verified":"spirit/type/boolean/script.js","tested":"spirit/type/number/integer/script.js","judged":"spirit/type/string/fileContent/script.js","suiteHash":"spirit/type/string/hex/script.js","severity":"spirit/type/number/probability/script.js","ms":"spirit/type/number/count/script.js","slow":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"","id":0,"script":"","suite":"","test":"","current":false,"verified":false,"tested":0,"judged":"","suiteHash":"0","severity":0,"ms":0,"slow":false}; },
    ruleDescription: function () { return "a row of testicle's test table: its key, its script, suite and test, its result, its times and whether it went red on time"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
