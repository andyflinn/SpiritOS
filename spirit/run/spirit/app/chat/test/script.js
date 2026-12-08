'use strict';
require('../../../script.js');

// spirit/run/spirit/app/chat/test/script.js
// The tests of spirit/app/chat/script.js, and of no other module (spec: ./script.md; goal/G43.31). The box: "chat/server/server.js ...
// its verbs as api.js lists them", and "The branch name is the folder's: chat ... the verbs are chat.<verb>". Read from
// the disc; then on a scratch node of its own with the app switched on, the node's own answer for the branch and every
// verb it lists asked as the owner asks it. One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const H = S.requireScript('spirit/testicle/headLessChrome/script.js');
// The interface (goal/G49.33: api.js --> script.js).
const FILE = path.join(__dirname, '..', 'script.js');

// What the tests make, for the tests after them.
const X = { verbs: null, node: null, call: null };
test.after(function () {
  const node = X.node;
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

// ── the interface: verbs and their rules, and no code ──
// ITS VERBS BY NAME (goal/G49.42, the one place: each verb's request and reply are in its <verb>.json, which the loader reads): the
// list copied as the file says it, before anything loads it through spirit.requireScript and puts the table in its place.
test.run('it lists its verbs', 0.2, function () {
  try { const at = require.resolve(FILE); delete require.cache[at]; const v = require(at).verbs; X.verbs = Array.isArray(v) ? v.slice() : null; } catch (e) { X.verbs = null; }
  return !!X.verbs && X.verbs.length > 0 ? true : false;
}, test.limit.quick);
// AN INTERFACE AND ITS COMPANION DATA, NOTHING ELSE (goal/G47.1; Andy's rule, newer than this check's "requires no code": "every
// api.js requires it's companion data.js, and is the only script to require that data.js"): every require it makes names
// spirit.js or its companion, spirit/app/chat/client/script.js (goal/G49.33: data.js --> client/script.js), and nothing else. spirit/script.js
// is the spirit object (goal/G49.23), however its require is written: by a path relative to the file, or by its run path.
test.run('it requires nothing but the spirit object and its companion client: it is an interface', 0.2, function () {
  const file = FILE;
  const companion = 'spirit/app/chat/client/script.js';
  const src = fs.readFileSync(file, 'utf8').replace(/\/\/.*$/gm, '');
  const names = (src.match(/require(?:Script)?\s*\(\s*['"][^'"]+['"]\s*\)/g) || []).map(function (r) { return r.replace(/^require(?:Script)?\s*\(\s*['"]|['"]\s*\)$/g, ''); });
  const asRun = function (n) { return /^\./.test(n) ? path.relative(RUN, path.resolve(path.dirname(file), n)).split(path.sep).join('/') : n; };
  return names.length > 0 && names.map(asRun).every(function (n) { return n === 'spirit/script.js' || n === companion; }) ? true : false;
}, test.limit.quick);
test.run('it lists line.write, which the server serves', 0.2, function () {
  return X.verbs && X.verbs.indexOf('line.write') !== -1 ? true : false;
}, test.limit.quick);
test.run('it lists line.receive, which the server serves', 0.2, function () {
  return X.verbs && X.verbs.indexOf('line.receive') !== -1 ? true : false;
}, test.limit.quick);
test.run('it lists chat.read, which the server serves', 0.2, function () {
  return X.verbs && X.verbs.indexOf('chat.read') !== -1 ? true : false;
}, test.limit.quick);
test.run('it lists chat.search, which the server serves', 0.2, function () {
  return X.verbs && X.verbs.indexOf('chat.search') !== -1 ? true : false;
}, test.limit.quick);
test.run('it lists chats.search, which the server serves', 0.2, function () {
  return X.verbs && X.verbs.indexOf('chats.search') !== -1 ? true : false;
}, test.limit.quick);

test.run('on a scratch node with the chat app switched on, the chat server answers', 0.2, async function () {
  const node = X.node = await H.scratchNode();
  if (!node.up) return false;
  X.call = async function (name, args) {
    const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b, text: t };
  };
  await X.call('spirit.app.active', { key: 'spirit.app.chat', active: true });
  const up = await H.until(function () { return X.call('spirit.app.chat.chats.search', {}).then(function (r) { return r.status === 200; }); }, 40000);
  return up ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and waits for chat' });

// ── the node finds it as the branch spirit.app.chat, its folder in dots (goal/G49.19) ──
// Asked spirit.verb with a branch and which '', the node answers that branch's verb names, { verbs }, [] for a branch it does not serve
// (goal/G49.45; goal/G49.41, Q9: "when call with a valid branch, a list of verbs"); the interface file itself is the caller's own copy.
test.run('asked for the branch spirit.app.chat, the node answers a list holding every verb of chat\'s interface file', 0.2, async function () {
  if (!X.call) return false;
  const own = X.verbs || [];
  const fam = await X.call('spirit.verb', { branch: 'spirit.app.chat', which: '' });
  return (fam.status === 200 && fam.body && Array.isArray(fam.body.verbs) && own.length > 0 && own.every(function (v) { return fam.body.verbs.indexOf(v) !== -1; })) || false;
}, test.limit.quick);
test.run('asked for the old branch chatClerver, the node answers no verb', 0.2, async function () {
  if (!X.call) return false;
  const old = await X.call('spirit.verb', { branch: 'spirit.app.chatClerver', which: '' });
  return (old.status === 200 && old.body && Array.isArray(old.body.verbs) && old.body.verbs.length === 0) || false;
}, test.limit.quick);

// ── every verb it lists is served as spirit.app.chat.<verb> (goal/G49.19) ──
// Each verb its interface lists, written out so that each check has a plain title of its own.
const served = async function (v) {
  if (!X.call) return false;
  const r = await X.call('spirit.app.chat.' + v, {});
  return r.status !== 404 && !/no.such.verb/i.test(r.text) ? true : false;
};
test.run('spirit.app.chat.chat.read is a verb of the node', 0.2, function () { return served('chat.read'); }, test.limit.quick);
test.run('spirit.app.chat.chat.search is a verb of the node', 0.2, function () { return served('chat.search'); }, test.limit.quick);
test.run('spirit.app.chat.chats.search is a verb of the node', 0.2, function () { return served('chats.search'); }, test.limit.quick);
test.run('spirit.app.chat.line.receive is a verb of the node', 0.2, function () { return served('line.receive'); }, test.limit.quick);
test.run('spirit.app.chat.line.write is a verb of the node', 0.2, function () { return served('line.write'); }, test.limit.quick);

// ── the attacker: arguments its rules refuse, before the server hears them ──
test.run('chat.read without the peer it requires is refused 400', 0.2, async function () {
  if (!X.call) return false;
  const noPeer = await X.call('spirit.app.chat.chat.read', { before: 0, after: 0 });
  return noPeer.status === 400 ? true : false;
}, test.limit.quick);
test.run('line.write without the to it requires is refused 400', 0.2, async function () {
  if (!X.call) return false;
  const noTo = await X.call('spirit.app.chat.line.write', { text: 'zz to nobody' });
  return noTo.status === 400 ? true : false;
}, test.limit.quick);
test.run('an argument it does not list is refused 400', 0.2, async function () {
  if (!X.call) return false;
  const stray = await X.call('spirit.app.chat.chats.search', { zz: 1 });
  return stray.status === 400 ? true : false;
}, test.limit.quick);

// ── CHAT IN THE NEW FORMAT (goal/G49.33, box v1: "chat is an app server with a face, as the agent was (G49.30): it moves the same
// way") ── Read from the run folder, so this suite judges the same wherever it stands: test/api.js moves to test/script.js.
const CHAT = path.join(RUN, 'spirit', 'app', 'chat');
const at = function (rel) { try { return fs.statSync(path.join(CHAT, rel)).isFile(); } catch (e) { return false; } };
// The box's moves, each from --> to.
const MOVED = [
  ['chat.json', 'manifest.json'],
  ['server/server.js', 'engine/script.js'],
  ['chat.js', 'server/script.js'],
  ['data.js', 'client/script.js'],
  ['api.js', 'script.js'],
  ['element.js', 'element/script.js'],
  ['server/test/server.js', 'engine/test/script.js'], ['server/test/server.md', 'engine/test/script.md'],
  ['test/chat.js', 'server/test/script.js'], ['test/chat.md', 'server/test/script.md'],
  ['test/data.js', 'client/test/script.js'], ['test/data.md', 'client/test/script.md'],
  ['test/api.js', 'test/script.js'], ['test/api.md', 'test/script.md'],
  ['test/element.js', 'element/test/script.js'], ['test/element.md', 'element/test/script.md'],
];
// "the verb files ... and AGENTS.md stay where they are"
const STAY = ['chat.read.json', 'chat.search.json', 'chats.search.json', 'line.receive.json', 'line.write.json', 'AGENTS.md'];
test.run('none of chat\'s old files is left where it stood', 0.4, function () {
  return MOVED.every(function (m) { return !at(m[0]); }) || false;
}, test.limit.quick);
test.run('each of chat\'s files stands where the box moves it', 0.4, function () {
  return MOVED.every(function (m) { return at(m[1]); }) || false;
}, test.limit.quick);
test.run('chat\'s verb files and its AGENTS.md stay where they are', 0.4, function () {
  return STAY.every(at) || false;
}, test.limit.quick);
test.run('chat\'s manifest.json is the box\'s: icon, label and intrinsic false, and nothing else', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(CHAT, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  return (JSON.stringify(Object.keys(j).sort()) === '["icon","intrinsic","label"]' && j.icon === '💬' && j.label === 'Chat' && j.intrinsic === false) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes chat for a new-format app, and spirit.isBranchPath for a branch', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return (S.isAppPath('spirit/app/chat', has, read) === true && !has('spirit/app/chat/chat.json') && S.isBranchPath('spirit/app/chat', has) === true) || false;
}, test.limit.quick);
// "spirit/type/string/chatWho/script.js --> <app>/type/string/chatWho/script.js, its test with it"
test.run('chat\'s own type chatWho stands in chat\'s type tree, with its test, and not in spirit/type/', 0.4, function () {
  const t = path.join(RUN, 'spirit', 'type', 'string', 'chatWho');
  return (at('type/string/chatWho/script.js') && at('type/string/chatWho/test/script.js') && !fs.existsSync(t)) || false;
}, test.limit.quick);
test.run('no production file of the tree names chat\'s old paths or the old place of chatWho', 0.4, function () {
  let files = [];
  try { files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/chat/chat.json', 'spirit/app/chat/chat.js', 'spirit/app/chat/data.js', 'spirit/app/chat/api.js', 'spirit/app/chat/element.js', 'spirit/app/chat/server/server.js', 'spirit/type/string/chatWho/'];
  return files.filter(function (f) { return /\.(js|json|html|md)$/.test(f) && !/(^|\/)test\//.test(f) && fs.existsSync(path.join(RUN, f)); }).every(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
