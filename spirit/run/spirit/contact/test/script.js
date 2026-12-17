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
const KEY = LOADER.requireScript('spirit/type/string/ID/script.js').defaultValue();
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
const call = function (verb, args) { return spirit.checkArgs('spirit.contact.' + verb, W.verbs[verb], args); };
const passes = function (verb, args) { return !!W.verbs[verb] && call(verb, args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return ''; const r = call(verb, args); return r ? r.code : ''; };

test.run('script.js loads as spirit.js runs it on a page: its text run with module, exports and spirit.requireScript of the page', 0.2, function () {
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
  let b = null; try { b = await LOADER.requireScript('spirit/contact/script.js'); } catch (e) { return false; }
  if (!b || !isPlain(b.verbs)) return false;
  W.verbs = {};
  Object.keys(b.verbs).forEach(function (v) { W.verbs[v] = VR.shapeOf(RUN, b.verbs[v]); });
  if (JSON.stringify(Object.keys(W.verbs).sort()) !== JSON.stringify(W.names.slice().sort())) return false;
  return W.names.every(function (v) { let j = null; try { j = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'contact', v + '.json'), 'utf8')); } catch (e) { return false; } return !!j && JSON.stringify(VR.shapeOf(RUN, j.request)) === JSON.stringify(W.verbs[v]); }) || false;
}, test.limit.quick);
test.run('it asks for its companion client, spirit/contact/client/script.js, and for nothing else', 0.2, function () {
  if (!W.asked) return false;
  return W.asked.length === 1 && W.asked[0] === 'spirit/contact/client/script.js' ? true : false;
}, test.limit.quick);
test.run('the one server, spirit/server/script.js, mounts the contact branch it finds in the fs cache as spirit.contact', 0.2, function () {
  return mounted('spirit.contact').then(function (m) { W.mounted = m; return !!W.mounted || false; }, function () { return false; });
}, test.limit.quick);

test.run('it exports its verbs and nothing else: it names no branch of its own', 0.2, function () {
  if (!W.api) return false;
  return Object.keys(W.api).join() === 'verbs' || false;
}, test.limit.quick);
test.run('every verb\'s arguments are a plain object, each rule one of spirit.js\'s standard rules, a trailing ? making it optional', 0.2, function () {
  if (!W.api) return false;
  if (!isPlain(W.verbs)) return false;
  if (!W.names.length) return false;
  const bad = [];
  W.names.forEach(function (v) {
    if (!isPlain(W.verbs[v])) { bad.push(v); return; }
    Object.keys(W.verbs[v]).forEach(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      if ((spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule))) bad.push(v);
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
  return takenFromScript('spirit.contact');
}, test.limit.quick);

test.run('search takes a true or false filter per flag: keep, mine, relay, seated and blocked', 0.2, function () {
  if (!W.api) return false;
  const flags = ['keep', 'mine', 'relay', 'seated', 'blocked'];
  const yes = {}; flags.forEach(function (f) { yes[f] = true; });
  const ok = passes('search', Object.assign({ q: '*' }, yes)) && passes('search', {}) && flags.every(function (f) { const a = {}; a[f] = false; return passes('search', a); });
  const no = flags.every(function (f) { const a = {}; a[f] = 'yes'; return refusedAs('search', a) === 'bad-request'; });
  return (ok && no) || false;
}, test.limit.quick);
test.run('get names the contact by its key', 0.2, function () {
  if (!W.api) return false;
  return (passes('get', { key: KEY }) && refusedAs('get', { key: NOT_KEY }) === 'bad-request') || false;
}, test.limit.quick);
test.run('block, unblock, accept, label and forget name the contact by its publicKey', 0.2, function () {
  if (!W.api) return false;
  const ok = passes('block', { publicKey: KEY }) && passes('unblock', { publicKey: KEY }) && passes('accept', { publicKey: KEY }) && passes('label', { publicKey: KEY, myLabel: 'Bob' }) && passes('forget', { publicKey: KEY });
  const no = ['block', 'unblock', 'accept', 'forget'].every(function (v) { return refusedAs(v, { publicKey: NOT_KEY }) === 'bad-request'; }) && refusedAs('label', { publicKey: NOT_KEY, myLabel: 'Bob' }) === 'bad-request';
  return (ok && no) || false;
}, test.limit.quick);
test.run('label\'s myLabel is needed and passes the name rule', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('label', { publicKey: KEY }) === 'bad-request' && refusedAs('label', { publicKey: KEY, myLabel: 'x'.repeat(300) }) === 'bad-request') || false;
}, test.limit.quick);
test.run('faceable sets 😏 on a key or takes it off: a key, and true or false', 0.2, function () {
  if (!W.api) return false;
  return (passes('faceable', { key: KEY, faceable: true }) && passes('faceable', { key: KEY, faceable: false }) && refusedAs('faceable', { key: KEY, faceable: 'yes' }) === 'bad-request' && refusedAs('faceable', { key: KEY }) === 'bad-request' && refusedAs('faceable', { key: NOT_KEY, faceable: true }) === 'bad-request') || false;
}, test.limit.quick);
test.run('own is gone', 0.2, function () {
  if (!W.api) return false;
  return !('own' in W.verbs) || false;
}, test.limit.quick);

