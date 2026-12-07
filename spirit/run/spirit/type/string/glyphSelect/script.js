'use strict';
// spirit/run/spirit/type/string/glyphSelect/script.js
// THE TYPE spirit.type.string.glyphSelect (goal/G49.37, by the rule of goal/G48.4; Andy: "<type>Select.js requires <type>.js, when validating
// <type>Select.js FIRST checks for \"\", and returns true if the value is \"\", it otherwise it lets <type>.js handle the
// check"): a glyph that may be left empty, as an app's icon argument, "" for its default (Andy: "agreed as long as no empty label is persisted, anywhere."), else a glyph as spirit.type.string.glyph is. The same file on the node and on a
// page: on the node it is this module, on a page it stands at spirit.type.string.glyphSelect.
// On the node the spirit object first, as every file of the tree takes it (the general rules).
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  // spirit.type.string.glyph, through spirit.requireScript: on the node its module at once, on a page what the spirit object
  // holds.
  // A test on the node may stand a bare window with no spirit on it: the spirit object is then globalThis's (goal/G49.55: such a test's reports failed 'not loaded yet' and were lost, a week of stale reds).
  var S0 = (root && root.spirit) || (typeof globalThis !== 'undefined' ? globalThis.spirit : undefined);
  // Kept from what spirit.requireScript hands back (goal/G49.9): on the node its module at once, on a page once it is loaded.
  var DESC = null;
  var asked = S0 && typeof S0.requireScript === 'function' ? S0.requireScript('spirit/type/string/glyph/script.js') : null;
  if (asked && typeof asked.then === 'function') asked.then(function (m) { DESC = m; }, function () { /* not loaded: no base type */ }); else DESC = asked;
  function baseType() { return DESC && typeof DESC.isValid === 'function' ? DESC : null; }
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return ''; },
    ruleDescription: function () { var D = baseType(); return 'empty for the default, else ' + (D ? D.ruleDescription() : 'a glyph'); },
    isValid: function (v) {
      if (v === '') return true;
      var D = baseType();
      if (!D) no('a glyph select needs spirit.type.string.glyph, not loaded yet');
      return D.isValid(v);
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
