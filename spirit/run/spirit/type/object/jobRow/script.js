'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/path/script.js","label":"spirit/type/string/description/script.js?","job":"spirit/type/object/job/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"spirit"}; },
    ruleDescription: function () { return "one job: its id as key, the label a search lists it by, and the job itself where it is asked for by spirit.job.get"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a jobRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a jobRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("jobRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
