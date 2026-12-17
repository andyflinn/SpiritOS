'use strict';


const S = require('../../script.js');
const path = require('path');
const test = S.requireScript('spirit/testicle/testReport/script.js');

const D = require(path.join(__dirname, '..', 'script.js'));

const NAME = 'spirit.zzprobe';
const PROBE = {};
S.zzprobe = { client: PROBE };
D.makeStore(PROBE, NAME, function () { return {}; });
const V = D.viewAt(NAME);
function T() { return new Proxy({}, { get: function (o, t) { return V.branch(String(t)); } }); }
function W(p) { return NAME + '/' + p; }
function heard(p) { const calls = []; const off = V.watch(p, function (at, v) { calls.push([at, v]); }); return { calls: calls, off: off }; }

let byPath, byType, other, before, last, afterThrow, threw, second, rs, tree, treeKey, others, told, kept, snapshot, r, env, one, tight, forgot;

test.run('a key may hold slashes: everything after the first / is the key', 0.2, function () {
  byPath = heard('files/a/b.txt');
  byType = heard('files');
  other = heard('contacts');
  V.set('files/a/b.txt', { size: 3 });
  return V.get('files/a/b.txt').size === 3 && T().files['a/b.txt'].size === 3 ? true : false;
}, test.limit.quick);
test.run('the path\'s watcher is told the path and the value', 0.2, function () {
  return byPath.calls.length === 1 && byPath.calls[0][0] === W('files/a/b.txt') && byPath.calls[0][1].size === 3 ? true : false;
}, test.limit.quick);
test.run('the type\'s watcher is told of any key of it', 0.2, function () {
  return byType.calls.length === 1 && byType.calls[0][0] === W('files/a/b.txt') ? true : false;
}, test.limit.quick);
test.run('another type\'s watcher hears nothing', 0.2, function () {
  return other.calls.length === 0 ? true : false;
}, test.limit.quick);
test.run('a bare type gets the branch', 0.2, function () {
  return V.get('files') === T().files ? true : false;
}, test.limit.quick);
test.run('a path without a key writes nothing and tells nobody', 0.2, function () {
  V.set('files', 1); V.set('files/', 2); V.set('', 3); D.setPath(null, 4);
  return byType.calls.length === 1 && !('' in T().files) && !('' in D) ? true
    : false;
}, test.limit.quick);
test.run('a missing key reads undefined; a missing branch answers empty', 0.2, function () {
  return V.get('nosuch/key') === undefined && Object.keys(V.branch('fresh') || {}).length === 0 && V.rows('fresh').length === 0 ? true
    : false;
}, test.limit.quick);

test.run('merge keeps the fields it does not name', 0.2, function () {
  V.set('contacts/K1', { name: 'ann', present: true });
  V.merge('contacts/K1', { name: 'anna' });
  return V.get('contacts/K1').name === 'anna' && V.get('contacts/K1').present === true ? true : false;
}, test.limit.quick);
test.run('merge on a missing key starts from {}', 0.2, function () {
  V.merge('contacts/K2', { name: 'bo' });
  return JSON.stringify(V.get('contacts/K2')) === '{"name":"bo"}' ? true : false;
}, test.limit.quick);
test.run('merge writes a new value, the old object untouched', 0.2, function () {
  before = V.get('contacts/K1');
  V.merge('contacts/K1', { x: 1 });
  return before.x === undefined && V.get('contacts/K1') !== before ? true : false;
}, test.limit.quick);
test.run('every merge tells the watchers once', 0.2, function () {
  return other.calls.length === 4 ? true : false;
}, test.limit.quick);

test.run('a delete removes the key', 0.2, function () {
  V.del('contacts/K2');
  return !('K2' in T().contacts) ? true : false;
}, test.limit.quick);
test.run('a delete tells the watchers with no value', 0.2, function () {
  last = other.calls[other.calls.length - 1];
  return other.calls.length === 5 && last[0] === W('contacts/K2') && last[1] === undefined && last.length === 2 ? true
    : false;
}, test.limit.quick);
test.run('a delete of a key not there tells nobody', 0.2, function () {
  V.del('contacts/K2'); V.del('contacts/never'); V.del('neverType/x');
  return other.calls.length === 5 ? true : false;
}, test.limit.quick);

test.run('an unwatched reader hears no more; the others still do', 0.2, function () {
  byPath.off();
  V.set('files/a/b.txt', { size: 4 });
  return byPath.calls.length === 1 && byType.calls.length === 2 ? true : false;
}, test.limit.quick);
test.run('a watcher that throws costs the next one nothing', 0.2, function () {
  afterThrow = 0;
  const offBad = V.watch('prefs', function () { throw new Error(); });
  const offGood = V.watch('prefs', function () { afterThrow += 1; });
  threw = null;
  try { V.set('prefs/theme', 'dark'); } catch (e) { threw = e; }
  offBad(); offGood();
  return !threw && afterThrow === 1 ? true : false;
}, test.limit.quick);
test.run('a watcher unwatching itself mid-tell does not cost the next one its call', 0.2, function () {
  second = 0;
  let offFirst = null;
  offFirst = V.watch('prefs', function () { offFirst(); });
  const offSecond = V.watch('prefs', function () { second += 1; });
  V.set('prefs/a', 1);
  V.set('prefs/b', 1);
  offSecond();
  return second === 2 ? true : false;
}, test.limit.quick);
test.run('a non-function watch answers a harmless unwatch', 0.2, function () {
  const noop = V.watch('prefs', 'not a function');
  return typeof noop === 'function' && (noop(), true) ? true : false;
}, test.limit.quick);

