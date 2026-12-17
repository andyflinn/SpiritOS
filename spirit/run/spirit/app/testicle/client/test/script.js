'use strict';


const S = require('../../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const PAGE_LOAD = S.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const TABLES = ['script', 'suite', 'testicle'];

const W = {};
let n = 0;
const job = function (app, module) { W.D.takeJob({ id: 'j' + (++n), module: module || 'spirit.app.testicle', data: {}, app: app }); };
const BRANCH = 'spirit.app.testicle';
const at = function (table, key) { return W.D.getPath(BRANCH + '/' + table + '/' + key); };
const snapshot = function () { return JSON.stringify(TABLES.map(function (t) { return W.D.getPath(BRANCH + '/' + t); })); };
const suiteRow = function (script, suite, more) { return Object.assign({ key: script + '|' + suite, script: script, suite: suite, test: false, status: 'green', deleted: false, outcome: 'green', changed: 1 }, more || {}); };

test.run('in a window, beside the real store, it stands at its path, spirit.app.testicle.client', 0.2, async function () {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = { isBrowser: function () { return true; } };
  try {
    vm.createContext(win);
    const REAL = ['spirit/element/testicleWords/script.js', 'spirit/listLimiter/script.js', 'spirit/limits/script.js'];
    PAGE_LOAD.pageSpirit(win.spirit, {}, { real: REAL, window: win });
    W.D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
    PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': W.D }, { real: REAL, window: win });
    PAGE_LOAD.runAsPage(FILE, win);
  } catch (e) { return false; }
  for (let i = 0; i < 5; i++) await new Promise(function (r) { setImmediate(r); });
  const T = (((win.spirit || {}).app || {}).testicle || {}).client;
  W.T = T && typeof T.keep === 'function' ? T : null;
  return !!W.T || false;
}, test.limit.quick);
test.run('its tables are script, suite and testicle', 0.2, function () {
  if (!W.T) return false;
  return JSON.stringify(W.T.tables) === JSON.stringify(TABLES) || false;
}, test.limit.quick);
test.run("the branch of a table is the table's whole path, spirit.app.testicle/<table>, and the empty string for any other", 0.2, function () {
  if (!W.T) return false;
  const wrong = TABLES.filter(function (t) { return W.T.branch(t) !== BRANCH + '/' + t; });
  return (wrong.length === 0 && W.T.branch('monitor') === '') || false;
}, test.limit.quick);
test.run('before the stream has said anything, the monitor\'s get answers an empty object', 0.2, function () {
  if (!W.T || !W.T.monitor) return false;
  return JSON.stringify(W.T.monitor.get()) === '{}' || false;
}, test.limit.quick);

test.run('a script row published is kept at script/<its name>', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'script', row: { name: 'spirit/seal/script.js', hash: 'h1', deleted: false, changed: 5 } } });
  const r = at('script', 'spirit/seal/script.js');
  return (!!r && r.hash === 'h1') || false;
}, test.limit.quick);
test.run('a suite row is kept at suite/<its key>, or script|suite when it carries no key', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'suite', row: suiteRow('spirit/seal/script.js', 'spirit/seal/test/script.js') } });
  const keyless = suiteRow('spirit/router/script.js', 'spirit/router/test/script.js'); delete keyless.key;
  job({ testicle: { table: 'suite', row: keyless } });
  return (!!at('suite', 'spirit/seal/script.js|spirit/seal/test/script.js') && !!at('suite', 'spirit/router/script.js|spirit/router/test/script.js')) || false;
}, test.limit.quick);
test.run('a test row is kept with scriptName, the script named by its folder, and suiteName, the suite by the folder it tests', 0.2, function () {
  if (!W.T) return false;
  const key = 'spirit/seal/script.js|spirit/seal/test/script.js|it seals|1';
  job({ testicle: { table: 'testicle', row: { key: key, id: 1, script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'it seals', current: true, verified: true, severity: 0.2 } } });
  const r = at('testicle', key);
  return (!!r && r.scriptName === 'seal' && r.suiteName === 'seal' && r.test === 'it seals') || false;
}, test.limit.quick);
test.run('a row published again is merged: the fields it did not carry stay', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'script', row: { name: 'spirit/seal/script.js', changed: 6 } } });
  const r = at('script', 'spirit/seal/script.js');
  return (!!r && r.hash === 'h1' && r.changed === 6) || false;
}, test.limit.quick);
test.run('another module\'s rows, another table\'s, and a row with no key write nothing', 0.2, function () {
  if (!W.T) return false;
  const before = snapshot();
  job({ testicle: { table: 'script', row: { name: 'spirit/x.js' } } }, 'spirit.app.desk');
  job({ testicle: { table: 'bundle', row: { name: 'b' } } });
  job({ testicle: { table: 'script', row: { hash: 'nameless' } } });
  const after = snapshot();
  return after === before || false;
}, test.limit.quick);

