'use strict';

// spirit/run/spirit/nodeSearches/test/script.js
// The tests of spirit/nodeSearches/script.js, and of no other module (spec: ./script.md). Its own test, owed since the
// rule "every production script has its own test" (goal/G47.1, box v72).
//
// The node's jobs and files, searched rather than listed (puppets/G2): spirit.job.search, spirit.job.get and fs.search. The jobs
// table is planted (listJobs, getJob, fsTreeEntries), and the files a contents search reads are in a scratch folder.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = require('../../tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/nodeSearches/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/nodeSearches'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
require(path.join(RUN, 'spirit', 'script.js'));
const { createNodeSearches } = S.requireScript('spirit/nodeSearches/script.js');
const limits = S.requireScript('spirit/limits/script.js');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function keys(r) { return ((r && r.items) || []).map(function (i) { return i.key; }); }
const MIME = { '.txt': 'text/plain', '.js': 'application/javascript', '.png': 'image/png' };
const JOBS = [
  { id: 'spirit.fs', status: 'running', data: { roots: 1 }, _timer: 'internal' },
  { id: 'natter.relay', status: 'idle', data: { note: 'zanzibar' } },
  { id: 'desk.loop', status: 'running' },
];
// A scratch run folder, and the tree entries the watcher would hold for it.
const ROOT = ownTemp('spirit-nodesearches-');
function put(rel, text) { fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true }); fs.writeFileSync(path.join(ROOT, rel), text); }
put('app/notes.txt', 'nothing here\nthe quokka sleeps\nanother quokka line\n');
put('app/quokka.txt', 'no such animal in this file\n');
put('app/code.js', 'var a = 1;\n// quokka\n');
put('app/picture.png', 'quokka quokka quokka\n');
put('app/big.txt', 'quokka\n' + 'x'.repeat(1024 * 1024 + 10));
const TREE = [
  { name: 'app', relativePath: 'app', kind: 'folder' },
  { name: 'big.txt', relativePath: 'app/big.txt', kind: 'file' },
  { name: 'code.js', relativePath: 'app/code.js', kind: 'file' },
  { name: 'notes.txt', relativePath: 'app/notes.txt', kind: 'file' },
  { name: 'picture.png', relativePath: 'app/picture.png', kind: 'file' },
  { name: 'quokka.txt', relativePath: 'app/quokka.txt', kind: 'file' },
];
// THE TREE IS THE FS DATASET'S (goal/G49.2: fs.search reads spirit/fs/dataset/script.js's entries, never a tree handed in; the
// planted fsTreeEntries went unread, goal/G49.41, cw's trace): this process says it is fed here, as the node's file watcher does
// (spirit/fs/server/script.js, start), and each search plants its own tree there first, the way the watcher writes a row: a tree
// command taken by the store as the spirit.fs job.
const DATASET = S.requireScript('spirit/fs/dataset/script.js');
DATASET.FedHere();
const STORE = S.requireScript('spirit/client/script.js');
function plantTree(tree) {
  const at = new Date().toISOString();
  const take = function (command) { STORE.takeJob({ id: 'spirit.fs', data: { command: command } }); };
  Object.keys(DATASET.files()).sort().reverse().forEach(function (p) { const was = DATASET.file(p); if (was) take({ op: was.kind === 'folder' ? 'deleteDirectory' : 'deleteFile', path: p }); });
  tree.forEach(function (e) { take(DATASET.CommandOf(e.kind === 'folder' ? 'createDirectory' : 'createFile', e.relativePath, at, { kind: e.kind })); });
}
function searches(jobs, tree) {
  const n = createNodeSearches({
    rootDir: ROOT, mimeTypes: MIME,
    jobs: { listJobs: function () { return jobs; }, getJob: function (k) { return jobs.filter(function (j) { return j.id === k; })[0] || null; } },
  });
  const fsSearch = n.fsSearch, jobsGet = n.jobsGet;
  n.fsSearch = function (body) { plantTree(tree); return fsSearch.call(n, body); };
  // The fs job's count is the dataset's too.
  n.jobsGet = function (body) { plantTree(tree); return jobsGet.call(n, body); };
  return n;
}
const N = searches(JOBS, TREE);

// ── spirit.job.search ──
test.run('spirit.job.search with no words, or *, is every job in the listing\'s order, key and label', 0.2, function () {
  const a = N.jobsSearch({ q: '' }), b = N.jobsSearch({ q: '*' });
  const want = [{ key: 'spirit.fs', label: 'spirit.fs (running)' }, { key: 'natter.relay', label: 'natter.relay (idle)' }, { key: 'desk.loop', label: 'desk.loop (running)' }];
  return (a.ok && short(a.items) === short(want) && short(b.items) === short(want) && a.more === false) || false;
}, test.limit.quick);
test.run('spirit.job.search ranks the words over the whole job as it is served, the match first', 0.2, function () {
  const got = keys(N.jobsSearch({ q: 'zanzibar' }));
  return got[0] === 'natter.relay' || false;
}, test.limit.quick);
test.run('spirit.job.search is cut by bytes, never by rows: what does not fit says more', 0.2, function () {
  const many = [];
  for (let i = 0; i < 2000; i += 1) many.push({ id: 'job.' + i, status: 'idle' });
  const r = searches(many, []).jobsSearch({ q: '' });
  const bytes = Buffer.byteLength(JSON.stringify({ ok: true, items: r.items, more: r.more }), 'utf8');
  return (r.more === true && r.items.length > 0 && r.items.length < 2000 && bytes <= limits.PLAINTEXT_MAX) || false;
}, test.limit.quick);

