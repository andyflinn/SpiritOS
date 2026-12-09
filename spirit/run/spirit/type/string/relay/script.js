'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var S0 = root && root.spirit;
  var loaded = { IDNew: null, URL: null };
  function keep(name, asked) {
    if (asked && typeof asked.then === 'function') asked.then(function (m) { loaded[name] = m; }, function () {  }); else loaded[name] = asked;
  }
  if (S0 && typeof S0.requireScript === 'function') {
    keep('IDNew', S0.requireScript('spirit/type/string/IDNew/script.js'));
    keep('URL', S0.requireScript('spirit/type/string/URL/script.js'));
  }
  function typeOf(name) { return loaded[name] && typeof loaded[name].isValid === 'function' ? loaded[name] : null; }
  function takes(T, v) { try { return !!T && T.isValid(v) === true; } catch (e) { return false; } }
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { var U = typeOf('URL'); return U ? U.defaultValue() : ''; },
    ruleDescription: function () { return 'a relay: its ID, or its http or https address'; },
    isValid: function (v) {
      var I = typeOf('IDNew');
      var U = typeOf('URL');
      if (!I || !U) no('a relay needs spirit.type.string.IDNew and spirit.type.string.URL, not loaded yet');
      if (takes(I, v) || takes(U, v)) return true;
      no('a relay is its ID or its http or https address');
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
