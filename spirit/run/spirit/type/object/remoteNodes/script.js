'use strict';
(function (root) {
  var MEMBERS = {"current":"spirit/type/string/IDNew/script.js","items":[{"key":"spirit/type/string/IDNew/script.js","label":"spirit/type/string/label/script.js"}],"more":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"current":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","items":[],"more":false}; },
    ruleDescription: function () { return "the nodes an app can work on, the current one, and whether more follow"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a remoteNodes is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a remoteNodes is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("remoteNodes", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
