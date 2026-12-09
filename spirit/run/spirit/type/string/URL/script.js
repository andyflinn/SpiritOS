'use strict';
(function (root) {
  var MAX_BYTES = 1024;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () {
      var L = root && root.location;
      if (L && /^https?:\/\//.test(String(L.href || ''))) return String(L.href);
      var N = root && root.spirit && root.spirit.nodeFacts;
      return N && Number(N.port) > 0 ? 'http://127.0.0.1:' + Number(N.port) : 'http://127.0.0.1';
    },
    ruleDescription: function () { return 'a URL: http:// or https://, no spaces, at most 1024 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a URL is a string');
      if (!/^https?:\/\/[^\s]+$/.test(v)) no('a URL starts with http:// or https:// and has no spaces');
      if (bytes(v) > MAX_BYTES) no('a URL is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
