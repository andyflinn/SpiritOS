'use strict';

// spirit/run/spirit/bundle/entry/server/test/script.js
// The tests of spirit/bundle/entry/server/script.js, the spirit.bundle.entry branch's node work: a bundle's entries (spec:
// ./script.md). Judged on a scratch node at its one door.
// NO NUMBER, A PATH (goal/G49.39, box v12; Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly
// IDIOTIC", "branch paths are unique by definitions, so are verb names within a branch", "wsl wins, and it is equivalent to what
// exists without the fucking numbers"): an entry is known by its bundle (owner and label) and one path, a branch's path for the
// whole branch or the branch's path, a dot and a verb for one verb; nothing asked or answered carries a number.

const LOADER = require('../../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const NAME = 'spirit.bundle.entry';
const OWN = 'node';
const ONE = 'Zz Entry Bundle';
const TWO = 'Zz Wider Bundle';
// A branch every node serves, and one verb of it.
const BRANCH = 'spirit.bundle';
const VERB = 'spirit.bundle.search';

const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
const W = { node: null };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });
async function ask(call, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
const refusedAs = function (r, code) { return !!r && r.status >= 400 && r.status < 500 && !!r.body && r.body.ok === false && r.body.code === code; };
// A number anywhere in an answer: a value of type number, or a field named id.
function numbered(v) {
  if (typeof v === 'number') return true;
  if (!v || typeof v !== 'object') return false;
  return Object.keys(v).some(function (k) { return k === 'id' || numbered(v[k]); });
}
const held = async function (label, path) { return (await ask(NAME + '.get', { owner: OWN, label: label, path: path })).status === 200; };

test.run('a scratch node comes up, with two bundles of its own', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  const a = await ask('spirit.bundle.add', { label: ONE });
  const b = await ask('spirit.bundle.add', { label: TWO });
  return (a.status === 200 && b.status === 200) || false;
}, test.limit.long, { why: 'it starts a scratch node' });
test.run('add puts a whole branch into a bundle by its path, the answer carrying no number', 0.2, async function () {
  const r = await ask(NAME + '.add', { owner: OWN, label: ONE, path: BRANCH });
  return (r.status === 200 && !!r.body && !numbered(r.body)) || false;
}, test.limit.quick);
test.run('get by bundle and path answers the entry, owner, label and path, with no number', 0.2, async function () {
  const r = await ask(NAME + '.get', { owner: OWN, label: ONE, path: BRANCH });
  return (r.status === 200 && !!r.body && r.body.owner === OWN && r.body.label === ONE && r.body.path === BRANCH && !numbered(r.body)) || false;
}, test.limit.quick);
test.run('an entry a wider one in its bundle already covers is refused already-in-bundle', 0.2, async function () {
  return refusedAs(await ask(NAME + '.add', { owner: OWN, label: ONE, path: VERB }), 'already-in-bundle') || false;
}, test.limit.quick);
test.run('adding a wider entry takes out the narrower ones it covers', 0.2, async function () {
  const narrow = await ask(NAME + '.add', { owner: OWN, label: TWO, path: VERB });
  if (narrow.status !== 200) return false;
  const wide = await ask(NAME + '.add', { owner: OWN, label: TWO, path: BRANCH });
  const gone = await ask(NAME + '.get', { owner: OWN, label: TWO, path: VERB });
  return (wide.status === 200 && refusedAs(gone, 'not-in-bundle') && await held(TWO, BRANCH)) || false;
}, test.limit.quick);
test.run('get of a path the bundle does not hold is refused not-in-bundle', 0.2, async function () {
  return refusedAs(await ask(NAME + '.get', { owner: OWN, label: ONE, path: 'spirit.grant' }), 'not-in-bundle') || false;
}, test.limit.quick);
test.run('search narrowed by bundle answers its entries keyed by path, nothing numbered', 0.2, async function () {
  const r = await ask(NAME + '.search', { owner: OWN, label: ONE });
  const items = (r.body && r.body.items) || [];
  const paths = items.map(function (i) { return (parsed(i.label) || {}).path; });
  return (r.status === 200 && paths.indexOf(BRANCH) !== -1 && items.every(function (i) { return !/^[0-9]+$/.test(String(i.key)) && !numbered(parsed(i.label)); })) || false;
}, test.limit.quick);
test.run('a path this node does not serve is refused no-such-branch', 0.2, async function () {
  return refusedAs(await ask(NAME + '.add', { owner: OWN, label: ONE, path: 'spirit.zzNoSuchBranch' }), 'no-such-branch') || false;
}, test.limit.quick);
test.run('a number is no argument: an entry asked by a bundle number is refused no-such-argument', 0.2, async function () {
  return refusedAs(await ask(NAME + '.add', { bundle: 1, path: BRANCH }), 'no-such-argument') || false;
}, test.limit.quick);
test.run('delete by bundle and path takes that entry alone', 0.2, async function () {
  const r = await ask(NAME + '.delete', { owner: OWN, label: ONE, path: BRANCH });
  return (r.status === 200 && !(await held(ONE, BRANCH)) && await held(TWO, BRANCH)) || false;
}, test.limit.quick);
// THE OLD ENTRY BRANCH GOES (goal/G49.39, box v12: the entry verbs are spirit.bundle.entry's; spirit.branch named a bundle's rows
// by number): its four verbs are no verbs of the node.
test.run('spirit.branch.add, get, delete and search are no verbs of the node', 0.2, async function () {
  const asked = await Promise.all(['add', 'get', 'delete', 'search'].map(function (v) { return ask('spirit.branch.' + v, {}); }));
  return asked.every(function (r) { return r.status === 404 || refusedAs(r, 'no-such-verb') || refusedAs(r, 'not-found'); }) || false;
}, test.limit.quick);