test.run('add takes a relay\'s address, and a label it may be given', 0.4, function () {
  if (!W.api) return false;
  return (passes('add', { url: 'https://relay.example', label: 'Mine' }) && passes('add', { url: 'https://relay.example' }) && refusedAs('add', { url: 'not a url' }) === 'bad-request' && refusedAs('add', {}) === 'bad-request') || false;
}, test.limit.quick);
test.run('claim names the relay by its key and takes a name; an invite and its label may be left out', 0.4, function () {
  if (!W.api) return false;
  return (passes('claim', { key: KEY, name: 'andy' }) && passes('claim', { key: KEY, name: 'andy', invite: 'abc', inviteLabel: 'Bob' }) && refusedAs('claim', { key: NOT_KEY, name: 'andy' }) === 'bad-request' && !!refusedAs('claim', { url: 'https://relay.example', name: 'andy' })) || false;
}, test.limit.quick);
test.run('face names the relay by its key and takes a face name', 0.4, function () {
  if (!W.api) return false;
  return (passes('face', { key: KEY, name: 'andy' }) && refusedAs('face', { key: NOT_KEY, name: 'andy' }) === 'bad-request' && !!refusedAs('face', { url: 'https://relay.example', name: 'andy' })) || false;
}, test.limit.quick);
test.run('join names the relay by its key and takes an email; a code, and the link the relay mails, may be given', 0.4, function () {
  if (!W.api) return false;
  return (passes('join', { key: KEY, email: 'a@b.example' }) && passes('join', { key: KEY, email: 'a@b.example', code: '123456', link: 'https://relay.example/j' }) && refusedAs('join', { key: NOT_KEY, email: 'a@b.example' }) === 'bad-request' && !!refusedAs('join', { url: 'https://relay.example', email: 'a@b.example' })) || false;
}, test.limit.quick);
test.run('leave names the relay by its key alone', 0.4, function () {
  if (!W.api) return false;
  return (passes('leave', { key: KEY }) && refusedAs('leave', { key: NOT_KEY }) === 'bad-request' && refusedAs('leave', {}) === 'bad-request') || false;
}, test.limit.quick);
test.run('the node\'s relay branch is gone: no spirit/relay/api.js or data.js, and no product script names them', 0.4, function () {
  const files = require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean);
  if (files.length < 100) return false;
  const inRelay = files.filter(function (f) { return f === 'spirit/relay/api.js' || f === 'spirit/relay/data.js'; });
  const naming = files.filter(function (f) { return /\.(js|html)$/.test(f) && !/(^|\/)test\//.test(f) && fs.existsSync(path.join(RUN, f)); })
    .filter(function (f) { return /spirit\/relay\/(api|data)\.js/.test(fs.readFileSync(path.join(RUN, f), 'utf8')); });
  return (!inRelay.length && !naming.length) || false;
}, test.limit.quick);
