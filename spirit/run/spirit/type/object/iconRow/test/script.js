'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/iconRow/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };

test.run('spirit/type/object/iconRow/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
const GLYPH = LOADER.requireScript('spirit/type/string/glyph/script.js');
const ok = function () { return { glyph: GLYPH.defaultValue(), keywords: ['sun', 'sky'] }; };
const with_ = function (k, v) { const r = ok(); r[k] = v; return r; };
const without = function (k) { const r = ok(); delete r[k]; return r; };

test.run('its defaultValue passes its own isValid', 0.2, function () {
  if (!T) return false;
  return valid(T.defaultValue()) || false;
}, test.limit.quick);
test.run('its defaultValue holds a glyph its type takes and a list of keywords', 0.2, function () {
  if (!T) return false;
  const d = T.defaultValue();
  return (valid(d) && Array.isArray(d.keywords) && (function () { try { return GLYPH.isValid(d.glyph) === true; } catch (e) { return false; } }())) || false;
}, test.limit.quick);
test.run('a glyph and its keywords pass', 0.2, function () {
  if (!T) return false;
  return valid(ok()) || false;
}, test.limit.quick);
test.run('a glyph with no keywords passes: an empty list is a list', 0.2, function () {
  if (!T) return false;
  return valid(with_('keywords', [])) || false;
}, test.limit.quick);
test.run('a glyph the glyph type refuses is refused', 0.2, function () {
  if (!T) return false;
  return (throws(with_('glyph', 'ab')) && throws(with_('glyph', ''))) || false;
}, test.limit.quick);
test.run('a row with no glyph is refused', 0.2, function () {
  if (!T) return false;
  return throws(without('glyph')) || false;
}, test.limit.quick);
test.run('keywords that are no list are refused, and so is a row with none', 0.2, function () {
  if (!T) return false;
  return (throws(with_('keywords', 'sun')) && throws(without('keywords'))) || false;
}, test.limit.quick);
test.run('a keyword that is no word is refused: empty, blank, or not a string', 0.2, function () {
  if (!T) return false;
  return (throws(with_('keywords', [''])) && throws(with_('keywords', ['  '])) && throws(with_('keywords', [7]))) || false;
}, test.limit.quick);
test.run('a field it does not name is refused', 0.2, function () {
  if (!T) return false;
  return throws(with_('label', 'x')) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws([]) && throws('☀')) || false;
}, test.limit.quick);
test.run('every row of the system set, spirit/iconSet.json, is an icon row', 0.2, function () {
  if (!T) return false;
  let set = null; try { set = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'iconSet.json'), 'utf8')); } catch (e) { return false; }
  const glyphs = Object.keys(set || {});
  return (glyphs.length > 0 && glyphs.every(function (g) { return valid({ glyph: g, keywords: set[g] }); })) || false;
}, test.limit.quick);

const SOURCE = fs.readFileSync(FILE, 'utf8');
test.run('it holds its members under the one name members: glyph by the glyph type, keywords a list of one description', 0.2, function () {
  if (!T) return false;
  const m = T.members;
  return (!!m && typeof m === 'object' && m.glyph === 'spirit/type/string/glyph/script.js' && Array.isArray(m.keywords) && m.keywords.length === 1 && typeof m.keywords[0] === 'string' && Object.keys(m).length === 2) || false;
}, test.limit.quick);
test.run('it holds no FIELDS, the shape being its members', 0.2, function () { return (!!T && !('FIELDS' in T)) || false; }, test.limit.quick);
test.run('its keywords are not checked by hand any more: the list and each word are judged by its members', 0.2, function () {
  return (!/isArray\(v\.keywords\)/.test(SOURCE) && !/keywords\.forEach/.test(SOURCE)) || false;
}, test.limit.quick);
test.run('a keyword that is a number, empty or blank is still refused, as before', 0.2, function () {
  if (!T) return false;
  return [with_('keywords', [7]), with_('keywords', ['']), with_('keywords', ['  ']), with_('keywords', 'sun')].every(throws) || false;
}, test.limit.quick);