test.run('a suite row with its script makes the suite\'s own row, keyed |<suite>, with no script', 0.2, function () {
  if (!W.T) return false;
  const r = at('suite', '|spirit/seal/test/script.js');
  return (!!r && r.script === '' && r.suite === 'spirit/seal/test/script.js' && r.key === '|spirit/seal/test/script.js') || false;
}, test.limit.quick);
test.run('every suite\'s row is green when all its rows are green', 0.2, function () {
  if (!W.T) return false;
  const r = at('suite', '|spirit/seal/test/script.js');
  return (!!r && r.outcome === 'green' && r.status === 'green' && r.test === false) || false;
}, test.limit.quick);
test.run('a suite\'s own row is red, and still red, when any of its rows is red', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'suite', row: suiteRow('spirit/other.js', 'spirit/seal/test/script.js', { outcome: 'red', status: 'still red', changed: 9 }) } });
  const r = at('suite', '|spirit/seal/test/script.js');
  return (!!r && r.outcome === 'red' && r.status === 'still red' && r.changed === 9) || false;
}, test.limit.quick);
test.run('a suite\'s own row needs running if any of its rows is flagged', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'suite', row: suiteRow('spirit/seal/script.js', 'spirit/seal/test/script.js', { test: true }) } });
  const r = at('suite', '|spirit/seal/test/script.js');
  return (!!r && r.test === true && r.status === 'needs running') || false;
}, test.limit.quick);
test.run('a suite\'s own row is deleted only when all its rows are', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'suite', row: suiteRow('spirit/seal/script.js', 'spirit/seal/test/script.js', { deleted: true }) } });
  const one = at('suite', '|spirit/seal/test/script.js').deleted;
  job({ testicle: { table: 'suite', row: suiteRow('spirit/other.js', 'spirit/seal/test/script.js', { deleted: true }) } });
  const all = at('suite', '|spirit/seal/test/script.js').deleted;
  return (one === false && all === true) || false;
}, test.limit.quick);

test.run('the monitor\'s busy is what the stream last said of it', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { busy: true } });
  const one = W.T.monitor.get().busy;
  job({ testicle: { busy: false } });
  return (one === true && W.T.monitor.get().busy === false) || false;
}, test.limit.quick);
test.run('its last change is the last row published: its table, its key, the change, and when', 0.2, function () {
  if (!W.T) return false;
  const before = Date.now();
  job({ testicle: { table: 'script', row: { name: 'spirit/gone.js', deleted: true }, change: 'deleted' } });
  const last = W.T.monitor.get().last || {};
  return (last.table === 'script' && last.key === 'spirit/gone.js' && last.change === 'deleted' && last.at >= before && W.T.monitor.get().busy === false) || false;
}, test.limit.quick);
test.run('a change not named is \'updated\'', 0.2, function () {
  if (!W.T) return false;
  job({ testicle: { table: 'script', row: { name: 'spirit/seal/script.js', changed: 7 } } });
  return (W.T.monitor.get().last || {}).change === 'updated' || false;
}, test.limit.quick);
test.run('a watch on the monitor is told the monitor on every change, and answers its release', 0.2, function () {
  if (!W.T) return false;
  const heard = [];
  const release = W.T.monitor.watch(function (m) { heard.push(m.busy); });
  job({ testicle: { busy: true } });
  release();
  job({ testicle: { busy: false } });
  return JSON.stringify(heard) === '[true]' || false;
}, test.limit.quick);

