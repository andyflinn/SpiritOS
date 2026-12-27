'use strict';
(function (root) {
  var MEMBERS = {"job":"spirit/type/string/fileContent/script.js","model":"spirit/type/string/fileContent/script.js","provider":"spirit/type/string/fileContent/script.js","mode":"spirit/type/string/replyMode/script.js","why":"spirit/type/string/fileContent/script.js?","startTime":"spirit/type/number/UTC/script.js","executionTime":"spirit/type/number/count/script.js","tokensIn":"spirit/type/number/count/script.js?","tokensOut":"spirit/type/number/count/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"job":"","model":"","provider":"","mode":"not answered","startTime":0,"executionTime":0}; },
    ruleDescription: function () { return "an agent run's head: job, model, provider, mode, why when not answered, times and tokens"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a runHead is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a runHead is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("runHead", MEMBERS, v);
      if (fault) no(fault.message);
      if (('tokensIn' in v) !== ('tokensOut' in v)) no("tokensIn and tokensOut are both given or both left out");
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
