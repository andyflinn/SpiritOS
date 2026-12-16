'use strict';
(function (root) {
  var MEMBERS = {"status":"spirit/type/number/integer/script.js","hash":"spirit/type/string/hex/script.js","grantedMs":"spirit/type/number/integer/script.js?","from":"spirit/type/string/IDNew/script.js?","text":"spirit/type/string/fileContent/script.js?","sig":"spirit/type/string/signature/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"status":0,"hash":"0"}; },
    ruleDescription: function () { return "a relay's receipt for a packet posted to it: the status, the packet's hash, the time it grants for the answer, and the answer itself, from, text and sig, when it came back while the post was held"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a relayReceipt is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a relayReceipt is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("relayReceipt", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