// ── spirit.job.get ──
test.run('spirit.job.get answers one job, without its internals whose names start with an underscore', 0.2, function () {
  const r = N.jobsGet({ key: 'natter.relay' }), fsJob = N.jobsGet({ key: 'spirit.fs' });
  return (r.ok && r.key === 'natter.relay' && !('data' in r.job) && !('app' in r.job) && fsJob.ok && !('_timer' in fsJob.job)) || false;
}, test.limit.quick);
test.run('the file watcher hands on nothing of what it published: no data, so no file list and no last command', 0.2, function () {
  const j = N.jobsGet({ key: 'spirit.fs' }).job || {};
  // goal/G49.52 (Andy: only publish and subscribe carry what a process puts out): job.get has no data and no app.
  return (!('data' in j) && !('app' in j)) || false;
}, test.limit.quick);
test.run('spirit.job.get with no key answers 400 key required, and with an unknown key 404 job not found', 0.2, function () {
  const a = N.jobsGet({}), b = N.jobsGet({ key: 'no.such' });
  return (a.status === 400 && a.error === 'key required' && b.status === 404 && b.error === 'job not found') || false;
}, test.limit.quick);
test.run('spirit.job.get of a job too big for a packet is refused, never cut', 0.2, function () {
  const r = searches([{ id: 'huge', status: 'idle', log: [{ timestamp: 1, message: 'x'.repeat(limits.PLAINTEXT_MAX + 10) }] }], []).jobsGet({ key: 'huge' });
  return (r.ok === false && r.status === 413) || false;
}, test.limit.quick);

// ── fs.search by name and path ──
test.run('fs.search with no words is the whole tree in path order, a folder with its trailing slash', 0.2, function () {
  const got = keys(N.fsSearch({ q: '' }));
  return short(got) === short(['app/', 'app/big.txt', 'app/code.js', 'app/notes.txt', 'app/picture.png', 'app/quokka.txt']) || false;
}, test.limit.quick);
test.run('fs.search by words ranks the entries, best first, and lists an entry sharing no letter last: nothing is left out', 0.2, function () {
  const r = N.fsSearch({ q: 'quokka' });
  const tree = [{ name: 'zz', relativePath: 'zz', kind: 'file' }, { name: 'quokka.txt', relativePath: 'app/quokka.txt', kind: 'file' }];
  const two = keys(searches(JOBS, tree).fsSearch({ q: 'quokka.txt' }));
  return (keys(r)[0] === 'app/quokka.txt' && short(two) === short(['app/quokka.txt', 'zz'])) || false;
}, test.limit.quick);
test.run('fs.search\'s words are a person\'s, not a pattern: * and ? match nothing special', 0.2, function () {
  const got = keys(N.fsSearch({ q: '*.png' }));
  return got[0] === 'app/picture.png' || false;
}, test.limit.quick);
test.run('fs.search is cut by bytes: a tree too big for one answer says more', 0.2, function () {
  const tree = [];
  for (let i = 0; i < 2000; i += 1) tree.push({ name: 'f' + i, relativePath: 'app/f' + i, kind: 'file' });
  const r = searches(JOBS, tree).fsSearch({ q: '' });
  return (r.more === true && r.items.length > 0 && r.items.length < 2000) || false;
}, test.limit.quick);

// ── fs.search inside the text files (goal/G29.11) ──
const C = N.fsSearch({ q: 'quokka', contents: true });
// goal/G49.61 (Andy: "every fucking search must return the fullest bucket possible"): every file is a row, the words only rank; a file they do not hit
// takes the lowest place, score 0, and a text file is the only one read.
const scoreOf = function (k) { const row = (C.items || []).filter(function (i) { return i.key === k; })[0]; try { return row ? JSON.parse(row.label).score : null; } catch (e) { return null; } };
test.run('with contents set to yes, files are ranked by their contents alone, never by their names: the file holding the words stands above the file named by them, which takes the lowest place', 0.2, function () {
  const got = keys(C);
  return (got.indexOf('app/notes.txt') !== -1 && got.indexOf('app/quokka.txt') !== -1 && got.indexOf('app/notes.txt') < got.indexOf('app/quokka.txt') && scoreOf('app/quokka.txt') === 0 && scoreOf('app/notes.txt') > 0) || false;
}, test.limit.quick);
test.run('only text files are read: javascript is and ranks, a png is not read and takes the lowest place', 0.2, function () {
  return (keys(C).indexOf('app/picture.png') !== -1 && scoreOf('app/picture.png') === 0 && scoreOf('app/code.js') > 0) || false;
}, test.limit.quick);
test.run('a file above 1 MB is never read: it is listed and takes the lowest place', 0.2, function () {
  return (keys(C).indexOf('app/big.txt') !== -1 && scoreOf('app/big.txt') === 0) || false;
}, test.limit.quick);
test.run('each file answers its path, its score and its first matched line', 0.2, function () {
  const row = (C.items || []).filter(function (i) { return i.key === 'app/notes.txt'; })[0];
  let l = null;
  try { l = JSON.parse(row.label); } catch (e) { l = null; }
  return (!!l && l.path === 'app/notes.txt' && l.line === 2 && l.score > 0 && l.score < 1) || false;
}, test.limit.quick);
test.run('more matched lines score higher, by m / (m + 10) for m matched lines, never by the file\'s length', 0.2, function () {
  const sc = {};
  (C.items || []).forEach(function (i) { sc[i.key] = JSON.parse(i.label).score; });
  return (sc['app/notes.txt'] > sc['app/code.js'] && keys(C)[0] === 'app/notes.txt') || false;
}, test.limit.quick);
test.run('contents set to yes with no words answers the tree by name, never every file read', 0.2, function () {
  return keys(N.fsSearch({ q: '', contents: true })).length === TREE.length || false;
}, test.limit.quick);
