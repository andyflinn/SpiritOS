'use strict';
// spirit/run/spirit/type/object/relayRoll/script.js
// THE TYPE spirit.type.object.relayRoll (goal/G49.52): a member is a name and a type path, judged by the one argument check (spirit.checkArgs), as contact.get's relay row says them.
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"owner": "spirit/type/string/fileContent/script.js", "ownerKey": "spirit/type/string/fileContent/script.js", "relayKey": "spirit/type/string/fileContent/script.js", "relayLabel": "spirit/type/string/fileContent/script.js", "myLabel": "spirit/type/string/fileContent/script.js"},
    defaultValue: function () { return {"owner": "", "ownerKey": "", "relayKey": "", "relayLabel": "", "myLabel": ""}; },
    ruleDescription: function () { return 'a relayRoll: its members are named in the type'; },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
