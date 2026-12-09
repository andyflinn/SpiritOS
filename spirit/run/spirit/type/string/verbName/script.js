'use strict';
(function (root) {
  var MAX_BYTES = 1024;
  var NAME = /^spirit(\.[A-Za-z0-9_-]+){2,}$/;
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit.app.verb'; },
    ruleDescription: function () { return 'a verb by its whole name: spirit and at least two folders after it, with dots between'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a verb name is a string');
      if (new TextEncoder().encode(v).length > MAX_BYTES) no('a verb name is at most ' + MAX_BYTES + ' bytes');
      if (!NAME.test(v)) no('a verb name is spirit and at least two folders after it, with dots between, such as spirit.app.desk.chat.reply');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
