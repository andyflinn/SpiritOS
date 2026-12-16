'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/IDNew/script.js","label":"spirit/type/string/json/script.js?","person":"spirit/type/object/person/script.js?","relay":"spirit/type/object/relayRow/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"MCowBQYDK2VwAyEA7E6c8qfgIuMDpxLicAJYLYr8rf7vqj9qvMqjTnrZYqw="}; },
    ruleDescription: function () { return "one contact: its key, the label a search lists it by, and the person and its relay where spirit.contact.get asks for them"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
