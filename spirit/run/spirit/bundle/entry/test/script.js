'use strict';


const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { providedNode } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const FOLDER = path.join(RUN, 'spirit', 'bundle', 'entry');
const SUBJECT = path.join(FOLDER, 'script.js');
const BRANCH = 'spirit.bundle.entry';
const ROUTE = 'spirit/type/string/route/script.js';
const LABEL = 'spirit/type/string/label/script.js';
const PATH = 'spirit/type/string/path/script.js';

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
async function ask(base, call, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text) };
  } catch (e) { return { status: 0, body: null }; }
}
const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

let iface = null;
const verbRequest = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const filed = function () { const out = {}; ['add', 'delete', 'get', 'search'].forEach(function (v) { const d = verbRequest.shaped(RUN, readJson(path.join(FOLDER, v + '.json'))); if (d) out[v] = d.request; }); return out; };
test.run('spirit/bundle/entry/script.js is there and loads', 0.2, function () {
  if (!fs.existsSync(SUBJECT)) return false;
  try { iface = require(SUBJECT); } catch (e) { iface = null; }
  return (!!iface && typeof iface === 'object') || false;
}, test.limit.quick);
test.run('its verbs are exactly add, delete, get and search', 0.2, function () {
  const verbs = iface && iface.verbs;
  return (Array.isArray(verbs) && verbs.slice().sort().join() === 'add,delete,get,search') || false;
}, test.limit.quick);
test.run('add, get and delete each take owner, label and path, all three required, owner a route, path a spirit path, label a label', 0.2, function () {
  const verbs = filed();
  const want = { owner: ROUTE, label: LABEL, path: PATH };
  return ['add', 'get', 'delete'].every(function (v) { return same(verbs[v], want); }) || false;
}, test.limit.quick);
test.run('search takes text, owner, label and path, each optional', 0.2, function () {
  const s = filed().search || {};
  return (same(Object.keys(s).sort(), ['label', 'owner', 'path', 'text']) && Object.keys(s).every(function (k) { return /\?$/.test(String(s[k])); })) || false;
}, test.limit.quick);
test.run('no verb takes a number, nor an argument named id', 0.2, function () {
  const verbs = filed();
  const all = Object.keys(verbs).map(function (v) { return verbs[v] || {}; });
  return (all.length === 4 && all.every(function (req) { return !('id' in req) && Object.keys(req).every(function (k) { return String(req[k]).indexOf('/number/') === -1; }); })) || false;
}, test.limit.quick);
test.run('each verb the script names has its document beside it, with a description and a request', 0.2, function () {
  const names = (iface && Array.isArray(iface.verbs)) ? iface.verbs : [];
  return (names.length === 4 && names.every(function (v) { const d = verbRequest.shaped(RUN, readJson(path.join(FOLDER, v + '.json'))); return !!d && typeof d.description === 'string' && d.description !== '' && !!d.request && typeof d.request === 'object'; })) || false;
}, test.limit.quick);
test.run('the branch holds its AGENTS.md and its client, client/script.js', 0.2, function () {
  return (fs.existsSync(path.join(FOLDER, 'AGENTS.md')) && fs.existsSync(path.join(FOLDER, 'client', 'script.js'))) || false;
}, test.limit.quick);
test.run('requiring it brings its client to spirit.bundle.entry.client', 0.2, async function () {
  const S = globalThis.spirit;
  try { await Promise.resolve(S.requireScript('spirit/bundle/entry/script.js')); } catch (e) { return false; }
  const X = S.bundle && S.bundle.entry && S.bundle.entry.client;
  return (!!X && typeof X.rows === 'function') || false;
}, test.limit.quick);

const W = { node: null, tree: null };
test.after(function () {
  const node = W.node || {};
  try { if (node.child) node.child.kill(); } catch (e) {  }
  try { if (node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
const verbsOf = async function (branch) { const r = await ask(W.node.base, 'spirit.verb', { branch: branch, which: '' }); return r.body && Array.isArray(r.body.verbs) ? r.body.verbs : []; };
test.run('a scratch node comes up, and its api is read', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node.up) return false;
  const list = (await ask(W.node.base, 'spirit.branch', {})).body;
  W.list = list && Array.isArray(list.branches) ? list.branches : null;
  return (!!W.list && W.list.length > 0) || false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its api' });
test.run('the node serves spirit.bundle.entry with its four verbs', 0.2, async function () {
  if (!W.list || W.list.indexOf(BRANCH) === -1) return false;
  const v = await verbsOf(BRANCH);
  return ['add', 'delete', 'get', 'search'].every(function (x) { return v.indexOf(x) !== -1; }) || false;
}, test.limit.quick);
test.run('the node serves no spirit.branch any more', 0.2, function () {
  return (!!W.list && W.list.indexOf('spirit.branch') === -1) || false;
}, test.limit.quick);
test.run('get without its path is refused at the door, 400', 0.2, async function () {
  if (!W.node || !W.node.up) return false;
  const r = await ask(W.node.base, BRANCH + '.get', { owner: 'node', label: 'zz' });
  return (r.status === 400) || false;
}, test.limit.quick);
test.run('get by a number is refused at the door, 400', 0.2, async function () {
  if (!W.node || !W.node.up) return false;
  const r = await ask(W.node.base, BRANCH + '.get', { id: 1 });
  return (r.status === 400) || false;
}, test.limit.quick);
