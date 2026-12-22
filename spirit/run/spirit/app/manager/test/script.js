'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const VR = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const { providedNode, until, labCall } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { faceRefuses } = SPIRIT.requireScript('spirit/contact/faceHome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
async function ask(base, call, args) {
  return labCall(new URL(base).port, call, args);
}
function rows(r) { return r && r.status === 200 && r.body && Array.isArray(r.body.items) ? r.body.items : null; }
function holds(items, words) { return !!items && items.some(function (i) { return JSON.stringify(i).indexOf(words) !== -1; }); }

const W = {};
const FILE = path.join(RUN, 'spirit', 'app', 'manager', 'script.js');
const FOLDER = path.join(RUN, 'spirit', 'app');
function noNode() { return !(W.node && W.node.up); }
function scratchApp(...p) { return path.join(W.node.root, 'spirit', 'run', 'spirit', 'app', ...p); }
const stateFile = function (k) { return path.join(W.node.root, 'spirit', 'run', ...SPIRIT.statePath(SPIRIT.slashedPath(idOf(k))).split('/'), 'node.json'); };
const activeIn = function (k) { try { return JSON.parse(fs.readFileSync(stateFile(k), 'utf8')).active; } catch (e) { return undefined; } };
const stateRead = function (k) { try { return JSON.parse(fs.readFileSync(stateFile(k), 'utf8')); } catch (e) { return {}; } };
const WHERE = { publishdata: 'testicle/job/publishdata' };
const whereOf = function (n) { return WHERE[n] || n; };
const idOf = function (n) { return 'spirit.app.' + whereOf(n).split('/').join('.'); };
const identityIn = function (dir) { try { return JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); } catch (e) { return null; } };
const intrinsicApp = function (id) { const dir = SPIRIT.slashedPath(id).split('/'); const own = identityIn(path.join(W.node.root, 'spirit', 'run', ...dir)); return !!own && own.intrinsic === true; };

test.run("spirit/app/manager/script.js is there, the branch's core module", 0.2, function () { return fs.existsSync(FILE) || false; }, test.limit.quick);
test.run('spirit/app/script.js is there, as in every core branch', 0.2, function () { return fs.existsSync(path.join(FOLDER, 'script.js')) || false; }, test.limit.quick);
test.run('spirit/app/AGENTS.md is there, as in every core branch', 0.2, function () { return fs.existsSync(path.join(FOLDER, 'AGENTS.md')) || false; }, test.limit.quick);
test.run('spirit/app/client/script.js is there, as in every core branch', 0.2, function () { return fs.existsSync(path.join(FOLDER, 'client', 'script.js')) || false; }, test.limit.quick);
test.run('spirit/app/search.json is there, as in every core branch', 0.2, function () { return fs.existsSync(path.join(FOLDER, 'search.json')) || false; }, test.limit.quick);

const appVerbs = function () { return Promise.resolve(SPIRIT.requireScript('spirit/app/script.js')).then(function (b) { if (!b || !b.verbs) return null; const out = {}; Object.keys(b.verbs).forEach(function (v) { out[v] = VR.shapeOf(b.verbs[v]); }); return out; }, function () { return null; }); };
test.run("search, active, icon and label are the branch's verbs, and app.shell is gone", 0.2, async function () {
  const verbs = W.verbs = await appVerbs();
  return (!!verbs && Object.keys(verbs).sort().join() === 'active,icon,label,search') || false;
}, test.limit.quick);
test.run('search takes one optional search string, q, and no filters', 0.2, function () {
  const verbs = W.verbs;
  const q = !!verbs && !!verbs.search ? String(verbs.search.q) : '';
  return (!!verbs && Object.keys(verbs.search || {}).join() === 'q' && /^spirit\/type\/string\/[\w/]+\/script\.js\?$/.test(q)) || false;
}, test.limit.quick);

const SERVER = path.join(FOLDER, 'text');
const identity = identityIn(SERVER);
const label = identity && typeof identity.label === 'string' ? identity.label : '';
const icon = identity && typeof identity.icon === 'string' ? identity.icon : '';

test.run('a face may call app.search', 0.2, function () {
  const said = faceRefuses({ call: 'spirit.app.search', args: {} });
  return said === '' || false;
}, test.limit.quick);
test.run('the same question refuses spirit.contact.faceable, so it can refuse', 0.8, function () {
  return faceRefuses({ call: 'spirit.contact.faceable', args: {} }) !== '' || false;
}, test.limit.quick);

const PLANTED = ['search', 'zzplugin', 'zzoldapp', 'zzbare', 'zznewapp', 'zznewrun', 'zzjobel', 'zzcgiface', 'zzapiflag', 'zzintrinsicserver', 'zzgroup'];
const appStateDir = function () { return path.join(W.node.root, 'spirit', 'run', 'spirit', 'state', 'app'); };
const stateFiles = function () {
  const out = [];
  (function walk(dir) {
    let list = [];
    try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    list.forEach(function (d) { const f = path.join(dir, d.name); if (d.isDirectory()) walk(f); else if (d.name === 'node.json') out.push(f); });
  }(appStateDir()));
  return out;
};
test.run('the provided node is up, its apps put back to no press: their node.json kept aside', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node.up || !W.node.root) return false;
  W.kept = {};
  stateFiles().forEach(function (f) { W.kept[f] = fs.readFileSync(f, 'utf8'); fs.unlinkSync(f); });
  return await until(function () { return ask(W.node.base, 'spirit.app.search', {}).then(function (r) { return !!rows(r) && !rows(r).some(function (i) { return (parsed(i.label) || {}).active === true && !intrinsicApp(i.key); }); }); }, 5000) ? true : false;
}, test.limit.slow, { why: 'it waits for the app list to show no app switched on' });
test.after(function () {
  if (!W.node || !W.node.root) return;
  PLANTED.forEach(function (n) { try { fs.rmSync(scratchApp(n), { recursive: true, force: true }); } catch (e) {  } });
  if (!W.kept) return;
  stateFiles().forEach(function (f) { try { fs.unlinkSync(f); } catch (e) {  } });
  Object.keys(W.kept).forEach(function (f) { try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, W.kept[f]); } catch (e) {  } });
});

