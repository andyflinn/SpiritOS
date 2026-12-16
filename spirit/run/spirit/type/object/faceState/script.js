'use strict';
(function (root) {
  var MEMBERS = {"loggedIn":"spirit/type/boolean/script.js","face":"spirit/type/string/label/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"loggedIn":false}; },
    ruleDescription: function () { return "whether the browser is logged in to a face, and the face's name where it is asked for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a faceState is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a faceState is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("faceState", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
