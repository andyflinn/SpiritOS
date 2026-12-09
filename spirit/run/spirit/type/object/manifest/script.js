'use strict';
(function (root) {
  var MEMBERS = {
    icon: 'spirit/type/string/glyph/script.js',
    label: 'spirit/type/string/label/script.js',
    intrinsic: 'spirit/type/boolean/script.js',
    remote: 'spirit/type/boolean/script.js?',
    runArguments: 'spirit/type/boolean/script.js?',
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { icon: '?', label: 'app', intrinsic: false }; },
    ruleDescription: function () { return 'an app\'s manifest: icon a glyph, label a label, intrinsic a boolean, remote and runArguments optional booleans, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('a manifest is an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('a manifest is checked by the spirit object, which is not loaded');
      var fault = sp.checkArgs('manifest', MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
