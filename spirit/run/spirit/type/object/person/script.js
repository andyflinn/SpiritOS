'use strict';
(function (root) {
  var MEMBERS = {"publicKey":"spirit/type/string/IDNew/script.js","publicLabel":"spirit/type/string/fileContent/script.js","caption":"spirit/type/string/fileContent/script.js","myLabel":"spirit/type/string/fileContent/script.js","keep":"spirit/type/boolean/script.js","mine":"spirit/type/boolean/script.js","relay":"spirit/type/boolean/script.js","blocked":"spirit/type/boolean/script.js","seated":"spirit/type/boolean/script.js","faceable":"spirit/type/boolean/script.js","present":"spirit/type/boolean/script.js?","url":"spirit/type/string/fileContent/script.js","bytesHeld":"spirit/type/number/integer/script.js","ambiguous":"spirit/type/boolean/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"publicKey":"MCowBQYDK2VwAyEA7E6c8qfgIuMDpxLicAJYLYr8rf7vqj9qvMqjTnrZYqw=","publicLabel":"","caption":"","myLabel":"","keep":false,"mine":false,"relay":false,"blocked":false,"seated":false,"faceable":false,"url":"","bytesHeld":0}; },
    ruleDescription: function () { return "one person in this node's contacts as the node serves them: keys, labels, the marks it keeps and how much it holds of them"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a person is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a person is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("person", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
