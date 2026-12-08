'use strict';
// spirit/run/spirit/type/object/cognitiveJob/script.js
// THE TYPE spirit.type.object.cognitiveJob (goal/G49.58, step 4; Andy, 2026-12-08 10:08: "every <branch> may have a sub-folder set
// <branch>/cognitive/job/ that contains <name>.json files for job, primarily the prompt. (optionally temparature and max_tokens",
// "the run verb accepts filenames for that format ... and defines that in spirit/type/*"): what such a file holds, the prompt, and
// optionally the temperature and the token limit (0 for no limit). The name and its members are cw's proposal in the box.
// A member is a name and a type path, one ending in ? is optional, judged by the one argument check (spirit.checkArgs).
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {
      "prompt": "spirit/type/string/fileContent/script.js",
      "temperature": "spirit/type/number/temperature/script.js?",
      "maxTokens": "spirit/type/number/count/script.js?"
    },
    defaultValue: function () { return { "prompt": "Say hello." }; },
    ruleDescription: function () { return 'a cognitiveJob: the prompt, and optionally a temperature and a token limit'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
