'use strict';
require('../../../../script.js');

// spirit/run/spirit/app/chat/engine/test/script.js
// The tests of spirit/app/chat/engine/script.js, and of no other module (spec: ./script.md; goal/G43.31). The box:
// "chat/server/server.js is today's chatClerver.js, working as it does, its verbs as api.js lists them. Its database is chat.db in
// the node's state" (Andy: "how about calling the db chat.db ??????", and "that ruling is replaced."); "The branch name is
// the folder's: chat"; "No old chat data is rescued" (Andy: "don't even THINK of rescuing any old chat data, that an
// ABSOLUTE NO."). Written from reading chatClerver.js. A scratch node of its own (spirit/testicle/headLessChrome/script.js), the
// app switched on as he switches it on, and every verb asked over HTTP as the owner asks it on loopback. A line written to a key nobody answers is kept and
// stays unsent: one node judges all of it. One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
const limits = SPIRIT.requireScript('spirit/limits/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
// The app is known by its id, its folder's path in dots (goal/G49.19): its key, its calls and the grant to answer.
const ID = 'spirit.app.chat';

// A file's code, comments blanked; '' when it is not there.
function code(f) {
  try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); } catch (e) { return ''; }
}
function labels(body) { return ((body && body.items) || []).map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean); }

// What the tests make, for the tests after them.
const X = { src: '', node: null, state: '', call: null, up: false, K: '' };
test.after(function () {
  const node = X.node;
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

// ── its code: no held path and no contact.accept (goal/G43.23, the checks of chatClerver-noHeld.js) ──
// Andy, G43.17: "Didn't i say remove ALL code referencing "admit" and "hold". it was a hair-brained scheme, and it HAS TO GO."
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
  const node = X.node = await H.scratchNode();
  if (!node.up || !node.root) return false;
  const run = path.join(node.root, 'spirit', 'run');
  const state = X.state = path.join(run, 'spirit', 'state', 'app', 'chat', 'data');
  X.call = async function (name, args) {
    const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b, text: t };
  };
  return true;
}, test.limit.slow, { why: 'it starts a scratch node' });

// ── switched on, it serves the branch chat ──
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

// ── its database is chat.db, started empty ──
test.run('chat.db is in the node\'s state, in spirit/state/app/chat/data/', 0.2, function () {
  if (!X.up) return false;
  return fs.existsSync(path.join(X.state, 'chat.db')) ? true : false;
}, test.limit.quick);
test.run('chats.search answers no chat at the start', 0.2, async function () {
  if (!X.up) return false;
  const empty = await X.call(ID + '.chats.search', {});
  return empty.status === 200 && labels(empty.body).length === 0 ? true : false;
}, test.limit.quick);

// ── the owner writes a line to a key nobody answers: kept, numbered, unsent ──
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
  // goal/G49.21: auth.query is spirit.grant.get.
  const grant = await X.call('spirit.grant.get', { key: X.K, path: ID + '.line.receive' });
  return grant.status === 200 && !!grant.body && grant.body.allowed === true ? true : false;
}, test.limit.quick);
// A grant under the old name would let K reach what nobody granted it.
test.run('K may never call spirit.app.chatClerver.line.receive', 0.8, async function () {
  if (!X.K) return false;
  const oldGrant = await X.call('spirit.grant.get', { key: X.K, path: 'spirit.app.chatClerver.line.receive' });
  return oldGrant.status === 200 && !!oldGrant.body && oldGrant.body.allowed === false ? true : false;
}, test.limit.quick);

// ── chat.search, by text and by who ──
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

// ── the attacker: a line with no to, a line too large to travel ──
test.run('a line with no to is refused, as the caller\'s error', 0.2, async function () {
  if (!X.up) return false;
  const noTo = await X.call(ID + '.line.write', { to: '', text: 'zz to nobody', re: { writer: '', seq: 0 } });
  return noTo.status >= 400 && noTo.status < 500 ? true : false;
}, test.limit.quick);
// Since goal/G48.4 a line's text is a spirit.type.string.paragraph, at most 2048 bytes: a line too large is refused at the door,
// by its type, before the server's own line-too-large check could see it.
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
// before and after are UTC times, milliseconds since 1970, 0 for none (goal/G48.4, Q5, Andy: "times are fucking numbers").
test.run('chat.read before a line\'s UTC time answers the line before it, and after the first line\'s time the one after', 0.2, async function () {
  if (!X.K) return false;
  const two = labels((await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: 0 })).body);
  if (two.length !== 2) return false;
  const newer = two[0].seq === 2 ? two[0] : two[1], older = two[0].seq === 2 ? two[1] : two[0];
  const before = labels((await X.call(ID + '.chat.read', { peer: X.K, before: newer.created, after: 0 })).body);
  const after = labels((await X.call(ID + '.chat.read', { peer: X.K, before: 0, after: older.created })).body);
  return (before.length === 1 && before[0].seq === 1 && after.length === 1 && after[0].seq === 2) || false;
}, test.limit.quick);

