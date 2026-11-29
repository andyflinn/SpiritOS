'use strict';
// spirit/run/spirit/element/fieldInput/script.js
// AN INPUT STOPS AT ITS LIMIT (goal/G32.2; Andy: "field rules is already badly applied in the UI, the input tell you how
// man characters you typed in excess of the limit instead of simply refusing to take more characters."), ITS LIMIT ITS
// TYPE'S (goal/G48.4, box v22: "ever input field in every element must validate the input with the new type checks."): a
// field names its type by its file's full path, spirit/type/string/label/script.js, and the limit is that type file's MAX_BYTES, counted in bytes
// as the type counts them, never characters. attach(input, type) refuses a keystroke or a paste that would take the text past
// it, before it lands; deleting always works. It never says how far past the limit the text went: it simply does not get
// there. A glyph's field also holds to one character, as spirit.type.string.glyph's isValid does.
//
//   spirit.required.spirit.element.fieldInput.fits(value, type) -> true when the type's limit takes it
//   spirit.required.spirit.element.fieldInput.attach(input, type) -> the input, its maxlength the type's bytes and the bytes
//                                                     held as typed; type: a spirit/type/<...>/script.js path
(function (root) {
  // A TYPE IS ITS FILE'S FULL PATH, spirit/type/string/label/script.js (goal/G49.13; Andy: "FIX THE FUCKING DYNAMICALLY CREATED
  // spirit/type/* SHIT"), loaded through spirit.requireScript (rule/26) as it is and kept as it hands it back (goal/G49.9), by
  // that path; never made from a name.
  var TYPES = {};
  // OR IN AN APP'S OWN TYPE TREE (goal/G49.30; Andy: "the new rules implicitly widen where types may (must) live"): a
  // non-intrinsic app keeps its own types in <app>/type/, spirit/app/agent/type/string/secret/script.js.
  function fileOf(type) { return /^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(String(type)) ? String(type) : ''; }
  function typeOf(type) {
    var at = TYPES[String(type)];
    return at && typeof at.isValid === 'function' ? at : null;
  }
  function load(type) {
    var f = fileOf(type);
    return f && root.spirit && typeof root.spirit.requireScript === 'function' ? Promise.resolve(root.spirit.requireScript(f)).then(function (T) { TYPES[String(type)] = T; return T; }) : Promise.resolve();
  }
  function bytes(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(s)).length;
    return unescape(encodeURIComponent(String(s))).length;
  }
  function limitOf(type) {
    if (!typeOf(type)) load(type);
    var T = typeOf(type);
    return T && typeof T.MAX_BYTES === 'number' ? T.MAX_BYTES : Infinity;
  }
  // A glyph's field takes one character: what its type refuses for more than one is refused while typing too.
  function fits(value, type) {
    var v = String(value);
    if (bytes(v) > limitOf(type)) return false;
    if (String(type) === 'spirit/type/string/glyph/script.js' && v) { var T = typeOf(type); try { T && T.isValid(v); } catch (e) { return false; } }
    return true;
  }

  function attach(input, type) {
    if (!input || typeof input.addEventListener !== 'function') return input;
    // ITS maxlength, THE TYPE'S BYTES (goal/G47.1, the box: "every INPUT field must be checked for a length constraint", "a
    // maxlength on the input DOES count as its length constraint"): a character is at least one byte, so the type's bytes
    // are a ceiling on its characters; the bytes themselves are held below, as they are typed. Set once the type is in.
    var setMax = function () { var m = limitOf(type); if (isFinite(m)) input.maxLength = m; return isFinite(m); };
    if (!setMax()) load(type).then(setMax, function () {});
    input.addEventListener('beforeinput', function (e) {
      var kind = String((e && e.inputType) || '');
      if (kind.indexOf('insert') !== 0) return;   // a deletion always passes
      var added = e.data != null ? String(e.data) : (e.dataTransfer && typeof e.dataTransfer.getData === 'function' ? e.dataTransfer.getData('text/plain') : '');
      if (kind === 'insertLineBreak' || kind === 'insertParagraph') added = '\n';
      var v = String(input.value || '');
      var start = typeof input.selectionStart === 'number' ? input.selectionStart : v.length;
      var end = typeof input.selectionEnd === 'number' ? input.selectionEnd : v.length;
      if (!fits(v.slice(0, start) + added + v.slice(end), type)) e.preventDefault();
    });
    return input;
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { fits: fits, attach: attach };
}(typeof window !== 'undefined' ? window : globalThis));
