'use strict';
(function (root) {
  var T = {
    members: {"owner": "spirit/type/string/fileContent/script.js", "ownerKey": "spirit/type/string/fileContent/script.js", "relayKey": "spirit/type/string/fileContent/script.js", "relay.label": "spirit/type/string/fileContent/script.js", "myLabel": "spirit/type/string/fileContent/script.js"},
    defaultValue: function () { return {"owner": "", "ownerKey": "", "relayKey": "", "relay.label": "", "myLabel": ""}; },
    ruleDescription: function () { return 'a relayRoll: its members are named in the type'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
