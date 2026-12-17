'use strict';
(function (root) {
  var MEMBERS = {"checks":[{"number":"spirit/type/string/label/script.js","kind":"spirit/app/desk/type/string/checkKind/script.js","words":"spirit/app/desk/type/string/paragraphSelect/script.js","test":"spirit/type/string/fileSelect/script.js","state":"spirit/app/desk/type/string/checkState/script.js","by":"spirit/type/string/labelSelect/script.js","created":"spirit/type/number/UTC/script.js","made":"spirit/type/string/label/script.js","placedBy":"spirit/type/string/label/script.js?","placedKey":"spirit/type/string/IDNewSelect/script.js?"}],"checksMore":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"checks":[],"checksMore":false}; },
    ruleDescription: function () { return "the checks of an item"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemChecks is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemChecks is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemChecks", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
