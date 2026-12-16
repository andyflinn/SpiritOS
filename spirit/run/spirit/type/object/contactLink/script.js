'use strict';
(function (root) {
  var MEMBERS = {"url":"spirit/type/string/URL/script.js","relayKey":"spirit/type/string/IDNew/script.js?","name":"spirit/type/string/label/script.js?","email":"spirit/type/string/email/script.js?","label":"spirit/type/string/labelSelect/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"url":"http://127.0.0.1:45993"}; },
    ruleDescription: function () { return "a relay this node added, joined, faced or left: its address, and its key, the face name and email, or the label where the verb hands them back"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactLink is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactLink is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactLink", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
