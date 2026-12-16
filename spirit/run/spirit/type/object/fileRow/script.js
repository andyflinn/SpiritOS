'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/fileContent/script.js","label":"spirit/type/string/fileContent/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"","label":""}; },
    ruleDescription: function () { return "one row of spirit.fs.search: a file and its label"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a fileRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a fileRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("fileRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