test.run('a branch\'s rows are one row per key, each with its key added', 0.2, function () {
  rs = V.rows('contacts');
  return rs.length === 1 && rs[0].key === 'K1' && rs[0].name === 'anna' ? true : false;
}, test.limit.quick);
test.run('a row is a copy: writing it leaves the tree alone', 0.2, function () {
  rs[0].name = 'scribbled';
  return V.get('contacts/K1').name === 'anna' ? true : false;
}, test.limit.quick);
test.run('an empty or unknown branch gives an empty list of rows', 0.2, function () {
  return Array.isArray(V.rows('empty')) && V.rows('empty').length === 0 ? true : false;
}, test.limit.quick);

test.run('an item with a JSON object label is seated by its key', 0.2, function () {
  V.seat('people', [{ key: 'P1', label: JSON.stringify({ name: 'pia' }) }, null, { label: '{"name":"nokey"}' },
    { key: 'P2', label: 'not json' }, { key: 'P3', label: '"a string"' }, { key: 'P4', label: 'null' }, { key: 0, label: '{"n":0}' }]);
  return V.get('people/P1').name === 'pia' ? true : false;
}, test.limit.quick);
test.run('null, keyless, not-JSON and non-object labels are skipped; a key of 0 is a key', 0.2, function () {
  return Object.keys(T().people).sort().join() === '0,P1' ? true : false;
}, test.limit.quick);
test.run('a seat merges over what is there', 0.2, function () {
  V.seat('people', [{ key: 'P1', label: JSON.stringify({ age: 9 }) }]);
  return V.get('people/P1').name === 'pia' && V.get('people/P1').age === 9 ? true : false;
}, test.limit.quick);
test.run('seat with no items is ignored', 0.2, function () {
  threw = null;
  try { V.seat('people'); V.seat('people', null); } catch (e) { threw = e; }
  return !threw ? true : false;
}, test.limit.quick);

const jobs = []; const renames = [];
test.run('take and rename survive a throwing translator and a non-object registration', 0.2, function () {
  D.addTranslator({ onJob: function () { throw new Error(); } });
  D.addTranslator({ onJob: function (job, api) { jobs.push([job, api]); }, onRename: function (d, api) { renames.push([d, api]); } });
  D.addTranslator(null); D.addTranslator('text');
  threw = null;
  try {
    D.takeJob({ type: 'x', data: { a: 1 } });
    D.takeJob({ type: 'nodata' }); D.takeJob(null);
    D.takeRename({ key: 'K1', caption: 'c' });
    D.takeRename({ caption: 'nokey' }); D.takeRename(null);
  } catch (e) { threw = e; }
  return !threw ? true : false;
}, test.limit.quick);
test.run('every job taken is handed to the translators with the api, with data or without, and null is not', 0.2, function () {
  return jobs.length === 2 && jobs[0][0].type === 'x' && jobs[1][0].type === 'nodata' && jobs[0][1] === D ? true : false;
}, test.limit.quick);

const planted = {};
const clientFor = function (id) {
  if (!planted[id]) {
    let o = S;
    id.split('.').slice(1).forEach(function (k) { o[k] = o[k] || {}; o = o[k]; });
    o.client = o.client || {};
    D.makeStore(o.client, id, function () { return {}; });
    planted[id] = o.client;
  }
  return planted[id];
};
const remoteOf = function (id) { return clientFor(id).remote; };
const REMOTE1 = { current: 'K-ZZ1', items: [{ key: 'K-ZZ1', label: 'zz one' }, { key: 'K-ZZ2', label: 'zz two' }], more: false };
const REMOTE2 = { current: 'K-ZZ2', items: [{ key: 'K-ZZ1', label: 'zz one' }, { key: 'K-ZZ2', label: 'zz two' }], more: false };
test.run("a server's published remote row lands on its client as remote", 0.2, function () {
  clientFor('spirit.app.zzremote');
  D.takeJob({ id: 'zzremote-job', type: 'app', module: 'spirit.app.zzremote', app: { remote: REMOTE1 } });
  return JSON.stringify(remoteOf('spirit.app.zzremote')) === JSON.stringify(REMOTE1) || false;
}, test.limit.quick);
test.run("a later remote row of the same server replaces it", 0.2, function () {
  D.takeJob({ id: 'zzremote-job', type: 'app', module: 'spirit.app.zzremote', app: { remote: REMOTE2 } });
  return JSON.stringify(remoteOf('spirit.app.zzremote')) === JSON.stringify(REMOTE2) || false;
}, test.limit.quick);
test.run("another server's remote row lands on its own client and leaves the first as it is", 0.2, function () {
  clientFor('spirit.app.zzother');
  D.takeJob({ id: 'zzother-job', type: 'app', module: 'spirit.app.zzother', app: { remote: REMOTE1 } });
  return JSON.stringify(remoteOf('spirit.app.zzother')) === JSON.stringify(REMOTE1) && JSON.stringify(remoteOf('spirit.app.zzremote')) === JSON.stringify(REMOTE2) || false;
}, test.limit.quick);
test.run('a rename is handed to the translators with the api only when it names a key', 0.2, function () {
  return renames.length === 1 && renames[0][0].key === 'K1' && renames[0][1] === D ? true : false;
}, test.limit.quick);

