'use strict';
(function (root) {
  var MEMBERS = {"text":"spirit/type/string/descriptionSelect/script.js","currentGoalOnly":"spirit/type/boolean/script.js","goalsOnly":"spirit/type/boolean/script.js","includeClosed":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"text":"","currentGoalOnly":false,"goalsOnly":false,"includeClosed":false}; },
    ruleDescription: function () { return "what spirit.app.desk.items.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemsSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemsSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemsSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
