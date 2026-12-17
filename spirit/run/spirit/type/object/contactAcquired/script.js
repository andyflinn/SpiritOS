'use strict';
(function (root) {
  var MEMBERS = {"publicKey":"spirit/type/string/IDNew/script.js","publicLabel":"spirit/type/string/labelSelect/script.js","keep":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"publicKey":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","publicLabel":"","keep":false}; },
    ruleDescription: function () { return "a key added to the contacts: the key, its public label and whether it is kept"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactAcquired is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactAcquired is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactAcquired", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