test.run('keep merges the rows a verb answered into that table\'s branch, a test row with its names', 0.2, function () {
  if (!W.T) return false;
  W.T.keep('suite', [suiteRow('spirit/kept.js', 'spirit/test/kept.js')]);
  W.T.keep('testicle', [{ key: 'k|1', script: 'spirit/a/kept.js', suite: 'spirit/a/test/kept.js', test: 't' }]);
  const t = at('testicle', 'k|1');
  return (!!at('suite', 'spirit/kept.js|spirit/test/kept.js') && !!t && t.scriptName === 'kept.js') || false;
}, test.limit.quick);
test.run('keep of a table it has not, or of rows that are no list, writes nothing', 0.2, function () {
  if (!W.T) return false;
  const before = snapshot();
  W.T.keep('bundle', [{ name: 'b' }]);
  W.T.keep('script', 'not a list');
  W.T.keep('script', [null, { hash: 'no name' }]);
  return snapshot() === before || false;
}, test.limit.quick);
test.run('a watch on the suite table is told the key and the row on every change of that table, and of no other', 0.2, function () {
  if (!W.T || !W.T.suite) return false;
  const heard = [];
  const release = W.T.suite.watch(function (key, row) { heard.push(key); });
  job({ testicle: { table: 'script', row: { name: 'spirit/not-a-suite.js' } } });
  W.T.keep('suite', [suiteRow('spirit/w.js', 'spirit/test/w.js', { script: '' , key: '|lonely' })]);
  release();
  W.T.keep('suite', [suiteRow('spirit/w2.js', 'spirit/test/w2.js')]);
  return JSON.stringify(heard) === '["|lonely"]' || false;
}, test.limit.quick);
test.run('script.watch and testicle.watch are each table\'s own watch', 0.2, function () {
  if (!W.T || !W.T.script || !W.T.testicle) return false;
  const heard = [];
  const r1 = W.T.script.watch(function (key) { heard.push('script ' + key); });
  const r2 = W.T.testicle.watch(function (key) { heard.push('testicle ' + key); });
  W.T.keep('script', [{ name: 'spirit/s.js' }]);
  W.T.keep('testicle', [{ key: 'tk', script: 's', suite: 'u' }]);
  r1(); r2();
  return JSON.stringify(heard) === JSON.stringify(['script spirit/s.js', 'testicle tk']) || false;
}, test.limit.quick);
const F = {};
const fill = 'x'.repeat(900);
const full = function () {
  if (F.done || !W.T) return;
  F.done = true;
  const name = function (i) { return 'spirit/zzfull' + i; };
  for (let i = 0; i < 40; i++) job({ testicle: { table: 'script', row: { name: name(i) + '/script.js', hash: 'h', changed: 1 } } });
  for (let i = 0; i < 40; i++) job({ testicle: { table: 'suite', row: suiteRow(name(i) + '/script.js', name(i) + '/test/script.js', { outcome: i % 4 ? 'green' : 'red', status: i % 4 ? 'green' : 'still red' }) } });
  for (let i = 0; i < 1500; i++) job({ testicle: { table: 'testicle', row: { key: 'zzfull|' + i, script: name(i % 40) + '/script.js', suite: name(i % 40) + '/test/script.js', test: fill, verified: i % 10 !== 0, severity: 0.5 } } });
  const of = function (table, want) { return Object.keys(W.T.rows(table)).filter(function (k) { return k.indexOf('zzfull') !== -1 && want(W.T.rows(table)[k]); }); };
  F.scripts = of('script', function () { return true; }).length;
  F.redSuites = of('suite', function (r) { return r.outcome === 'red'; }).length;
  F.greenSuites = of('suite', function (r) { return r.outcome === 'green'; }).length;
  F.redTests = of('testicle', function (r) { return !r.verified; }).length;
  F.greenTests = of('testicle', function (r) { return r.verified; }).length;
  F.counts = W.T.monitor.get().last;
};
test.run('past the cache\'s cap every script row stays, and so does the monitor\'s row, though both came before a flood of test rows', 0.8, function () {
  full();
  return F.scripts === 40 && !!F.counts && F.counts.key === 'zzfull|1499';
}, test.limit.slow, { why: 'it feeds 1500 test rows of 1 KB' });
test.run('past the cache\'s cap every red suite and every red test stays, and green suites and green tests go', 0.8, function () {
  full();
  return F.redSuites === 20 && F.redTests === 150 && F.greenSuites === 0 && F.greenTests < 1350;
}, test.limit.slow, { why: 'it feeds 1500 test rows of 1 KB' });
test.run('when red tests alone pass the cap, the least severe go first', 0.5, function () {
  if (!W.T) return false;
  full();
  for (let i = 0; i < 800; i++) job({ testicle: { table: 'testicle', row: { key: 'zzred|' + i, script: 's', suite: 'u', test: fill, verified: false, severity: i < 200 ? 0.9 : 0.1 } } });
  const kept = Object.keys(W.T.rows('testicle')).filter(function (k) { return k.indexOf('zzred|') === 0; }).map(function (k) { return Number(k.slice(6)); });
  return kept.filter(function (i) { return i < 200; }).length === 200 && kept.filter(function (i) { return i >= 200; }).length < 600;
}, test.limit.slow, { why: 'it feeds 800 test rows of 1 KB' });
const CAP = 512 * 1024;
const bigRows = function (tag) {
  const out = [];
  for (let i = 0; i < 800; i++) {
    const script = 'spirit/zz' + tag + i + '/script.js';
    const suite = 'spirit/zz' + tag + i + '/test/script.js';
    out.push({ key: script + '|' + suite + '|t|0', id: 0, script: script, suite: suite, test: 't', current: true, verified: false, tested: i, judged: i, severity: 0.5, log: 'x'.repeat(1800) });
  }
  return out;
};
const heldBytes = function (rows) { return Object.keys(rows || {}).reduce(function (n, k) { return n + Buffer.byteLength(JSON.stringify(rows[k])); }, 0); };
test.run('on a page, testicle rows past 512 KB are not all kept: what the client holds of its table weighs 512 KB at most', 0.4, function () {
  if (!W.T) return false;
  W.T.keep('testicle', bigRows('page'));
  const rows = W.T.rows('testicle') || {};
  return (Object.keys(rows).length > 0 && heldBytes(rows) <= CAP) || false;
}, test.limit.slow, { why: 'it keeps some 1.6 MB of rows' });

test.run('in node, asking for the branch spirit/app/testicle loads it, and it stands at its path, spirit.app.testicle.client', 0.2, async function () {
  try { await S.requireScript('spirit/app/testicle'); } catch (e) { return false; }
  const T = S.app && S.app.testicle && S.app.testicle.client;
  return (!!T && typeof T.keep === 'function' && !!T.monitor) || false;
}, test.limit.quick);
test.run('in node, the same 1.6 MB of testicle rows are all kept: a process has 16 MB, not a page\'s 512 KB', 0.4, function () {
  const T = S.app && S.app.testicle && S.app.testicle.client;
  if (!T || typeof T.keep !== 'function') return false;
  T.keep('testicle', bigRows('node'));
  const rows = T.rows('testicle') || {};
  return (Object.keys(rows).length === 800 && heldBytes(rows) > CAP) || false;
}, test.limit.slow, { why: 'it keeps some 1.6 MB of rows' });