test.run('while quiet the writes land and nobody hears', 0.2, function () {
  tree = heard('tree');
  treeKey = heard('tree/x');
  others = heard('contacts');
  V.quietly('tree', true);
  V.set('tree/x', 1); V.merge('tree/y', { a: 1 }); V.del('tree/x');
  V.set('contacts/K9', { name: 'z' });
  return tree.calls.length === 0 && treeKey.calls.length === 0 && V.get('tree/y').a === 1 && !('x' in T().tree) ? true
    : false;
}, test.limit.quick);
test.run('another type still tells while one is quiet', 0.2, function () {
  return others.calls.length === 1 ? true : false;
}, test.limit.quick);
test.run('a branch is not ready until said', 0.2, function () {
  return V.ready('tree') === false ? true : false;
}, test.limit.quick);
test.run('marking a branch ready sets its ready flag', 0.2, function () {
  V.ready('tree', true);
  return V.ready('tree') === true ? true : false;
}, test.limit.quick);
test.run('marking a branch ready tells the type\'s watchers once, with the type and no value', 0.2, function () {
  return tree.calls.length === 1 && tree.calls[0][0] === W('tree') && tree.calls[0][1] === undefined && treeKey.calls.length === 0 ? true
    : false;
}, test.limit.quick);
test.run('marking a branch ready ends its quiet, so the next write tells the watchers', 0.2, function () {
  V.set('tree/z', 2);
  const fine = tree.calls.length === 2 && tree.calls[1][0] === W('tree/z');
  tree.off(); treeKey.off(); others.off(); byType.off(); other.off();
  return fine ? true : false;
}, test.limit.quick);


