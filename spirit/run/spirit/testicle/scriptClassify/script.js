'use strict';
// spirit/run/spirit/testicle/scriptClassify/script.js
// THE CLASSIFIER, A "SPECIAL" GENERAL TEST UNDER ITS OWN NAME (goal/G47.1, box v94, 1). Its contract: ./scriptClassify.md.
//
//   node spirit/testicle/scriptClassify/script.js [<script> ...]
//
// The box: "the script MUST be classified by loading it", "every script is loaded twice, once as a node script and once in
// a page: a crash on the node for lack of a browser function (window, document): browser-only; a crash in the page for
// lack of a node function (require, fs, http, crypto, process): node-only; no crash in either: it runs on both, neither
// flag; a crash in both: unclassifyable", "the node side counts only a thrown error, and reads its reason ... A process
// that ends with nothing caught has loaded, whatever its exit code", "a load that is not complete in 3 seconds counts as
// crash/hang: not classifyable", "classify hard-codes server.js and relayServer.js as node-only", "it ... runs where all
// tests run, in its own scratch node (booted once per run)", "its severity is 0.8".
//
// Each script given (none given: every product script of the tree) is one test, "classifyable", reported for that script
// (testReport's opts.script). Classified, it tells the node's testicle by its script verb, op set {script, browserOnly,
// nodeOnly} and passes; not classifyable, it fails, saying both loads' answers. testicle's server runs it by itself.
const SPIRIT = require('../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { Worker } = require('worker_threads');
// RUN ONLY AS A COMMAND (goal/G49.42, the node's one-slot checks: "required alone, a script ... prints nothing, leaves no timer"):
// testicle starts it as a process; required, it judges nothing, starts nothing and prints nothing, its reporter not even loaded.
const AS_COMMAND = require.main === module;
const test = AS_COMMAND ? SPIRIT.requireScript('spirit/testicle/testReport/script.js') : null;
const { until, freePort, findChrome, chromePage, WAIT } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const RUN = path.join(__dirname, '..', '..', '..');
// Every node this test uses is one of lab's (goal/G47.3): its tree by scratchTree, its node by startNodeOn.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
// "a load that is not complete in 3 seconds counts as crash/hang".
const LOAD_MS = 3000;
// "classify hard-codes server.js and relayServer.js as node-only": never loaded.
// The node's own script too: loaded, it starts a node (" is already running"), as the relay's and the server's do.
const NODE_ONLY = ['spirit/server/script.js', 'spirit/server/relay/script.js', 'spirit/server/node/script.js'];
// A FILE IN A TEST FOLDER IS NEVER LOADED (a tool of the test system with a test of its own, testReport.js, testModule.js,
// or a test itself): loading a test runs it. Tests and their tools run on the node: node-only, as server.js is.
function neverLoaded(rel) { return NODE_ONLY.indexOf(rel) !== -1 || /(^|\/)test\//.test(rel); }
// Its own bare page, written into its scratch copy only.
const BARE = 'zz-classify.html';
// What a page lacks, and what the node lacks, as the error a load threw names it.
// A script the node will not serve to a page (answered 404 though it is on disc) is one a page cannot have at all.
const LACKS_NODE = /answered 404|\b(require|process|module|exports|__dirname|__filename|Buffer|global) is not defined\b|Cannot find module|\bfs\b.*not defined/;
const LACKS_BROWSER = /\b(window|document|navigator|location|localStorage|sessionStorage|HTMLElement|customElements|getComputedStyle) is not defined\b/;

function posix(p) { return String(p).split(path.sep).join('/'); }
// Every product script, vendored code left out, as testicle leaves it out (it never watches it).
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
function productScripts() {
  return execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !/(^|\/)test\//.test(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f)); });
}
const given = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; })
  .map(function (a) { return posix(a).replace(/^\.?\//, ''); });
const SCRIPTS = given.length ? given : productScripts();

// THE NODE SIDE: the script required in a worker thread of its own, inside a try; what it caught is told to the classifier.
// Nothing told and the worker ended: it loaded, whatever its exit code. Still running at the limit: a hang, and the worker
// is stopped. A WORKER PER SCRIPT, NOT A PROCESS (goal/G49.8; andy-ubuntu: "cw, go", on cw's measurement: 311 scripts, 10.0 s
// as processes, 5.0 s as workers, every answer the same): a worker has its own module cache and its own globals, so each
// script still loads alone with its whole chain recorded (goal/G47.6, box point 3), and its exit, a late throw or a hang
// ends only that worker.
// THE WORKER IS A FILE OF THE SCRATCH TREE (goal/G49.27; Andy: "are they product (and adhere to product rules) or are they
// tests?!"): ./nodeLoad/script.js, that tree's own copy, loads the script through that tree's spirit object; this process loads
// no module of another tree. Once code written into a string here.
const NODE_LOAD = 'spirit/testicle/scriptClassify/nodeLoad/script.js';
function loadOnNode(run, rel) {
  return new Promise(function (resolve) {
    let w = null;
    try { w = new Worker(path.join(run, NODE_LOAD), { workerData: { rel: rel }, stdout: true, stderr: true }); } catch (e) { return resolve({ err: String(e && e.message || e) }); }
    // Its output is not read: only what it tells counts.
    w.stdout.resume(); w.stderr.resume();
    let told = null;
    let done = false;
    const finish = function (r) {
      if (done) return;
      done = true;
      clearTimeout(t);
      w.terminate().then(function () { resolve(r); }, function () { resolve(r); });
    };
    // A first answer wins; a throw within 50 ms after it (a timer the script left) replaces a clean one, as the process's did.
    w.on('message', function (m) { if (told && told.err) return; told = m; if (!m.err) setTimeout(function () { finish(told); }, 50); else finish(m); });
    w.on('error', function (e) { finish({ err: String(e && e.message || e) }); });
    w.on('exit', function () { finish(told || { err: '' }); });
    const t = setTimeout(function () { finish(told || { err: true, hung: true }); }, LOAD_MS);
  });
}

// THE APPS WITH A SERVER, FOUND IN THE TREE BY THE APP FILTER (goal/G49.27, Q8; Andy: the tools find the apps themselves): each
// folder of spirit/app/ the spirit object marks an app (spirit.isAppPath, the fs cache's own mark), testicle's left out (it would
// classify again inside this one), that holds a server/script.js (goal/G49.29: what kind of app it is, its folders say; the old
// <name>.json's node mount is read no more, goal/G49.38). Answers their run paths, spirit/app/<name>, each as the walk found it.
const IS_APP = SPIRIT.isAppPath;
function serverApps(run) {
  const apps = path.join(run, 'spirit', 'app');
  const has = function (rel) { return fs.existsSync(path.join(run, rel)); };
  const read = function (rel) { try { return fs.readFileSync(path.join(run, rel), 'utf8'); } catch (e) { return null; } };
  let found = [];
  try { found = fs.readdirSync(apps, { withFileTypes: true }).filter(function (d) { return d.isDirectory() && d.name !== 'testicle'; }); } catch (e) { return []; }
  return found.map(function (d) { return path.join(apps, d.name); }).filter(function (full) {
    const rel = posix(path.relative(run, full));
    if (!IS_APP(rel, has, read)) return false;
    return has(SPIRIT.appParts(rel).server);
  }).map(function (full) { return posix(path.relative(run, full)); });
}

// THE PAGE SIDE: a fresh face page of the scratch node, the script required there; a thrown error or one the page reported
// is its answer; not answered in time, a hang.
// ITS OWN SCRATCH NODE, ON A LAB NODE (goal/G47.3) HOLDING THIS TREE AS IT STANDS (its commit and its uncommitted edits, so a
// script not yet committed is classified too), then spirit/server/script.js started there on a free port, its DEBUG on.
async function ownScratch() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  // EVERY SCRIPT IT CLASSIFIES, AS IT STANDS ON DISC (goal/G47.1, found on testicle.js's planted scripts): lab's tree holds
  // the tracked files, so a script git does not track (a new one, or one under a .gitignored folder) was missing there:
  // on the node it "loaded", in the page it answered 404, and it came out node-only without ever being loaded.
  SCRIPTS.forEach(function (rel) {
    const from = path.join(RUN, rel);
    if (!fs.existsSync(from)) return;
    const to = path.join(run, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  });
  // EVERY APP'S SERVER ON, testicle's left off (it would classify again inside this one): an app's client/script.js asks its branch's
  // interface on a page, which a node answers only while that server is on; off, the page would fail for the scratch
  // node's sake, not the script's.
  serverApps(run).forEach(function (app) {
    // The app's switch in its own state folder, spirit.statePath's place (goal/G49.17: spirit/state/app/<name>/).
    const dir = path.join(run, ...SPIRIT.statePath(app).split('/'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'node.json'), JSON.stringify({ active: true }));
  });
  // A BARE PAGE OF ITS OWN, in the copy only (in a test folder, so its node, DEBUG on, serves it at /DEBUG/<path>): spirit.js by its script tag and nothing else (no data-spirit, so no shell
  // boots), every error the page meets kept from its first line on.
  fs.writeFileSync(path.join(run, 'spirit', 'test', BARE), '<!doctype html><html><head><meta charset="utf-8"><script>window.pageErrors = [];' +
    ' window.addEventListener("error", function (e) { window.pageErrors.push(String(e.message)); });</script><script src="/spirit/script.js"></script></head><body></body></html>\n');
  const port = await freePort();
  const child = LABH.startNodeOn(run, port, { windowsHide: true });
  const base = 'http://127.0.0.1:' + port;
  const post = function (call, args) {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
  };
  const up = await until(function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 60000);
  // spirit.debug, node.debug before goal/G49.23 (box v22 Part 2).
  if (up) await post('spirit.debug', { debug: { on: true } }).catch(function () { /* the page loads without it */ });
  return { root: root, base: base, child: child, up: up };
}
// THE NODE TESTICLE HANDS ITS RUNS, WHEN IT HANDS ONE (goal/G49.8; Andy: "make it smaller! make it faster!", "do it."; wsl's
// point 3: each classifying run started its own scratch node and Chrome, about 3 s of its 3.8 s): named in SPIRIT_MOUNT_BASE
// and SPIRIT_MOUNT_RUN, its Chrome in SPIRIT_CHROME_PORT (chromePage takes it). The scripts and the bare page are planted in
// its tree as in an own one, and every app's server is switched on there by app.active, as its owner turns one on, testicle's
// left off. Run by hand, with nothing handed, it boots its own as before.
async function handedScratch() {
  const base = process.env.SPIRIT_MOUNT_BASE;
  const run = path.resolve(process.env.SPIRIT_MOUNT_RUN);
  SCRIPTS.forEach(function (rel) {
    const from = path.join(RUN, rel);
    if (!fs.existsSync(from)) return;
    const to = path.join(run, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  });
  fs.writeFileSync(path.join(run, 'spirit', 'test', BARE), '<!doctype html><html><head><meta charset="utf-8"><script>window.pageErrors = [];' +
    ' window.addEventListener("error", function (e) { window.pageErrors.push(String(e.message)); });</script><script src="/spirit/script.js"></script></head><body></body></html>\n');
  const post = function (call, args) {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) })
      .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
  };
  const up = await until(function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 30000);
  if (!up) return { root: path.dirname(path.dirname(run)), base: base, child: null, up: false, handed: true };
  // EACH APP BY ITS ID, spirit.app.<folder name> (goal/G49.19: an app's branch is its id): by its folder name
  // alone the node answered "no app chat" and every classifying run waited out 15 s for an app that never came (goal/G49.41).
  const apps = serverApps(run).map(function (app) { return 'spirit.app.' + path.basename(app); });
  await Promise.all(apps.map(async function (name) {
    await post('spirit.app.active', { key: name, active: true });
    await until(function () { return post('spirit.verb', { branch: name, which: '' }).then(function (r) { return !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 15000);
  }));
  return { root: path.dirname(path.dirname(run)), base: base, child: null, up: true, handed: true };
}
let W = null;
async function world() {
  if (W) return W;
  W = { node: null, page: null, error: false };
  W.node = process.env.SPIRIT_MOUNT_BASE && process.env.SPIRIT_MOUNT_RUN ? await handedScratch() : await ownScratch();
  if (!W.node.up) { W.error = true; return W; }
  const chrome = findChrome();
  if (!chrome) { W.error = true; return W; }
  W.page = await chromePage(chrome);
  if (!W.page || W.page.error) { W.error = true; W.page = null; return W; }
  // THE NODE SIDE FOR EVERY SCRIPT AT ONCE, EIGHT WORKERS AT A TIME (each still a worker thread of its own, each cut at
  // LOAD_MS): a tree's first classifying run takes seconds, not minutes, so testing is not held back by it.
  W.nodeR = Object.create(null);
  const run = path.join(W.node.root, 'spirit', 'run');
  const todo = SCRIPTS.filter(function (rel) { return !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)); });
  let next = 0;
  await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async function () {
    while (next < todo.length) { const rel = todo[next++]; W.nodeR[rel] = await loadOnNode(run, rel); }
  }));
  return W;
}
// THE PAGE SIDE: a fresh bare page of the scratch node for each script (plain scripts share a page's top-level scope, so
// one page for all would let one script's names break the next), spirit started, then the script required there.
function freshPage(w) {
  const old = w.page;
  w.page = null;
  try { if (old && old.kid) old.kid.kill(); } catch (e) { /* gone */ }
  try { if (old && old.profile) setTimeout(function () { try { fs.rmSync(old.profile, { recursive: true, force: true }); } catch (e) { /* its watcher takes it */ } }, 1000); } catch (e) { /* scratch */ }
}
async function loadOnPage(rel) {
  const w = await world();
  if (w.error) return { err: true, tool: true };
  if (!w.page) {
    w.page = await chromePage(findChrome());
    if (!w.page || w.page.error) { w.page = null; return { err: true, tool: true }; }
  }
  await w.page.send('Page.navigate', { url: w.node.base + '/DEBUG/spirit/test/' + BARE });
  const ready = await until(function () { return w.page.evaluate('!!(window.spirit && typeof window.spirit.requireScript === "function")').then(Boolean); }, WAIT);
  if (!ready) return { err: true, tool: true };
  // The script's path handed to the page as a value of its own, and the page's call written out whole (goal/G49.27).
  await w.page.evaluate('window.scriptToClassify = ' + JSON.stringify(rel));
  const ask = w.page.evaluate('Promise.resolve(window.spirit.startPage()).then(function () { window.pageErrors = [];' +
    ' return spirit.requireScript(window.scriptToClassify); }).then(function () { return JSON.stringify({ err: (window.pageErrors || []).join("; ") }); },' +
    ' function (e) { return JSON.stringify({ err: String(e && e.message || e) }); })');
  const late = new Promise(function (r) { setTimeout(function () { r(null); }, LOAD_MS); });
  const got = await Promise.race([ask, late]);
  // A HUNG PAGE IS NOT REUSED (goal/G47.1, found on testicle.js's planted zzcHang): a script that never ends holds the page's
  // one thread for good, so every script after it "never got its spirit" and none of them was classified. Its Chrome ends,
  // and the next script gets a Chrome of its own.
  if (got === null) { freshPage(w); return { err: true, hung: true }; }
  try { return JSON.parse(got); } catch (e) { return { err: true }; }
}

