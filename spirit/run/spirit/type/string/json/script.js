'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var L = null;
  var askedL = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/limits/script.js') : null;
  if (askedL && typeof askedL.then === 'function') askedL.then(function (m) { L = m; }, function () {  }); else L = askedL;
  function limit() {
    var at = L;
    return at && typeof at.PAYLOAD_MAX === 'number' ? at.PAYLOAD_MAX : 22528;
  }
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: limit(),
    defaultValue: function () { return '{}'; },
    ruleDescription: function () { return 'JSON in a string: it must parse, and fit in the node\'s payload limit'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('JSON in a string is a string');
      if (bytes(v) > T.MAX_BYTES) no('JSON in a string is at most ' + T.MAX_BYTES + ' bytes');
      try { JSON.parse(v); } catch (e) { no('JSON in a string must parse: ' + ((e && e.message) || 'it does not')); }
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
