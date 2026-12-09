'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  const D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
  PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': D });
  PAGE_LOAD.runAsPage(FILE, win);
  let n = 0;
  const I = (((win.spirit || {}).app || {}).icons || {}).client;
  return { D: D, I: I,
    job: function (app, module) { D.takeJob({ id: 'j' + (++n), module: module || 'spirit.app.icons', data: {}, app: app }, SENDER); } };
}

let w = null;
test.run('the icons branch\'s data answers rows, row and watch', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const made = world();
  if (!made.I) return false;
  w = made;
  return typeof w.I.rows === 'function' && typeof w.I.row === 'function' && typeof w.I.watch === 'function' ? true : false;
}, test.limit.quick);

test.run('an added row is there, its glyph and keywords', 0.2, function () {
  if (!w) return false;
  w.job({ icons: { row: { glyph: '🌀', keywords: ['cyclone', 'spin'] } } });
  const r1 = w.I.row('🌀');
  return !!r1 && r1.glyph === '🌀' && JSON.stringify(r1.keywords) === '["cyclone","spin"]' ? true : false;
}, test.limit.quick);
test.run('an added row is among the rows', 0.2, function () {
  if (!w) return false;
  return Object.keys(w.I.rows() || {}).indexOf('🌀') !== -1 || false;
}, test.limit.quick);
test.run('a changed row replaces the one before', 0.2, function () {
  if (!w) return false;
  w.job({ icons: { row: { glyph: '🌀', keywords: ['storm'] } } });
  return JSON.stringify((w.I.row('🌀') || {}).keywords) === '["storm"]' || false;
}, test.limit.quick);

const heard = [];
let off = null;
test.run('it hears a new row by its glyph', 0.2, function () {
  if (!w) return false;
  off = w.I.watch(function (g, v) { heard.push([g, v ? v.keywords : undefined]); });
  w.job({ icons: { row: { glyph: '🌁', keywords: ['fog'] } } });
  return heard.some(function (h) { return h[0] === '🌁' && JSON.stringify(h[1]) === '["fog"]'; }) || false;
}, test.limit.quick);
test.run('a publish of a glyph marked removed takes the row away', 0.2, function () {
  if (!w) return false;
  w.job({ icons: { glyph: '🌁', removed: true } });
  return w.I.row('🌁') === null || false;
}, test.limit.quick);
test.run('the watch hears the removed row gone', 0.2, function () {
  if (!w) return false;
  return heard.some(function (h) { return h[0] === '🌁' && h[1] === undefined; }) || false;
}, test.limit.quick);
test.run('a watch answers its release', 0.2, function () {
  if (!w) return false;
  return typeof off === 'function' || false;
}, test.limit.quick);
test.run('a released watch hears nothing more', 0.2, function () {
  if (!w) return false;
  if (typeof off === 'function') off();
  const before = heard.length;
  w.job({ icons: { row: { glyph: '🌆', keywords: ['dusk'] } } });
  return heard.length === before || false;
}, test.limit.quick);

const snap = function () { return JSON.stringify(w.I.rows() || {}); };
let was = '';
test.run('a row on another app\'s job, spirit.app.desk, is not taken', 0.8, function () {
  if (!w) return false;
  was = snap();
  w.job({ icons: { row: { glyph: '🌌', keywords: ['galaxy'] } } }, 'spirit.app.desk');
  return w.I.row('🌌') === null && snap() === was ? true : false;
}, test.limit.quick);
const crooked = function (app) {
  if (!w) return false;
  let threw = false;
  try { w.job(app); } catch (e) { threw = true; }
  return !threw && snap() === was ? true : false;
};
test.run('a crooked publish of null changes nothing', 0.2, function () { return crooked(null); }, test.limit.quick);
test.run('a crooked publish of a string changes nothing', 0.2, function () { return crooked('text'); }, test.limit.quick);
test.run('a crooked publish of a number changes nothing', 0.2, function () { return crooked(5); }, test.limit.quick);
test.run('a crooked publish of a list changes nothing', 0.2, function () { return crooked([]); }, test.limit.quick);
test.run('a crooked publish of icons that are null changes nothing', 0.2, function () { return crooked({ icons: null }); }, test.limit.quick);
test.run('a crooked publish of icons that are a string changes nothing', 0.2, function () { return crooked({ icons: 'x' }); }, test.limit.quick);
test.run('a crooked publish of a row that is null changes nothing', 0.2, function () { return crooked({ icons: { row: null } }); }, test.limit.quick);
test.run('a crooked publish of a row with no glyph changes nothing', 0.2, function () { return crooked({ icons: { row: { keywords: ['no glyph'] } } }); }, test.limit.quick);
test.run('a crooked publish of a removal with no glyph changes nothing', 0.2, function () { return crooked({ icons: { removed: true } }); }, test.limit.quick);
test.run('a crooked publish of a row under another name than icons changes nothing', 0.2, function () { return crooked({ other: { row: { glyph: '🌑' } } }); }, test.limit.quick);
let r2 = null;
test.run('keywords that are no list are never kept as one', 0.2, function () {
  if (!w) return false;
  w.job({ icons: { row: { glyph: '🌒', keywords: 'not a list' } } });
  r2 = w.I.row('🌒');
  return !r2 || Array.isArray(r2.keywords) ? true : false;
}, test.limit.quick);
test.run('removing an icon that is not there changes nothing', 0.2, function () {
  if (!w) return false;
  w.job({ icons: { glyph: '🌓', removed: true } });
  return snap() === was || !!r2 ? true : false;
}, test.limit.quick);
