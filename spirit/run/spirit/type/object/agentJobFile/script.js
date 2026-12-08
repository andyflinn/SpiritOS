'use strict';
// spirit/run/spirit/type/object/agentJobFile/script.js
// THE TYPE spirit.type.object.agentJobFile (goal/G49.58; Andy, 2026-12-08 09:40: "spirit.type.object.agentJobFile already needs two
// members: - spirit.type.string.word: (for your fucking @name stuff) - spirit.type.string.file: (for the fucking file name"): one file
// a job run names, the word that marks it in the job's text (@word) and the file, its path from the run folder. A run hands a list of
// them beside its values. A member is a name and a type path, judged by the one argument check (spirit.checkArgs).
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: { "word": "spirit/type/string/word/script.js", "file": "spirit/type/string/file/script.js" },
    defaultValue: function () { return { "word": "docs", "file": "untitled" }; },
    ruleDescription: function () { return 'an agentJobFile: the word that marks a file in the job text, and the file'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
