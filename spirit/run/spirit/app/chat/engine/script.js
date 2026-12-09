'use strict';

// spirit/run/spirit/app/chat/engine/script.js (goal/G43.31: the branch is chat, as its folder, Andy: "The BRANCH
// name ... is motherfucking <name> in spirit/app/<name>...."). Loaded by ../server/script.js in a node. Its contract and its test:
// ./test/script.md and ./test/script.js.
// THE CHAT SERVER — goal/G4. Faceless and p2p: every node that takes part runs one, and each holds its own record of
// the chats it is a party to. No server in the middle; no core module.
//
//   Andy, 2026-10-03: "this time, we design the faceless chatClerver only, with no regard to any user interface
//   design. the chatClerver is an appServer and absolutely p2p."; "the every node's database is referred to as that
//   users "memory", it is called memory.db and holds only truth."; and, the design ended, "i meant: build it now."
//   THE FILE IS chat.db SINCE goal/G43.31 (Andy: "how about calling the db chat.db ??????", and "that ruling is replaced."),
//   begun empty: no old chat data is rescued (Andy: "don't even THINK of rescuing any old chat data, that an ABSOLUTE NO.").
//
// DECIDED in Desk (goal/G4.1, G4.5, G4.8), not this file's to undo:
//   - chat.db is this node's memory of what it witnessed: the lines it wrote, the sealed lines it received, and
//     nothing it did not witness. Nothing cached or derived is kept; a search answers from the rows.
//   - A line is named by (peer, sent, seq): the other party's key, the direction, the writer's own number. The two
//     copies of a chat are equals; a difference between them is a gap, never a conflict.
//   - A line written is a line kept: no row is deleted, and of a line only its refusal mark ever changes (cleared
//     when the peer takes it, G4.6). The database itself refuses the rest, so no verb can break it by mistake.
//   - No label anywhere: a peer's name is the node's contact book's (G4.8, Andy: "our label for peers should be kept
//     globally"). The references table is deferred with goal/G4.4.
//
// Its verbs come with goal/G4.2 (line.receive, chat.read, the publish), G4.6 and G4.7 (line.write), G4.3
// (peers.search, chats.search since goal/G29.18) and goal/G29.18 (chat.search).

