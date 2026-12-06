'use strict';
// spirit/run/spirit/type/object/thinking/script.js
// THE TYPE spirit.type.object.thinking (goal/G49.54, box v9, point 2): how much a chat is asked to think, the two fields of openaiChat's
// complete: effort, a name of the list of its provider's plugin (off, or low to max; the default list is off and on), and budget, a
// ceiling in tokens. Each is left out or given; a member is a name and a type path, judged by the one argument check (spirit.checkArgs).
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: {"effort": "spirit/type/string/word/script.js?", "budget": "spirit/type/number/count/script.js?"},
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a thinking: an effort, a name of the provider\'s list, and a budget, a count of tokens; each may be left out'; },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