function pageCopy() {
  const vm = require('vm');
  const h = {};
  const win = { spirit: { isBrowser: function () { return true; }, eventStream: { subscribe: function (x) { Object.assign(h, x); return function () {}; } } } };
  win.window = win;
  vm.createContext(win);
  require(path.join(path.resolve(__dirname, '..', '..', '..'), 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js')
    .pageSpirit(win.spirit, null, { window: win, real: function () { return true; } });
  let store = null;
  win.spirit.requireScript('spirit/client/script.js').then(function (d) { store = d; });
  const plant = function (id, make) {
    let o = win.spirit;
    id.split('.').slice(1).forEach(function (k) { o[k] = o[k] || {}; o = o[k]; });
    o.client = o.client || {};
    store.makeStore(o.client, id, make || function () { return {}; });
    return store.viewAt(id);
  };
  const view = plant(NAME);
  view.whole = store;
  view.plant = plant;
  return { P: view, stream: h };
}
function recorder() {
  const got = { jobs: [], renames: [] };
  return { got: got, t: { onJob: function (job, d) { got.jobs.push(job); d.viewAt(NAME).set('job/' + job.id, job.data); }, onRename: function (r) { got.renames.push(r); } } };
}


test.run('on a reconnect what a search seated stays in the cache', 0.4, function () {
  const { P, stream } = pageCopy();
  const rec = recorder();
  P.whole.addTranslator(rec.t);
  stream.onSnapshot([{ id: 'a', data: { n: 1 } }]);
  P.seat('contacts', [{ key: 'K', label: JSON.stringify({ name: 'k' }) }]);
  stream.onSnapshot([{ id: 'a', data: { n: 2 } }]);
  return P.get('contacts/K') !== undefined || false;
}, test.limit.quick);
test.run('the jobs a reconnect pushes bring the cache up to date', 0.4, function () {
  const { P, stream } = pageCopy();
  const rec = recorder();
  P.whole.addTranslator(rec.t);
  stream.onSnapshot([{ id: 'a', data: { n: 1 } }]);
  stream.onSnapshot([{ id: 'a', data: { n: 2 } }]);
  return (P.get('job/a') || {}).n === 2 || false;
}, test.limit.quick);

const LATE = {};
test.run('a translator added late on a page is handed every job as it now stands, each once', 0.2, function () {
  const { P, stream } = pageCopy();
  LATE.P = P;
  stream.onSnapshot([{ id: 'a', data: { n: 1 } }]);
  stream.onUpdate({ id: 'a', data: { n: 2 } });
  stream.onUpdate({ id: 'c', data: { n: 1 } });
  stream.onContactRename({ key: 'K', label: 'kay' });
  LATE.r = recorder();
  P.whole.addTranslator(LATE.r.t);
  const ids = LATE.r.got.jobs.map(function (j) { return j.id + ':' + j.data.n; }).sort().join(',');
  return ids === 'a:2,c:1' ? true : false;
}, test.limit.quick);
test.run('a translator added late on a page is handed the renames heard before it came', 0.2, function () {
  if (!LATE.r) return false;
  return LATE.r.got.renames.length === 1 && LATE.r.got.renames[0].label === 'kay' ? true : false;
}, test.limit.quick);
test.run('a translator added late on a page has its branch whole at once', 0.2, function () {
  if (!LATE.P) return false;
  return (LATE.P.get('job/a') || {}).n === 2 && (LATE.P.get('job/c') || {}).n === 1 ? true : false;
}, test.limit.quick);

const TREE = {};
const fsJob = function (data) { return { id: 'spirit.fs', kind: 'permanent', status: 'running', data: data }; };
test.run('a late loader of the files is handed the whole tree: every file the stream told, each path once', 0.4, function () {
  const { P, stream } = pageCopy();
  stream.onSnapshot([fsJob({})]);
  stream.onUpdate(fsJob({ command: { op: 'createDirectory', path: 'spirit', at: 1 } }));
  ['spirit/a.js', 'spirit/b.js', 'spirit/c.js'].forEach(function (f, i) { stream.onUpdate(fsJob({ command: { op: 'createFile', path: f, size: 10 + i, at: 2 + i } })); });
  stream.onUpdate(fsJob({ command: { op: 'changeFile', path: 'spirit/a.js', size: 99, at: 9 } }));
  stream.onUpdate(fsJob({ treeComplete: true }));
  TREE.r = recorder();
  P.whole.addTranslator(TREE.r.t);
  TREE.cmds = TREE.r.got.jobs.filter(function (j) { return j.id === 'spirit.fs' && j.data && j.data.command; }).map(function (j) { return j.data.command; });
  const paths = TREE.cmds.map(function (c) { return c.path; });
  const a = TREE.cmds.filter(function (c) { return c.path === 'spirit/a.js'; });
  return (['spirit', 'spirit/a.js', 'spirit/b.js', 'spirit/c.js'].every(function (f) { return paths.indexOf(f) !== -1; }) && new Set(paths).size === paths.length && a.length === 1 && a[0].size === 99)
    || false;
}, test.limit.quick);
test.run('a late loader of the files is told once that the tree is complete, after every file', 0.4, function () {
  if (!TREE.r) return false;
  const fs = TREE.r.got.jobs.filter(function (j) { return j.id === 'spirit.fs'; });
  const at = fs.map(function (j) { return !!(j.data && j.data.treeComplete); });
  const n = at.filter(Boolean).length;
  return (n === 1 && at.lastIndexOf(true) > fs.map(function (j) { return !!(j.data && j.data.command); }).lastIndexOf(true)) || false;
}, test.limit.quick);
test.run('a file deleted before the late loader came is not handed to it', 0.4, function () {
  const { P, stream } = pageCopy();
  stream.onSnapshot([fsJob({})]);
  stream.onUpdate(fsJob({ command: { op: 'createFile', path: 'spirit/gone.js', size: 1, at: 1 } }));
  stream.onUpdate(fsJob({ command: { op: 'createFile', path: 'spirit/kept.js', size: 1, at: 2 } }));
  stream.onUpdate(fsJob({ command: { op: 'deleteFile', path: 'spirit/gone.js', at: 3 } }));
  stream.onUpdate(fsJob({ treeComplete: true }));
  const r = recorder();
  P.whole.addTranslator(r.t);
  const made = r.got.jobs.filter(function (j) { return j.id === 'spirit.fs' && j.data && j.data.command && /^create/.test(j.data.command.op); }).map(function (j) { return j.data.command.path; });
  return (made.indexOf('spirit/kept.js') !== -1 && made.indexOf('spirit/gone.js') === -1) || false;
}, test.limit.quick);

const published = function (name, n) { return { id: name, kind: 'server', status: 'running', module: name, data: {}, app: { row: n } }; };
const handed = function (r, name) { return r.got.jobs.filter(function (j) { return j && j.module === name && j.app && j.app.row !== undefined; }); };
const listener = function () { const got = { jobs: [] }; return { got: got, t: { onJob: function (job) { got.jobs.push(job); } } }; };
test.run('on a page, a row an app publishes is thrown away when the page has no client of that app', 0.4, function () {
  const { P, stream } = pageCopy();
  const r = listener();
  P.whole.addTranslator(r.t);
  stream.onUpdate(published('spirit.app.zznone', 1));
  return handed(r, 'spirit.app.zznone').length === 0 || false;
}, test.limit.quick);
test.run('on a page, a reader that comes later is not handed a row that was thrown away', 0.4, function () {
  const { P, stream } = pageCopy();
  stream.onUpdate(published('spirit.app.zznone', 1));
  const r = listener();
  P.whole.addTranslator(r.t);
  return handed(r, 'spirit.app.zznone').length === 0 || false;
}, test.limit.quick);
test.run('on a page, a row of an app whose client the page holds is handed on as before', 0.4, function () {
  const { P, stream } = pageCopy();
  P.plant('spirit.app.zzheld');
  const r = listener();
  P.whole.addTranslator(r.t);
  stream.onUpdate(published('spirit.app.zzheld', 1));
  return handed(r, 'spirit.app.zzheld').length === 1 || false;
}, test.limit.quick);

const CAP = {};
test.run('in a process the cache has a cap, in bytes', 0.2, function () {
  return typeof D.byteCap === 'function' && D.byteCap() > 0 && isFinite(D.byteCap()) ? true : false;
}, test.limit.quick);
test.run('past the cap the oldest writes go first, the newest stay, within the cap', 0.2, function () {
  CAP.was = D.byteCap();
  D.byteCap(300);
  S.zzcap = { client: {} };
  D.makeStore(S.zzcap.client, 'spirit.zzcap', function () { return {}; });
  CAP.V = D.viewAt('spirit.zzcap');
  CAP.shed = { calls: [] };
  CAP.shed.off = CAP.V.watch('big', function (at, v) { CAP.shed.calls.push([at, v]); });
  for (let i = 1; i <= 10; i++) CAP.V.set('big/' + i, { body: 'x'.repeat(40) });
  CAP.kept = Object.keys(CAP.V.branch('big') || {});
  const bytes = CAP.kept.reduce(function (n, k) { return n + Buffer.byteLength(k) + Buffer.byteLength(JSON.stringify(CAP.V.get('big/' + k))); }, 0);
  return CAP.kept.length > 0 && CAP.kept.length < 10 && CAP.kept.indexOf('10') !== -1 && CAP.kept.indexOf('1') === -1 && bytes <= 300 ? true
    : false;
}, test.limit.quick);
test.run('a row shed is told as a delete', 0.2, function () {
  return CAP.shed.calls.some(function (c) { return c[0] === 'spirit.zzcap/big/1' && c[1] === undefined; }) ? true : false;
}, test.limit.quick);
test.run('a row written again is newest again', 0.2, function () {
  const oldest = CAP.kept[0];
  CAP.V.set('big/' + oldest, { body: 'y' });
  CAP.V.set('big/11', { body: 'x'.repeat(40) });
  const fine = CAP.V.get('big/' + oldest) && CAP.V.get('big/' + oldest).body === 'y';
  CAP.shed.off();
  D.byteCap(CAP.was);
  return fine ? true : false;
}, test.limit.quick);
test.run('a full cache reads no other row when one row is written again and again: its old copy goes, the others stay', 0.8, function () {
  const was = D.byteCap();
  D.byteCap(20000);
  S.zzagain = { client: {} };
  D.makeStore(S.zzagain.client, 'spirit.zzagain', function () { return {}; });
  const V = D.viewAt('spirit.zzagain');
  let read = 0;
  const row = function () { return { toJSON: function () { read += 1; return 'x'.repeat(40); } }; };
  for (let i = 0; i < 1000; i += 1) V.set('big/' + i, row());
  const kept = Object.keys(V.branch('big')).join();
  V.set('big/999', row());
  read = 0;
  for (let i = 0; i < 1000; i += 1) V.set('big/999', row());
  const after = Object.keys(V.branch('big')).join();
  D.byteCap(was);
  return kept.split(',').length > 100 && after === kept && read <= 2000;
}, test.limit.quick);
test.run('on a page the cache has the browser cap, 1 MB, smaller than the node cap a process has', 0.4, function () {
  const { P } = pageCopy();
  return typeof P.whole.byteCap === 'function' && P.whole.byteCap() === 1024 * 1024 && CAP.was === 16 * 1024 * 1024 ? true : false;
}, test.limit.quick);
const PAGE_CAP = {};
const KB_ROW = function (i, more) { return Object.assign({ body: 'x'.repeat(1000), n: i }, more || {}); };
const PAGE_ROWS = 1400;
let pageJob = 0;
const feed = function (P, name, table, data) { pageJob += 1; P.whole.takeJob({ id: 'zz' + pageJob, module: name, data: data, app: { into: name, table: table } }); };
const filer = { onJob: function (job, d) { const v = job.app && job.app.into ? d.viewAt(job.app.into) : null; if (v) v.set(job.app.table + '/' + job.data.n, job.data); } };
test.run('on a page, a branch fed past 1 MB by the stream keeps its newest rows within 1 MB, its oldest gone first', 0.4, async function () {
  const { P } = pageCopy();
  await new Promise(function (r) { setTimeout(r, 50); });
  PAGE_CAP.P = P;
  P.plant('spirit.zzother');
  P.whole.addTranslator(filer);
  PAGE_CAP.gone = [];
  PAGE_CAP.off = P.watch('big', function (at, v) { if (v === undefined) PAGE_CAP.gone.push(at); });
  for (let i = 0; i < 20; i++) feed(P, 'spirit.zzother', 'small', KB_ROW(i));
  for (let i = 0; i < PAGE_ROWS; i++) feed(P, NAME, 'big', KB_ROW(i));
  const kept = Object.keys(P.branch('big') || {});
  const bytes = kept.reduce(function (n, k) { return n + Buffer.byteLength(JSON.stringify(P.get('big/' + k))); }, 0);
  PAGE_CAP.kept = kept;
  return (kept.length > 0 && kept.length < PAGE_ROWS && kept.indexOf(String(PAGE_ROWS - 1)) !== -1 && kept.indexOf('0') === -1 && bytes <= 1024 * 1024) || false;
}, test.limit.slow, { why: 'it feeds 1400 rows of 1 KB through a page copy' });
test.run('on a page, a row its branch sheds is told as a delete', 0.4, function () {
  if (!PAGE_CAP.P) return false;
  return PAGE_CAP.gone.some(function (at) { return /\/big\/0$/.test(String(at)); }) || false;
}, test.limit.quick);
test.run('on a page, another branch of the same node keeps every row when one branch passes 1 MB', 0.4, function () {
  if (!PAGE_CAP.P) return false;
  const fine = Object.keys(PAGE_CAP.P.whole.viewAt('spirit.zzother').branch('small') || {}).length === 20;
  if (PAGE_CAP.off) PAGE_CAP.off();
  return fine || false;
}, test.limit.quick);
test.run("on a page, a branch's probability decides what goes: past 1 MB its low rows go and its high ones stay", 0.4, async function () {
  const { P } = pageCopy();
  await new Promise(function (r) { setTimeout(r, 50); });
  P.plant('spirit.zzweighed', function () { return { probability: function (job) { return job && job.data && job.data.keep ? 1 : 0.1; } }; });
  P.whole.addTranslator(filer);
  for (let i = 0; i < PAGE_ROWS; i++) feed(P, 'spirit.zzweighed', 'rows', KB_ROW(i, i % 10 === 0 ? { keep: true } : {}));
  const kept = Object.keys(P.whole.viewAt('spirit.zzweighed').branch('rows') || {});
  const high = kept.filter(function (k) { return Number(k) % 10 === 0; }).length;
  return (kept.length < PAGE_ROWS && high === PAGE_ROWS / 10 && kept.indexOf('0') !== -1) || false;
}, test.limit.slow, { why: 'it feeds 1400 rows of 1 KB through a page copy' });

test.run("a branch's probability is handed the job and the path of the row it weighs: two rows one job writes are weighed apart", 0.5, async function () {
  const { P } = pageCopy();
  await new Promise(function (r) { setTimeout(r, 50); });
  P.plant('spirit.zzpaths', function () { return { probability: function (job, at) { return job && job.data && String(at).indexOf('spirit.zzpaths/anchors/') === 0 ? 1 : 0; } }; });
  P.whole.addTranslator({ onJob: function (job, d) {
    const v = job.app && job.app.into === 'spirit.zzpaths' ? d.viewAt('spirit.zzpaths') : null;
    if (!v) return;
    if (job.data.n < 40) v.set('anchors/' + job.data.n, job.data);
    v.set('rows/' + job.data.n, job.data);
  } });
  for (let i = 0; i < PAGE_ROWS; i++) feed(P, 'spirit.zzpaths', 'rows', KB_ROW(i));
  const v = P.whole.viewAt('spirit.zzpaths');
  const rows = Object.keys(v.branch('rows') || {});
  return (Object.keys(v.branch('anchors') || {}).length === 40 && rows.length > 0 && rows.length < PAGE_ROWS && rows.indexOf('0') === -1) || false;
}, test.limit.slow, { why: 'it feeds 1400 rows of 1 KB through a page copy' });

const fs = require('fs');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..');
function cacheCode(file) { let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
const C = {};
function cachesRead() {
  if (C.tracked) return;
  C.spiritJs = cacheCode(path.join(RUN, 'spirit', 'script.js'));
  C.appServer = cacheCode(path.join(RUN, 'spirit', 'server', 'app', 'script.js'));
  C.tracked = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean);
}

test.run('the data set is one file: spirit.js brings spirit/client/script.js to a page, and appServer requires the same file', 0.2, function () {
  cachesRead();
  return !!/['"]spirit\/client\/script\.js['"]/.test(C.spiritJs) && /\.require(?:Script)?\(\s*['"]spirit\/client\/script\.js['"]\s*\)/.test(C.appServer) ? true
    : false;
}, test.limit.quick);
test.run('the data set is spirit/client/script.js', 0.2, function () {
  cachesRead();
  return C.tracked.indexOf('spirit/client/script.js') !== -1 ? true : false;
}, test.limit.quick);

const DATA = path.join(RUN, 'spirit', 'client', 'script.js');
const DESK = path.join(RUN, 'spirit', 'app', 'desk', 'client', 'script.js');
const ROWS = [
  { verb: 'goal.whole', change: 3, item: { id: 'goal/G9', goal: '', title: 'A goal', status: 'open' } },
  { verb: 'goal.whole', change: 3, item: { id: 'goal/G9.1', goal: 'goal/G9', title: 'An item', status: 'open', tags: ['a'] } },
  { verb: 'item.set', change: 4, item: JSON.stringify({ id: 'goal/G9.2', goal: 'goal/G9', title: 'Another', status: 'build' }) },
  { rule: 'rule/1', row: { key: 'rule/1', label: 'A rule', status: 'active' }, change: 5 },
];
function cacheOf(client) {
  const d = client && Object.getOwnPropertyDescriptor(client, '_store');
  return d && d.value ? JSON.parse(JSON.stringify(d.value.tables)) : { threw: true };
}
function inNode() {
  try {
    const desk = S.requireScript(path.relative(RUN, DESK).split(path.sep).join('/'));
    if (!desk || typeof desk.published !== 'function') return { threw: true };
    ROWS.forEach(function (row) { desk.published(JSON.parse(JSON.stringify(row))); });
    return cacheOf(desk);
  } catch (e) { return { threw: true }; }
}
function inPage() {
  const win = { console: { log: function () {}, error: function () {}, warn: function () {} }, setTimeout: setTimeout, clearTimeout: clearTimeout, JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Math: Math, Date: Date, Error: Error, Promise: Promise };
  win.window = win; win.spirit = {};
  vm.createContext(win);
  try {
    const rel = function (f) { return path.relative(RUN, f).split(path.sep).join('/'); };
    S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: [rel(DATA), rel(DESK)] });
    let desk = null;
    win.spirit.requireScript(rel(DESK)).then(function (d) { desk = d; });
    if (!desk || typeof desk.published !== 'function') return { threw: true };
    ROWS.forEach(function (row) { desk.published(JSON.parse(JSON.stringify(row))); });
    return cacheOf(desk);
  } catch (e) { return { threw: true }; }
}
test.run('in node, as appServer runs it, the rows land in the store under spirit.app.desk', 0.2, function () {
  C.node = inNode();
  return !C.node.threw && Object.keys(C.node).length > 0 ? true : false;
}, test.limit.quick);
test.run('in a page, as a page runs it, the rows land in the store under spirit.app.desk', 0.2, function () {
  C.page = inPage();
  return !C.page.threw && Object.keys(C.page).length > 0 ? true : false;
}, test.limit.quick);
test.run('the same rows make the same spirit.app.desk cache in node and in a page', 0.2, function () {
  const node = C.node || { threw: true };
  const page = C.page || { threw: true };
  return !node.threw && !page.threw && JSON.stringify(node) === JSON.stringify(page) ? true : false;
}, test.limit.quick);

test.run('appServer writes each sender\'s cache to its own file on disk', 0.2, function () {
  cachesRead();
  return !!/cacheFile\(/.test(C.appServer) && /writeFileSync\([^)]*\.tmp/.test(C.appServer) ? true : false;
}, test.limit.quick);
test.run('no other module writes a cache file of its own', 0.2, function () {
  cachesRead();
  const writers = C.tracked.filter(function (f) { return /\.js$/.test(f) && !/\/test\//.test(f) && f !== 'spirit/server/app/script.js' && /cache[^'"]*\.json/.test(cacheCode(path.join(RUN, f))) && /writeFile/.test(cacheCode(path.join(RUN, f))); });
  return !writers.length ? true : false;
}, test.limit.quick);

test.run('no client takes the node\'s stream itself: spirit/client/script.js takes it for all', 0.2, function () {
  cachesRead();
  const clients = C.tracked.filter(function (f) { return !!/\.js$/.test(f) && !/\/test\//.test(f) && /^(shell|spirit\/element|spirit\/app)\//.test(f) && f !== 'shell/boot.js'; });
  const takers = clients.filter(function (f) { return !!/\bevent\.subscribe\(|\bev\.subscribe\(/.test(cacheCode(path.join(RUN, f))); });
  return !takers.length ? true : false;
}, test.limit.quick);
const REPLACED_TITLE = 'no file in the repo names a replaced way, neither running uncached nor the two-level desk branches';
test.run('no file in the repo names a replaced way, neither running uncached nor the two-level desk branches', 0.2, function () {
  const REPO = path.join(RUN, '..', '..');
  const OLD = [/\buncached\b/i, /['"]deskItems?\//, /['"]deskState\//, /\bD\.data\.(files|contacts|desk)\b/];
  const every = require('child_process').execFileSync('git', ['ls-files'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(function (f) {
    return f && /\.(js|md|html|json)$/.test(f) && f.indexOf('spirit/run/spirit/client/test/script.') !== 0;
  });
  const naming = every.filter(function (f) { let t = ''; try { t = fs.readFileSync(path.join(REPO, f), 'utf8').split(REPLACED_TITLE).join(''); } catch (e) { return false; } return OLD.some(function (re) { return re.test(t); }); });
  return !naming.length ? true : false;
}, test.limit.quick);


const H = S.requireScript('spirit/testicle/headLessChrome/script.js');
const VENDORED_FOLDERS = S.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

const newShape = function (dir) { return fs.existsSync(path.join(dir, 'script.js')) && fs.existsSync(path.join(dir, 'client', 'script.js')); };
const NODE_BRANCHES = ['app'].concat(fs.readdirSync(path.join(RUN, 'spirit')).filter(function (n) { return n !== 'app' && n !== 'test' && (fs.existsSync(path.join(RUN, 'spirit', n, 'api.js')) || newShape(path.join(RUN, 'spirit', n))); }));
const SERVER_BRANCHES = fs.readdirSync(path.join(RUN, 'spirit', 'app')).filter(function (n) { return n !== 'test' && fs.existsSync(path.join(RUN, 'spirit', 'app', n, 'api.js')); }).map(function (n) { return 'spirit.app.' + n; });
const BRANCHES = NODE_BRANCHES.concat(SERVER_BRANCHES);
const API_PATHS = BRANCHES.map(function (n) { return n === 'app' ? 'spirit/app/script.js' : NODE_BRANCHES.indexOf(n) !== -1 ? (newShape(path.join(RUN, 'spirit', n)) ? 'spirit/' + n + '/script.js' : 'spirit/' + n + '/api.js') : S.slashedPath(n) + '/api.js'; });
const F = {};

test.run('the file spirit/client/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'client', 'script.js')) ? true : false;
}, test.limit.quick);


const ask = async function (js) { try { return JSON.parse(await F.page.evaluate(js)); } catch (e) { return { threw: true }; } };
test.run("a scratch node's page in Chrome answers what spirit.client holds", 0.2, async function () {
  const chrome = H.findChrome();
  F.node = await H.providedNode();
  F.page = chrome && F.node.up ? await H.providedPage(chrome) : null;
  if (!F.page || F.page.error) return false;
  await F.page.send('Page.navigate', { url: F.node.base + '/' });
  await H.until(function () { return F.page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  await F.page.evaluate('window.spirit.readyPromise.then(function () { return true; })').catch(function () { return false; });
  await H.until(function () { return F.page.evaluate('!!(window.spirit.client && Object.getOwnPropertyDescriptor(window.spirit.client, "_store"))').then(Boolean); }, H.WAIT);
  const got = await ask('(function () { var S = window.spirit; var names = ' + JSON.stringify(BRANCHES) + '; var paths = ' + JSON.stringify(API_PATHS) + ';' +
    ' return Promise.all(paths.map(function (p) { return Promise.resolve(S.requireScript(p)).then(null, function () { return null; }); })).then(function () {' +
    ' var D = S.client || {}; var out = { first: Object.keys(S), keys: {}, branches: {}, reads: [] };' +
    ' Object.keys(D).forEach(function (k) { out.keys[k] = typeof D[k]; });' +
    ' names.forEach(function (n) { var f = D[n]; out.branches[n] = { data: f && typeof f.data, cache: f && typeof f.cache }; });' +
    ' try { var st = Object.getOwnPropertyDescriptor(D, "_store"); var R = st && st.value ? st.value.reads : null; out.reads = R ? Object.getOwnPropertyNames(R) : []; } catch (e) { out.reads = []; }' +
    ' return JSON.stringify(out); }); })()');
  if (got.threw) return false;
  F.got = got;
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens it in Chrome' });
test.after(function () {
  if (F.page && F.page.kid) F.page.kid.kill();
  if (F.node && F.node.child) F.node.child.kill();
  try { if (F.page && F.page.profile) fs.rmSync(F.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (F.node && F.node.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(F.node); } catch (e) {  }
});

test.run('the first level of spirit holds no name ending in Data', 0.2, function () {
  if (!F.got) return false;
  const left = F.got.first.filter(function (k) { return /Data$/.test(k); });
  return !left.length ? true : false;
}, test.limit.quick);

test.run('spirit.client has its helper functions', 0.2, function () {
  if (!F.got) return false;
  return Object.keys(F.got.keys).some(function (k) { return F.got.keys[k] === 'function'; }) ? true : false;
}, test.limit.quick);
const spiritReads = function () { return (F.got && Array.isArray(F.got.reads)) ? F.got.reads : []; };
test.run("spirit.client holds nothing but its helper functions and the spirit branch's own reads", 0.2, function () {
  if (!F.got || !spiritReads().length) return false;
  const stray = Object.keys(F.got.keys).filter(function (k) { return F.got.keys[k] !== 'function' && spiritReads().indexOf(k) === -1; });
  return !stray.length ? true : false;
}, test.limit.quick);
test.run('no branch stands on spirit.client by name', 0.2, function () {
  if (!F.got) return false;
  return !Object.keys(F.got.keys).some(function (k) { return BRANCHES.indexOf(k) !== -1 || /^spirit\./.test(k); }) || false;
}, test.limit.quick);
test.run('every helper has a capital, so none is a word', 0.2, function () {
  if (!F.got || !spiritReads().length) return false;
  const asWords = Object.keys(F.got.keys).filter(function (k) { return F.got.keys[k] === 'function' && spiritReads().indexOf(k) === -1 && !/[A-Z]/.test(k); });
  return !asWords.length ? true : false;
}, test.limit.quick);


const APP_ROWS = '(function () { return Promise.resolve(window.spirit.requireScript("spirit/app/client/script.js")).then(function (A) { var D = window.spirit.client || {}; var whole = A && A.branch ? String(A.branch) : ""; ';
test.run("the app rows stand at the app branch's own path, spirit.app/<table>, with no node in it", 0.2, async function () {
  if (!F.got) return false;
  await H.until(function () { return F.page.evaluate(APP_ROWS + 'return whole.indexOf("spirit.app/") === 0 && Object.keys(D.getPath(whole) || {}).length > 0; }); })()').then(Boolean); }, 8000).catch(function () { return false; });
  F.cached = await ask(APP_ROWS + 'return JSON.stringify({ whole: whole, apps: whole ? Object.keys(D.getPath(whole) || {}).length : 0 }); }); })()');
  return !F.cached.threw && /^spirit\.app\/[^/]+$/.test(F.cached.whole) && F.cached.apps > 0 ? true : false;
}, test.limit.quick);

test.run("the app branch's client reads the app rows", 0.2, async function () {
  if (!F.got) return false;
  F.reads = await ask('(function () { var S = window.spirit; return Promise.all([S.requireScript("spirit/app/client/script.js"), S.requireScript("spirit/fs/client/script.js")]).then(function (got) { var a = got[0] || {}; var f = got[1] || {}; return JSON.stringify({ rows: typeof a.rows, watch: typeof a.watch, count: typeof a.rows === "function" ? Object.keys(a.rows()).length : 0, fsWatch: typeof f.watch }); }); })()');
  const reads = F.reads;
  return reads.rows === 'function' && reads.watch === 'function' && reads.count > 0 ? true : false;
}, test.limit.quick);
test.run("the files branch's client has a watch, which word.js follows", 0.2, function () {
  const reads = F.reads || {};
  return reads.fsWatch === 'function' ? true : false;
}, test.limit.quick);
test.run('the store keeps no map of branches by name: the one maker it hands out is makeStore, which keeps a store on a client', 0.2, function () {
  const makers = Object.keys(D || {}).filter(function (k) { return /^make/.test(k) && typeof D[k] === 'function'; });
  return (makers.length === 1 && makers[0] === 'makeStore') || false;
}, test.limit.quick);