const inTree = function (name) { const b = W.tree && W.tree.body; return !!b && Array.isArray(b.branches) && b.branches.indexOf(name) !== -1; };
test.run("the node's api names jobs, so this question can answer", 0.2, async function () {
  if (noNode()) return false;
  W.tree = await ask(W.node.base, 'spirit.branch', {});
  return inTree('spirit.job') || false;
}, test.limit.quick);
test.run("the node's api names the app branch beside the others", 0.2, function () {
  if (!W.tree) return false;
  return inTree('spirit.app') || false;
}, test.limit.quick);

test.run('app.search answers a list, as other searches do', 0.2, async function () {
  if (noNode()) return false;
  const all = await ask(W.node.base, 'spirit.app.search', {});
  W.items = rows(all);
  return !!W.items || false;
}, test.limit.quick);
test.run('each row is a key and a label', 0.2, function () {
  const items = W.items;
  return (!!items && items.every(function (i) { return typeof i.key === 'string' && i.key && typeof i.label === 'string'; })) || false;
}, test.limit.quick);
test.run('an empty search finds the text editor by its label', 0.2, function () {
  return (!!label && holds(W.items, label)) || false;
}, test.limit.quick);
test.run("the text editor's row carries its icon", 0.2, function () {
  return (!!icon && holds(W.items, icon)) || false;
}, test.limit.quick);
test.run('searching its label finds it', 0.2, async function () {
  if (noNode()) return false;
  const found = await ask(W.node.base, 'spirit.app.search', { q: label });
  return (!!label && holds(rows(found), label)) || false;
}, test.limit.quick);
test.run('words sharing no letter with it still list it: the words only rank, nothing is cut', 0.2, async function () {
  if (noNode()) return false;
  const words = label ? 'qzxjkvwyp'.split('').filter(function (c) { return String(label).toLowerCase().indexOf(c) === -1; }).join('') : '';
  const none = await ask(W.node.base, 'spirit.app.search', { q: words });
  return (!!words && !!rows(none) && holds(rows(none), label)) || false;
}, test.limit.quick);
test.run('a filter is refused at the door: there are none', 0.2, async function () {
  if (noNode()) return false;
  const filter = await ask(W.node.base, 'spirit.app.search', { q: '', keep: 'yes' });
  return (filter.status >= 400 && filter.status < 500) || false;
}, test.limit.quick);

