'use strict';
(function (root) {
  var MEMBERS = {"chat":[{"by":"spirit/type/string/label/script.js","created":"spirit/type/number/UTC/script.js","text":"spirit/type/string/fileContent/script.js","key":"spirit/type/string/IDNewSelect/script.js","to":"spirit/type/string/labelSelect/script.js?","q":"spirit/type/string/label/script.js?"}],"chatMore":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"chat":[],"chatMore":false}; },
    ruleDescription: function () { return "the chat under an item: its lines, and whether more follow"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemChat is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemChat is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemChat", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
