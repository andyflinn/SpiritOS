'use strict';


require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const packet = spirit.requireScript('spirit/peer/packet/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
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

const db = new DatabaseSync(path.join(STATE, 'chat.db'));
db.exec('PRAGMA busy_timeout=5000');
db.exec('PRAGMA journal_mode=WAL');
const LINES_TABLE = 'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, sent INTEGER NOT NULL, seq INTEGER NOT NULL, created INTEGER NOT NULL,' +
  " text TEXT NOT NULL, received INTEGER NOT NULL DEFAULT 0, reWriter TEXT NOT NULL DEFAULT '', reSeq INTEGER NOT NULL DEFAULT 0," +
  " refused TEXT NOT NULL DEFAULT '', refusedMs INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (peer, sent, seq));";
const PEERS_TABLE = 'CREATE TABLE IF NOT EXISTS peers (peer TEXT PRIMARY KEY, highestSent INTEGER NOT NULL DEFAULT 0,' +
  ' highestReceived INTEGER NOT NULL DEFAULT 0, born INTEGER NOT NULL);';
db.exec(
  LINES_TABLE +
  "CREATE TRIGGER IF NOT EXISTS lines_kept BEFORE DELETE ON lines BEGIN SELECT RAISE(ABORT, 'a line written is a line kept'); END;" +
  'CREATE TRIGGER IF NOT EXISTS lines_unchanged BEFORE UPDATE OF peer, sent, seq, created, text, received, reWriter, reSeq ON lines' +
  " BEGIN SELECT RAISE(ABORT, 'a line written is a line kept'); END;" +
  PEERS_TABLE
);

let SELF_KEY = '';
try { SELF_KEY = String(JSON.parse(arg('--node') || '{}').publicKey || ''); } catch (e) { SELF_KEY = ''; }
const PATIENCE_MS = 60000;
const ANSWER_BY_MS = 10000;
const READ_ROOM = Math.floor((limits.ANSWER_MAX - 512) / 2);
const MAX_SCANNED_LINES = 1000;

function refused(code, why) { const e = new Error(code); e.refusal = code; if (why) e.extra = { why: String(why) }; return e; }
function ownerOnly(caller) { if (!caller || caller.owner !== true) throw refused('not-owner'); }
function onNode(branch, call) {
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
const chatLinesAfter = db.prepare('SELECT sent, seq, created, text, received, reWriter, reSeq, refused FROM lines WHERE peer = ? AND created > ? ORDER BY created ASC, seq ASC');

function lineOf(r) {
  return { peer: r.peer, sent: Number(r.sent), seq: Number(r.seq), created: Number(r.created), text: r.text, received: Number(r.received),
    re: { writer: r.reWriter, seq: Number(r.reSeq) }, refused: r.refused };
}
function publishLine(peer, sent, seq, extra) {
  const r = oneLine.get(peer, sent, seq);
  if (r) appServer.publish(Object.assign({ line: lineOf(r) }, extra || {}));
}
function answered(peer, re) {
  if (!re || !re.writer || !re.seq) return null;
  const sent = re.writer === SELF_KEY ? 1 : re.writer === peer ? 0 : -1;
  return sent === -1 ? undefined : oneLine.get(peer, sent, re.seq) || undefined;
}

const APP_ID = 'spirit.app.chat';
function bodyOf(l) {
  return { call: APP_ID + '.line.receive', args: { seq: l.seq, created: l.created, text: l.text, re: { writer: l.reWriter, seq: l.reSeq } } };
}
function post(to, l) {
  return spirit.peerPost(to, 'call', bodyOf(l), { patienceMs: PATIENCE_MS }).then(function (got) {
    if (got && got.kept === true) markRefused.run('', 0, to, l.seq);
    else markRefused.run(String((got && (got.code || got.error)) || 'no-answer'), Date.now(), to, l.seq);
    publishLine(to, 1, l.seq);
    return got && got.kept === true ? 'sent' : 'refused';
  });
}

const rounds = Object.create(null);
function inTurn(map, peer, fn) {
  const before = map[peer] || Promise.resolve();
  const mine = before.then(fn, fn);
  map[peer] = mine.then(function () { return null; }, function () { return null; });
  return mine;
}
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

function linePair(r) {
  const l = { sent: Number(r.sent), seq: Number(r.seq), created: Number(r.created), text: r.text, received: Number(r.received), re: { writer: r.reWriter, seq: Number(r.reSeq) }, refused: r.refused };
  return { key: l.sent + ':' + l.seq, label: JSON.stringify(l) };
}

const ANSWER_ROOM = limits.ANSWER_MAX - 512;
const allPeers = db.prepare('SELECT peer FROM peers');
const newestOf = db.prepare('SELECT sent, seq, created FROM lines WHERE peer = ? ORDER BY created DESC, sent ASC LIMIT 1');
const lastSentOf = db.prepare('SELECT MAX(created) AS created FROM lines WHERE peer = ? AND sent = 1');
const unansweredSince = db.prepare('SELECT COUNT(*) AS n FROM lines WHERE peer = ? AND sent = 0 AND received > ?');
const allReceived = db.prepare('SELECT COUNT(*) AS n FROM lines WHERE peer = ? AND sent = 0');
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

appServer.serve(module.exports = {
  'line.write': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const to = String(a.to);
      if (!to) throw refused('bad-request', 'a line needs to: the key of the chat it is written to');
      const re = { writer: String((a.re && a.re.writer) || ''), seq: Number((a.re && a.re.seq) || 0) };
      const text = String(a.text);
      const made = packet.encode('call', bodyOf({ seq: Number.MAX_SAFE_INTEGER, created: Date.now(), text: text, reWriter: re.writer, reSeq: re.seq }));
      if (!made || !made.ok || !limits.fitsSealed(made.text)) throw refused('line-too-large');
      return onNode(spirit.requireScript('spirit/contact/script.js'), function (contact) { return contact.get({ key: to }); }).then(function (r) {
        if (r.status === 404) return null;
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
  'chats.search': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const rows = peerRows();
      const offered = [];
      function offerRow(i) {
        if (i >= rows.length) return Promise.resolve();
        return onNode(spirit.requireScript('spirit/contact/script.js'), function (contact) { return contact.get({ key: rows[i].peer }); }).then(function (r) {
          if (r.status !== 200 && r.status !== 404) throw refused('no-answer');
          const person = r.body && r.body.person;
          if (person && person.blocked === true) return offerRow(i + 1);
          offered.push({ key: rows[i].peer, label: JSON.stringify(rows[i]) });
          if (Buffer.byteLength(JSON.stringify(offered), 'utf8') > ANSWER_ROOM) return null;
          return offerRow(i + 1);
        });
      }
      return offerRow(0).then(function () {
        const res = newestFirst(offered, ANSWER_ROOM);
        return { items: res.items, more: res.more || Buffer.byteLength(JSON.stringify(offered), 'utf8') > ANSWER_ROOM };
      });
    },
  },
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
        const ans = answered(peer, re);
        if (ans) publishLine(peer, Number(ans.sent), Number(ans.seq));
        publishLine(peer, 0, seq, ans === undefined ? { missing: re } : null);
      }
      return { kept: true };
    },
  },
  'chat.read': {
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
        const pair = linePair(r);
        const p = words ? Number(probabilityStringObjectMatch(words, JSON.parse(pair.label))) || 0 : 1;
        bucket.seatFor(Math.min(1, p * (1 - 1e-6) + 1e-6 / (1 + i)), pair);
      }
      const out = bucket.serialize(null, READ_ROOM);
      return { items: out.items, more: !!out.more || stopped };
    },
  },
}, { codes: {
  'peer-blocked': { status: 409, text: 'that peer is blocked on this node' },
} });
