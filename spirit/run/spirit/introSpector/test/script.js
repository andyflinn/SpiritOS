'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const CORE = [
  { branch: 'contact', path: 'api.js', run: 'spirit/contact/script.js' },
  { branch: 'app', path: 'api.js', run: 'spirit/app/script.js' },
  { branch: 'desk', path: 'manifest.json', run: 'spirit/app/desk/manifest.json' },
];

const W = {};
const post = function (call, args) {
  return fetch(W.N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) {  } return { status: r.status, body: body, text: t }; }); },
      function () { return { status: 0, body: null, text: '' }; });
};
function noNode() { return !(W.N && W.N.up && W.N.root); }

test.run('a scratch node comes up on a copy of the tree of its own', 0.2, async function () {
  W.N = await providedNode({ servers: ['spirit.app.desk'] });
  if (!(W.N.up && !!W.N.root)) return false;
  W.run = path.join(W.N.root, 'spirit', 'run');
  return true;
}, test.limit.slow, { why: 'it starts a scratch node with the desk server' });
test.after(async function () {
  const N = W.N || {};
  try { if (N.child) N.child.kill(); } catch (e) {  }
  await sleep(300);
  try { if (N.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N); } catch (e) {  }
});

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
  if (after !== was) { try { fs.writeFileSync(disk, was); } catch (e) {  } }
  return kept || false;
}
test.run('the contact api file is there on the scratch node', 0.2, function () { return there(CORE[0]); }, test.limit.quick);
test.run('saving and deleting the contact api file through the contact branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[0]); }, test.limit.quick);
test.run('the app api file is there on the scratch node', 0.2, function () { return there(CORE[1]); }, test.limit.quick);
test.run('saving and deleting the app api file through the app branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[1]); }, test.limit.quick);
test.run('desk.json is there on the scratch node', 0.2, function () { return there(CORE[2]); }, test.limit.quick);
test.run('saving and deleting desk.json through the desk branch are refused, and the file is unchanged', 0.8, function () { return refused(CORE[2]); }, test.limit.quick);
