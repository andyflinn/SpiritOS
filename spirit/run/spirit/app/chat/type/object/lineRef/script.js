'use strict';
// spirit/run/spirit/app/chat/type/object/lineRef/script.js
// THE TYPE spirit.app.chat.type.object.lineRef (goal/G49.52): the line a line answers, { writer, seq }: whose line, by that writer's key, and its number.
// Its members are a name and a type path each, judged by the one argument check (spirit.checkArgs). The same file on the node and on a page.
(function (root) {
  var T = {
    members: { writer: 'spirit/type/string/IDNew/script.js', seq: 'spirit/type/number/integer/script.js' },
    defaultValue: function () { return { writer: 'MCowBQYDK2VwAyEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', seq: 1 }; },
    ruleDescription: function () { return 'the line a line answers: writer, the key of its writer, and seq, its number'; },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
