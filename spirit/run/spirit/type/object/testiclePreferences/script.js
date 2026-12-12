'use strict';
(function (root) {
  var MEMBERS = {
    interactive: 'spirit/type/boolean/script.js?',
    scriptJson: 'spirit/type/boolean/script.js?',
    labsHeld: 'spirit/type/boolean/script.js?',
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { interactive: true, scriptJson: false, labsHeld: false }; },
    ruleDescription: function () { return 'testicle\'s preferences: interactive, scriptJson and labsHeld, each a boolean, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('testicle\'s preferences are an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('testicle\'s preferences are checked by the spirit object, which is not loaded');
      var fault = sp.checkArgs('testiclePreferences', MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
