'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js","api":"spirit/type/string/fileSelect/script.js","provider":"spirit/type/string/IDNew/script.js","icon":"spirit/type/string/glyph/script.js","label":"spirit/type/string/label/script.js","default":"spirit/type/boolean/script.js","settings":"spirit/type/object/textMap/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","api":"","provider":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","icon":"?","label":"new","default":false,"settings":{}}; },
    ruleDescription: function () { return "one pairing of an api and a provider"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a offerRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a offerRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("offerRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
