'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/fieldInput/script.js';
const FILE = path.join(RUN, SUBJECT);


let F = null, required = [], made = 0;

function input(value) {
  const heard = {};
  const el = { value: value, selectionStart: value.length, selectionEnd: value.length,
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); } };
  el.type = function (inputType, data, dataTransfer) {
    let refused = false;
    const e = { inputType: inputType, data: data === undefined ? null : data, dataTransfer: dataTransfer || null, preventDefault: function () { refused = true; } };
    (heard.beforeinput || []).forEach(function (fn) { fn(e); });
    return refused;
  };
  el.heard = heard;
  return el;
}

test.run('fieldInput runs on a window of its own', 0.2, async function () {
  const win = { TextEncoder: TextEncoder, Array: Array, JSON: JSON, String: String, Infinity: Infinity,
    document: { createElement: function () { made += 1; return {}; } } };
  win.window = win;
  win.globalThis = win;
  win.spirit = { requireScript: function () { return Promise.resolve(); } };
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win,
    real: function (p) { return p === SUBJECT || (p.indexOf('spirit/type/') === 0 && /\.js$/.test(p)); } });
  const pageRequire = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { required.push(p); return pageRequire(p); };
  win.spirit.requireScript(SUBJECT);
  F = (win.spirit.element || {}).fieldInput;
  if (F && typeof F.fits === 'function') {
    ['spirit/type/string/label/script.js', 'spirit/type/string/description/script.js', 'spirit/type/string/paragraph/script.js', 'spirit/type/string/glyph/script.js', 'spirit/type/string/email/script.js'].forEach(function (t) { F.fits('', t); });
    for (let i = 0; i < 5; i++) await new Promise(function (r) { setImmediate(r); });
  }
  return (!!F && typeof F.fits === 'function' && typeof F.attach === 'function') || false;
}, test.limit.quick);
test.run('it loads the type it holds a field to itself: spirit/type/string/label/script.js, by the path it is handed', 0.2, function () {
  if (!F) return false;
  F.fits('a', 'spirit/type/string/label/script.js');
  return required.indexOf('spirit/type/string/label/script.js') !== -1 || false;
}, test.limit.quick);

test.run('fits counts bytes, never characters: a name of 64 bytes fits, 65 does not', 0.2, function () {
  if (!F) return false;
  const got = [F.fits('a'.repeat(64), 'spirit/type/string/label/script.js'), F.fits('a'.repeat(65), 'spirit/type/string/label/script.js'), F.fits('é'.repeat(32), 'spirit/type/string/label/script.js'), F.fits('é'.repeat(33), 'spirit/type/string/label/script.js')];
  return JSON.stringify(got) === JSON.stringify([true, false, true, false]) || false;
}, test.limit.quick);
test.run('fits holds each type to its limit: description 128, paragraph 2048 bytes', 0.2, function () {
  if (!F) return false;
  const bad = [['spirit/type/string/description/script.js', 128], ['spirit/type/string/paragraph/script.js', 2048]].filter(function (p) {
    return !(F.fits('x'.repeat(p[1]), p[0]) && !F.fits('x'.repeat(p[1] + 1), p[0]));
  });
  return !bad.length || false;
}, test.limit.quick);
test.run('fits takes one glyph of at most 32 bytes for the glyph type, never two', 0.2, function () {
  if (!F) return false;
  const got = [F.fits('🙂', 'spirit/type/string/glyph/script.js'), F.fits('👩‍👩‍👧‍👦', 'spirit/type/string/glyph/script.js'), F.fits('ab', 'spirit/type/string/glyph/script.js'), F.fits('🙂🙂', 'spirit/type/string/glyph/script.js')];
  return JSON.stringify(got) === JSON.stringify([true, true, false, false]) || false;
}, test.limit.quick);

