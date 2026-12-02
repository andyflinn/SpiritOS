'use strict';

// spirit/run/spirit/app/testicle/client/test/script.js
// The tests of spirit/app/testicle/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule
// "every production script has its own test" (goal/G47.1, box v72).
// What a client knows of testicle's server (goal/G41.28, goal/G47.1): its three tables, script, suite and testicle, kept in
// its own store at spirit.app.testicle.client (goal/G49.39: no level per serving node), the rows the server publishes merged in, every suite made once from its rows,
// and the monitor's one row. It runs as a page runs it: in a window of its own beside the real store, spirit.client
// (spirit/client/script.js), which it writes into; the rows are handed in as the stream hands them, jobs of module
// spirit.app.testicle. In node it is loaded with its interface, spirit/app/testicle/script.js, when the branch is asked for by its folder.
// One test.run per test (goal/G47.2).

const S = require('../../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
// A page script run as the page's loader runs it, in a module box (goal/G49.9; goal/G49.23: it answers what the script put out).
const PAGE_LOAD = S.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const TABLES = ['script', 'suite', 'testicle'];

const W = {};
let n = 0;
// A row as the stream hands it: a job of module spirit.app.testicle whose app is testicle's publish (testicle.js).
const job = function (app, module) { W.D.takeJob({ id: 'j' + (++n), module: module || 'spirit.app.testicle', data: {}, app: app }); };
// The branch is the app's id (goal/G49.19); a row's path is <branch path>/<table>/<row> in the store at its client (goal/G49.39, box v12),
// spirit.app.testicle.client, the client standing on its interface (goal/G49.36, the new app shape).
const BRANCH = 'spirit.app.testicle';
const at = function (table, key) { return W.D.getPath(BRANCH + '/' + table + '/' + key); };
// The three tables as they stand, to tell that nothing was written.
const snapshot = function () { return JSON.stringify(TABLES.map(function (t) { return W.D.getPath(BRANCH + '/' + t); })); };
const suiteRow = function (script, suite, more) { return Object.assign({ key: script + '|' + suite, script: script, suite: suite, test: false, status: 'green', deleted: false, outcome: 'green', changed: 1 }, more || {}); };

test.run('in a window, beside the real store, it stands at its path, spirit.app.testicle.client', 0.2, async function () {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  // A page's window: the store knows it is on a page.
  win.spirit = { isBrowser: function () { return true; } };
  try {
    vm.createContext(win);
    // THE PAGE'S LOADER FIRST, AS ON A REAL PAGE, where spirit.js stands before any part loads: testicleWords, which names a row's
    // script and suite (goal/G49.36), and the store's own bucket and limits (goal/G49.39, its 1 MB) load as they are.
    const REAL = ['spirit/element/testicleWords/script.js', 'spirit/listLimiter/script.js', 'spirit/limits/script.js'];
    PAGE_LOAD.pageSpirit(win.spirit, {}, { real: REAL, window: win });
    // THE STORE AS THE PAGE'S LOADER HANDS IT BACK (goal/G49.23: no spirit.required), and handed as spirit.requireScript's
    // answer, at once, to the client that asks for it.
    W.D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
    PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': W.D }, { real: REAL, window: win });
    PAGE_LOAD.runAsPage(FILE, win);
  } catch (e) { return false; }
  // What the store and the client asked for lands.
  for (let i = 0; i < 5; i++) await new Promise(function (r) { setImmediate(r); });
  // At the client's path, where the page's loader places it (goal/G49.23: the store hands out no branch by name).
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

// ── the translator (goal/G47.1, the UI cycle: "the server, of course, publishes changes") ──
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
// The box: "The script column and the suite column show the file name only, no path".
// WHAT TELLS THEM APART (goal/G49.36, box v11, step 5: "a product script by its folder (spirit/app/desk/server for
// spirit/app/desk/server/script.js), a suite by the folder it tests; no column shows script.js").
test.run('a test row is kept with scriptName, the script named by its folder, and suiteName, the suite by the folder it tests', 0.2, function () {
  if (!W.T) return false;
  const key = 'spirit/seal/script.js|spirit/seal/test/script.js|it seals|1';
  job({ testicle: { table: 'testicle', row: { key: key, id: 1, script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'it seals', current: true, verified: true, severity: 0.2 } } });
  const r = at('testicle', key);
  // The last name alone (goal/G49.41; Andy: "script and suite columns … final ..../*.js name, and if that is script.js, display the
  // fucking folder name"): seal, for spirit/seal/script.js and for its test.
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

// ── every suite, each once, kept from the stream (the box: "Every element of testicle's face updates itself") ──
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

// ── the monitor (the box: busy "as the server streams it", and "the last change") ──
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

// ── the reads and the writes ──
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
// THE CACHE CAP IS 1 MB, THE SAME ON A PAGE AND IN NODE (goal/G49.39, box v12: "each client cache is a listLimiter bucket of 1 MB
// (1024 x 1024 bytes): each row weighed once as it is seated, the lowest-ranked dropped"; Andy: "THE CAP WILL BE REDUCED TO 1 MEGABYTE.",
// "THE IN-MEMORY CACHE IS THE SAME FOR MOTHERFUCKING NODE AND MOTHERFUCKING BROWSER", and of the limitless page cache: "SPECIFICALLY
// TESTICLE SESSIONS"). Some 1.6 MB of test rows, about 2 KB each, are kept; what the client then holds of that table is weighed.
// The row from another node kept under that node went with it: no in-memory level per serving node (Andy: "WE FUCKING ABANDONED
// IN-MEMORY PER-PEER CACHING.").
const CAP = 1024 * 1024;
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
test.run('on a page, testicle rows past 1 MB are not all kept: what the client holds of its table weighs 1 MB at most', 0.4, function () {
  if (!W.T) return false;
  W.T.keep('testicle', bigRows('page'));
  const rows = W.T.rows('testicle') || {};
  return (Object.keys(rows).length > 0 && heldBytes(rows) <= CAP) || false;
}, test.limit.slow, { why: 'it keeps some 1.6 MB of rows' });

// ── in node, loaded with its interface when the branch is asked for by its folder (goal/G49.27, the new app shape) ──
test.run('in node, asking for the branch spirit/app/testicle loads it, and it stands at its path, spirit.app.testicle.client', 0.2, async function () {
  try { await S.requireScript('spirit/app/testicle'); } catch (e) { return false; }
  // Its client where the loader placed it, on the interface (goal/G49.36).
  const T = S.app && S.app.testicle && S.app.testicle.client;
  return (!!T && typeof T.keep === 'function' && !!T.monitor) || false;
}, test.limit.quick);
test.run('in node, testicle rows past 1 MB are not all kept either: the same 1 MB as on a page', 0.4, function () {
  const T = S.app && S.app.testicle && S.app.testicle.client;
  if (!T || typeof T.keep !== 'function') return false;
  T.keep('testicle', bigRows('node'));
  const rows = T.rows('testicle') || {};
  return (Object.keys(rows).length > 0 && heldBytes(rows) <= CAP) || false;
}, test.limit.slow, { why: 'it keeps some 1.6 MB of rows' });
