'use strict';
(function (root) {
  var MAX_BYTES = 260;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var WORD_TYPE = null;
  var wordAsked = root && root.spirit && typeof root.spirit.requireScript === 'function' ? root.spirit.requireScript('spirit/type/string/word/script.js') : null;
  if (wordAsked && typeof wordAsked.then === 'function') wordAsked.then(function (m) { WORD_TYPE = m; }, function () {  }); else WORD_TYPE = wordAsked;
  function word() {
    if (WORD_TYPE && typeof WORD_TYPE.isValid === 'function') return WORD_TYPE;
    var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null);
    var m = S ? S.requireScript('spirit/type/string/word/script.js') : null;
    if (m && typeof m.isValid === 'function') { WORD_TYPE = m; return m; }
    throw new Error('a route needs spirit.type.string.word, not loaded yet');
  }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit'; },
    ruleDescription: function () { return 'a route: words joined by dots, at most 260 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a route is a string');
      if (bytes(v) > MAX_BYTES) no('a route is at most ' + MAX_BYTES + ' bytes');
      var W = word();
      v.split('.').forEach(function (step) { W.isValid(step); });
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