let full = null;
test.run('attach answers the input it is given', 0.2, function () {
  if (!F) return false;
  full = input('a'.repeat(64));
  return F.attach(full, 'spirit/type/string/label/script.js') === full || false;
}, test.limit.quick);
test.run('a keystroke that would take the text past its limit is refused before it lands', 0.2, function () {
  if (!full) return false;
  return full.type('insertText', 'b') === true || false;
}, test.limit.quick);
test.run('a keystroke within the limit is taken', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('a'.repeat(63)), 'spirit/type/string/label/script.js');
  return i.type('insertText', 'b') === false || false;
}, test.limit.quick);
test.run('a keystroke of a character of two bytes is refused with one byte left', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('a'.repeat(63)), 'spirit/type/string/label/script.js');
  return i.type('insertText', 'é') === true || false;
}, test.limit.quick);
test.run('a paste that would take the text past its limit is refused', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('a'.repeat(60)), 'spirit/type/string/label/script.js');
  const paste = { getData: function (t) { return t === 'text/plain' ? 'pasted' : ''; } };
  const small = F.attach(input('a'.repeat(50)), 'spirit/type/string/label/script.js');
  return (i.type('insertFromPaste', null, paste) === true && small.type('insertFromPaste', null, paste) === false) || false;
}, test.limit.quick);
test.run('a line break counts as the byte it adds', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('x'.repeat(2048)), 'spirit/type/string/paragraph/script.js');
  return i.type('insertLineBreak', null) === true || false;
}, test.limit.quick);
test.run('typing over a selection counts what it replaces', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('a'.repeat(64)), 'spirit/type/string/label/script.js');
  i.selectionStart = 10; i.selectionEnd = 12;
  return i.type('insertText', 'bb') === false || false;
}, test.limit.quick);
test.run('deleting always works, even past the limit', 0.2, function () {
  if (!F) return false;
  const i = F.attach(input('a'.repeat(100)), 'spirit/type/string/label/script.js');
  return (i.type('deleteContentBackward') === false && i.type('deleteByCut') === false) || false;
}, test.limit.quick);
test.run('it never says how far past the limit: a refusal leaves the text as it was and draws nothing', 0.2, function () {
  if (!full) return false;
  full.type('insertText', 'bbbb');
  const keys = Object.keys(full).sort();
  return (full.value === 'a'.repeat(64) && made === 0 && JSON.stringify(keys) === JSON.stringify(['addEventListener', 'heard', 'maxLength', 'selectionEnd', 'selectionStart', 'type', 'value'])) || false;
}, test.limit.quick);
test.run('attach sets the input\'s maxlength to its rule\'s bytes: name 64, description 128, paragraph 2048, glyph 32', 0.4, function () {
  if (!F) return false;
  const got = ['spirit/type/string/label/script.js', 'spirit/type/string/description/script.js', 'spirit/type/string/paragraph/script.js', 'spirit/type/string/glyph/script.js'].map(function (r) { return F.attach(input(''), r).maxLength; });
  return JSON.stringify(got) === JSON.stringify([64, 128, 2048, 32]) || false;
}, test.limit.quick);
test.run('the email rule is fieldRules\' 254 bytes: 254 fit, 255 do not, and attach sets maxlength 254', 0.4, function () {
  if (!F) return false;
  const got = [F.fits('a'.repeat(254), 'spirit/type/string/email/script.js'), F.fits('a'.repeat(255), 'spirit/type/string/email/script.js'), F.attach(input(''), 'spirit/type/string/email/script.js').maxLength];
  return JSON.stringify(got) === JSON.stringify([true, false, 254]) || false;
}, test.limit.quick);
test.run('a rule it does not know sets no maxlength', 0.4, function () {
  if (!F) return false;
  const i = F.attach(input(''), 'zzNoSuchRule');
  return !('maxLength' in i) || false;
}, test.limit.quick);
test.run('attach of no input answers it, untouched', 0.2, function () {
  if (!F) return false;
  return (F.attach(null, 'spirit/type/string/label/script.js') === null && F.attach(undefined, 'spirit/type/string/label/script.js') === undefined) || false;
}, test.limit.quick);
