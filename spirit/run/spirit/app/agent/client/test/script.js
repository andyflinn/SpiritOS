'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const tableAt = function (D, p) { const s = String(p); const i = s.lastIndexOf('/'); const v = D.viewAt(s.slice(0, i)); return v ? v.branch(s.slice(i + 1)) : {}; };
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const HOME_KEY = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
const TABLES = ['model', 'persona'];

const W = {};
let n = 0;
const job = function (app, module, from) { W.D.takeJob({ id: 'j' + (++n), module: module || 'spirit.app.agent', data: {}, app: app }, from || HOME_KEY); };
const at = function (table, id) { return W.D.getPath('spirit.app.agent/' + table + '/' + id); };

test.run('loaded in a window beside the real data set, the agent branch\'s reads stand at its path, spirit.app.agent.client', 0.2, function () {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = { isBrowser: function () { return true; } };
  try {
    vm.createContext(win);
    W.D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
    PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': W.D });
    PAGE_LOAD.runAsPage(FILE, win);
  } catch (e) { return false; }
  const A = (((win.spirit || {}).app || {}).agent || {}).client;
  W.A = A && typeof A.row === 'function' ? A : null;
  return !!W.A || false;
}, test.limit.quick);
test.run('its tables are model and persona', 0.2, function () {
  if (!W.A) return false;
  return JSON.stringify(W.A.tables) === JSON.stringify(TABLES) || false;
}, test.limit.quick);

test.run('a row published with its table is merged into its table\'s branch under the node that served it', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'persona', row: { id: 'P1', label: 'Unsloth', url: 'http://x' } } });
  const r = at('persona', 'P1');
  return (!!r && r.label === 'Unsloth' && r.url === 'http://x') || false;
}, test.limit.quick);
test.run('a row published again is merged, not replaced, and keeps the fields it did not carry', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'persona', row: { id: 'P1', label: 'Unsloth Studio' } } });
  const r = at('persona', 'P1');
  return (!!r && r.label === 'Unsloth Studio' && r.url === 'http://x') || false;
}, test.limit.quick);
test.run('each of the two tables has its branch: a model and a persona are kept the same way', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'model', row: { id: 'M1', label: 'qwen' } } });
  job({ agent: { table: 'persona', row: { id: 'R1', label: 'critic' } } });
  return (at('model', 'M1') && at('persona', 'R1')) ? true : false;
}, test.limit.quick);
test.run('a row published as removed, by its table and id, is taken out of its branch', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'persona', id: 'R1', removed: true } });
  return at('persona', 'R1') === undefined || false;
}, test.limit.quick);
test.run('another table\'s rows write nothing', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'bundle', row: { id: 'B1' } } });
  return Object.keys(tableAt(W.D, 'spirit.app.agent/bundle')).length === 0 || false;
}, test.limit.quick);
test.run('another module\'s rows write nothing', 0.2, function () {
  if (!W.A) return false;
  job({ agent: { table: 'model', row: { id: 'M9' } } }, 'spirit.app.desk');
  return at('model', 'M9') === undefined || false;
}, test.limit.quick);
test.run('a row with no id writes nothing', 0.2, function () {
  if (!W.A) return false;
  const before = JSON.stringify(tableAt(W.D, 'spirit.app.agent/model'));
  job({ agent: { table: 'model', row: { label: 'nameless' } } });
  return JSON.stringify(tableAt(W.D, 'spirit.app.agent/model')) === before || false;
}, test.limit.quick);

test.run('the branch of a table is the table\'s whole path, spirit.app.agent/<table>', 0.2, function () {
  if (!W.A) return false;
  const wrong = TABLES.filter(function (t) { return W.A.branch(t) !== 'spirit.app.agent/' + t; });
  return wrong.length === 0 || false;
}, test.limit.quick);
test.run('the branch of a table the agent server does not have is the empty string', 0.2, function () {
  if (!W.A) return false;
  return W.A.branch('bundle') === '' || false;
}, test.limit.quick);
test.run('row, given a table and an id, answers the row', 0.2, function () {
  if (!W.A) return false;
  const r = W.A.row('persona', 'P1');
  return (!!r && r.label === 'Unsloth Studio') || false;
}, test.limit.quick);
test.run('row answers null for a row not kept, for no id, and for a table it does not have', 0.2, function () {
  if (!W.A) return false;
  return (W.A.row('persona', 'NOPE') === null && W.A.row('persona', '') === null && W.A.row('bundle', 'P1') === null) || false;
}, test.limit.quick);
test.run('each table is its own object with a watch, the branch implied by the object it is on', 0.2, function () {
  if (!W.A) return false;
  const bad = TABLES.filter(function (t) { return !W.A[t] || typeof W.A[t].watch !== 'function'; });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('a table\'s watch with a function is told the id and the row on every change of that table, and of no other', 0.2, function () {
  if (!W.A || !W.A.model) return false;
  const heard = [];
  const release = W.A.model.watch(function (id, row) { heard.push([id, row && row.label]); });
  job({ agent: { table: 'model', row: { id: 'M2', label: 'llama' } } });
  job({ agent: { table: 'persona', row: { id: 'J2', label: 'other table' } } });
  W.releaseAll = release; W.heardAll = heard;
  return (heard.length === 1 && heard[0][0] === 'M2' && heard[0][1] === 'llama') || false;
}, test.limit.quick);
test.run('a table\'s watch answers its release, and once released it is told nothing more', 0.2, function () {
  if (typeof W.releaseAll !== 'function') return false;
  W.releaseAll();
  job({ agent: { table: 'model', row: { id: 'M3', label: 'after' } } });
  return W.heardAll.length === 1 || false;
}, test.limit.quick);
test.run('a table\'s watch with an id and a function is told the row each time that row is written, and undefined once it is gone', 0.2, function () {
  if (!W.A || !W.A.persona) return false;
  const heard = [];
  W.releaseOne = W.A.persona.watch('P1', function (row) { heard.push(row === undefined ? 'gone' : row.label); });
  W.heardOne = heard;
  job({ agent: { table: 'persona', row: { id: 'P2', label: 'another row' } } });
  job({ agent: { table: 'persona', row: { id: 'P1', label: 'renamed' } } });
  job({ agent: { table: 'persona', id: 'P1', removed: true } });
  return JSON.stringify(heard) === JSON.stringify(['renamed', 'gone']) || false;
}, test.limit.quick);
test.run('a row\'s watch answers its release too', 0.2, function () {
  if (typeof W.releaseOne !== 'function') return false;
  W.releaseOne();
  job({ agent: { table: 'persona', row: { id: 'P1', label: 'back' } } });
  return W.heardOne.length === 2 || false;
}, test.limit.quick);
test.run('a table\'s watch with no id and no function watches nothing and answers a release that throws nothing', 0.2, function () {
  if (!W.A || !W.A.model) return false;
  const r = W.A.model.watch('');
  try { r(); } catch (e) { return false; }
  return typeof r === 'function' || false;
}, test.limit.quick);

test.run('in node, requiring the agent interface brings its client/script.js, its reads with row and branch', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const s = globalThis.spirit;
  try { await Promise.resolve(s.requireScript('spirit/app/agent/script.js')); } catch (e) { return false; }
  const A = s.app && s.app.agent && s.app.agent.client;
  return (!!A && typeof A.row === 'function' && typeof A.branch === 'function') || false;
}, test.limit.quick);
