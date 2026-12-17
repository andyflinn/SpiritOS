'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/file/script.js","exposed":["spirit/type/string/helper/script.js"],"stale":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":"untitled","exposed":[],"stale":false}; },
    ruleDescription: function () { return "the list a script exposes: the script, its exposed paths, and whether the list is stale"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a exposedList is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a exposedList is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("exposedList", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
