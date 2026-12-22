'use strict';


const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
const limits = SPIRIT.requireScript('spirit/limits/script.js');
const FILE = path.join(spirit.runRoot, 'spirit/app/chat/engine/script.js');
const ID = 'spirit.app.chat';

function code(f) {
  try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); } catch (e) { return ''; }
}
function labels(body) { return ((body && body.items) || []).map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean); }

const X = { src: '', node: null, state: '', call: null, up: false, K: '' };
test.after(function () {
  const node = X.node;
});

test.run('spirit/app/chat/engine/script.js is there, and its code holds line.write', 0.2, function () {
  X.src = code(FILE);
  return (/'line\.write'/).test(X.src) ? true : false;
}, test.limit.quick);
test.run('its code asks nothing held', 0.2, function () {
  if (!X.src) return false;
  return !/\bheld\b/.test(X.src) ? true : false;
}, test.limit.quick);
test.run('its code calls no contact.accept', 0.2, function () {
  if (!X.src) return false;
  return !/contact\.accept\b/.test(X.src) ? true : false;
}, test.limit.quick);

test.run('a scratch node of its own comes up for this suite', 0.2, async function () {
  const node = X.node = await H.providedNode({ servers: ['spirit.app.chat'] });
  if (!node.up || !node.root) return false;
  const run = path.join(node.root, 'spirit', 'run');
  const state = X.state = path.join(run, 'spirit', 'state', 'app', 'chat', 'data');
  X.call = async function (name, args) {
    return H.labCall(node.port, name, args);
  };
  return true;
}, test.limit.slow, { why: 'it starts a scratch node' });

test.run('switched on, the server answers spirit.app.chat.chats.search', 0.2, async function () {
  if (!X.call) return false;
  await X.call('spirit.app.active', { key: ID, active: true });
  X.up = await H.until(function () { return X.call(ID + '.chats.search', {}).then(function (r) { return r.status === 200; }); }, 40000);
  return X.up ? true : false;
}, test.limit.slow, { why: 'it switches the app on and waits for its server to answer' });
test.run('its job spirit.app.chat is running', 0.2, async function () {
  if (!X.up) return false;
  const job = await X.call('spirit.job.get', { key: 'spirit.app.chat' });
  return !!job.body && !!job.body.job && job.body.job.status === 'running' ? true : false;
}, test.limit.quick);
test.run('no chatClerver verb is a verb of this node, because the branch is chat', 0.2, async function () {
  if (!X.up) return false;
  const old = await X.call('chatClerver.chats.search', {});
  return old.status >= 400 ? true : false;
}, test.limit.quick);

test.run('chat.db is in the node\'s state, in spirit/state/app/chat/data/', 0.2, function () {
  if (!X.up) return false;
  return fs.existsSync(path.join(X.state, 'chat.db')) ? true : false;
}, test.limit.quick);
test.run('chats.search answers no chat at the start', 0.2, async function () {
  if (!X.up) return false;
  const empty = await X.call(ID + '.chats.search', {});
  return empty.status === 200 && labels(empty.body).length === 0 ? true : false;
}, test.limit.quick);

test.run('line.write answers seq 1, refused or pending, because nobody took it', 0.2, async function () {
  if (!X.up) return false;
  X.K = auth.generateIdentity('quiet').publicKey;
  const w1 = await X.call(ID + '.line.write', { to: X.K, text: 'zz hello there', re: { writer: '', seq: 0 } });
  return w1.status === 200 && !!w1.body && w1.body.seq === 1 && /^(refused|pending)$/.test(String(w1.body.outcome)) ? true : false;
}, test.limit.quick);
test.run('chat.read holds the line as written here, with seq 1 and its text, marked unsent', 0.2, async function () {
  if (!X.K) return false;
  const read = await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: 0 });
  const lines = labels(read.body);
  return lines.length === 1 && lines[0].sent === 1 && lines[0].seq === 1 && lines[0].text === 'zz hello there' && !!lines[0].refused ? true : false;
}, test.limit.quick);
test.run('chats.search now has that chat, and its newest line is the one written', 0.2, async function () {
  if (!X.K) return false;
  const rows = labels((await X.call(ID + '.chats.search', {})).body);
  return rows.length === 1 && rows[0].peer === X.K && rows[0].sent === 1 && rows[0].seq === 1 ? true : false;
}, test.limit.quick);
test.run('the next line is seq 2', 0.2, async function () {
  if (!X.K) return false;
  const w2 = await X.call(ID + '.line.write', { to: X.K, text: 'zz a second one', re: { writer: '', seq: 0 } });
  return w2.status === 200 && !!w2.body && w2.body.seq === 2 ? true : false;
}, test.limit.quick);
test.run('the line is also the grant to answer, so K may call spirit.app.chat.line.receive', 0.2, async function () {
  if (!X.K) return false;
  const grant = await X.call('spirit.grant.get', { key: X.K, path: ID + '.line.receive' });
  return grant.status === 200 && !!grant.body && grant.body.allowed === true ? true : false;
}, test.limit.quick);
test.run('K may never call spirit.app.chatclerver.line.receive', 0.8, async function () {
  if (!X.K) return false;
  const oldGrant = await X.call('spirit.grant.get', { key: X.K, path: 'spirit.app.chatclerver.line.receive' });
  return oldGrant.status === 200 && !!oldGrant.body && oldGrant.body.allowed === false ? true : false;
}, test.limit.quick);

