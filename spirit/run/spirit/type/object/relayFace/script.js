'use strict';
// spirit/run/spirit/type/object/relayFace/script.js
// THE TYPE spirit.type.object.relayFace (goal/G49.52): a member is a name and a type path, judged by the one argument check (spirit.checkArgs), as contact.get's relay row says them.
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"name": "spirit/type/string/fileContent/script.js", "email": "spirit/type/string/fileContent/script.js"},
    defaultValue: function () { return {"name": "", "email": ""}; },
    ruleDescription: function () { return 'a relayFace: its members are named in the type'; },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
