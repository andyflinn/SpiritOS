'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/IDNew/script.js","label":"spirit/type/string/labelSelect/script.js","path":"spirit/type/string/path/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","label":"","path":"spirit"}; },
    ruleDescription: function () { return "a grant: the member's key, its label and the path granted"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a grantKey is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a grantKey is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("grantKey", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