function appsOnDisc(run) {
  const filter = { app: SPIRIT.isAppPath };
  const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
  const has = function (p) { return fs.existsSync(path.join(run, p)); };
  const read = function (p) { try { return fs.readFileSync(path.join(run, p), 'utf8'); } catch (e) { return null; } };
  const out = [];
  (function walk(rel) {
    if (isVendored(rel) || rel === 'spirit/state') return;
    if (filter.app(rel, has, read)) out.push(SPIRIT.dottedPath(rel));
    fs.readdirSync(path.join(run, rel), { withFileTypes: true }).forEach(function (d) { if (d.isDirectory()) walk(rel + '/' + d.name); });
  }('spirit'));
  return out.sort();
}
test.run('the plugins are the folders the app rule takes: appSelector and test are not taken for apps', 0.2, function () {
  if (noNode()) return false;
  const found = appsOnDisc(path.join(W.node.root, 'spirit', 'run'));
  if (!found.length) return false;
  const onDisc = found.join();
  const keys = (W.items || []).map(function (i) { return i.key; }).sort().join();
  return (keys === onDisc && keys.split(',').indexOf(idOf('appSelector')) === -1 && keys.split(',').indexOf(idOf('test')) === -1) || false;
}, test.limit.quick);
function plantApp(name, label) {
  const dir = scratchApp(name);
  fs.mkdirSync(path.join(dir, 'element'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧩', label: label, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\nmodule.exports = { create: function () { return {}; } };\n");
  return dir;
}
test.run("a folder named after the branch's verb is no app", 0.2, async function () {
  if (noNode()) return false;
  const verbNamed = plantApp('search', 'Verb Named Label');
  const sign = plantApp('zzverbsign', 'Zz Verb Sign Label');
  let stands = true;
  const seen = await until(function () { return ask(W.node.base, 'spirit.app.search', {}).then(function (r) { stands = holds(rows(r), 'Verb Named Label'); return holds(rows(r), 'Zz Verb Sign Label'); }); }, 5000);
  fs.rmSync(verbNamed, { recursive: true, force: true });
  fs.rmSync(sign, { recursive: true, force: true });
  return (!!seen && !stands) || false;
}, test.limit.slow, { why: 'it plants a folder and waits for the app list' });
test.run('a second folder with its manifest.json and a face is found: the list follows the tree', 0.2, async function () {
  if (noNode()) return false;
  plantApp('zzplugin', 'Zz Plugin Label');
  const seen = await until(function () { return ask(W.node.base, 'spirit.app.search', {}).then(function (r) { return holds(rows(r), 'Zz Plugin Label'); }); }, 5000);
  return seen || false;
}, test.limit.slow, { why: 'it plants a folder and waits for the app list' });
test.run('a folder of the old format, its own <name>.json beside <name>.js, is no app: the list leaves it out', 0.2, async function () {
  if (noNode()) return false;
  const old = scratchApp('zzoldapp');
  fs.mkdirSync(old, { recursive: true });
  fs.writeFileSync(path.join(old, 'zzoldapp.json'), JSON.stringify({ identity: { icon: '🧩', label: 'Zz Old Label', intrinsic: false }, shell: { mount: true }, node: { mount: false } }));
  fs.writeFileSync(path.join(old, 'zzoldapp.js'), "'use strict';\n");
  fs.writeFileSync(path.join(old, 'element.js'), "'use strict';\n");
  const sign = plantApp('zzoldsign', 'Zz Old Sign Label');
  let stands = true;
  const seen = await until(function () { return ask(W.node.base, 'spirit.app.search', {}).then(function (r) { stands = holds(rows(r), 'Zz Old Label'); return holds(rows(r), 'Zz Old Sign Label'); }); }, 5000);
  fs.rmSync(old, { recursive: true, force: true });
  fs.rmSync(sign, { recursive: true, force: true });
  return (!!seen && !stands) || false;
}, test.limit.slow, { why: 'it plants a folder and waits for the app list' });
test.run('a folder with no manifest is not one', 0.2, async function () {
  if (noNode()) return false;
  fs.mkdirSync(scratchApp('zzbare'), { recursive: true });
  const bare = await ask(W.node.base, 'spirit.app.search', { q: 'zzbare' });
  return (!!rows(bare) && !holds(rows(bare), 'zzbare')) || false;
}, test.limit.quick);
const NEW_PARTS = { zznewapp: ['element/script.js', 'server/script.js', 'client/script.js', 'script.js'], zznewrun: ['cgi/script.js', 'script.js', 'client/script.js'],
  zzjobel: ['cgi/script.js', 'script.js', 'client/script.js', 'element/script.js'], zzcgiface: ['cgi/script.js', 'script.js', 'client/script.js', 'element/script.js'] };
const NEW_MANIFEST = { zznewapp: { icon: '🧪', label: 'Zz New App', intrinsic: false, remote: false }, zznewrun: { icon: '🏃', label: 'Zz New Run', intrinsic: false },
  zzjobel: { icon: '🧹', label: 'Zz Job El', intrinsic: false, runArguments: true }, zzcgiface: { icon: '🪟', label: 'Zz Cgi Face', intrinsic: false } };
const NEW_ROWS = {};
function plantNew(name) {
  const dir = scratchApp(name);
  NEW_PARTS[name].forEach(function (p) {
    const f = path.join(dir, ...p.split('/'));
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, "'use strict';\nmodule.exports = {};\n");
  });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(NEW_MANIFEST[name]));
}
async function newRow(name) {
  const row = (rows(await ask(W.node.base, 'spirit.app.search', { q: '' })) || []).filter(function (i) { return i.key === idOf(name); })[0];
  return row ? parsed(row.label) : null;
}
test.run('a new app with a manifest.json, a face and an app server is found, its row read from its manifest', 0.2, async function () {
  if (noNode()) return false;
  plantNew('zznewapp');
  plantNew('zznewrun');
  await until(function () { return newRow('zznewapp').then(function (r) { return !!r; }); }, 5000);
  NEW_ROWS.zznewapp = await newRow('zznewapp');
  NEW_ROWS.zznewrun = await newRow('zznewrun');
  const r = NEW_ROWS.zznewapp;
  return (!!r && r.label === 'Zz New App' && r.icon === '🧪' && r.intrinsic === false) || false;
}, test.limit.slow, { why: 'it plants two new apps and waits for the app list' });
test.run("the new app's row says its face and its server by its folders: shellMount true, nodeMount true, cgi false, no run or runOnly", 0.2, function () {
  const r = NEW_ROWS.zznewapp;
  return (!!r && r.shellMount === true && r.nodeMount === true && r.cgi === false && !('runOnly' in r) && !('run' in r)) || false;
}, test.limit.quick);
test.run("the new app's row says remote false, as its manifest does", 0.2, function () {
  const r = NEW_ROWS.zznewapp;
  return (!!r && r.nodeRemote === false) || false;
}, test.limit.quick);
test.run('a new cgi app is found, its row cgi true with no run or runOnly, no face and no server', 0.2, function () {
  const r = NEW_ROWS.zznewrun;
  return (!!r && r.label === 'Zz New Run' && r.icon === '🏃' && r.cgi === true && !('runOnly' in r) && !('run' in r) && r.shellMount === false && r.nodeMount === false) || false;
}, test.limit.quick);
test.run("a new app's manifest giving no remote leaves its row's remote true", 0.2, function () {
  const r = NEW_ROWS.zznewrun;
  return (!!r && r.nodeRemote === true) || false;
}, test.limit.quick);
function appCode() { let t = ''; try { t = fs.readFileSync(FILE, 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
test.run('spirit/app/manager/script.js reaches the file/folder cache through spirit/fs/dataset/script.js', 0.2, function () {
  return /require(?:Script)?\(\s*['"][^'"]*spirit\/fs\/dataset\/script\.js['"]\s*\)/.test(appCode()) || false;
}, test.limit.quick);
test.run('spirit/app/manager/script.js scans no folder on disc: no readdirSync and no existsSync', 0.2, function () {
  const c = appCode();
  return (c.length > 0 && !/\breaddirSync\b|\breaddir\b|\bexistsSync\b/.test(c)) || false;
}, test.limit.quick);
async function apiOf(key) {
  const row = (rows(await ask(W.node.base, 'spirit.app.search', { q: '' })) || []).filter(function (i) { return i.key === key; })[0];
  return row ? (parsed(row.label) || {}).branch : undefined;
}
test.run('an app with its face alone, no script.js and client/script.js, has a row with branch false', 0.2, async function () {
  if (noNode()) return false;
  const dir = scratchApp('zzapiflag');
  fs.mkdirSync(path.join(dir, 'element'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧩', label: 'Zz Api Flag', intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\n");
  const listed = await until(function () { return apiOf(idOf('zzapiflag')).then(function (a) { return a !== undefined; }); }, 5000);
  return (listed && (await apiOf(idOf('zzapiflag'))) === false) || false;
}, test.limit.slow, { why: 'it plants an app and waits for the app list' });
test.run('once its script.js and client/script.js come, the same row says branch true', 0.2, async function () {
  if (noNode()) return false;
  fs.mkdirSync(path.join(scratchApp('zzapiflag'), 'client'), { recursive: true });
  fs.writeFileSync(path.join(scratchApp('zzapiflag'), 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(scratchApp('zzapiflag'), 'script.js'), "'use strict';\nmodule.exports = { verbs: {} };\n");
  const flipped = await until(function () { return apiOf(idOf('zzapiflag')).then(function (a) { return a === true; }); }, 5000);
  fs.rmSync(scratchApp('zzapiflag'), { recursive: true, force: true });
  return flipped || false;
}, test.limit.slow, { why: 'it writes the branch files and waits for the app list' });

const V = {};
const withV = async function () { const v = await appVerbs(); if (v) Object.keys(v).forEach(function (k) { V[k] = v[k]; }); return !!v; };
test.run('spirit/app/script.js names the verb with key and active', 0.2, async function () {
  if (!(await withV())) return false;
  return (!!V.active && 'key' in V.active && 'active' in V.active) || false;
}, test.limit.quick);
test.run('the verb has its file, active.json', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'app', 'active.json')) || false;
}, test.limit.quick);
test.run('app.search stays "just a search string"', 0.2, function () {
  return Object.keys(V.search || {}).join() === 'q' || false;
}, test.limit.quick);
test.run('neither is active before a press', 0.2, function () {
  if (noNode()) return false;
  return (activeIn('agent') !== true && activeIn('text') !== true) || false;
}, test.limit.quick);
test.run("no row but an intrinsic app's says active before a press", 0.2, async function () {
  if (noNode()) return false;
  const before = rows(await ask(W.node.base, 'spirit.app.search', {})) || [];
  const lit = before.filter(function (i) { return (parsed(i.label) || {}).active === true && !intrinsicApp(i.key); }).map(function (i) { return i.key; });
  return (before.length > 0 && !lit.length) || false;
}, test.limit.quick);
test.run('active true lands in spirit/state/app/agent/node.json', 0.2, async function () {
  if (noNode()) return false;
  const on = await ask(W.node.base, 'spirit.app.active', { key: idOf('agent'), active: true });
  return (on.status === 200 && activeIn('agent') === true) || false;
}, test.limit.quick);
const ownFile = function (name) { return fs.existsSync(scratchApp(name, 'manifest.json')) ? scratchApp(name, 'manifest.json') : scratchApp(name, name + '.json'); };
const identityOf = function (name) { const j = JSON.parse(fs.readFileSync(ownFile(name), 'utf8')); return /manifest\.json$/.test(ownFile(name)) ? j : j.identity; };
test.run("the first activate copies label and icon from the app's own file, its manifest.json, and no shell", 0.2, function () {
  if (noNode()) return false;
  const firstState = W.firstState = stateRead('agent');
  const own = identityOf('agent');
  return (!!own && !!own.label && firstState.label === own.label && firstState.icon === own.icon) || false;
}, test.limit.quick);
test.run('after the first activate node.json holds label, icon and active, nothing else', 0.2, function () {
  if (!W.firstState) return false;
  return Object.keys(W.firstState).sort().join() === 'active,icon,label' || false;
}, test.limit.quick);
test.run('a label the node chose first stays, and the rest is copied', 0.2, async function () {
  if (noNode()) return false;
  await ask(W.node.base, 'spirit.app.label', { key: idOf('text'), label: 'Chosen First' });
  await ask(W.node.base, 'spirit.app.active', { key: idOf('text'), active: true });
  const chosen = stateRead('text');
  await ask(W.node.base, 'spirit.app.active', { key: idOf('text'), active: false });
  return (chosen.label === 'Chosen First' && typeof chosen.icon === 'string' && chosen.icon !== '' && chosen.active === true) || false;
}, test.limit.quick);
test.run('active false lands in node.json too', 0.2, async function () {
  if (noNode()) return false;
  const off = await ask(W.node.base, 'spirit.app.active', { key: idOf('agent'), active: false });
  const verdict = (off.status === 200 && activeIn('agent') === false) || false;
  await ask(W.node.base, 'spirit.app.active', { key: idOf('agent'), active: true });
  return verdict;
}, test.limit.quick);
const rowFor = async function (k) { const got = rows(await ask(W.node.base, 'spirit.app.search', { q: '' })) || []; const r = got.filter(function (i) { return i.key === k; })[0]; return r ? parsed(r.label) : null; };
test.run("contact's manifest.json says intrinsic true", 0.2, function () {
  if (noNode()) return false;
  return intrinsicApp(idOf('contact')) || false;
}, test.limit.quick);
test.run('its row says active with no press, and nothing was written for it', 0.2, async function () {
  if (noNode()) return false;
  const c0 = W.c0 = await rowFor(idOf('contact'));
  return (!!c0 && c0.active === true && activeIn('contact') === undefined) || false;
}, test.limit.quick);
test.run('its row carries intrinsic true', 0.2, function () {
  return (!!W.c0 && W.c0.intrinsic === true) || false;
}, test.limit.quick);
test.run("the Agent's row carries intrinsic true, as its manifest says (goal/G49.56)", 0.2, async function () {
  if (noNode()) return false;
  const a0 = await rowFor(idOf('agent'));
  return (!!a0 && a0.intrinsic === true) || false;
}, test.limit.quick);
test.run('app.active on an intrinsic app is refused, by name', 0.2, async function () {
  if (noNode()) return false;
  const refused = await ask(W.node.base, 'spirit.app.active', { key: idOf('contact'), active: false });
  return (refused.status !== 200 && !!refused.body && typeof refused.body.code === 'string' && refused.body.code !== '') || false;
}, test.limit.quick);
test.run('the refused app.active writes nothing for the intrinsic app', 0.2, function () {
  if (noNode()) return false;
  return activeIn('contact') === undefined || false;
}, test.limit.quick);
test.run('app.active false does not switch it off: its row still says active', 0.2, async function () {
  if (noNode()) return false;
  const c1 = await rowFor(idOf('contact'));
  return (!!c1 && c1.active === true) || false;
}, test.limit.quick);
const INTRINSIC_SERVER = 'zzintrinsicserver';
test.run('an intrinsic app with a server of its own is found, its row intrinsic true and its server said', 0.2, async function () {
  if (noNode()) return false;
  const dir = scratchApp(INTRINSIC_SERVER);
  ['element/script.js', 'server/script.js', 'client/script.js', 'script.js'].forEach(function (p) {
    const file = path.join(dir, ...p.split('/'));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "'use strict';\nmodule.exports = {};\n");
  });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧫', label: 'Zz Intrinsic Server', intrinsic: true }));
  await until(function () { return rowFor(idOf(INTRINSIC_SERVER)).then(function (r) { return !!r; }); }, 5000);
  const r = W.is0 = await rowFor(idOf(INTRINSIC_SERVER));
  return (!!r && r.intrinsic === true && r.nodeMount === true) || false;
}, test.limit.slow, { why: 'it plants an app and waits for the app list' });
test.run('an intrinsic app with a server is off by default: its row says not active before any press', 0.2, function () {
  return (!!W.is0 && W.is0.active === false && activeIn(INTRINSIC_SERVER) === undefined) || false;
}, test.limit.quick);
test.run('app.active true on an intrinsic app with a server is taken: its row says active and its node.json active true', 0.2, async function () {
  if (noNode() || !W.is0) return false;
  const on = await ask(W.node.base, 'spirit.app.active', { key: idOf(INTRINSIC_SERVER), active: true });
  const r = await rowFor(idOf(INTRINSIC_SERVER));
  return (on.status === 200 && !!r && r.active === true && activeIn(INTRINSIC_SERVER) === true) || false;
}, test.limit.quick);
test.run('app.active false on an intrinsic app with a server is taken: its row says not active and its node.json active false', 0.2, async function () {
  if (noNode() || !W.is0) return false;
  const off = await ask(W.node.base, 'spirit.app.active', { key: idOf(INTRINSIC_SERVER), active: false });
  const r = await rowFor(idOf(INTRINSIC_SERVER));
  return (off.status === 200 && !!r && r.active === false && activeIn(INTRINSIC_SERVER) === false) || false;
}, test.limit.quick);
const TESTICLE_MANIFEST = { icon: '🧑‍⚕️', label: 'Testicle', intrinsic: true, remote: false };
test.run('testicle holds its manifest.json, flat: its icon, its label, intrinsic true and remote false, and nothing else', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(FOLDER, 'testicle', 'manifest.json'), 'utf8')); } catch (e) { return false; }
  return (!!j && JSON.stringify(Object.keys(j).sort()) === JSON.stringify(Object.keys(TESTICLE_MANIFEST).sort()) &&
    Object.keys(TESTICLE_MANIFEST).every(function (k) { return j[k] === TESTICLE_MANIFEST[k]; })) || false;
}, test.limit.quick);
test.run('testicle holds no old-format testicle.json: no identity, shell or node in it', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(FOLDER, 'testicle', 'testicle.json'), 'utf8')); } catch (e) { return true; }
  return (!!j && !('identity' in j) && !('shell' in j) && !('node' in j)) || false;
}, test.limit.quick);
test.run("on the node testicle's row says intrinsic true and not active before any press", 0.4, async function () {
  if (noNode()) return false;
  const r = await rowFor(idOf('testicle'));
  return (!!r && r.intrinsic === true && r.active === false && activeIn('testicle') === undefined) || false;
}, test.limit.quick);

