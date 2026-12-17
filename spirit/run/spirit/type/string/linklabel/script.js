'use strict';
(function (root) {
  var MAX_BYTES = 64;
  function no(why) { throw new Error(why); }
  var LABEL_TYPE = null;
  var labelAsked = root && root.spirit && typeof root.spirit.requireScript === 'function' ? root.spirit.requireScript('spirit/type/string/label/script.js') : null;
  if (labelAsked && typeof labelAsked.then === 'function') labelAsked.then(function (m) { LABEL_TYPE = m; }, function () {  }); else LABEL_TYPE = labelAsked;
  function label() {
    if (LABEL_TYPE && typeof LABEL_TYPE.isValid === 'function') return LABEL_TYPE;
    var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null);
    var m = S ? S.requireScript('spirit/type/string/label/script.js') : null;
    if (m && typeof m.isValid === 'function') { LABEL_TYPE = m; return m; }
    throw new Error('a link label needs spirit.type.string.label, not loaded yet');
  }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'the intro'; },
    ruleDescription: function () { return 'a link label: a label with no curly brace, so the first closing brace ends the tag; at most 64 bytes'; },
    isValid: function (v) {
      label().isValid(v);
      if (v.indexOf('{') !== -1 || v.indexOf('}') !== -1) no('a link label holds no curly brace');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
