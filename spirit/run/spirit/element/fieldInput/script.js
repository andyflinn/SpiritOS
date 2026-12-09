'use strict';
(function (root) {
  var TYPES = {};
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
  function fits(value, type) {
    var v = String(value);
    if (bytes(v) > limitOf(type)) return false;
    if (String(type) === 'spirit/type/string/glyph/script.js' && v) { var T = typeOf(type); try { T && T.isValid(v); } catch (e) { return false; } }
    return true;
  }

  function attach(input, type) {
    if (!input || typeof input.addEventListener !== 'function') return input;
    var setMax = function () { var m = limitOf(type); if (isFinite(m)) input.maxLength = m; return isFinite(m); };
    if (!setMax()) load(type).then(setMax, function () {});
    input.addEventListener('beforeinput', function (e) {
      var kind = String((e && e.inputType) || '');
      if (kind.indexOf('insert') !== 0) return;
      var added = e.data != null ? String(e.data) : (e.dataTransfer && typeof e.dataTransfer.getData === 'function' ? e.dataTransfer.getData('text/plain') : '');
      if (kind === 'insertLineBreak' || kind === 'insertParagraph') added = '\n';
      var v = String(input.value || '');
      var start = typeof input.selectionStart === 'number' ? input.selectionStart : v.length;
      var end = typeof input.selectionEnd === 'number' ? input.selectionEnd : v.length;
      if (!fits(v.slice(0, start) + added + v.slice(end), type)) e.preventDefault();
    });
    return input;
  }

  module.exports = { fits: fits, attach: attach };
}(typeof window !== 'undefined' ? window : globalThis));