test.run('a search for hello by me finds the line written', 0.2, async function () {
  if (!X.K) return false;
  const me = labels((await X.call(ID + '.chat.search', { peer: X.K, text: 'hello', who: 'me' })).body);
  return me.length >= 1 && me[0].text === 'zz hello there' ? true : false;
}, test.limit.quick);
test.run('a search by them finds nothing, because nothing was received', 0.2, async function () {
  if (!X.K) return false;
  const them = labels((await X.call(ID + '.chat.search', { peer: X.K, text: 'hello', who: 'them' })).body);
  return them.length === 0 ? true : false;
}, test.limit.quick);

test.run('a line with no to is refused, as the caller\'s error', 0.2, async function () {
  if (!X.up) return false;
  const noTo = await X.call(ID + '.line.write', { to: '', text: 'zz to nobody', re: { writer: '', seq: 0 } });
  return noTo.status >= 400 && noTo.status < 500 ? true : false;
}, test.limit.quick);
test.run('a line too large to travel is refused at the door, by its type, with a code', 0.2, async function () {
  if (!X.K) return false;
  const big = await X.call(ID + '.line.write', { to: X.K, text: 'x'.repeat(limits.PAYLOAD_MAX), re: { writer: '', seq: 0 } });
  return (big.status >= 400 && big.status < 500 && !!big.body && typeof big.body.code === 'string' && big.body.code !== 'handler-failed') ? true : false;
}, test.limit.quick);
test.run('neither refused line was kept, and the chat holds its two lines', 0.2, async function () {
  if (!X.K) return false;
  const after = labels((await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: 0 })).body);
  return after.length === 2 ? true : false;
}, test.limit.quick);
test.run('chat.read before a line\'s UTC time answers the line before it, and after the first line\'s time the one after', 0.2, async function () {
  if (!X.K) return false;
  const two = labels((await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: 0 })).body);
  if (two.length !== 2) return false;
  const newer = two[0].seq === 2 ? two[0] : two[1], older = two[0].seq === 2 ? two[1] : two[0];
  const before = labels((await X.call(ID + '.chat.read', { peer: X.K, before: newer.created, after: 0 })).body);
  const after = labels((await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: older.created })).body);
  return (before.length === 1 && before[0].seq === 1 && after.length === 1 && after[0].seq === 2) || false;
}, test.limit.quick);

const FILLED = 1000;
const fill = function () {
  let d = null;
  try {
    d = new DatabaseSync(path.join(X.state, 'chat.db'), { timeout: 5000 });
    const peer = d.prepare('SELECT highestSent FROM peers WHERE peer = ?').get(X.K);
    if (!peer) return false;
    const add = d.prepare("INSERT INTO lines (peer, sent, seq, created, text, received, reWriter, reSeq, refused, refusedMs) VALUES (?, 1, ?, ?, ?, 0, '', 0, '', 0)");
    const first = Number(peer.highestSent) + 1;
    d.exec('BEGIN');
    for (let k = 0; k < FILLED; k++) add.run(X.K, first + k, Date.now(), 'zz filler ' + k);
    d.prepare('UPDATE peers SET highestSent = ? WHERE peer = ?').run(first + FILLED - 1, X.K);
    d.exec('COMMIT');
    return true;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
};
test.run('a line with the needle is written, then a thousand lines after it are put straight into the chat database', 0.2, async function () {
  if (!X.K) return false;
  if ((await X.call(ID + '.line.write', { to: X.K, text: 'zz needle oldest', re: { writer: '', seq: 0 } })).status !== 200) return false;
  X.filled = fill();
  return X.filled || false;
}, test.limit.quick);
test.run('past a thousand lines, chat.search finds the newest needle, never the oldest, and says more', 0.6, async function () {
  if (!X.filled) return false;
  if ((await X.call(ID + '.line.write', { to: X.K, text: 'zz needle newest', re: { writer: '', seq: 0 } })).status !== 200) return false;
  const r = await X.call(ID + '.chat.search', { peer: X.K, text: 'needle', who: '' });
  const texts = labels(r.body).map(function (l) { return l.text; });
  return (r.status === 200 && texts.indexOf('zz needle newest') !== -1 && texts.indexOf('zz needle oldest') === -1 && !!r.body && r.body.more === true) || false;
}, test.limit.quick);

