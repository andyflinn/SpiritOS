'use strict';


const LOADER = require('../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const VR = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
require(path.join(RUN, 'spirit', 'script.js'));
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
const KEY = 'MCowBQYDK2VwAyEA' + 'jobApiTest'.padEnd(43, 'A') + '=';
const NOT_KEY = 'not-a-key';

const SERVER = path.join(RUN, 'spirit', 'server', 'script.js');
const BOOT = /common\.loadBranches\(\{\s*rootDir: ROOT_DIR, node: branchNode,/;
function loadMounts() {
  const common = spirit.requireScript('spirit/server/script.js');
  const watcher = common.loadFs(RUN, null);
  const out = { names: [], mounted: {}, checked: {} };
  const node = new Proxy({ rootDir: RUN }, { get: function (o, k) { return typeof k !== 'string' || k === 'then' ? undefined : (k in o ? o[k] : function () { return null; }); } });
  return common.loadBranches({
    rootDir: RUN,
    node: node,
    check: function (name, branch, verbs) { out.checked[name] = { branch: branch, verbs: verbs }; return verbs; },
    mount: function (name, dir, verbs) {
      const table = {};
      Object.keys(verbs || {}).forEach(function (v) { const r = verbs[v] && VR.shapeOf(RUN, verbs[v].request); table[v] = isPlain(r) ? Object.keys(r) : null; });
      out.mounted[name] = table;
    },
  }).then(function (names) { out.names = names; return out; }).finally(function () { if (watcher && typeof watcher._stop === 'function') watcher._stop(); });
}
function mounted(name) {
  return loadMounts().then(function (m) {
    W.loaded = m;
    if (!BOOT.test(fs.readFileSync(SERVER, 'utf8'))) return null;
    return m.names.indexOf(name) !== -1 && isPlain(m.mounted[name]) ? m.mounted[name] : null;
  });
}

const CHECKED_VERBS = [
  "request: (branch.verbs && branch.verbs[v]) || {}, reply: (branch.replies || {})[v], handler: common.checkedHandler(name + '.' + v, branch, v, verbs[v].handler)",
  "spirit.checkArgs(call, (branch && branch.verbs && branch.verbs[verb]) || {}, args)",
];
function takenFromScript(name) {
  const c = W.loaded && W.loaded.checked[name];
  if (!c || !c.branch || !isPlain(c.branch.verbs) || !isPlain(c.verbs)) return false;
  if (JSON.stringify(Object.keys(c.branch.verbs).sort()) !== JSON.stringify(W.names.slice().sort())) return false;
  const src = fs.readFileSync(SERVER, 'utf8');
  if (CHECKED_VERBS.some(function (s) { return src.indexOf(s) === -1; })) return false;
  if (!W.names.length) return false;
  const off = W.names.filter(function (v) {
    const own = c.verbs[v] && VR.shapeOf(RUN, c.verbs[v].request);
    if (!c.verbs[v] || !c.branch.verbs || JSON.stringify(VR.shapeOf(RUN, c.branch.verbs[v])) !== JSON.stringify(W.verbs[v])) return true;
    return own !== undefined && JSON.stringify(Object.keys(own).sort()) !== JSON.stringify(Object.keys(W.verbs[v]).sort());
  });
  return off.length === 0 || false;
}

const W = { api: null, verbs: {}, names: [], mounted: null };
const call = function (verb, args) { return spirit.checkArgs('spirit.job.' + verb, W.verbs[verb], args); };
const passes = function (verb, args) { return !!W.verbs[verb] && call(verb, args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = call(verb, args); return r ? r.code : null; };

test.run('api.js loads as spirit.js runs it on a page: its text run with module, exports and spirit.requireScript of the page', 0.2, function () {
  try {
    const m = { exports: {} };
    W.asked = [];
    new Function('module', 'exports', 'window', fs.readFileSync(FILE, 'utf8'))(m, m.exports, { spirit: { requireScript: function (p) { W.asked.push(String(p)); return Promise.resolve({}); } } });
    W.api = m.exports;
  } catch (e) { return false; }
  W.names = W.api && Array.isArray(W.api.verbs) ? W.api.verbs.slice() : [];
  return true;
}, test.limit.quick);
test.run('it lists its verbs by name, and spirit.requireScript hands it with each one\'s request from its <verb>.json', 0.2, async function () {
  if (!W.names.length || !W.names.every(function (n) { return typeof n === 'string'; })) return false;
  let b = null; try { b = await LOADER.requireScript('spirit/job/script.js'); } catch (e) { return false; }
  if (!b || !isPlain(b.verbs)) return false;
  W.verbs = {};
  Object.keys(b.verbs).forEach(function (v) { W.verbs[v] = VR.shapeOf(RUN, b.verbs[v]); });
  if (JSON.stringify(Object.keys(W.verbs).sort()) !== JSON.stringify(W.names.slice().sort())) return false;
  return W.names.every(function (v) { let j = null; try { j = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'job', v + '.json'), 'utf8')); } catch (e) { return false; } return !!j && JSON.stringify(VR.shapeOf(RUN, j.request)) === JSON.stringify(W.verbs[v]); }) || false;
}, test.limit.quick);
test.run('it asks for its companion data.js, spirit/job/client/script.js, and for nothing else', 0.2, function () {
  if (!W.asked) return false;
  return W.asked.length === 1 && W.asked[0] === 'spirit/job/client/script.js' ? true : false;
}, test.limit.quick);
test.run('the one server, spirit/server/script.js, mounts the job branch it finds in the fs cache as spirit.job', 0.2, function () {
  return mounted('spirit.job').then(function (m) { W.mounted = m; return !!W.mounted || false; }, function () { return false; });
}, test.limit.slow, { why: 'it loads the one server to mount the branch, which takes past a second on Windows' });

test.run('it exports its verbs and nothing else: it names no branch of its own', 0.2, function () {
  if (!W.api) return false;
  return Object.keys(W.api).join() === 'verbs' || false;
}, test.limit.quick);
test.run('every verb\'s arguments are a plain object, each rule one of spirit.js\'s standard rules, \'?\' optional', 0.2, function () {
  if (!W.api) return false;
  if (!isPlain(W.verbs)) return false;
  if (!W.names.length) return false;
  const bad = W.names.filter(function (v) {
    if (!isPlain(W.verbs[v])) return true;
    return Object.keys(W.verbs[v]).some(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      return (spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule));
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);

test.run('it declares every verb the node mounts for the branch, and no other', 0.2, function () {
  if (!W.api) return false;
  if (!W.mounted) return false;
  const node = Object.keys(W.mounted).sort();
  const here = W.names.slice().sort();
  if (!node.length) return false;
  return JSON.stringify(node) === JSON.stringify(here) || false;
}, test.limit.quick);
test.run('each verb the node mounts takes its arguments from this script, and checks them', 0.2, function () {
  if (!W.api) return false;
  if (!W.mounted) return false;
  return takenFromScript('spirit.job');
}, test.limit.quick);

test.run('search\'s q is optional', 0.2, function () {
  if (!W.api) return false;
  return (passes('search', {}) && passes('search', { q: 'spirit' })) || false;
}, test.limit.quick);
test.run('get, cancel and delete name the job, never by an empty name', 0.2, function () {
  if (!W.api) return false;
  const ok = passes('get', { key: 'spirit.fs' }) && passes('cancel', { id: 'spirit.zzjob' }) && passes('delete', { id: 'spirit.zzjob' });
  const no = refusedAs('get', { key: '' }) === 'bad-request' && refusedAs('cancel', { id: '' }) === 'bad-request' && refusedAs('delete', {}) === 'bad-request';
  return (ok && no) || false;
}, test.limit.quick);
test.run('create needs a command; its args are a JSON list in a string, its type a text, both optional', 0.2, function () {
  if (!W.api) return false;
  return (passes('create', { command: 'node' }) && passes('create', { command: 'node', args: JSON.stringify(['a.js']), type: 'server' }) && refusedAs('create', {}) === 'bad-request' && refusedAs('create', { command: 'node', args: 'a.js' }) === 'bad-request') || false;
}, test.limit.quick);
