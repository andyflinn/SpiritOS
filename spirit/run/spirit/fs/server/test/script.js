'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const { providedNode } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const PLANTER = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
function readRun(p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return ''; } }
function codeOf(p) { return readRun(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }

test.run('spirit/fs/server/script.js is there, and answers start', 0.2, function () {
  let W = null; try { W = SPIRIT.requireScript('spirit/fs/server/script.js'); } catch (e) { W = null; }
  return (!!W && typeof W.start === 'function') || false;
}, test.limit.quick);
test.run('job/script.js keeps no watcher: it names no chokidar, no folderFlags and no startFsWatcherJob', 0.2, function () {
  const c = codeOf('spirit/job/engine/script.js');
  return (c.length > 0 && !/chokidar|folderFlags|startFsWatcherJob/.test(c)) || false;
}, test.limit.quick);
test.run('the server requires the watcher by its path, spirit/fs/server/script.js', 0.2, function () {
  return codeOf('spirit/server/script.js').indexOf("spirit.requireScript('spirit/fs/server/script.js')") !== -1 || false;
}, test.limit.quick);
test.run('the watcher requires the live flag condition by its path, spirit/fs/filter/live/script.js, and no api condition, and takes the branch and app marks from spirit.isBranchPath and spirit.isAppPath', 0.2, function () {
  const c = codeOf('spirit/fs/server/script.js');
  return (c.indexOf("requireScript('spirit/fs/filter/live/script.js')") !== -1 && c.indexOf('spirit/fs/filter/api') === -1 && !fs.existsSync(path.join(RUN, 'spirit', 'fs', 'filter', 'api')) && c.indexOf('spirit.isBranchPath') !== -1 && c.indexOf('spirit.isAppPath') !== -1) || false;
}, test.limit.quick);
test.run('nothing is left in spirit/job/chokidar/ or spirit/job/readdirp/', 0.2, function () {
  return (!fs.existsSync(path.join(RUN, 'spirit', 'job', 'chokidar')) && !fs.existsSync(path.join(RUN, 'spirit', 'job', 'readdirp'))) || false;
}, test.limit.quick);


const BASE_HASHES = {"chokidar/LICENSE":"bdfd5e0edb6089e6586c8f15e6a86fab83ffbeeda3b3b7b33734ccb8c5906965","chokidar/README.md":"1b82b52f67c8b964ad6f1c9e1ea052d305d9a16421a48f732c5d2d5a3d821b86","chokidar/handler.d.ts":"97a50b01aa5289ea4e360a4d86f2dd8fed81a03ad657439b369dcace978feca2","chokidar/handler.js":"dbc95cbb1f149acf9155fc605a5a6aeeecf354aeff7606192378d71778126450","chokidar/index.d.ts":"7c06703b5cba08462692c2df83b4ec2faedac46ecd3a6a83240db8729f0efa71","chokidar/index.js":"4d1669ff207e874eb6185b8a4f04c1e694120b9eaf6723ddea1be7ce5583b164","chokidar/package.json":"cb75ae8c3a8ac02e09efc5886a75a87256474ac8349ceea731ec389c03a70d96","readdirp/LICENSE":"dffec71d93f273d2af7b54c6c7e7e70b3289c632ec0d7253210ec21ac336d5ac","readdirp/README.md":"3a5dbfbb94a1b9dcb1321c119ed079a146f9ce0a02f177a698135456eceaaec6","readdirp/index.d.ts":"29b4fbc889e18ffcf18274ecd17a941320164a6fab2df97c416cbd9aeb5f74a1","readdirp/index.js":"a42d9f1a7de9f9db1f2e3d7afe6ca82d337a7e65a49edbbce1f62de6b1ea18f1","readdirp/package.json":"e4243493fb09c5a7b68b2128892b6e2fa3bbc1422030a2a777975fba3a1784f6"};
const BASE_LINE_6 = "import { readdirp, ReaddirpStream } from 'readdirp';";
const hashOf = function (text) { return require('crypto').createHash('sha256').update(text, 'latin1').digest('hex'); };
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const plainOf = function (file) { return fs.readFileSync(file, 'latin1').replace(/\r\n/g, '\n'); };
const OLD = 'spirit/run/node_modules/';
const NEW = 'spirit/run/spirit/fs/';
const SELF = /spirit\/run\/spirit\/fs\/server\/test\/script\.(js|md)$|spirit\/run\/spirit\/test\/(job|job-vendoredLibraries|fileSystem|fileSystem-vendoredFolders)\.(js|md)$|spirit\/run\/spirit\/app\/deskClient\/test\/(deskClient|deskClient-chokidar)\.(js|md)$/;
function git(args) { return jobRun.output({ command: 'git', args: args, cwd: REPO }); }
function code(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }
const VL = { tracked: [] };

test.run('more than a hundred tracked files on disk are read', 0.2, function () {
  VL.tracked = git(['ls-files']).split('\n').filter(Boolean).filter(function (f) { return fs.existsSync(path.join(REPO, f)); });
  return VL.tracked.length > 100 ? true : false;
}, test.limit.quick);

const movedWhole = function (rel) {
  const f = OLD + rel;
  const to = NEW + f.slice(OLD.length);
  const there = fs.existsSync(path.join(REPO, to)) && VL.tracked.indexOf(to) !== -1;
  if (!there) return false;
  if (rel === 'chokidar/index.js') return true;
  const same = hashOf(plainOf(path.join(REPO, to))) === BASE_HASHES[rel];
  return same ? true : false;
};
test.run('spirit/run/spirit/fs/chokidar/LICENSE is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/LICENSE'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/README.md is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/README.md'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/handler.d.ts is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/handler.d.ts'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/handler.js is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/handler.js'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/index.d.ts is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/index.d.ts'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/index.js is there, in git, its one changed line judged by the import checks', 0.2, function () { return movedWhole('chokidar/index.js'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/chokidar/package.json is there, in git, as it was', 0.2, function () { return movedWhole('chokidar/package.json'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/readdirp/LICENSE is there, in git, as it was', 0.2, function () { return movedWhole('readdirp/LICENSE'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/readdirp/README.md is there, in git, as it was', 0.2, function () { return movedWhole('readdirp/README.md'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/readdirp/index.d.ts is there, in git, as it was', 0.2, function () { return movedWhole('readdirp/index.d.ts'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/readdirp/index.js is there, in git, as it was', 0.2, function () { return movedWhole('readdirp/index.js'); }, test.limit.quick);
test.run('spirit/run/spirit/fs/readdirp/package.json is there, in git, as it was', 0.2, function () { return movedWhole('readdirp/package.json'); }, test.limit.quick);
const keeps = function (n) {
  const dir = path.join(REPO, NEW, n);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  return files.indexOf('package.json') !== -1 && files.some(function (x) { return /^licen[cs]e/i.test(x); }) ? true : false;
};
test.run('spirit/fs/chokidar/ keeps its package.json and licence', 0.2, function () { return keeps('chokidar'); }, test.limit.quick);
test.run('spirit/fs/readdirp/ keeps its package.json and licence', 0.2, function () { return keeps('readdirp'); }, test.limit.quick);

const idxNew = path.join(REPO, NEW, 'chokidar', 'index.js');
test.run('line 6 of chokidar\'s index.js at the base commit imports readdirp by name: put back in place of today\'s line 6, the file hashes as it did at the base commit', 0.2, function () {
  VL.now = fs.existsSync(idxNew) ? plainOf(idxNew).split('\n') : [];
  VL.was = VL.now.slice();
  if (VL.was.length > 5) VL.was[5] = BASE_LINE_6;
  VL.wasHolds = VL.now.length > 5 && hashOf(VL.was.join('\n')) === BASE_HASHES['chokidar/index.js'];
  return (VL.wasHolds && /from\s+['"]readdirp['"]/.test(BASE_LINE_6)) ? true : false;
}, test.limit.quick);
test.run('line 6 of spirit/fs/chokidar/index.js imports from "../readdirp/index.js"', 0.2, function () {
  const now = VL.now || [];
  return !!/from\s+['"]\.\.\/readdirp\/index\.js['"]/.test(now[5] || '') ? true : false;
}, test.limit.quick);
test.run('no other line of index.js changed', 0.2, function () {
  const now = VL.now || [];
  const was = VL.was || [];
  const differ = now.length ? was.map(function (l, i) { return l === now[i] ? -1 : i + 1; }).filter(function (i) { return i !== -1; }) : [];
  return VL.wasHolds && now.length === was.length && differ.length === 1 && differ[0] === 6 ? true : false;
}, test.limit.quick);
test.run('index.js names readdirp by name nowhere', 0.2, function () {
  const now = VL.now || [];
  return now.length && !now.some(function (l) { return !!/from\s+['"]readdirp['"]|require(?:Script)?\(\s*['"]readdirp['"]\s*\)/.test(l); }) ? true : false;
}, test.limit.quick);

test.run('spirit/run/spirit/fs/server/script.js, the watcher, requires chokidar by a path that is spirit/fs/chokidar/index.js', 0.2, function () {
  const u = 'spirit/run/spirit/fs/server/script.js';
  const c = code(fs.readFileSync(path.join(REPO, u), 'utf8'));
  const specs = (c.match(/require(?:Script)?\(\s*['"][^'"]*chokidar[^'"]*['"]\s*\)/g) || []).map(function (r) { return r.replace(/^require(?:Script)?\(\s*['"]|['"]\s*\)$/g, ''); });
  let to = '';
  try { to = specs.length === 1 ? require.resolve(specs[0].charAt(0) === '.' ? path.resolve(path.dirname(path.join(REPO, u)), specs[0]) : path.join(RUN, specs[0])) : ''; } catch (e) { to = ''; }
  return to === idxNew ? true : false;
}, test.limit.quick);
test.run('no file requires chokidar by its bare name', 0.2, function () {
  const byName = VL.tracked.filter(function (f) { return /\.(js|mjs|cjs|html)$/.test(f) && !SELF.test(f) && f.indexOf(NEW + 'chokidar/') !== 0; })
    .filter(function (f) { const t = fs.readFileSync(path.join(REPO, f), 'utf8'); return t.indexOf('chokidar') !== -1 && !!/require(?:Script)?\(\s*['"]chokidar['"]\s*\)|from\s+['"]chokidar['"]|import\(\s*['"]chokidar['"]\s*\)/.test(code(t)); });
  return !byName.length ? true : false;
}, test.limit.quick);

async function child(src, dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const r = await childNode.runAsync({ args: ['-e', src, dir], cwd: RUN, limitMs: 30000 });
  fs.rmSync(dir, { recursive: true, force: true });
  return String(r.stdout || '').trim();
}
const ON_READY = "const C = spirit.requireScript('spirit/fs/chokidar/index.js'); let watcher = null; const on = C.FSWatcher.prototype.on; C.FSWatcher.prototype.on = function (ev) { if (ev === 'error') watcher = this; return on.apply(this, arguments); };";
test.run('the fs-watcher job hears a file made.txt created in its folder', 0.2, async function () {
  const jobsOut = await child([
    "const fs = require('fs'), path = require('path'), dir = process.argv[1];",
    "const jobs = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
    "const W = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
    ON_READY,
    "let job = null; jobs.events.on('job-updated', function (u) {",
    "  if (job && u.id === job.id && u.data && u.data.command && u.data.command.op === 'createFile' && u.data.command.path === 'made.txt') { console.log('HEARD'); process.exit(0); } });",
    "job = W.start(dir, jobs);",
    "watcher.on('ready', function () { fs.writeFileSync(path.join(dir, 'made.txt'), 'x'); });",
    "setTimeout(function () { process.exit(0); }, 12000);",
  ].join('\n'), tempFolder('spirit/fs/server/test/vendoredFolders-jobs-test'));
  return /^HEARD/.test(jobsOut) ? true : false;
}, test.limit.slow, { why: 'it runs a watcher child process and waits on it' });

function statusAfter(code, gone) {
  return child([
    "const fs = require('fs'), path = require('path'), dir = process.argv[1];",
    "require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");",
    "const C = spirit.requireScript('spirit/fs/chokidar/index.js');",
    "let watcher = null; const on = C.FSWatcher.prototype.on;",
    "C.FSWatcher.prototype.on = function (ev) { if (ev === 'error') watcher = this; return on.apply(this, arguments); };",
    "const jobs = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
    "const W = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
    "fs.writeFileSync(path.join(dir, 'there.db'), 'x');",
    "const job = W.start(dir, jobs);",
    "if (!watcher) { console.log('NO-WATCHER'); process.exit(0); }",
    "watcher.on('ready', function () {",
    "  const at = path.join(dir, " + JSON.stringify(gone ? 'testicle.db-journal' : 'there.db') + ");",
    "  watcher.emit('error', Object.assign(new Error(" + JSON.stringify(code) + " + ': ' + at), { code: " + JSON.stringify(code) + ", path: at }));",
    "  const j = jobs.getJob(job.id); console.log('STATUS ' + (j ? j.status : 'none')); process.exit(0);",
    "});",
    "setTimeout(function () { process.exit(0); }, 12000);",
  ].join('\n'), tempFolder('spirit/fs/server/test/vendoredFolders-gone-test'));
}
test.run('an EPERM on a file already gone leaves spirit.fs running', 0.2, async function () {
  return (await statusAfter('EPERM', true)) === 'STATUS running' || false;
}, test.limit.slow, { why: 'it runs a watcher child process' });
test.run('an ENOENT on a file already gone leaves spirit.fs running', 0.2, async function () {
  return (await statusAfter('ENOENT', true)) === 'STATUS running' || false;
}, test.limit.slow, { why: 'it runs a watcher child process' });
test.run('an EBUSY on a file already gone leaves spirit.fs running', 0.2, async function () {
  return (await statusAfter('EBUSY', true)) === 'STATUS running' || false;
}, test.limit.slow, { why: 'it runs a watcher child process' });
test.run('an EPERM on a file still there marks spirit.fs failed', 0.2, async function () {
  return (await statusAfter('EPERM', false)) === 'STATUS failed' || false;
}, test.limit.slow, { why: 'it runs a watcher child process' });
test.run('an error of another kind, ENOSPC, marks spirit.fs failed', 0.2, async function () {
  return (await statusAfter('ENOSPC', true)) === 'STATUS failed' || false;
}, test.limit.slow, { why: 'it runs a watcher child process' });

let treeSent = null;
const NOT_INTRINSIC = (function () {
  const apps = path.join(RUN, 'spirit', 'app');
  const name = fs.readdirSync(apps).filter(function (a) {
    try { const m = JSON.parse(fs.readFileSync(path.join(apps, a, 'manifest.json'), 'utf8')); return m.intrinsic === false && fs.existsSync(path.join(apps, a, 'element', 'script.js')); } catch (e) { return false; }
  })[0];
  return name ? { file: 'spirit/app/' + name + '/element/script.js', json: 'spirit/app/' + name + '/manifest.json' } : {};
}());
test.run('the fs-watcher job watches the run folder, the tree is asked twice, and reads of the app jsons are counted', 0.2, function () {
  const run = function (src) { const r = childNode.run({ args: ['-e', src, RUN], cwd: RUN, limitMs: 60000 }); return r.stderr ? '' : String(r.stdout || '').trim(); };
  const out = run([
    "const fs = require('fs'), dir = process.argv[1];",
    "const jobs = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
    "const W = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
    "const job = W.start(dir, jobs);",
    "const F = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/dataset/script.js'));",
    "const rowsOf = function () { const all = F.files(); return Object.keys(all).map(function (p) { return Object.assign({ path: p }, all[p]); }); };",
    "const end = Date.now() + 40000;",
    "(function tick() {",
    "  if (!F.ready() && Date.now() < end) return setTimeout(tick, 200);",
    "  const read = fs.readFileSync; let reads = 0;",
    "  fs.readFileSync = function (f) { if (/[\\\\/]spirit[\\\\/]app[\\\\/][^\\\\/]+[\\\\/][^\\\\/]+\\.json$/.test(String(f))) reads += 1; return read.apply(fs, arguments); };",
    "  const first = rowsOf(); const second = rowsOf();",
    "  fs.readFileSync = read;",
    "  const of = function (p) { return first.filter(function (c) { return c.path === p; })[0] || null; };",
    "  console.log(JSON.stringify({ reads: reads, files: first.length, again: second.length, spirit: of('spirit/script.js'), noCore: of(" + JSON.stringify(String(NOT_INTRINSIC.file || '')) + "), ownJson: of(" + JSON.stringify(String(NOT_INTRINSIC.json || '')) + ") }));",
    "  job._stop(); process.exit(0);",
    "})();",
  ].join('\n'));
  try { treeSent = JSON.parse(String(out).trim().split('\n').pop()); } catch (e) { treeSent = null; }
  return (!!treeSent && treeSent.files > 100) || false;
}, test.limit.slow, { why: 'a watcher child process walks the whole run folder' });
test.run('the tree sent twice reads no app json from disc', 0.2, function () {
  if (!treeSent) return false;
  return treeSent.reads === 0 || false;
}, test.limit.quick);
test.run('a core file, spirit/script.js, comes with the core flag', 0.2, function () {
  if (!treeSent) return false;
  return (!!treeSent.spirit && treeSent.spirit.core === true) || false;
}, test.limit.quick);
test.run('a file of an app whose manifest says intrinsic false comes without the core flag', 0.2, function () {
  if (!NOT_INTRINSIC.file) return false;
  if (!treeSent) return false;
  return (!!treeSent.noCore && treeSent.noCore.core !== true) || false;
}, test.limit.quick);
let flagged = null;
test.run("the provided node's tree holds an app zzKept whose manifest turns intrinsic true and back, and its face's core flag is read after each", 0.2, async function () {
  const run = (await providedNode()).run;
  if (!run) return false;
  const p = PLANTER.planter(run, test);
  const manifest = function (intrinsic) { return JSON.stringify({ icon: 'z', label: 'zzKept', intrinsic: intrinsic }); };
  p.plant('spirit/app/zzKept/manifest.json', manifest(false));
  p.plant('spirit/app/zzKept/element/script.js', '\'use strict\';\n');
  p.remove('spirit/app/zzKept/zzprobe.txt');
  {
    const src = [
      "const fs = require('fs'), path = require('path');",
      "const run = process.argv[1];",
      "require(path.join(run, 'spirit', 'script.js'));",
      "const jobs = require(path.join(run, 'spirit', 'job', 'engine', 'script.js')).installJobs(1);",
      "const W = require(path.join(run, 'spirit', 'fs', 'server', 'script.js'));",
      "const job = W.start(run, jobs);",
      "const json = path.join(run, 'spirit', 'app', 'zzKept', 'manifest.json');",
      "const F = require(path.join(run, 'spirit', 'fs', 'dataset', 'script.js'));",
      "const core = function () { const c = F.file('spirit/app/zzKept/element/script.js'); return c ? c.core === true : null; };",
      "const wait = function (want, ms) { const end = Date.now() + ms; return new Promise(function (r) { (function tick() { const now = core(); if (now === want || Date.now() > end) return r(now); setTimeout(tick, 100); })(); }); };",
      "const out = { before: null, turned: null, back: null };",
      "const end = Date.now() + 40000;",
      "const probe = path.join(run, 'spirit', 'app', 'zzKept', 'zzprobe.txt');",
      "let probed = false;",
      "(function tick() { if ((!F.ready() || core() === null) && Date.now() < end) return setTimeout(tick, 50); if (!probed) { probed = true; fs.writeFileSync(probe, 'x'); } if (!F.file('spirit/app/zzKept/zzprobe.txt') && Date.now() < end) return setTimeout(tick, 50); (async function () {",
      "  out.before = core();",
      "  fs.writeFileSync(json, " + JSON.stringify(manifest(true)) + ");",
      "  out.turned = await wait(true, 10000);",
      "  fs.writeFileSync(json, " + JSON.stringify(manifest(false)) + ");",
      "  out.back = await wait(false, 10000);",
      "  console.log(JSON.stringify(out));",
      "  try { job._stop(); } catch (e) {}",
      "  process.exit(0);",
      "})(); })();",
    ].join('\n');
    const r = childNode.run({ args: ['-e', src, run], cwd: run, limitMs: 60000 });
    try { flagged = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { flagged = null; }
    return !!flagged || false;
  }
}, test.limit.long, { why: 'it runs a watcher child on the node\'s tree' });
test.run("zzKept's face, of an app whose manifest says intrinsic false, comes without the core flag", 0.2, function () {
  if (!flagged) return false;
  return flagged.before === false || false;
}, test.limit.quick);
test.run("with its manifest changed to intrinsic true, zzKept's face comes with the core flag", 0.2, function () {
  if (!flagged) return false;
  return flagged.turned === true || false;
}, test.limit.quick);
test.run("with its manifest changed back to intrinsic false, zzKept's face comes without the core flag again", 0.2, function () {
  if (!flagged) return false;
  return flagged.back === false || false;
}, test.limit.quick);


let rows = null;
test.run('the watcher runs on a scratch folder holding an old branch, a new branch, a script.js alone and an app, and its rows are read', 0.2, async function () {
  const dir = tempFolder('spirit/fs/server/test/fsServer-flags-test');
  fs.rmSync(dir, { recursive: true, force: true });
  const put = function (rel, text) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  put('spirit/zzOld/api.js', '// x\n'); put('spirit/zzOld/data.js', '// x\n');
  put('spirit/zzNew/script.js', '// x\n'); put('spirit/zzNew/client/script.js', '// x\n');
  put('spirit/zzAlone/script.js', '// x\n');
  put('spirit/app/zzApp/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz App', intrinsic: false }));
  put('spirit/app/zzApp/element/script.js', "'use strict';\n");
  try {
    const src = [
      "const fs = require('fs'), path = require('path'), dir = process.argv[1];",
      "const jobs = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
      "const W = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
      ON_READY,
      "const job = W.start(dir, jobs);",
      "let watchReady = false; if (watcher) watcher.on('ready', function () { watchReady = true; });",
      "const F = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/dataset/script.js'));",
      "const row = function (p) { const r = F.file(p); return r ? { api: r.api === true, branch: r.branch === true, app: r.app === true, live: r.live === true } : null; };",
      "const state = path.join(dir, 'spirit', 'state', 'app', 'zzApp', 'node.json');",
      "const wait = function (want, ms) { const end = Date.now() + ms; return new Promise(function (r) { (function tick() { const a = row('spirit/app/zzApp'); if ((a && a.live === want) || Date.now() > end) return r(a ? a.live : null); setTimeout(tick, 100); })(); }); };",
      "const out = {};",
      "const end = Date.now() + 40000;",
      "(function tick() {",
      "  if ((!F.ready() || !watchReady) && Date.now() < end) return setTimeout(tick, 10);",
      "  (async function () {",
      "    out.old = row('spirit/zzOld'); out.new = row('spirit/zzNew'); out.alone = row('spirit/zzAlone'); out.app = row('spirit/app/zzApp');",
      "    fs.mkdirSync(path.dirname(state), { recursive: true });",
      "    fs.writeFileSync(state, JSON.stringify({ active: true }));",
      "    out.on = await wait(true, 10000);",
      "    fs.writeFileSync(state, JSON.stringify({ active: false }));",
      "    out.off = await wait(false, 10000);",
      "    console.log(JSON.stringify(out));",
      "    try { job._stop(); } catch (e) {}",
      "    process.exit(0);",
      "  })();",
      "})();",
    ].join('\n');
    const r = await childNode.runAsync({ args: ['-e', src, dir], cwd: RUN, limitMs: 90000 });
    try { rows = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { rows = null; }
    return !!rows || false;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, test.limit.long, { why: 'it runs a watcher child process on a scratch tree' });
test.run('a folder holding api.js and data.js, the old branch shape, carries neither api nor branch', 0.2, function () { return (!!rows && !!rows.old && rows.old.api === false && rows.old.branch === false) || false; }, test.limit.quick);
test.run('a folder holding script.js and client/script.js carries branch, and not api', 0.2, function () { return (!!rows && !!rows.new && rows.new.branch === true && rows.new.api === false) || false; }, test.limit.quick);
test.run('a folder holding script.js alone carries neither api nor branch', 0.2, function () { return (!!rows && !!rows.alone && rows.alone.branch === false && rows.alone.api === false) || false; }, test.limit.quick);
test.run('an app folder carries app, and is not live with no node.json', 0.2, function () { return (!!rows && !!rows.app && rows.app.app === true && rows.app.live === false) || false; }, test.limit.quick);
test.run('its node.json written active true makes it live', 0.2, function () { return (!!rows && rows.on === true) || false; }, test.limit.quick);
test.run('its node.json changed to active false makes it not live again', 0.2, function () { return (!!rows && rows.off === false) || false; }, test.limit.quick);

let newApps = null;
const MANIFEST = { icon: 'Z', label: 'Zz App', intrinsic: false };
const NEW_APPS = {
  zzServer: { manifest: MANIFEST, files: ['script.js', 'server/script.js', 'client/script.js'] },
  zzServerNoClient: { manifest: MANIFEST, files: ['script.js', 'server/script.js'] },
  zzCgi: { manifest: MANIFEST, files: ['cgi/script.js', 'script.js', 'client/script.js'] },
  zzCgiServer: { manifest: MANIFEST, files: ['cgi/script.js', 'script.js', 'client/script.js', 'server/script.js'] },
  zzRun: { manifest: MANIFEST, files: ['run/script.js', 'script.js', 'client/script.js'] },
  zzFace: { manifest: MANIFEST, files: ['element/script.js'] },
  zzOldManifest: { manifest: { shell: { mount: true } }, files: ['element/script.js'] },
  zzBroken: { manifest: '{ "icon": "Z", "label": tr', files: ['element/script.js'] },
};
test.run('the watcher runs on a scratch folder holding new-style apps, each with its manifest.json, and their rows are read', 0.2, async function () {
  const dir = tempFolder('spirit/fs/server/test/fsServer-newApps-test');
  fs.rmSync(dir, { recursive: true, force: true });
  const put = function (rel, text) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  Object.keys(NEW_APPS).forEach(function (n) {
    const a = NEW_APPS[n];
    put('spirit/zzApps/' + n + '/manifest.json', typeof a.manifest === 'string' ? a.manifest : JSON.stringify(a.manifest));
    a.files.forEach(function (f) { put('spirit/zzApps/' + n + '/' + f, '// x\n'); });
  });
  try {
    const src = [
      "const fs = require('fs'), path = require('path'), dir = process.argv[1];",
      "const jobs = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
      "const W = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
      ON_READY,
      "const job = W.start(dir, jobs);",
      "let watchReady = false; if (watcher) watcher.on('ready', function () { watchReady = true; });",
      "const F = (require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/dataset/script.js'));",
      "const names = " + JSON.stringify(Object.keys(NEW_APPS)) + ";",
      "const end = Date.now() + 40000;",
      "(function tick() {",
      "  if ((!F.ready() || !watchReady) && Date.now() < end) return setTimeout(tick, 10);",
      "  (function () {",
      "    const out = {};",
      "    names.forEach(function (n) { const r = F.file('spirit/zzApps/' + n); out[n] = r ? { app: r.app === true, branch: r.branch === true } : null; });",
      "    console.log(JSON.stringify(out));",
      "    try { job._stop(); } catch (e) {}",
      "    process.exit(0);",
      "  })();",
      "})();",
    ].join('\n');
    const r = await childNode.runAsync({ args: ['-e', src, dir], cwd: RUN, limitMs: 90000 });
    try { newApps = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { newApps = null; }
    return (!!newApps && Object.keys(NEW_APPS).every(function (n) { return !!newApps[n]; })) || false;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, test.limit.long, { why: 'it runs a watcher child process on a scratch tree' });
const flagOf = function (n) { return newApps && newApps[n] ? newApps[n] : null; };
test.run('server/script.js with script.js and client/script.js: an app, and a branch', 0.2, function () { const r = flagOf('zzServer'); return (!!r && r.app === true && r.branch === true) || false; }, test.limit.quick);
test.run('server/script.js with no client/script.js: no app', 0.2, function () { const r = flagOf('zzServerNoClient'); return (!!r && r.app === false) || false; }, test.limit.quick);
test.run('cgi/script.js with script.js and client/script.js, no server/script.js: an app', 0.2, function () { const r = flagOf('zzCgi'); return (!!r && r.app === true) || false; }, test.limit.quick);
test.run('cgi/script.js beside server/script.js: no app', 0.2, function () { const r = flagOf('zzCgiServer'); return (!!r && r.app === false) || false; }, test.limit.quick);
test.run('run/script.js with script.js and client/script.js, the one-shot kind that went: no app', 0.2, function () { const r = flagOf('zzRun'); return (!!r && r.app === false) || false; }, test.limit.quick);
test.run('element/script.js: an app', 0.2, function () { const r = flagOf('zzFace'); return (!!r && r.app === true) || false; }, test.limit.quick);
test.run('a manifest of the old shape, shell mount true, beside element/script.js: no app', 0.2, function () { const r = flagOf('zzOldManifest'); return (!!r && r.app === false) || false; }, test.limit.quick);
test.run('a manifest.json that is no JSON: no app', 0.2, function () { const r = flagOf('zzBroken'); return (!!r && r.app === false) || false; }, test.limit.quick);

function treeAs(run, relay) {
  const src = [
    "const dir = process.argv[1];",
    "require(" + JSON.stringify(path.join(run, 'spirit', 'script.js')) + ");",
    relay ? "spirit.IS_RELAY = true;" : "",
    "const jobs = (require(" + JSON.stringify(path.join(run, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/job/engine/script.js')).installJobs(1);",
    "const W = (require(" + JSON.stringify(path.join(run, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/server/script.js'));",
    "const job = W.start(dir, jobs);",
    "const F = (require(" + JSON.stringify(path.join(run, 'spirit', 'script.js')) + "), spirit.requireScript('spirit/fs/dataset/script.js'));",
    "const end = Date.now() + 40000;",
    "(function tick() {",
    "  if (!F.ready() && Date.now() < end) return setTimeout(tick, 200);",
    "  const all = F.files(); const out = {};",
    "  Object.keys(all).forEach(function (p) { const h = all[p]; out[p] = { kind: h.kind, api: h.api === true, branch: h.branch === true, app: h.app === true }; });",
    "  job._stop(); process.stdout.write('\\nTREE ' + JSON.stringify(out) + '\\n', function () { process.exit(0); });",
    "})();",
  ].join('\n');
  const r = childNode.run({ args: ['-e', src, run], cwd: run, limitMs: 60000 });
  const line = String(r.stdout || '').split('\n').filter(function (l) { return l.indexOf('TREE ') === 0; })[0];
  try { return line ? JSON.parse(line.slice(5)) : null; } catch (e) { return null; }
}
const AS = { node: null, relay: null, homes: [], plain: '', servers: null };
function outside(p) { return p !== 'spirit' && p.indexOf('spirit/') !== 0; }
function underServer(p) { if (!AS.servers) AS.servers = appDirs().filter(appServer); return AS.servers.some(function (d) { return p === d || p.indexOf(d + '/') === 0; }); }
function relayHolds(p) {
  if (outside(p)) return true;
  if (underServer(p)) return false;
  if (p === 'spirit' || /^spirit\/[^/]+$/.test(p) && AS.node[p] && AS.node[p].kind === 'file') return true;
  return AS.homes.some(function (h) { return p === h || p.indexOf(h + '/') === 0; });
}
test.run('the watcher on the provided node\'s run folder hands its tree as a node and as a relay', 0.2, async function () {
  const run = (await providedNode()).run;
  if (!run) return false;
  const p = PLANTER.planter(run, test);
  try {
    p.plant('zzOutside/kept.txt', 'x');
    p.plant('spirit/app/zzold/zzold.json', JSON.stringify({ identity: { icon: 'o', label: 'Zz Old', intrinsic: false }, shell: { mount: true }, node: { mount: true } }));
    ['zzold.js', 'api.js', 'data.js', 'element.js'].forEach(function (n) { p.plant('spirit/app/zzold/' + n, "'use strict';\n"); });
    ['api.js', 'data.js'].forEach(function (n) { p.plant('spirit/zzoldbranch/' + n, "'use strict';\nmodule.exports = { verbs: {} };\n"); });
    ['script.js', 'client/script.js'].forEach(function (n) { if (!fs.existsSync(path.join(run, 'spirit', 'relay', n))) p.plant('spirit/relay/' + n, "'use strict';\n"); });
    AS.node = treeAs(run, false);
    AS.relay = treeAs(run, true);
  } finally { p.restore(); }
  if (!AS.node || !AS.relay) return false;
  AS.homes = Object.keys(AS.node).filter(function (p) {
    const h = AS.node[p];
    return h.kind === 'folder' && ((/^spirit\/[^/]+$/.test(p) && (h.api || h.branch)) || h.app);
  });
  if (AS.homes.indexOf('spirit/relay') === -1) AS.homes.push('spirit/relay');
  const plainDir = Object.keys(AS.node).filter(function (p) { const h = AS.node[p]; return /^spirit\/[^/]+$/.test(p) && h.kind === 'folder' && !h.api && !h.branch && !h.app && !relayHolds(p); })
    .filter(function (d) { return Object.keys(AS.node).some(function (q) { return q.indexOf(d + '/') === 0 && AS.node[q].kind === 'file'; }); })[0] || '';
  AS.plain = plainDir ? Object.keys(AS.node).filter(function (q) { return q.indexOf(plainDir + '/') === 0 && AS.node[q].kind === 'file'; })[0] : '';
  return (AS.homes.length > 5 && !!AS.plain) || false;
}, test.limit.long, { why: 'it takes a lab tree and walks it as node and relay' });
test.run('as a node, the tree holds a file of a trunk folder that is no branch and no app', 0.2, function () {
  return (!!AS.node && !!AS.plain && !!AS.node[AS.plain]) || false;
}, test.limit.quick);
test.run('as a relay, the tree holds spirit/script.js: spirit is always loaded', 0.2, function () {
  return (!!AS.relay && !!AS.relay['spirit/script.js']) || false;
}, test.limit.quick);
test.run('as a relay, the tree holds every path outside spirit/', 0.2, function () {
  if (!AS.node || !AS.relay) return false;
  const out = Object.keys(AS.node).filter(outside);
  return (out.length > 0 && out.every(function (p) { return !!AS.relay[p]; })) || false;
}, test.limit.quick);
test.run('as a relay, the tree holds every path at or under each trunk branch and each app folder, an app server\'s aside', 0.2, function () {
  if (!AS.node || !AS.relay || !AS.homes.length) return false;
  return Object.keys(AS.node).filter(function (p) { return relayHolds(p) && p !== 'spirit'; }).every(function (p) { return !!AS.relay[p]; }) || false;
}, test.limit.quick);
test.run('as a relay, the tree holds nothing at or under an app server\'s folder', 0.2, function () {
  if (!AS.node || !AS.relay) return false;
  const servers = appDirs().filter(function (d) { return appServer(d); });
  if (servers.length < 3) return false;
  return Object.keys(AS.relay).every(function (p) { return !underServer(p); }) || false;
}, test.limit.quick);
test.run('as a relay, the tree holds nothing else: not that file of a trunk folder that is no branch and no app', 0.2, function () {
  if (!AS.node || !AS.relay || !AS.plain) return false;
  return (!AS.relay[AS.plain] && Object.keys(AS.relay).every(relayHolds)) || false;
}, test.limit.quick);
test.run('as a node, the tree never marks spirit/relay as a branch, though it has the branch mark', 0.2, function () {
  const r = AS.node && AS.node['spirit/relay'];
  return (!!r && r.kind === 'folder' && !r.branch && !r.api) || false;
}, test.limit.quick);
test.run('as a relay, the tree marks spirit/relay as a branch', 0.2, function () {
  const r = AS.relay && AS.relay['spirit/relay'];
  return (!!r && r.branch === true) || false;
}, test.limit.quick);
function readOrNull(p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return null; } }
const SERVER_OF = {};
function appServer(dir) {
  if (!(dir in SERVER_OF)) SERVER_OF[dir] = readOrNull(dir + '/manifest.json') != null && readOrNull(dir + '/server/script.js') != null;
  return SERVER_OF[dir];
}
function oneShot(dir) { return !appServer(dir) && !!AS.node[dir + '/cgi/script.js']; }
function appDirs() { return Object.keys(AS.node || {}).filter(function (p) { return AS.node[p].kind === 'folder' && AS.node[p].app; }); }
test.run('as a relay, an app server is marked neither an app nor a branch', 0.2, function () {
  if (!AS.node || !AS.relay) return false;
  const servers = appDirs().filter(function (p) { return appServer(p); });
  if (servers.length < 3) return false;
  return servers.every(function (p) { const r = AS.relay[p]; return !r || (!r.app && !r.branch); }) || false;
}, test.limit.quick);
test.run('a folder of the old app format is marked no app', 0.2, function () {
  const r = AS.node && AS.node['spirit/app/zzold'];
  return (!!r && r.kind === 'folder' && r.app === false) || false;
}, test.limit.quick);
test.run('a folder of the old branch shape, api.js and data.js and no script.js, is marked neither api nor branch', 0.2, function () {
  const r = AS.node && AS.node['spirit/zzoldbranch'];
  return (!!r && r.kind === 'folder' && r.api === false && r.branch === false) || false;
}, test.limit.quick);
test.run('no folder of the tree is marked api', 0.2, function () {
  if (!AS.node) return false;
  return Object.keys(AS.node).every(function (p) { return AS.node[p].api !== true; }) || false;
}, test.limit.quick);
test.run('as a relay, a cgi-style app outside an app server\'s folder keeps the marks the node gives it', 0.2, function () {
  if (!AS.node || !AS.relay) return false;
  const shots = appDirs().filter(oneShot).filter(function (p) { return !underServer(p); });
  if (!shots.length) return false;
  return shots.every(function (p) { const r = AS.relay[p], n = AS.node[p]; return !!r && r.app === n.app && r.api === n.api && r.branch === n.branch; }) || false;
}, test.limit.quick);
