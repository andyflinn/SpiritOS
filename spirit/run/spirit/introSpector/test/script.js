'use strict';

// spirit/run/spirit/introSpector/test/script.js
// A branch's folder is not written through the branch (spec: ./script.md). goal/G43.23, item 1, closed the
// hole of a branch's FS.saveFile overwriting a core file; goal/G43.20 took the FS set off every branch altogether (Andy:
// "those owner only FS verbs are no longer needed, because not the api ID spirit.fs or spirit.api.desk ARE the path to all
// those files"). A real node on a scratch copy of the tracked files, asked as the owner at its own loopback door.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

// A node branch's api.js, and an app's own <name>.json, core whatever it says (goal/G43.14). The desk app is turned on.
const CORE = [
  { branch: 'contact', path: 'api.js', run: 'spirit/contact/script.js' },
  { branch: 'app', path: 'api.js', run: 'spirit/app/script.js' },
  { branch: 'desk', path: 'manifest.json', run: 'spirit/app/desk/manifest.json' },
];

// The scratch node, made by the world's test, asked by the later ones.
const W = {};
const post = function (call, args) {
  return fetch(W.N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) { /* judged as text */ } return { status: r.status, body: body, text: t }; }); },
      function () { return { status: 0, body: null, text: '' }; });
};
function noNode() { return !(W.N && W.N.up && W.N.root); }

test.run('a scratch node comes up on a copy of the tree of its own', 0.2, async function () {
  W.N = await scratchNode({ servers: ['spirit.app.desk'] });
  if (!(W.N.up && !!W.N.root)) return false;
  W.run = path.join(W.N.root, 'spirit', 'run');
  return true;
}, test.limit.slow, { why: 'it starts a scratch node with the desk server' });
test.after(async function () {
  const N = W.N || {};
  try { if (N.child) N.child.kill(); } catch (e) { /* gone */ }
  await sleep(300);
  try { if (N.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N); } catch (e) { /* scratch */ }
});

// goal/G43.20: no branch carries an FS set.
// The node answers spirit.branch as its branch names, { branches }, and spirit.verb {branch, which: ''} as that branch's verb names,
// { verbs } (goal/G49.45; goal/G49.41, Q9).
test.run('no branch the node lists holds a file system verb', 0.2, async function () {
  if (noNode()) return false;
  const got = (await post('spirit.branch', {})).body;
  const list = got && Array.isArray(got.branches) ? got.branches : null;
  if (!list || !list.length) return false;
  const withFs = [];
  for (const b of list) {
    const answered = (await post('spirit.verb', { branch: b, which: '' })).body;
    const verbs = answered && Array.isArray(answered.verbs) ? answered.verbs : null;
    if (!verbs || verbs.some(function (v) { return /^FS\./.test(v); })) withFs.push(b);
  }
  return withFs.length === 0 || false;
}, test.limit.slow, { why: 'it asks every branch the node lists for its verbs, one call each' });

// The box of goal/G43.23: "a branch's FS.saveFile / deleteFile ... can overwrite any api.js or app code".
function before(c) { const disk = path.join(W.run, c.run); return fs.existsSync(disk) ? fs.readFileSync(disk, 'utf8') : null; }
function there(c) { if (noNode()) return false; return before(c) !== null || false; }
async function refused(c) {
  if (noNode()) return false;
  const disk = path.join(W.run, c.run);
  const was = before(c);
  if (was === null) return false;
  const saved = await post(c.branch + '.FS.saveFile', { path: c.path, content: '// overwritten by introSpector.js\n' });
  const deleted = await post(c.branch + '.FS.deleteFile', { path: c.path });
  const after = fs.existsSync(disk) ? fs.readFileSync(disk, 'utf8') : null;
  const kept = saved.status >= 400 && deleted.status >= 400 && after === was;
  if (after !== was) { try { fs.writeFileSync(disk, was); } catch (e) { /* scratch */ } }
  return kept || false;
}
test.run('the contact api file is there on the scratch node', 0.2, function () { return there(CORE[0]); }, test.limit.quick);
test.run('saving and deleting the contact api file through the contact branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[0]); }, test.limit.quick);
test.run('the app api file is there on the scratch node', 0.2, function () { return there(CORE[1]); }, test.limit.quick);
test.run('saving and deleting the app api file through the app branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[1]); }, test.limit.quick);
test.run('desk.json is there on the scratch node', 0.2, function () { return there(CORE[2]); }, test.limit.quick);
test.run('saving and deleting desk.json through the desk branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[2]); }, test.limit.quick);
