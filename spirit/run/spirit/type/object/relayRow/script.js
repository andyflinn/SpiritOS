'use strict';
(function (root) {
  var T = {
    members: {"url": "spirit/type/string/fileContent/script.js", "label": "spirit/type/string/fileContent/script.js", "status": "spirit/type/number/integer/script.js", "owned": "spirit/type/boolean/script.js", "services": {"sendMail": "spirit/type/boolean/script.js", "face": "spirit/type/boolean/script.js"}, "claimed": "spirit/type/boolean/script.js", "key": "spirit/type/string/fileContent/script.js", "mine": "spirit/type/boolean/script.js", "faceable": "spirit/type/boolean/script.js", "ownerLabel": "spirit/type/string/fileContent/script.js", "ownerKey": "spirit/type/string/fileContent/script.js", "roll": "spirit/type/object/relayRoll/script.js?", "claimedLabel": "spirit/type/string/fileContent/script.js?", "face": "spirit/type/object/relayFace/script.js?", "error": "spirit/type/string/fileContent/script.js?"},
    defaultValue: function () { return {"url": "", "label": "", "status": 0, "owned": false, "services": {"sendMail": false, "face": false}, "claimed": false, "key": "", "mine": false, "faceable": false, "ownerLabel": "", "ownerKey": ""}; },
    ruleDescription: function () { return 'a relayRow: its members are named in the type'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
