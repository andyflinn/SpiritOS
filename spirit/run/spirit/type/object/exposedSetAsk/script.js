'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/object/scriptFile/script.js","exposed":["spirit/type/string/helper/script.js"]};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":{"name":"spirit/script.js","hash":"0","size":0},"exposed":[]}; },
    ruleDescription: function () { return "what spirit.app.testicle.exposed.set asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a exposedSetAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a exposedSetAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("exposedSetAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
