'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/contact/client/script.js';
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  const D = win.spirit.client;
  const translators = [];
  const add = D.addTranslator;
  D.addTranslator = function (t) { translators.push(t); return add(t); };
  win.spirit.requireScript(SUBJECT);
  const X = win.spirit.contact && win.spirit.contact.client;
  return { win: win, D: D, X: X, translators: translators,
    job: function (job, from) { D.takeJob(job, from || SENDER); } };
}

let w = null;

test.run('in node, requiring spirit/contact/script.js brings the contact branch\'s client, at spirit.contact.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  let threw = null;
  try { await Promise.resolve(S.requireScript('spirit/contact/script.js')); } catch (e) { threw = e; }
  const X = S.contact && S.contact.client;
  return (!threw && !!X && typeof X === 'object') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its branch there', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X === 'object') || false;
}, test.limit.quick);

const k = function (n) { return 'MCowBQYDK2VwAyEA' + ('contactDataTest' + n).padEnd(43, 'A') + '='; };
const K1 = k(1), K2 = k(2), K3 = k(3), K4 = k(4);
const presence = function (table) { return { id: 'spirit.contact', data: { presence: table } }; };

test.run('the presence table sets each key\'s present', 0.2, function () {
  if (!w) return false;
  const t = {}; t[K1] = { present: true }; t[K2] = { present: false };
  w.job(presence(t));
  return (w.X.contact(K1).present === true && w.X.contact(K2).present === false) || false;
}, test.limit.quick);
test.run('a key the presence table drops goes back to not known', 0.2, function () {
  if (!w) return false;
  const t = {}; t[K2] = { present: true };
  w.job(presence(t));
  const r = w.X.contact(K1);
  return (!!r && r.present === undefined && w.X.contact(K2).present === true) || false;
}, test.limit.quick);
test.run('a search hit the network found is seated as a row', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.contact', data: { item: { key: K3, label: JSON.stringify({ name: 'Carol', relay: true }) } } });
  const r = w.X.contact(K3);
  return (!!r && r.name === 'Carol' && r.relay === true) || false;
}, test.limit.quick);
test.run('a row of the one table is merged in by its public key', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K3, keep: true } } });
  const r = w.X.contact(K3);
  return (!!r && r.keep === true && r.name === 'Carol' && r.publicKey === K3) || false;
}, test.limit.quick);
test.run('a row gone is let go', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K4, keep: true } } });
  const had = !!w.X.contact(K4);
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K4, gone: true } } });
  return (had && w.X.contact(K4) === null) || false;
}, test.limit.quick);
test.run('a contact renamed takes the caption as its name', 0.2, function () {
  if (!w) return false;
  w.D.takeRename({ key: K1, caption: 'Bobby' }, SENDER);
  return (w.X.contact(K1) || {}).name === 'Bobby' || false;
}, test.limit.quick);
test.run('a job of another id keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.fs', data: { row: { publicKey: K4, keep: true } } });
  return w.X.contact(K4) === null || false;
}, test.limit.quick);
test.run('contacts answers every contact kept, and contact of no key answers null', 0.2, function () {
  if (!w) return false;
  return (same(Object.keys(w.X.contacts()).sort(), [K1, K2, K3].sort()) && w.X.contact('') === null) || false;
}, test.limit.quick);
test.run('watch hears each change by the contact\'s key, undefined once gone, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch(function (key, r) { heard.push([key, r ? r.myLabel : r]); });
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K2, myLabel: 'Dee' } } });
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K2, gone: true } } });
  off();
  w.job({ id: 'spirit.contact', data: { row: { publicKey: K4, keep: true } } });
  return same(heard, [[K2, 'Dee'], [K2, undefined]]) || false;
}, test.limit.quick);
test.run('branch is the contacts\' whole path, spirit.contact/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.contact/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);
