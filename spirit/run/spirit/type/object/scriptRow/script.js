'use strict';
(function (root) {
  var MEMBERS = {"name":"spirit/type/string/file/script.js","hash":"spirit/type/string/hex/script.js","deleted":"spirit/type/boolean/script.js","changed":"spirit/type/number/integer/script.js","reClassify":"spirit/type/boolean/script.js","browserOnly":"spirit/type/boolean/script.js","nodeOnly":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"name":"untitled","hash":"0","deleted":false,"changed":0,"reClassify":false,"browserOnly":false,"nodeOnly":false}; },
    ruleDescription: function () { return "a row of testicle's script table: name, hash and its class"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a scriptRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a scriptRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("scriptRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
