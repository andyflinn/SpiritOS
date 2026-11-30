'use strict';
// spirit/run/spirit/app/chat/type/string/chatWho/script.js
// THE TYPE spirit.app.chat.type.string.chatWho (goal/G48.4, the box: "options for a multiple-choice will be held in a separate script
// file for each field type that has its own options"): whose lines the chat app's chat.search keeps, one of its OPTIONS: '' both
// sides, me the caller's own, them the peer's (chat/engine/script.js chat.search). The same file on the node and on a page: on
// the node it is this module, on a page it stands at spirit.required.spirit.app.chat.type.string.chatWho.
(function (root) {
  var OPTIONS = ['', 'me', 'them'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of \'\', me, them'; },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('the side a chat search keeps is one of \'\', me, them');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
