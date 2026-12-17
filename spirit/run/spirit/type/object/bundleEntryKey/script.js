'use strict';
(function (root) {
  var MEMBERS = {"owner":"spirit/type/string/route/script.js","label":"spirit/type/string/label/script.js","path":"spirit/type/string/path/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"owner":"spirit","label":"new","path":"spirit"}; },
    ruleDescription: function () { return "an entry of a bundle: its owner, label and path"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a bundleEntryKey is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a bundleEntryKey is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("bundleEntryKey", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
