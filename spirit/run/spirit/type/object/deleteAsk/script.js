'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/ID/script.js","path":"spirit/type/string/path/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var ID_TYPE = null;
  var idAsked = root && root.spirit && typeof root.spirit.requireScript === 'function' ? root.spirit.requireScript('spirit/type/string/ID/script.js') : null;
  if (idAsked && typeof idAsked.then === 'function') idAsked.then(function (m) { ID_TYPE = m; }, function () { ID_TYPE = null; }); else ID_TYPE = idAsked;
  function anID() {
    if (!ID_TYPE || typeof ID_TYPE.defaultValue !== 'function') { var sp = spiritOf(); var m = sp ? sp.requireScript('spirit/type/string/ID/script.js') : null; ID_TYPE = m && typeof m.defaultValue === 'function' ? m : null; }
    return ID_TYPE ? ID_TYPE.defaultValue() : 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
  }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { "key": anID(), "path": "spirit" }; },
    ruleDescription: function () { return "what spirit.grant.delete asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a deleteAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a deleteAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("deleteAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