// THE CLASS FROM THE TWO ANSWERS, or why there is none.
// THE NODE REFUSING, NOT THE SCRIPT CRASHING: a page that ran the script and was refused a branch's interface because that
// branch's server is off on the scratch node (testicle's own, which must stay off there) has loaded it.
// A branch is named by its path in dots since goal/G49.19 (spirit.app.testicle), so the name takes dots.
const REFUSED_BY_NODE = /^(?:Uncaught \(in promise\) )?(?:Error: )?no interface for the branch [\w.]+$/;
function classOf(node, page) {
  if (page.err && REFUSED_BY_NODE.test(String(page.err).trim())) page = { err: '' };
  if (!node.err && !page.err) return { browserOnly: false, nodeOnly: false };
  if (!node.err && page.err && !page.hung && LACKS_NODE.test(page.err)) return { browserOnly: false, nodeOnly: true };
  if (node.err && !node.hung && LACKS_BROWSER.test(node.err) && !page.err) return { browserOnly: true, nodeOnly: false };
  return null;
}

// The node's testicle, as the reporter finds it: the checkout's own node.
let testicle = null;
function tell(row) {
  testicle = testicle || spirit.requireScript('spirit/app/testicle/script.js');
  return Promise.resolve(testicle).then(function (f) { return f['script'](Object.assign({ op: 'set' }, row)); });
}

