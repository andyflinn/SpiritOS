'use strict';
(function (root) {
  var MEMBERS = {
    name: 'spirit/type/string/file/script.js',
    hash: 'spirit/type/string/fileContent/script.js',
    size: 'spirit/type/number/integer/script.js',
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { name: 'spirit/script.js', hash: '', size: 0 }; },
    ruleDescription: function () { return 'a script file as it was loaded: name, hash and size in bytes, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('a script file is an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('a script file is checked by the spirit object, which is not loaded');
      var fault = sp.checkArgs('scriptFile', MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