// ── A SEARCH IS BOUNDED (goal/G49.42; Andy: "Fail fast, forget systematically", searches bounded; cw's 2cb8d63d5: "it now reads
// newest first up to MAX_SCANNED_LINES (1000) ... and says more when it stopped there"; cw: "a check with more than a thousand lines
// that the search answers with more set, and that the newest lines are the ones searched"). An old needle, a thousand lines on
// top of it, a new needle last: the search finds the new one, never the old one, and says more. ──
test.run('past a thousand lines, chat.search finds the newest needle, never the oldest, and says more', 0.6, async function () {
  if (!X.K) return false;
  const write = function (text) { return X.call(ID + '.line.write', { to: X.K, text: text, re: { writer: '', seq: 0 } }); };
  if ((await write('zz needle oldest')).status !== 200) return false;
  for (let i = 0; i < 1000; i += 25) {
    const batch = [];
    for (let k = i; k < i + 25; k++) batch.push(write('zz filler ' + k));
    if ((await Promise.all(batch)).some(function (r) { return r.status !== 200; })) return false;
  }
  if ((await write('zz needle newest')).status !== 200) return false;
  const r = await X.call(ID + '.chat.search', { peer: X.K, text: 'needle', who: '' });
  const texts = labels(r.body).map(function (l) { return l.text; });
  return (r.status === 200 && texts.indexOf('zz needle newest') !== -1 && texts.indexOf('zz needle oldest') === -1 && !!r.body && r.body.more === true) || false;
}, test.limit.slow, { why: 'it writes a thousand lines' });

// ── goal/G49.59 (box v22): THE OLD TEXT TIMES, MIGRATED ONCE (Andy 12:18: "can the old strings be transferred once to the new integers so that no code ever references the strings anymore",
// 12:19: "a row whose text does not parse, set it to its neighbour"). A chat.db made before is read by the engine started on its folder: the engine migrates it and stops (no --pipe).
test.run('a chat.db made before, with text times, is migrated once: numbers in created, received, refusedMs and born, an unparsed text taking its neighbour\'s, and a copy kept beside it', 0.2, function () {
  const { DatabaseSync } = require('node:sqlite');
  const { spawnSync } = require('child_process');
  const dir = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder.path('spirit/app/chat/engine/test/script/migrate');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const old = new DatabaseSync(path.join(dir, 'chat.db'));
  old.exec("CREATE TABLE lines (peer TEXT NOT NULL, sent INTEGER NOT NULL, seq INTEGER NOT NULL, at TEXT NOT NULL, text TEXT NOT NULL, receivedAt TEXT NOT NULL DEFAULT '', reWriter TEXT NOT NULL DEFAULT '', reSeq INTEGER NOT NULL DEFAULT 0, refused TEXT NOT NULL DEFAULT '', refusedAt TEXT NOT NULL DEFAULT '', PRIMARY KEY (peer, sent, seq));");
  old.exec('CREATE TABLE peers (peer TEXT PRIMARY KEY, highestSent INTEGER NOT NULL DEFAULT 0, highestReceived INTEGER NOT NULL DEFAULT 0, bornAt TEXT NOT NULL);');
  old.exec("INSERT INTO peers VALUES ('p1', 2, 1, '2026-11-01T10:00:00.000Z'), ('p2', 0, 0, 'garbage')");
  const put = old.prepare('INSERT INTO lines VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  put.run('p1', 1, 1, '2026-11-01T10:00:00.000Z', 'one', '', '', 0, '', '');
  put.run('p1', 1, 2, 'broken', 'two', '', '', 0, 'unsent', '2026-11-01T10:05:00.000Z');
  put.run('p1', 0, 1, '2026-11-01T10:03:00.000Z', 'three', '2026-11-01T10:03:01.000Z', '', 0, '', '');
  old.close();
  spawnSync(process.execPath, [FILE, '--state', dir], { cwd: RUN, encoding: 'utf8', timeout: 60000 });
  const db = new DatabaseSync(path.join(dir, 'chat.db'));
  const lines = db.prepare('SELECT peer, sent, seq, created, received, refused, refusedMs FROM lines ORDER BY peer, sent, seq').all();
  const peers = db.prepare('SELECT peer, born FROM peers ORDER BY peer').all();
  const names = db.prepare('PRAGMA table_info(lines)').all().map(function (c) { return c.name; });
  db.close();
  const t = function (s) { return Date.parse(s); };
  return lines.length === 3
    && lines[0].created === t('2026-11-01T10:03:00.000Z') && lines[0].received === t('2026-11-01T10:03:01.000Z')
    && lines[1].created === t('2026-11-01T10:00:00.000Z') && lines[1].received === 0
    && lines[2].created === t('2026-11-01T10:00:00.000Z') && lines[2].refused === 'unsent' && lines[2].refusedMs === t('2026-11-01T10:05:00.000Z')
    && peers[0].born === t('2026-11-01T10:00:00.000Z') && peers[1].born === t('2026-11-01T10:00:00.000Z')
    && names.indexOf('at') === -1 && names.indexOf('receivedAt') === -1 && names.indexOf('refusedAt') === -1
    && fs.existsSync(path.join(dir, 'chat.db.before-dates')) || false;
}, test.limit.slow, { why: 'it starts the engine on an old db and waits for it to stop' });
