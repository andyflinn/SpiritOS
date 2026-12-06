'use strict';
// spirit/run/spirit/type/object/relayRow/script.js
// THE TYPE spirit.type.object.relayRow (goal/G49.52): a member is a name and a type path, judged by the one argument check (spirit.checkArgs), as contact.get's relay row says them.
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"url": "spirit/type/string/fileContent/script.js", "label": "spirit/type/string/fileContent/script.js", "status": "spirit/type/number/integer/script.js", "owned": "spirit/type/boolean/script.js", "services": {"sendMail": "spirit/type/boolean/script.js", "face": "spirit/type/boolean/script.js"}, "claimed": "spirit/type/boolean/script.js", "key": "spirit/type/string/fileContent/script.js", "mine": "spirit/type/boolean/script.js", "faceable": "spirit/type/boolean/script.js", "ownerLabel": "spirit/type/string/fileContent/script.js", "ownerKey": "spirit/type/string/fileContent/script.js", "roll": "spirit/type/object/relayRoll/script.js?", "claimedLabel": "spirit/type/string/fileContent/script.js?", "face": "spirit/type/object/relayFace/script.js?", "error": "spirit/type/string/fileContent/script.js?"},
    defaultValue: function () { return {"url": "", "label": "", "status": 0, "owned": false, "services": {"sendMail": false, "face": false}, "claimed": false, "key": "", "mine": false, "faceable": false, "ownerLabel": "", "ownerKey": ""}; },
    ruleDescription: function () { return 'a relayRow: its members are named in the type'; },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