// The spirit object first, as the global spirit (goal/G40.1).
require('../../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js'); // the one painter and parser of a time (goal/G49.59, dates everywhere)
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const packet = spirit.requireScript('spirit/peer/packet/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
// The probability modules (goal/G29.18).
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;

const argv = process.argv;
function arg(name) { const i = argv.indexOf(name); return i !== -1 ? String(argv[i + 1] || '') : ''; }
const STATE = arg('--state');
if (!STATE) {
  console.error('chat: no --state; the node that starts this names its state folder');
  process.exit(2);
}
fs.mkdirSync(STATE, { recursive: true });

const DB_FILE = path.join(STATE, 'chat.db');
const db = new DatabaseSync(DB_FILE);
// In WAL a reader never blocks the writer, so a backup can copy this file while it is written.
db.exec('PRAGMA busy_timeout=5000');
db.exec('PRAGMA journal_mode=WAL');
// THE TWO TABLES, as one place says them (goal/G49.59): a time is a UTC number, milliseconds since 1970, each named without At (created, received, born) and the time of a refusal refusedMs, since refused is the refusal's CODE.
function linesTable(name) {
  return 'CREATE TABLE IF NOT EXISTS ' + name + ' (peer TEXT NOT NULL, sent INTEGER NOT NULL, seq INTEGER NOT NULL, created INTEGER NOT NULL,' +
    ' text TEXT NOT NULL, received INTEGER NOT NULL DEFAULT 0, reWriter TEXT NOT NULL DEFAULT \'\', reSeq INTEGER NOT NULL DEFAULT 0,' +
    ' refused TEXT NOT NULL DEFAULT \'\', refusedMs INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (peer, sent, seq));';
}
function peersTable(name) {
  return 'CREATE TABLE IF NOT EXISTS ' + name + ' (peer TEXT PRIMARY KEY, highestSent INTEGER NOT NULL DEFAULT 0,' +
    ' highestReceived INTEGER NOT NULL DEFAULT 0, born INTEGER NOT NULL);';
}
// THE OLD TEXT TIMES, MIGRATED ONCE (goal/G49.59, box v22; Andy, 2026-12-09 12:18: "can the old strings be transferred once to the new integers so that no code ever references the
// strings anymore"). A db made before has at, receivedAt and refusedAt of text in lines and bornAt in peers: a copy of the file is made beside it first (chat.db.before-dates, kept once), each row's
// texts are read as milliseconds into the new table, and the old one is dropped. A ROW WHOSE TEXT DOES NOT PARSE TAKES ITS NEIGHBOUR'S TIME (Andy, 12:19: "a row whose text does not parse, set it
// to its neighbour"): the nearest row before it that parsed, else after it, else 0 (spirit/time/script.js fromTexts). A db with no old column, a new one among them, is left as it is.
function migrateTimes() {
  const names = function (t) { return db.prepare('PRAGMA table_info(' + t + ')').all().map(function (c) { return c.name; }); };
  const oldLines = names('lines').indexOf('at') !== -1, oldPeers = names('peers').indexOf('bornAt') !== -1;
  if (!oldLines && !oldPeers) return;
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  if (!fs.existsSync(DB_FILE + '.before-dates')) fs.copyFileSync(DB_FILE, DB_FILE + '.before-dates');
  db.exec('BEGIN');
  try {
    if (oldLines) {
      const rows = db.prepare('SELECT * FROM lines ORDER BY peer, sent, seq').all();
      const created = spiritTime.fromTexts(rows.map(function (r) { return r.at; }));
      const received = spiritTime.fromTexts(rows.map(function (r) { return r.receivedAt; }));
      const refusedMs = spiritTime.fromTexts(rows.map(function (r) { return r.refusedAt; }));
      db.exec(linesTable('lines_new'));
      const put = db.prepare('INSERT INTO lines_new (peer, sent, seq, created, text, received, reWriter, reSeq, refused, refusedMs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
      rows.forEach(function (r, i) { put.run(r.peer, r.sent, r.seq, created[i], r.text, received[i], r.reWriter, r.reSeq, r.refused, refusedMs[i]); });
      db.exec('DROP TABLE lines; ALTER TABLE lines_new RENAME TO lines;');
    }
    if (oldPeers) {
      const rows = db.prepare('SELECT * FROM peers ORDER BY rowid').all();
      const born = spiritTime.fromTexts(rows.map(function (r) { return r.bornAt; }));
      db.exec(peersTable('peers_new'));
      const put = db.prepare('INSERT INTO peers_new (peer, highestSent, highestReceived, born) VALUES (?, ?, ?, ?)');
      rows.forEach(function (r, i) { put.run(r.peer, r.highestSent, r.highestReceived, born[i]); });
      db.exec('DROP TABLE peers; ALTER TABLE peers_new RENAME TO peers;');
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
migrateTimes();
db.exec(
  // THE TABLE OF CHAT LINES (goal/G4.8). sent: 1 written here, 0 received ("one flagbit indicates the direction").
  // created: the writer's UTC time; received: this node's, for a received line. reWriter and reSeq: the line answered
  // (G4.5), empty for none. refused and refusedMs: a sent line the peer's door refused, "proof that contact was
  // attempted" (G4.6), empty once taken.
  linesTable('lines') +
  // A LINE WRITTEN IS A LINE KEPT.
  "CREATE TRIGGER IF NOT EXISTS lines_kept BEFORE DELETE ON lines BEGIN SELECT RAISE(ABORT, 'a line written is a line kept'); END;" +
  'CREATE TRIGGER IF NOT EXISTS lines_unchanged BEFORE UPDATE OF peer, sent, seq, created, text, received, reWriter, reSeq ON lines' +
  " BEGIN SELECT RAISE(ABORT, 'a line written is a line kept'); END;" +
  // THE TABLE OF PEERS (goal/G4.8, G4.5): one row per peer this node has a chat with, born by the first line that
  // crossed; the highest seq sent and received, so a gap and a resend are one comparison each.
  peersTable('peers')
);

// This node's own key, as the node handed it over (--node): a re naming it names a line written here.
let SELF_KEY = '';
try { SELF_KEY = String(JSON.parse(arg('--node') || '{}').publicKey || ''); } catch (e) { SELF_KEY = ''; }
// A post lives 60 s, a busy relay retried by the node in it; its answer is waited for as its post ends (goal/G49.28: no timer).
const PATIENCE_MS = 60000;
// THE OWNER IS ANSWERED IN TIME (goal/G4.2, D1): the node gives a server 12 s (appClient.js DOOR_WAIT_MS), so a
// write answers by 10 s at the latest; a peer still silent then leaves the line pending, and the post goes on.
const ANSWER_BY_MS = 10000;
// A chat read fills half an answer, as chat.search does: an agent's deskClient-like wrapper may pack it once more.
const READ_ROOM = Math.floor((limits.ANSWER_MAX - 512) / 2);
// A SEARCH IS BOUNDED (Andy: "Fail fast, forget systematically", the bucket's searches; goal/G49.42, the one unbounded search the
// mirror rule draft found): chat.search reads a peer's lines newest first up to MAX_SCANNED_LINES, as the desk reads its items up
// to its MAX_SCANNED_ITEMS, and says more when it stopped there, so a chat that never sheds is never read whole for one search.
const MAX_SCANNED_LINES = 1000;

function refused(code, why) { const e = new Error(code); e.refusal = code; if (why) e.extra = { why: String(why) }; return e; }
// A REFUSAL SAYS WHY (goal/G10.10; Andy, 2026-10-12: "all refusals everywhere should say why.").
function ownerOnly(caller) { if (!caller || caller.owner !== true) throw refused('not-owner'); }
// THE NODE THROUGH THE ONE SPIRIT OBJECT (goal/G32.3, goal/G40.6): the branch bound on it, then one call of it,
// {status, body}, or {status: 0} when the node did not answer at all. The node is this VM's own (spirit.js).
function onNode(branch, call) {
  // The branch's script.js, required by the caller by its full path, where its functions stand (goal/G49.6: spirit holds no branch), handed to the call
  // (goal/G49.13; Andy: "NO FUCKING PATH TRANSLATORS FROM SINGLE BRANCH-WORD TO FUCKING BRANCH PATH").
  return spirit.callOutcome(Promise.resolve(branch).then(function (b) { return call(b); }));
}

const getPeer = db.prepare('SELECT peer, highestSent, highestReceived, born FROM peers WHERE peer = ?');
const addPeer = db.prepare('INSERT INTO peers (peer, highestSent, highestReceived, born) VALUES (?, 0, 0, ?)');
const setSent = db.prepare('UPDATE peers SET highestSent = ? WHERE peer = ?');
const setReceived = db.prepare('UPDATE peers SET highestReceived = MAX(highestReceived, ?) WHERE peer = ?');
const addLine = db.prepare("INSERT INTO lines (peer, sent, seq, created, text, received, reWriter, reSeq, refused, refusedMs) VALUES (?, 1, ?, ?, ?, 0, ?, ?, 'unsent', ?)");
const takeLine = db.prepare("INSERT INTO lines (peer, sent, seq, created, text, received, reWriter, reSeq, refused, refusedMs) VALUES (?, 0, ?, ?, ?, ?, ?, ?, '', 0) ON CONFLICT (peer, sent, seq) DO NOTHING");
const markRefused = db.prepare('UPDATE lines SET refused = ?, refusedMs = ? WHERE peer = ? AND sent = 1 AND seq = ?');
const unsent = db.prepare("SELECT seq, created, text, reWriter, reSeq FROM lines WHERE peer = ? AND sent = 1 AND refused != '' ORDER BY seq");
const oneLine = db.prepare('SELECT peer, sent, seq, created, text, received, reWriter, reSeq, refused FROM lines WHERE peer = ? AND sent = ? AND seq = ?');
const chatLines = db.prepare('SELECT sent, seq, created, text, received, reWriter, reSeq, refused FROM lines WHERE peer = ? AND (? = 0 OR created < ?) ORDER BY created DESC, seq DESC');
// The lines newer than a time, oldest first: chat.read's after (goal/G29.18).
const chatLinesAfter = db.prepare('SELECT sent, seq, created, text, received, reWriter, reSeq, refused FROM lines WHERE peer = ? AND created > ? ORDER BY created ASC, seq ASC');

// ── THE PUBLISH (goal/G4.2) ──────────────────────────────────────────
// Every kept line, written or received, and every change of a written line's mark, as {line: {...}}. Andy: "the
// answered line FIRST, then the received line", "the answered line and the received line must be streamed to the UI
// separately"; a page places a line by its data, never by its arrival.
function lineOf(r) {
  return { peer: r.peer, sent: Number(r.sent), seq: Number(r.seq), created: Number(r.created), text: r.text, received: Number(r.received),
    re: { writer: r.reWriter, seq: Number(r.reSeq) }, refused: r.refused };
}
function publishLine(peer, sent, seq, extra) {
  const r = oneLine.get(peer, sent, seq);
  if (r) spirit.eventStream.publish(Object.assign({ line: lineOf(r) }, extra || {}));
}
// The line a re names, in this record: the writer's key says which side wrote it (G4.2: "the chatClerver is the one
// who knows what an incoming message may miss, in terms of what it refers to").
function answered(peer, re) {
  if (!re || !re.writer || !re.seq) return null;
  const sent = re.writer === SELF_KEY ? 1 : re.writer === peer ? 0 : -1;
  return sent === -1 ? undefined : oneLine.get(peer, sent, re.seq) || undefined;
}

// One line as it travels: the peer's chat server takes it with line.receive (goal/G4.2), on its chat branch. Its time
// travels as a UTC time, milliseconds since 1970 (goal/G48.4, Q5, Andy: "times are fucking numbers ...
// spirit.type.number.UTC"), which this table keeps as it is (goal/G49.59).
// The chat app on the peer's node by its id, its folder in dots (goal/G49.19, box v13: no app on the wire by a word).
const APP_ID = 'spirit.app.chat';
// A call in the one shape (goal/G49.45, box v11, point 5): { call: '<branch>.<verb>', args }, posted as kind 'call'.
function bodyOf(l) {
  return { call: APP_ID + '.line.receive', args: { seq: l.seq, created: l.created, text: l.text, re: { writer: l.reWriter, seq: l.reSeq } } };
}
// One post of one line, and what came back: kept, or the peer's refusal (its door's, sealed) kept as proof that
// contact was attempted (goal/G4.6, Andy: "the writers keeps refusals, they are proof that contact was attempted.").
function post(to, l) {
  return spirit.peerPost(to, 'call', bodyOf(l), { patienceMs: PATIENCE_MS }).then(function (got) {
    if (got && got.kept === true) markRefused.run('', 0, to, l.seq);
    else markRefused.run(String((got && (got.code || got.error)) || 'no-answer'), Date.now(), to, l.seq);
    publishLine(to, 1, l.seq);
    return got && got.kept === true ? 'sent' : 'refused';
  });
}

// ── ONE ROUND AT A TIME PER PEER ─────────────────────────────────────
// The posting rounds of one peer run in order, so lines travel in their order and none is posted twice by rounds
// that overlap. (Two writes at once take two numbers without a lock: the number is read and the line kept in one
// synchronous step, after every ask, goal/G4.2 D2.)
const rounds = Object.create(null);
function inTurn(map, peer, fn) {
  const before = map[peer] || Promise.resolve();
  const mine = before.then(fn, fn);
  map[peer] = mine.then(function () { return null; }, function () { return null; });
  return mine;
}
// One round: every unsent line of this peer, in order, until one is refused; what became of each, by seq.
function round(to) {
  return inTurn(rounds, to, function () {
    const queue = unsent.all(to).map(function (l) { return { seq: Number(l.seq), created: Number(l.created), text: l.text, reWriter: l.reWriter, reSeq: Number(l.reSeq) }; });
    const outcome = Object.create(null);
    function next(i) {
      if (i >= queue.length) return outcome;
      return post(to, queue[i]).then(function (o) {
        outcome[queue[i].seq] = o;
        if (o !== 'sent') return outcome;
        return next(i + 1);
      });
    }
    return next(0);
  });
}

// ── NEWEST FIRST, CUT BY BYTES, ON THE PROBABILITY BUCKET (goal/G29.18) ──
// The lists here rank no words: they stand newest first, as offered, and are cut where the room runs out. Each pair is
// seated with a probability that falls with its place, so the bucket keeps the order offered; the walk stops a little
// past the room, so a long history is not read whole for an answer that holds a page of it, and serialize makes the
// exact cut and says more.
function newestFirst(pairs, room) {
  const bucket = createProbabilityBucket(Infinity);
  let bytes = 0;
  let stopped = false;
  let i = 0;
  for (const pair of pairs) {
    if (bytes > room) { stopped = true; break; }
    bucket.seatFor(1 / (2 + i), pair);
    bytes += Buffer.byteLength(JSON.stringify(pair), 'utf8') + 1;
    i += 1;
  }
  const out = bucket.serialize(null, room);
  return { items: out.items, more: !!out.more || stopped };
}

// One line of a chat as chat.read and chat.search answer it: its key sent:seq, its label the line as json.
function linePair(r) {
  const l = { sent: Number(r.sent), seq: Number(r.seq), created: Number(r.created), text: r.text, received: Number(r.received), re: { writer: r.reWriter, seq: Number(r.reSeq) }, refused: r.refused };
  return { key: l.sent + ':' + l.seq, label: JSON.stringify(l) };
}

// ── THE CHATS' ROWS (goal/G4.3) ──────────────────────────────────────
// One answer's room, as every search; nothing pages.
const ANSWER_ROOM = limits.ANSWER_MAX - 512;
const allPeers = db.prepare('SELECT peer FROM peers');
const newestOf = db.prepare('SELECT sent, seq, created FROM lines WHERE peer = ? ORDER BY created DESC, sent ASC LIMIT 1');
const lastSentOf = db.prepare('SELECT MAX(created) AS created FROM lines WHERE peer = ? AND sent = 1');
const unansweredSince = db.prepare('SELECT COUNT(*) AS n FROM lines WHERE peer = ? AND sent = 0 AND received > ?');
const allReceived = db.prepare('SELECT COUNT(*) AS n FROM lines WHERE peer = ? AND sent = 0');
// A row is {peer, created, sent, seq, unanswered}: the newest line between this node and the peer by the writer's time,
// and how many of the peer's lines arrived after the newest line this node sent, by this node's own clock
// (received against the sent line's created, both written here), all of them when none was sent. A peer with no line
// is no row: a record is born by a line (G4.6). Newest first. Derived on each ask, nothing stored: chat.db holds
// only what was witnessed (G4.8). NO FILTERS (goal/G29.18): the text matched part of a key, and keys are never
// searched; since and before went with it. A chat is revived by finding the person by name and opening it.
function peerRows() {
  const out = [];
  allPeers.all().forEach(function (p) {
    const newest = newestOf.get(p.peer);
    if (!newest) return;
    const last = lastSentOf.get(p.peer).created;
    const unanswered = last ? unansweredSince.get(p.peer, last).n : allReceived.get(p.peer).n;
    out.push({ peer: p.peer, created: Number(newest.created), sent: Number(newest.sent), seq: Number(newest.seq), unanswered: Number(unanswered) });
  });
  return out.sort(function (x, y) { return y.created - x.created; });
}

appServer.serve({
  // THE OWNER WRITES A LINE TO A PEER (goal/G4.6, G4.7, made sound by G4.2). Decided in Desk, not this file's to undo:
  //   - A peer is named by its key; the chat server matches no label (Andy: "matching labels to keys is the UI's
  //     problem").
  //   - The node's block is the one truth and outranks: a blocked key is refused peer-blocked, nothing granted or
  //     posted ("a node-level-block supersedes app level blocks"). A node that cannot say refuses the write too.
  //   - A line to K is also the grant to K to answer ("writing to a peer should automatically be a grant to accept
  //     an answer"), asked of this node before the line leaves; a grant not kept refuses the write.
  //   - Refused and unsent lines stay in the record and go again, in their order, before the next new one.
  //   - One line, one packet: a line too large to travel is refused before anything is kept or posted.
  'line.write': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const to = String(a.to);
      if (!to) throw refused('bad-request', 'a line needs to: the key of the chat it is written to');
      const re = { writer: String((a.re && a.re.writer) || ''), seq: Number((a.re && a.re.seq) || 0) };
      const text = String(a.text);
      // Measured before anything is asked, with the largest number this line could carry.
      const made = packet.encode('call', bodyOf({ seq: Number.MAX_SAFE_INTEGER, created: Date.now(), text: text, reWriter: re.writer, reSeq: re.seq }));
      if (!made || !made.ok || !limits.fitsSealed(made.text)) throw refused('line-too-large');
      return onNode(spirit.requireScript('spirit/contact/script.js'), function (contact) { return contact.get({ key: to }); }).then(function (r) {
        // A key the book never saw is nobody's block; a book that does not answer cannot vouch for one.
        if (r.status === 404) return null;
        // A to the node refuses outright (no key at all) is the caller's error, not a node that did not answer
        // (goal/G41.30; the red: line.write answered 504 to a bad to).
        if (r.status >= 400 && r.status < 500) throw refused('bad-request', 'a line needs to: the key of the chat it is written to');
        const person = r.status === 200 && r.body && r.body.person;
        if (!person) throw refused('no-answer');
        if (person.blocked === true) throw refused('peer-blocked');
        return null;
      }).then(function () {
        return onNode(spirit.requireScript('spirit/grant/script.js'), function (grant) { return grant.add({ key: to, path: APP_ID + '.line.receive' }); });
      }).then(function (g) {
        const already = g.status === 409 && g.body && g.body.code === 'already-granted';
        if (g.status !== 200 && !already) throw refused('store-unavailable');
        // The record first: what was written is kept before it travels, so a crash loses nothing. Marked unsent
        // until the peer keeps it: a line lost in flight or to a crash goes again like a refused one.
        const created = Date.now();
        const row = getPeer.get(to);
        const seq = (row ? Number(row.highestSent) : 0) + 1;
        if (!row) addPeer.run(to, created);
        addLine.run(to, seq, created, text, re.writer, re.seq, created);
        setSent.run(seq, to);
        publishLine(to, 1, seq);
        return seq;
      }).then(function (seq) {
        const done = round(to).then(function (outcome) { return { seq: seq, outcome: outcome[seq] || 'refused' }; });
        let timer = null;
        const late = new Promise(function (resolve) { timer = setTimeout(function () { resolve({ seq: seq, outcome: 'pending' }); }, ANSWER_BY_MS); });
        return Promise.race([done, late]).finally(function () { clearTimeout(timer); });
      });
    },
  },
  // THE CHATS (goal/G4.3, renamed under goal/G29.18). Andy, on the suggestions in its box: "agreed."; "unanswered
  // count (45) in peer/contact row? yes."; (G4.7) "a blocked contact should not be offered to the chatter user at all."
  // NOT A PEER SEARCH (Andy, 2026-10-18: "why would charServer do any peerSearch? the UI can have that stuff from the
  // node?"): the peers and their names are the node's (contact.search). This answers what only this server holds: one
  // row per peer a line has crossed with, its newest line and its unanswered count, newest first.
  'chats.search': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const rows = peerRows();
      const offered = [];
      // The node's block is the one truth (G4.6): each row is asked of the book before it is offered, and a book that
      // does not answer refuses the search rather than show somebody it may have blocked.
      function offerRow(i) {
        if (i >= rows.length) return Promise.resolve();
        return onNode(spirit.requireScript('spirit/contact/script.js'), function (contact) { return contact.get({ key: rows[i].peer }); }).then(function (r) {
          if (r.status !== 200 && r.status !== 404) throw refused('no-answer');
          const person = r.body && r.body.person;
          if (person && person.blocked === true) return offerRow(i + 1);
          offered.push({ key: rows[i].peer, label: JSON.stringify(rows[i]) });
          // Past one answer's room nothing more is asked of the book: the cut is made below, and says more.
          if (Buffer.byteLength(JSON.stringify(offered), 'utf8') > ANSWER_ROOM) return null;
          return offerRow(i + 1);
        });
      }
      return offerRow(0).then(function () {
        // A walk stopped at the room (or a row blocked) leaves rows unoffered: more says the first.
        const res = newestFirst(offered, ANSWER_ROOM);
        return { items: res.items, more: res.more || Buffer.byteLength(JSON.stringify(offered), 'utf8') > ANSWER_ROOM };
      });
    },
  },
  // A PEER'S LINE ARRIVES (goal/G4.2). The writer is the caller's key, proven by the sealed packet; the door let it
  // in only under the grant this node gave (G4.6). Kept once, as received; the same line again is answered kept.
  'line.receive': {
    handler: function (a, caller) {
      const peer = caller && caller.key ? String(caller.key) : '';
      if (!peer) throw refused('not-granted');
      const seq = Number(a.seq);
      if (!(seq > 0)) throw refused('bad-request', 'a line needs its seq, a number above 0');
      const re = { writer: String((a.re && a.re.writer) || ''), seq: Number((a.re && a.re.seq) || 0) };
      const received = Date.now();
      if (!getPeer.get(peer)) addPeer.run(peer, received);
      if (typeof a.created !== 'number' || !isFinite(a.created) || Math.floor(a.created) !== a.created) throw refused('bad-request', 'a line\'s created is a UTC time, milliseconds since 1970');
      const fresh = takeLine.run(peer, seq, a.created, String(a.text), received, re.writer, re.seq).changes > 0;
      setReceived.run(seq, peer);
      if (fresh) {
        // The answered line first, then the received one; a re this record lacks is said, by writer and seq.
        const ans = answered(peer, re);
        if (ans) publishLine(peer, Number(ans.sent), Number(ans.seq));
        publishLine(peer, 0, seq, ans === undefined ? { missing: re } : null);
      }
      return { kept: true };
    },
  },
  // ONE CHAT, READ (goal/G4.2): the owner's alone; both ways, newest first by the writer's time; one bounded
  // answer, cut with more, older lines by before. No paging (Andy: "keep the paging back in the chat window out of
  // this level of design").
  // AND NEWER LINES BY after (goal/G29.18; Andy, 2026-10-18: "we might even make sure the lines befor and after the
  // selected one are added to the chat, so that context is visible...", then "chat.read gains after"): with after,
  // the lines newer than it, oldest first, so the first is the one right after; before is then not read.
  'chat.read': {
    // before and after are UTC times, 0 for none (goal/G48.4, Q5), read against the kept times. Its request and reply are in
    // chat.read.json beside ../script.js, as every verb's here (goal/G49.42).
    handler: function (a, caller) {
      ownerOnly(caller);
      const before = a.before ? Number(a.before) : 0;
      const after = a.after ? Number(a.after) : 0;
      const pairs = after
        ? (function* () { for (const r of chatLinesAfter.iterate(String(a.peer), after)) yield linePair(r); })()
        : (function* () { for (const r of chatLines.iterate(String(a.peer), before, before)) yield linePair(r); })();
      return newestFirst(pairs, READ_ROOM);
    },
  },
  // ONE CHAT, SEARCHED (goal/G29.18). Andy, 2026-10-18: "the chat window itself can then have a search", and "the
  // chat-history-search should have filters me, other person or both". The owner's alone; that chat's lines ranked by
  // the probability modules on their text, newest first on a tie; a line that does not match is left out; who is me
  // (the lines this node wrote), them (the other person's) or both ('' too). Cut by bytes, said by more.
  'chat.search': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const words = String(a.text || '').trim();
      const who = String(a.who || '');
      const bucket = createProbabilityBucket(Infinity);
      let i = 0;
      let stopped = false;
      for (const r of chatLines.iterate(String(a.peer), 0, 0)) {
        if (i >= MAX_SCANNED_LINES) { stopped = true; break; }
        i += 1;
        if (who === 'me' && Number(r.sent) !== 1) continue;
        if (who === 'them' && Number(r.sent) !== 0) continue;
        // THE LINE AS IT IS SERVED (goal/G41.28; Andy, box v15: "search the whole bloody ROW, as it is served through a single-row \"get\""): every field of it, not its text alone.
        const pair = linePair(r);
        const p = words ? Number(probabilityStringObjectMatch(words, JSON.parse(pair.label))) || 0 : 1;
        // Newest first on a tie: the lines come newest first, the earlier a hair higher.
        bucket.seatFor(Math.min(1, p * (1 - 1e-6) + 1e-6 / (1 + i)), pair);
      }
      const out = bucket.serialize(null, READ_ROOM);
      return { items: out.items, more: !!out.more || stopped };
    },
  },
// ITS OWN REFUSAL (goal/G16.11): declared here rather than in the shared
// register the node and the relay load. appServer puts "chat: " in
// front of the text.
}, { codes: {
  // goal/G4.6: a line to a key the node's contact book marks blocked; the node's block outranks.
  'peer-blocked': { status: 409, text: 'that peer is blocked on this node' },
} });
