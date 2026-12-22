'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const { Worker } = require('worker_threads');
const AS_COMMAND = spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/scriptClassify/script.js');
const test = AS_COMMAND ? SPIRIT.requireScript('spirit/testicle/testReport/script.js') : null;
const { until, freePort, findChrome, providedPage, WAIT } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const BROWSER_JOB = SPIRIT.requireScript('spirit/app/testicle/job/headlessbrowser/script.js');

const RUN = spirit.runRoot;
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const LOAD_MS = 3000;
const NODE_ONLY = ['spirit/server/script.js'];
function neverLoaded(rel) { return NODE_ONLY.indexOf(rel) !== -1 || PATH.isUnderTest(rel); }
const LACKS_NODE = /answered 404|\b(require|process|module|exports|__dirname|__filename|Buffer|global|setImmediate|clearImmediate) is not defined\b|Cannot find module|\bfs\b.*not defined/;
const LACKS_BROWSER = /\b(window|document|navigator|location|localStorage|sessionStorage|HTMLElement|customElements|getComputedStyle) is not defined\b/;

function posix(p) { return String(p).split(path.sep).join('/'); }
const PATH = SPIRIT.requireScript('spirit/path/script.js');
function productScripts() {
  return runSync({ command: 'git', args: ['ls-files'], cwd: RUN }).stdout.split('\n')
    .filter(function (f) { return /^spirit\//.test(f) && PATH.isScript(f) && fs.existsSync(path.join(RUN, f)); });
}
const given = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; })
  .map(function (a) { return posix(a).replace(/^\.?\//, ''); });
const SCRIPTS = given.length ? given : productScripts();

const NODE_LOAD = 'spirit/testicle/scriptClassify/nodeLoad/script.js';
function loadOnNode(run, rel) {
  return new Promise(function (resolve) {
    let w = null;
    let given = [];
    try {
      const state = path.join(require('os').tmpdir(), 'spirit-classify-state');
      fs.mkdirSync(state, { recursive: true });
      given = ['--state', state, '--pipe', process.platform === 'win32' ? '\\\\.\\pipe\\spirit-classify-' + process.pid : path.join(state, 'classify.sock')];
    } catch (e) { given = []; }
    try { const a = PATH.startArgs(NODE_LOAD, given); w = new Worker(path.join(run, a[0]), { workerData: { rel: rel }, argv: a.slice(1), stdout: true, stderr: true }); } catch (e) { return resolve({ err: String(e && e.message || e) }); }
    w.stdout.resume(); w.stderr.resume();
    let told = null;
    let done = false;
    const finish = function (r) {
      if (done) return;
      done = true;
      clearTimeout(t);
      w.terminate().then(function () { resolve(r); }, function () { resolve(r); });
    };
    w.on('message', function (m) { if (told && told.err) return; told = m; if (!m.err) setTimeout(function () { finish(told); }, 50); else finish(m); });
    w.on('error', function (e) { finish({ err: String(e && e.message || e) }); });
    w.on('exit', function () { finish(told || { err: '' }); });
    const t = setTimeout(function () { finish(told || { err: true, hung: true }); }, LOAD_MS);
  });
}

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

async function ownScratch() {
  const root = (await LABH.scratchTree()).root;
  const run = path.join(root, 'spirit', 'run');
  SCRIPTS.forEach(function (rel) {
    const from = path.join(RUN, rel);
    if (!fs.existsSync(from)) return;
    const to = path.join(run, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  });
  serverApps(run).forEach(function (app) {
    const dir = path.join(run, ...SPIRIT.statePath(app).split('/'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'node.json'), JSON.stringify({ active: true }));
  });
  const port = await freePort();
  const child = LABH.startNodeOn(run, port);
  const base = 'http://127.0.0.1:' + port;
  const post = function (call, args) { return LABH.labCall(port, call, args); };
  const up = await until(function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 60000);
  if (up) await post('spirit.debug', { debug: { on: true } }).catch(function () {  });
  if (up) { process.env.SPIRIT_MOUNT_BASE = base; process.env.SPIRIT_MOUNT_RUN = run; }
  return { root: root, base: base, child: child, up: up };
}
async function handedScratch() {
  const base = process.env.SPIRIT_MOUNT_BASE;
  const run = path.resolve(process.env.SPIRIT_MOUNT_RUN);
  if (!(await LABH.takeNode())) return { root: path.dirname(path.dirname(run)), base: base, child: null, up: false, handed: true };
  SCRIPTS.forEach(function (rel) {
    const from = path.join(RUN, rel);
    if (!fs.existsSync(from)) return;
    const to = path.join(run, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  });
  const post = function (call, args) { return LABH.labCall(new URL(base).port, call, args); };
  const up = await until(function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 30000);
  if (!up) return { root: path.dirname(path.dirname(run)), base: base, child: null, up: false, handed: true };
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
  if (!process.env.SPIRIT_CHROME_PORT) {
    if (!findChrome()) { W.error = true; return W; }
    const b = await BROWSER_JOB.ensure().then(null, function () { return null; });
    if (!b || !b.port) { W.error = true; return W; }
    process.env.SPIRIT_CHROME_PORT = String(b.port);
  }
  W.page = await providedPage();
  if (!W.page || W.page.error) { W.error = true; W.page = null; return W; }
  W.nodeR = Object.create(null);
  const run = path.join(W.node.root, 'spirit', 'run');
  const todo = SCRIPTS.filter(function (rel) { return !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)); });
  const give = Object.create(null);
  todo.forEach(function (rel) { W.nodeR[rel] = new Promise(function (resolve) { give[rel] = resolve; }); });
  let next = 0;
  [0, 1, 2, 3, 4, 5, 6, 7].forEach(async function () {
    while (next < todo.length) { const rel = todo[next++]; give[rel](await loadOnNode(run, rel)); }
  });
  return W;
}
function freshPage(w) {
  const old = w.page;
  w.page = null;
  try { if (old && old.kid) old.kid.kill(); } catch (e) {  }
  try { if (old && old.profile) setTimeout(function () { try { fs.rmSync(old.profile, { recursive: true, force: true }); } catch (e) {  } }, 1000); } catch (e) {  }
}
const MOUNT = SPIRIT.requireScript('spirit/testicle/pageMount/script.js');
const MOUNT_MS = 20000;
async function mountLoad(rel) {
  const w = await world();
  if (w.error) return { page: { err: true, tool: true }, P: null };
  if (!w.page) {
    w.page = await providedPage();
    if (!w.page || w.page.error) { w.page = null; return { page: { err: true, tool: true }, P: null }; }
  }
  const node = { base: w.node.base, run: path.join(w.node.root, 'spirit', 'run'), root: w.node.root, shared: true, up: true, debug: true };
  const P = { stage: 'chrome', fail: false, node: node, page: w.page, keep: true, close: function () { return Promise.resolve(); } };
  const done = MOUNT.loadMount(P, w.page, node, rel).then(function () { return true; }, function () { return false; });
  let late = null;
  const got = await Promise.race([done, new Promise(function (r) { late = setTimeout(function () { r(null); }, MOUNT_MS); })]);
  clearTimeout(late);
  if (got === null || (got && P.debugStatus === 200 && !P.report)) { freshPage(w); return { page: { err: true, hung: true }, P: null }; }
  if (!got || P.debugStatus !== 200) return { page: { err: true, tool: true }, P: null };
  const r = P.report;
  MOUNT.staged(P);
  return { page: { err: r.loaded ? (r.loadErrors || []).join('; ') : String(r.error || 'not loaded'), exposed: Array.isArray(r.exposed) ? r.exposed : [] }, P: P };
}

function namedRequires(rel) {
  let text = '';
  try { text = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return {}; }
  return { requires: JSON.stringify(PATH.scriptsNamedIn(text, rel).filter(function (p) { return fs.existsSync(path.join(RUN, p)); })) };
}
const REFUSED_BY_NODE = /^(?:Uncaught \(in promise\) )?(?:Error: )?no interface for the branch [\w.]+$/;
function classOf(node, page) {
  if (page.err && REFUSED_BY_NODE.test(String(page.err).trim())) page = { err: '' };
  if (!node.err && !page.err) return { browserOnly: false, nodeOnly: false };
  if (!node.err && page.err && !page.hung && LACKS_NODE.test(page.err)) return { browserOnly: false, nodeOnly: true };
  if (node.err && !node.hung && LACKS_BROWSER.test(node.err) && !page.err) return { browserOnly: true, nodeOnly: false };
  return null;
}

let testicle = null;
function tell(row) {
  testicle = testicle || spirit.requireScript('spirit/app/testicle/script.js');
  return Promise.resolve(testicle).then(function (f) { return f['script.set'](Object.assign({}, row)); });
}

function pathOf(rel, member) {
  const stem = /\/script\.js$/.test(rel) ? rel.replace(/\/script\.js$/, '') : rel.replace(/\.js$/, '');
  return stem.split('/').join('.') + '.' + member;
}

async function handExposed(rel, told, exposed) {
  try {
    let size = 0;
    try { size = fs.statSync(path.join(RUN, rel)).size; } catch (e) {  }
    testicle = testicle || spirit.requireScript('spirit/app/testicle/script.js');
    const f = await Promise.resolve(testicle);
    await f['exposed.set']({ script: { name: rel, hash: String((told && told.hash) || ''), size: size }, exposed: exposed.map(function (m) { return pathOf(rel, m); }) });
  } catch (e) {  }
}

function compiles(rel) {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return true; }
  try { new (require('vm').Script)('(function (exports, require, module, __filename, __dirname) {' + src.replace(/^#!.*/, '') + '\n})', { filename: rel }); return true; }
  catch (e) { return false; }
}
function exportedKeys(rel) {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return []; }
  const at = /^module\.exports\s*=\s*\{/m.exec(src);
  if (!at) return [];
  const keys = [];
  const take = function (w) { if (w && keys.indexOf(w) === -1) keys.push(w); };
  let depth = 1;
  let quote = null;
  let word = '';
  let expectKey = true;
  for (let i = at.index + at[0].length; i < src.length && depth > 0; i += 1) {
    const c = src[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = null; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '{' || c === '(' || c === '[') { depth += 1; continue; }
    if (c === '}' || c === ')' || c === ']') { if (depth === 1 && expectKey) take(word); depth -= 1; word = ''; continue; }
    if (depth !== 1) continue;
    if (/[A-Za-z0-9_$]/.test(c)) { if (expectKey) word += c; continue; }
    if (c === ':') { if (expectKey) take(word); expectKey = false; word = ''; continue; }
    if (c === ',') { if (expectKey) take(word); expectKey = true; word = ''; continue; }
  }
  return keys;
}
const TOOL_DOWN = 3;
if (AS_COMMAND && typeof process.send === 'function') process.on('disconnect', function () { process.exit(TOOL_DOWN); });
function classify(rel, broken, loaded) {
  test.run('no folder of its path is named with a digit', 0.9, function () {
    return !path.posix.dirname(rel).split('/').some(function (step) { return /[0-9]/.test(step); });
  }, test.limit.quick, { script: rel, why: 'it reads the folders of the path' });
  test.run('it loads, so it can be classified', 0.8, async function () {
    if (broken) return false;
    let k = null;
    let node = null;
    let page = null;
    try {
      if (neverLoaded(rel)) k = { browserOnly: false, nodeOnly: true };
      else if (fs.existsSync(path.join(RUN, rel))) {
        node = loaded.node;
        page = loaded.page;
        k = loaded.k;
      }
    } catch (e) { k = null; }
    if (!k) return false;
    let told = null;
    try { told = await tell(Object.assign({ script: rel }, k, namedRequires(rel))); } catch (e) { return false; }
    const names = [];
    [node && !node.err ? node.exposed : null, page && !page.err ? page.exposed : null, neverLoaded(rel) ? exportedKeys(rel) : rel === 'spirit/script.js' ? SPIRIT.requireScript(NODE_LOAD).selfAssigned() : null].forEach(function (l) { if (Array.isArray(l)) l.forEach(function (n) { if (names.indexOf(n) === -1) names.push(n); }); });
    await handExposed(rel, told, names);
    return true;
  }, test.limit.long, { script: rel, why: 'it loads the script on a scratch node and a page' });
}
if (AS_COMMAND) {
const broken = SCRIPTS.filter(function (rel) { return !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)) && !compiles(rel); });
const toLoad = SCRIPTS.filter(function (rel) { return broken.indexOf(rel) === -1 && !neverLoaded(rel) && fs.existsSync(path.join(RUN, rel)); });
broken.forEach(function (rel) { classify(rel, true); });
SCRIPTS.filter(function (rel) { return neverLoaded(rel) || !fs.existsSync(path.join(RUN, rel)); }).forEach(function (rel) { classify(rel, false); });
if (toLoad.length) {
  test.hold();
  let held = true;
  const toolDown = function () { process.on('exit', function () { process.exitCode = TOOL_DOWN; }); };
  const late = setTimeout(function () { if (!held) return; held = false; toolDown(); test.release(); }, test.limit.long);
  world().then(function (w) {
    if (!held) return;
    held = false; clearTimeout(late);
    if (w.error) toolDown();
    else return (async function () {
      const run = path.join(w.node.root, 'spirit', 'run');
      let mounts = Promise.resolve();
      await Promise.all(toLoad.map(function (rel) {
        return Promise.resolve(w.nodeR[rel] || loadOnNode(run, rel)).then(function (node) {
          mounts = mounts.then(function () {
            return mountLoad(rel).then(function (m) { classify(rel, false, { node: node, page: m.page, k: classOf(node, m.page) }); });
          });
          return mounts;
        });
      }));
      await mounts;
    }()).then(function () { test.release(); }, function () { test.release(); });
    test.release();
  }, function () { if (!held) return; held = false; clearTimeout(late); toolDown(); test.release(); });
}

test.after(function () {
  if (!W) return;
  try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) {  }
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (W.node && W.node.child) W.node.child.kill(); } catch (e) {  }
  try { if (W.node && W.node.root && !W.node.handed) setTimeout(function () { try { LABH.freeTree(W.node); } catch (e) {  } }, 1000); } catch (e) {  }
});
}