const refuses = async function (bad) {
  if (noNode()) return false;
  const r = await ask(W.node.base, 'spirit.app.active', { key: bad, active: true });
  return r.status !== 200 || false;
};
test.run('app.active refuses nosuchapp, no app', 0.2, function () { return refuses('nosuchapp'); }, test.limit.quick);
test.run('app.active refuses ../evil, a path up', 0.8, function () { return refuses('../evil'); }, test.limit.quick);
test.run('app.active refuses .., the folder above', 0.8, function () { return refuses('..'); }, test.limit.quick);
test.run('app.active refuses appSelector, no app', 0.2, function () { return refuses('appSelector'); }, test.limit.quick);
test.run('app.active refuses test, a test folder', 0.2, function () { return refuses('test'); }, test.limit.quick);
test.run('app.active refuses monitor/../../evil, a path out', 0.8, function () { return refuses('monitor/../../evil'); }, test.limit.quick);
test.run('app.active refuses an empty key', 0.2, function () { return refuses(''); }, test.limit.quick);
test.run('none of the refused keys wrote anything', 0.8, function () {
  if (noNode()) return false;
  const root = W.node.root;
  return (!fs.existsSync(path.join(root, 'spirit', 'run', 'spirit', 'state', 'nosuchapp')) && !fs.existsSync(path.join(root, 'spirit', 'run', 'spirit', 'evil')) && !fs.existsSync(path.join(root, 'spirit', 'run', 'evil'))) || false;
}, test.limit.quick);
test.run('app.label names key and label, and has its file', 0.2, function () {
  return (!!V.label && 'key' in V.label && 'label' in V.label && fs.existsSync(path.join(RUN, 'spirit', 'app', 'label.json'))) || false;
}, test.limit.quick);
test.run('app.label writes node.json', 0.2, async function () {
  if (noNode()) return false;
  W.sidecarBefore = fs.readFileSync(ownFile('agent'), 'utf8');
  const named = await ask(W.node.base, 'spirit.app.label', { key: idOf('agent'), label: 'Renamed Here' });
  return (named.status === 200 && stateRead('agent').label === 'Renamed Here') || false;
}, test.limit.quick);
test.run('app.label keeps what else node.json holds', 0.2, function () {
  if (noNode()) return false;
  return stateRead('agent').active === true || false;
}, test.limit.quick);
test.run("node.json overrides the app's own file: a search answers the new label", 0.2, async function () {
  if (noNode()) return false;
  return holds(rows(await ask(W.node.base, 'spirit.app.search', { q: 'Renamed Here' })), 'Renamed Here') || false;
}, test.limit.quick);
test.run('app.icon names key and icon, and has its file', 0.2, function () {
  return (!!V.icon && 'key' in V.icon && 'icon' in V.icon && fs.existsSync(path.join(RUN, 'spirit', 'app', 'icon.json'))) || false;
}, test.limit.quick);
test.run('app.icon writes node.json', 0.2, async function () {
  if (noNode()) return false;
  const iconed = await ask(W.node.base, 'spirit.app.icon', { key: idOf('agent'), icon: '🧪' });
  return (iconed.status === 200 && stateRead('agent').icon === '🧪') || false;
}, test.limit.quick);
test.run('the app branch has no verb shell', 0.2, function () {
  return (Object.keys(V).length > 0 && !V.shell) || false;
}, test.limit.quick);
test.run("neither app.label nor app.icon writes the app's own file, its manifest.json", 0.2, function () {
  if (W.sidecarBefore === undefined) return false;
  return fs.readFileSync(ownFile('agent'), 'utf8') === W.sidecarBefore || false;
}, test.limit.quick);
const refusesAs = async function (verb, bad) {
  if (noNode()) return false;
  const r = await ask(W.node.base, verb, { key: bad, icon: '🧪', label: 'x' });
  return r.status !== 200 || false;
};
test.run('app.icon refuses nosuchapp, no app', 0.2, function () { return refusesAs('spirit.app.icon', 'nosuchapp'); }, test.limit.quick);
test.run('app.icon refuses ../evil, a path up', 0.8, function () { return refusesAs('spirit.app.icon', '../evil'); }, test.limit.quick);
test.run('app.icon refuses an empty key', 0.2, function () { return refusesAs('spirit.app.icon', ''); }, test.limit.quick);
test.run('app.label refuses nosuchapp, no app', 0.2, function () { return refusesAs('spirit.app.label', 'nosuchapp'); }, test.limit.quick);
test.run('app.label refuses ../evil, a path up', 0.8, function () { return refusesAs('spirit.app.label', '../evil'); }, test.limit.quick);
test.run('app.label refuses an empty key', 0.2, function () { return refusesAs('spirit.app.label', ''); }, test.limit.quick);
test.run('the file to ask for is there', 0.2, function () {
  if (noNode()) return false;
  return activeIn('agent') === true || false;
}, test.limit.quick);
test.run('a plain GET does not hand it over', 0.8, async function () {
  if (noNode()) return false;
  const got = await fetch(W.node.base + '/spirit/state/app/agent/node.json');
  const gotText = await got.text();
  return (got.status !== 200 && gotText.indexOf('active') === -1) || false;
}, test.limit.quick);

