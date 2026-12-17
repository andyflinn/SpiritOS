'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0="}; },
    ruleDescription: function () { return "an answer naming the row a write touched: its id"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a rowId is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a rowId is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("rowId", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
