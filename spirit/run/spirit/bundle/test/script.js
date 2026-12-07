'use strict';

// spirit/run/spirit/bundle/test/script.js
// THE TESTS OF spirit/bundle/script.js, the spirit.bundle branch, and of no other script (goal/G49.21, box v24: "the bundle table, a new
// branch", "spirit/bundle/script.js (the spirit.bundle branch, a table interface)", "spirit/bundle/client/script.js", "verbs: search,
// get, add, delete"; the auth tables as orthogonal branches of their own, the old auth folder "finally deleted").

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = path.join(RUN, 'spirit', 'bundle', 'script.js');
const TABLE = 'spirit.bundle';

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
async function ask(base, call, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text) };
  } catch (e) { return { status: 0, body: null }; }
}

let iface = null;
test.run('spirit/bundle/script.js is there and loads', 0.2, function () {
  if (!fs.existsSync(SUBJECT)) return false;
  try { iface = require(SUBJECT); } catch (e) { iface = null; }
  return (!!iface && typeof iface === 'object') || false;
}, test.limit.quick);
test.run('spirit/bundle/client/script.js is there', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'bundle', 'client', 'script.js')) || false;
}, test.limit.quick);
// "verbs: search, get, add, delete": exactly these, the same four on every table.
test.run('its verbs are exactly add, delete, get and search', 0.2, function () {
  const verbs = iface && iface.verbs;
  // The export's verbs is the list of names, or the table keyed by them once the loader has put it there (testReport loads the branches first).
  const names = Array.isArray(verbs) ? verbs : Object.keys(verbs || {});
  return (!!verbs && names.slice().sort().join() === 'add,delete,get,search') || false;
}, test.limit.quick);

const W = { node: null, tree: null };
test.after(function () {
  const node = W.node || {};
  try { if (node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});
// The node answers spirit.branch as its branch names, { branches }, and spirit.verb {branch, which: ''} as that branch's verb names,
// { verbs } (goal/G49.45; goal/G49.41, Q9).
const verbsOf = async function (branch) { const r = await ask(W.node.base, 'spirit.verb', { branch: branch, which: '' }); return r.body && Array.isArray(r.body.verbs) ? r.body.verbs : []; };
test.run('a scratch node comes up, and its api is read', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node.up) return false;
  const list = (await ask(W.node.base, 'spirit.branch', {})).body;
  W.list = list && Array.isArray(list.branches) ? list.branches : null;
  return (!!W.list && W.list.length > 0) || false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its api' });
test.run('the node serves spirit.bundle with its four verbs', 0.2, async function () {
  if (!W.list || W.list.indexOf(TABLE) === -1) return false;
  const v = await verbsOf(TABLE);
  return ['add', 'delete', 'get', 'search'].every(function (x) { return v.indexOf(x) !== -1; }) || false;
}, test.limit.quick);
test.run('the node serves no auth branch any more', 0.2, function () {
  return (!!W.list && W.list.indexOf('auth') === -1 && W.list.indexOf('spirit.auth') === -1) || false;
}, test.limit.quick);
