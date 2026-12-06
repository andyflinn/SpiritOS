'use strict';
// spirit/run/spirit/type/object/relayFace/script.js
// THE TYPE spirit.type.object.relayFace (goal/G49.52): a member is a name and a type path, judged by the one argument check (spirit.checkArgs), as contact.get's relay row says them.
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"name": "spirit/type/string/fileContent/script.js", "email": "spirit/type/string/fileContent/script.js"},
    defaultValue: function () { return {"name": "", "email": ""}; },
    ruleDescription: function () { return 'a relayFace: its members are named in the type'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