const ONE_SHOTS = ['pullorigin', 'pushorigin'];
async function takesActive(key) {
  if (noNode()) return false;
  const r = await ask(W.node.base, 'spirit.app.active', { key: idOf(key), active: true });
  const row = (rows(await ask(W.node.base, 'spirit.app.search', { q: '' })) || []).filter(function (i) { return i.key === idOf(key); })[0];
  const o = row ? (parsed(row.label) || {}) : {};
  return (r.status < 400 && o.active === true && o.cgi === true && !('run' in o) && !('runOnly' in o)) || false;
}
test.run('the node takes app.active for pullorigin, a cgi app; its row says cgi, with no run and no runOnly', 0.2, function () { return takesActive(ONE_SHOTS[0]); }, test.limit.quick);
test.run('the node takes app.active for pushorigin, a cgi app; its row says cgi, with no run and no runOnly', 0.2, function () { return takesActive(ONE_SHOTS[1]); }, test.limit.quick);


const SHELL_ONLY = {
  contact: { icon: '🪪', label: 'Contacts', intrinsic: true },
  file: { icon: '📁', label: 'Files', intrinsic: true },
  grants: { icon: '🔒', label: 'Grants', intrinsic: true },
  info: { icon: 'ℹ️', label: 'Info', intrinsic: true },
  introspector: { icon: '👓', label: 'introSpector', intrinsic: true },
  job: { icon: '📋', label: 'Job Monitor', intrinsic: true },
  media: { icon: '🎬', label: 'Media Viewer', intrinsic: false },
  monitor: { icon: '🦻', label: 'Monitor', intrinsic: true },
  starter: { icon: '🔵', label: 'Starter', intrinsic: false },
  text: { icon: '✏️', label: 'Text Editor', intrinsic: false },
};
const SO = Object.keys(SHELL_ONLY);
const appFile = function (n, rel) { return path.join(FOLDER, whereOf(n), rel); };
const isThere = function (p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } };
const jsonAt = function (p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };
test.run('each shell-only app holds its manifest.json, its identity of before and nothing else', 0.4, function () {
  return SO.every(function (n) {
    const j = jsonAt(appFile(n, 'manifest.json'));
    const want = SHELL_ONLY[n];
    return !!j && JSON.stringify(Object.keys(j).sort()) === JSON.stringify(Object.keys(want).sort()) && Object.keys(want).every(function (k) { return j[k] === want[k]; });
  }) || false;
}, test.limit.quick);
test.run("each shell-only app's manifest.json is valid by spirit/type/object/manifest/script.js", 0.4, function () {
  const M = SPIRIT.requireScript('spirit/type/object/manifest/script.js');
  return SO.every(function (n) { const j = jsonAt(appFile(n, 'manifest.json')); try { return !!j && M.isValid(j) === true; } catch (e) { return false; } }) || false;
}, test.limit.quick);
test.run('no shell-only app holds its <app>.json or its element.js any more', 0.4, function () {
  return SO.every(function (n) { return !isThere(appFile(n, n + '.json')) && !isThere(appFile(n, 'element.js')); }) || false;
}, test.limit.quick);
test.run("each shell-only app's face is its element/script.js, an element with a create", 0.4, function () {
  return SO.every(function (n) {
    let c = ''; try { c = fs.readFileSync(appFile(n, 'element/script.js'), 'utf8'); } catch (e) { return false; }
    return /\bmodule\.exports\s*=/.test(c) && /\bcreate\b/.test(c);
  }) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes each shell-only app for an app of the new format, and none of them for a branch', 0.4, function () {
  const has = function (rel) { return isThere(path.join(RUN, rel)); };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return SO.every(function (n) { const d = 'spirit/app/' + n; return SPIRIT.isAppPath(d, has, read) === true && !has(d + '/' + n + '.json') && SPIRIT.isBranchPath(d, has) !== true; }) || false;
}, test.limit.quick);
test.run("each shell-only app's test moved with its script: element/test/script.js and script.md, and no test/element.js or .md left", 0.4, function () {
  return SO.every(function (n) {
    return isThere(appFile(n, 'element/test/script.js')) && isThere(appFile(n, 'element/test/script.md')) && !isThere(appFile(n, 'test/element.js')) && !isThere(appFile(n, 'test/element.md'));
  }) || false;
}, test.limit.quick);
test.run("no production file of the tree names a shell-only app's old element.js or <app>.json", 0.4, function () {
  const own = path.relative(RUN, __filename).split(path.sep).join('/');
  let files = [];
  try { files = jobRun.output({ command: 'git', args: ['ls-files', '--cached', '--others', '--exclude-standard'], cwd: RUN }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = [];
  SO.forEach(function (n) { olds.push('spirit/app/' + n + '/element.js', 'spirit/app/' + n + '/' + n + '.json'); });
  return files.filter(function (f) { return /\.(js|json|html|md)$/.test(f) && f !== own && !/(^|\/)test\//.test(f) && isThere(path.join(RUN, f)); }).every(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });

const CGI3 = {
  publishdata: { icon: '📝', label: 'Publish Data', intrinsic: true },
  pushorigin: { icon: '🚜', label: 'Push Origin', intrinsic: false },
  pullorigin: { icon: '🧲', label: 'Pull Origin', intrinsic: false },
};
const C3 = Object.keys(CGI3);
const codeOf = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return null; } };
test.run('each one-shot holds its manifest.json, its identity of before and nothing else', 0.4, function () {
  return C3.every(function (n) {
    const j = jsonAt(appFile(n, 'manifest.json'));
    const want = CGI3[n];
    return !!j && JSON.stringify(Object.keys(j).sort()) === JSON.stringify(Object.keys(want).sort()) && Object.keys(want).every(function (k) { return j[k] === want[k]; });
  }) || false;
}, test.limit.quick);
test.run('no one-shot holds its <app>.json or its <app>.js any more', 0.4, function () {
  return C3.every(function (n) { return !isThere(appFile(n, n + '.json')) && !isThere(appFile(n, n + '.js')); }) || false;
}, test.limit.quick);
test.run('each one-shot is a cgi app and a branch: cgi/script.js, script.js and client/script.js, no server and no face', 0.4, function () {
  const has = function (rel) { return isThere(path.join(RUN, rel)); };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return C3.every(function (n) {
    const d = 'spirit/app/' + whereOf(n);
    const p = SPIRIT.appParts(d);
    return has(p.cgi) && has(p.script) && has(p.client) && !has(p.server) && !has(p.face) && SPIRIT.isAppPath(d, has, read) === true && SPIRIT.isBranchPath(d, has) === true;
  }) || false;
}, test.limit.quick);
test.run("each one-shot's script.js declares the one verb run, taking nothing", 0.4, async function () {
  let ok = C3.length > 0;
  for (const n of C3) {
    let m = null; try { const at = require.resolve(appFile(n, 'script.js')); delete require.cache[at]; m = require(at); } catch (e) { return false; }
    const listed = m && JSON.stringify(m.verbs);
    let b = null; try { b = await SPIRIT.requireScript('spirit/app/' + whereOf(n) + '/script.js'); } catch (e) { b = null; }
    if (!(listed === '["run"]' && !!b && JSON.stringify(Object.keys(b.verbs || {})) === '["run"]' && JSON.stringify(VR.shapeOf(b.verbs.run)) === '{}')) ok = false;
  }
  return ok || false;
}, test.limit.quick);
test.run('each one-shot has its run.json, describing run, taking nothing, and its AGENTS.md', 0.4, function () {
  return C3.every(function (n) {
    const j = jsonAt(appFile(n, 'run.json'));
    let a = ''; try { a = fs.readFileSync(appFile(n, 'AGENTS.md'), 'utf8'); } catch (e) { a = ''; }
    return !!j && typeof j.description === 'string' && !!j.description && JSON.stringify(VR.shapeOf(j.request || {})) === '{}' && a.trim().length > 0;
  }) || false;
}, test.limit.quick);
test.run("each one-shot's client/script.js keeps nothing: a branch with no reads", 0.4, function () {
  return C3.every(function (n) {
    const c = codeOf('spirit/app/' + whereOf(n) + '/client/script.js');
    return c !== null && /makeStore\(\s*\w+\s*,\s*'spirit\.app\.[\w.]+'\s*,\s*function\s*\(\)\s*\{\s*return\s*\{\s*\}\s*;?\s*\}\s*\)/.test(c);
  }) || false;
}, test.limit.quick);
test.run("pullorigin's and pushorigin's work stands in engine/script.js, exporting pullorigin and pushorigin", 0.4, function () {
  let pull = null, push = null;
  try { pull = require(appFile('pullorigin', 'engine/script.js')); } catch (e) { pull = null; }
  try { push = require(appFile('pushorigin', 'engine/script.js')); } catch (e) { push = null; }
  return (!!pull && typeof pull.pullorigin === 'function' && !!push && typeof push.pushorigin === 'function') || false;
}, test.limit.quick);
test.run("the push stands in spirit/git/push/script.js, and pushorigin's engine and publishdata's cgi script call it", 0.4, function () {
  const a = codeOf('spirit/app/pushorigin/engine/script.js') || '';
  const b = codeOf('spirit/app/testicle/job/publishdata/cgi/script.js') || '';
  return (isThere(path.join(RUN, 'spirit', 'git', 'push', 'script.js')) && a.indexOf('spirit/git/push/script.js') !== -1 && b.indexOf('spirit/git/push/script.js') !== -1) || false;
}, test.limit.quick);
test.run('no app requires another: no production file outside pushorigin names spirit/app/pushorigin/', 0.4, function () {
  let files = [];
  try { files = jobRun.output({ command: 'git', args: ['ls-files', '--cached', '--others', '--exclude-standard'], cwd: RUN }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  return files.filter(function (f) { return /\.js$/.test(f) && f.indexOf('spirit/app/pushorigin/') !== 0 && !/(^|\/)test\//.test(f) && isThere(path.join(RUN, f)); }).every(function (f) {
    const c = codeOf(f) || '';
    return c.indexOf('spirit/app/pushorigin/') === -1;
  }) || false;
}, test.limit.slow, { why: 'it reads every script of the tree' });
test.run("publishdata's work is its cgi/script.js, its agentReadme and measure each <script>/script.js", 0.4, function () {
  return (isThere(appFile('publishdata', 'cgi/script.js')) && isThere(appFile('publishdata', 'agentReadme/script.js')) && isThere(appFile('publishdata', 'measure/script.js')) &&
    !isThere(appFile('publishdata', 'agentReadme.js')) && !isThere(appFile('publishdata', 'measure.js'))) || false;
}, test.limit.quick);
test.run("the one-shots' tests moved with their scripts, and none is left under the old names", 0.4, function () {
  const moved = [['pullorigin', 'engine'], ['pushorigin', 'engine'], ['publishdata', 'cgi'], ['publishdata', 'agentReadme'], ['publishdata', 'measure']];
  const gone = [['pullorigin', 'pullorigin'], ['pushorigin', 'pushorigin'], ['publishdata', 'publishdata'], ['publishdata', 'agentReadme'], ['publishdata', 'measure']];
  return (moved.every(function (m) { return isThere(appFile(m[0], m[1] + '/test/script.js')) && isThere(appFile(m[0], m[1] + '/test/script.md')); }) &&
    gone.every(function (g) { return !isThere(appFile(g[0], 'test/' + g[1] + '.js')) && !isThere(appFile(g[0], 'test/' + g[1] + '.md')); })) || false;
}, test.limit.quick);
test.run('the job engine, the app manager, the app list, the monitor task and appFacts read no node.run and no runOnly', 0.4, function () {
  const five = ['spirit/job/engine/script.js', 'spirit/app/manager/script.js', 'spirit/element/search/app/list/script.js', 'spirit/element/monitor/task/script.js', 'spirit/fs/coreFiles/script.js'];
  return five.every(function (f) {
    const c = codeOf(f);
    return c !== null && !/\bnode\.run\b/.test(c) && !/\brunOnly\b/.test(c) && !/\bappRuns\b/.test(c) && !/\.run\s*===\s*true/.test(c);
  }) || false;
}, test.limit.quick);

test.run('an app whose manifest says runArguments true has its element and its row says shellMount false, no tile', 0.2, async function () {
  if (noNode()) return false;
  plantNew('zzjobel');
  plantNew('zzcgiface');
  fs.writeFileSync(path.join(scratchApp('zzcgiface'), 'element', 'script.js'), "'use strict';\nvar T = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { return Promise.resolve(T).then(function (c) { return c.create(host, { app: 'spirit/app/zzcgiface/script.js' }); }); } };\n");
  fs.writeFileSync(path.join(scratchApp('zzjobel'), 'element', 'script.js'), "'use strict';\nvar T = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { return Promise.resolve(T).then(function (c) { return c.create(host, { app: 'spirit/app/zzjobel/script.js' }); }); } };\n");
  await until(function () { return newRow('zzjobel').then(function (r) { return !!r; }); }, 5000);
  await until(function () { return newRow('zzcgiface').then(function (r) { return !!r; }); }, 5000);
  NEW_ROWS.zzjobel = await newRow('zzjobel');
  const r = NEW_ROWS.zzjobel;
  return (!!r && r.cgi === true && r.shellMount === false) || false;
}, test.limit.slow, { why: 'it plants two apps and waits for the app list' });
test.run('a cgi app whose manifest does not say runArguments keeps its tile, shellMount true, even with an element built on the common part', 0.2, async function () {
  NEW_ROWS.zzcgiface = await newRow('zzcgiface');
  const r = NEW_ROWS.zzcgiface;
  return (!!r && r.cgi === true && r.shellMount === true) || false;
}, test.limit.quick);

const NESTED_KEY = 'spirit.app.zzgroup.zzjob.zzlongnamednestedjobapp';
test.run('a nested app with a long key is planted and its row comes in the app list', 0.2, async function () {
  if (noNode()) return false;
  const dir = scratchApp('zzgroup', 'zzjob', 'zzlongnamednestedjobapp');
  ['cgi/script.js', 'script.js', 'client/script.js'].forEach(function (p) {
    const f = path.join(dir, ...p.split('/'));
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, "'use strict';\nmodule.exports = {};\n");
  });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧱', label: 'Zz Nested Job', intrinsic: false }));
  return (await until(function () { return ask(W.node.base, 'spirit.app.search', { q: 'Zz Nested Job' }).then(function (r) { return holds(rows(r), NESTED_KEY); }); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it plants a folder and waits for the app list' });
test.run('active takes the key of a nested app: it answers 200 and writes active true in the app\'s state', 0.4, async function () {
  const r = await ask(W.node.base, 'spirit.app.active', { key: NESTED_KEY, active: true });
  const state = path.join(W.node.root, 'spirit', 'run', ...SPIRIT.statePath(SPIRIT.slashedPath(NESTED_KEY)).split('/'), 'node.json');
  let on;
  try { on = JSON.parse(fs.readFileSync(state, 'utf8')).active; } catch (e) { on = undefined; }
  return (r.status === 200 && on === true) || false;
}, test.limit.quick);
test.run('label takes the key of a nested app and answers 200', 0.4, async function () {
  const r = await ask(W.node.base, 'spirit.app.label', { key: NESTED_KEY, label: 'Zz Nested Renamed' });
  return r.status === 200 || false;
}, test.limit.quick);
test.run('icon takes the key of a nested app and answers 200', 0.4, async function () {
  const r = await ask(W.node.base, 'spirit.app.icon', { key: NESTED_KEY, icon: '🧪' });
  return r.status === 200 || false;
}, test.limit.quick);