// COMPILED FIRST, BEFORE ANY SCRATCH NODE (goal/G47.6, box point 3: "The classifier compiles a changed script first, before it
// boots a scratch node; a script that does not compile is a red on the script."): compiled as node compiles a module, in its
// wrapper, and never run. A script that does not compile is red at once, with no node and no Chrome.
function compiles(rel) {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return true; }
  try { new (require('vm').Script)('(function (exports, require, module, __filename, __dirname) {' + src.replace(/^#!.*/, '') + '\n})', { filename: rel }); return true; }
  catch (e) { return false; }
}
// THE TOOL THAT NEVER REACHED A SCRIPT DOES NOT CHARGE IT (goal/G47.6, box point 1: "The script is spared only when the test
// proves its tool never reached it: the scratch node or Chrome did not come up before anything of the script was loaded.";
// cw: "'not charged' must leave the compiling script waiting to run, not green"): a script that compiles is judged only once
// the scratch node and Chrome are up. When they cannot come up, it gets no test at all, and the run ends with TOOL_DOWN, so
// testicle leaves it unjudged and waiting for classification (../../app/testicle/testicle.js, classifyEnded).
const TOOL_DOWN = 3;
// NO CLASSIFIER OUTLIVES ITS TESTICLE (wsl's find, goal/G49.12: 74 idle classifiers, up to 11 hours old, 8.7 GB together, their
// node gone): testicle starts it with a channel; when that channel closes, its testicle has gone, killed with its node, and
// the world it was handed went with it, so nothing it judges could be told. It ends, its tool down, which charges nothing.
if (AS_COMMAND && typeof process.send === 'function') process.on('disconnect', function () { process.exit(TOOL_DOWN); });
function classify(rel, broken) {
  // "its severity is 0.8", written as the number it is (titleRules wants a severity as a number in the call).
  test.run('it loads, so it can be classified', 0.8, async function () {
    // One that does not compile is red at once, before any scratch node.
    if (broken) return false;
    let k = null;
    let node = null;
    try {
      if (neverLoaded(rel)) k = { browserOnly: false, nodeOnly: true };
      else if (fs.existsSync(path.join(RUN, rel))) {
        const w = await world();
        node = w.nodeR[rel] || await loadOnNode(path.join(w.node.root, 'spirit', 'run'), rel);
        const page = await loadOnPage(rel);
        k = classOf(node, page);
      }
    } catch (e) { k = null; }
    if (!k) return false;
    try { await tell(Object.assign({ script: rel }, k, (node && Array.isArray(node.requires)) ? { requires: JSON.stringify(node.requires) } : {})); } catch (e) { return false; }
    return true;
  // Each load inside the scratch node is cut at LOAD_MS.
  }, test.limit.long, { script: rel, why: 'it loads the script on a scratch node and a page' });
}
if (AS_COMMAND) {
const broken = SCRIPTS.filter(function (rel) { return !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)) && !compiles(rel); });
const toLoad = SCRIPTS.filter(function (rel) { return broken.indexOf(rel) === -1 && !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)); });
broken.forEach(function (rel) { classify(rel, true); });
SCRIPTS.filter(function (rel) { return neverLoaded(rel) || !fs.existsSync(path.join(RUN, rel)); }).forEach(function (rel) { classify(rel, false); });
if (toLoad.length) {
  // The scratch node and Chrome first, the run held meanwhile; the scripts that compile are judged only once both are up.
  // NEVER LONGER THAN A TEST IS GIVEN (andy-ubuntu stood at "classifying 0 of" for an hour): the scratch node and Chrome were
  // once booted inside the first test, and so cut at its limit; held for here, they are given the same limit, and past it
  // the tool counts as down: nothing of a compiling script is judged, the run ends TOOL_DOWN, and testicle tries again later.
  test.hold();
  let held = true;
  const toolDown = function () { process.on('exit', function () { process.exitCode = TOOL_DOWN; }); };
  const late = setTimeout(function () { if (!held) return; held = false; toolDown(); test.release(); }, test.limit.long);
  world().then(function (w) {
    if (!held) return;
    held = false; clearTimeout(late);
    if (w.error) toolDown();
    else toLoad.forEach(function (rel) { classify(rel, false); });
    test.release();
  }, function () { if (!held) return; held = false; clearTimeout(late); toolDown(); test.release(); });
}

test.after(function () {
  if (!W) return;
  try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) { /* gone */ }
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) { /* scratch */ }
  try { if (W.node && W.node.child) W.node.child.kill(); } catch (e) { /* gone */ }
  // A handed node is testicle's, freed by testicle (its bare page and planted scripts go with the world's next reset).
  try { if (W.node && W.node.root && !W.node.handed) setTimeout(function () { try { LABH.freeTree(W.node); } catch (e) { /* busy */ } }, 1000); } catch (e) { /* scratch */ }
});
}
