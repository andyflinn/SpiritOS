'use strict';
(function (root) {
  var MEMBERS = {"targetBranch":"spirit/type/string/path/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"targetBranch":"spirit"}; },
    ruleDescription: function () { return "what spirit.job.peerbranchsearch.run asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a peerbranchsearchRunAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a peerbranchsearchRunAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("peerbranchsearchRunAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
