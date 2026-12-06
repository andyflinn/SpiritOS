'use strict';
// spirit/run/spirit/app/chat/type/object/lineRef/script.js
// THE TYPE spirit.app.chat.type.object.lineRef (goal/G49.52): the line a line answers, { writer, seq }: whose line, by that writer's key, and its number.
// Its members are a name and a type path each, judged by the one argument check (spirit.checkArgs). The same file on the node and on a page.
(function (root) {
  var T = {
    members: { writer: 'spirit/type/string/IDNewSelect/script.js', seq: 'spirit/type/number/integer/script.js' },
    defaultValue: function () { return { writer: 'MCowBQYDK2VwAyEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', seq: 1 }; },
    ruleDescription: function () { return 'the line a line answers: writer, the key of its writer, empty for none, and seq, its number'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
