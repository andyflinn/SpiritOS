'use strict';
// spirit/run/spirit/type/object/thinking/script.js
// THE TYPE spirit.type.object.thinking (goal/G49.54, box v9, point 2): how much a chat is asked to think, the two fields of openaiChat's
// complete: effort, a name of the list of its provider's plugin (off, or low to max; the default list is off and on), and budget, a
// ceiling in tokens. Each is left out or given; a member is a name and a type path, judged by the one argument check (spirit.checkArgs).
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"effort": "spirit/type/string/word/script.js?", "budget": "spirit/type/number/integer/script.js?"},
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a thinking: an effort, a name of the provider\'s list, and a budget, a whole number of tokens; each may be left out'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
