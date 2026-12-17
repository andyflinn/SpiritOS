'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/word/script.js","state":"spirit/type/string/word/script.js","holder":"spirit/type/string/fileContent/script.js","port":"spirit/type/number/count/script.js","folder":"spirit/type/string/fileContent/script.js","since":"spirit/type/number/UTC/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"word","state":"word","holder":"","port":0,"folder":"","since":1797490451483}; },
    ruleDescription: function () { return "a slot of testicle's lab: its id, state, holder, port, folder and since when"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a labSlot is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a labSlot is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("labSlot", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
