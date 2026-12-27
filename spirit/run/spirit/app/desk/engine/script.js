'use strict';


const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');

const argv = process.argv;
const at = argv.indexOf('--state');
const STATE = at !== -1 ? argv[at + 1] : '';
let values = {};
try { values = JSON.parse(argv[2] || '{}') || {}; } catch (e) { values = {}; }
if (!STATE) {
  console.error('desk: no --state; the node that starts this names its state folder');
  process.exit(2);
}
fs.mkdirSync(STATE, { recursive: true });

const db = new DatabaseSync(path.join(STATE, 'desk.db'));
db.exec('PRAGMA busy_timeout=5000');
db.exec('PRAGMA journal_mode=WAL');

const ANSWER_ROOM = limits.ANSWER_MAX - 512;

function oneAnswerBytes(key, line) {
  return Buffer.byteLength(JSON.stringify({ items: [{ key: String(key), label: String(line) }], more: false }), 'utf8');
}
function tooLarge(bytes, max) {
  const e = new Error('line too large to come back in one answer');
  e.refusal = 'line-too-large';
  e.extra = { bytes: Number(bytes) || 0, max: Number(max) || ANSWER_ROOM };
  return e;
}
const CHAT_ROOM = ANSWER_ROOM - Buffer.byteLength(JSON.stringify({ chatMore: false }), 'utf8');
function chatLineBytes(index, line) { return oneAnswerBytes(String(index), JSON.stringify(line)); }
const Q_MAX_BYTES = 200;
function qWhy(words) {
  const t = String(words).trim();
  if (!t) return 'a red Q needs its question';
  const bytes = Buffer.byteLength(t, 'utf8');
  if (bytes > Q_MAX_BYTES) return 'a red Q is one concise sentence of at most ' + Q_MAX_BYTES + ' bytes; this one is ' + bytes;
  if (/[\r\n]/.test(t) || /[.!?]+["')\]]*\s+\S/.test(t)) return 'a red Q is one sentence; this one holds more: put the rest in the chat';
  return '';
}
function clearOf(text) {
  const m = /^\s*q\s*(\d*)\s*:\s*clear\s*$/i.exec(String(text));
  return m ? { number: m[1] ? 'Q' + Number(m[1]) : '' } : null;
}
function placerOf(s, c) { return c.placedKey || ''; }
function ownOpenQ(s, it, w) {
  return (it.checks || []).filter(function (c) {
    return c.kind === 'Q' && c.state === 'open' && (w.key ? placerOf(s, c) === w.key : c.placedBy === w.by);
  })[0] || null;
}
const SEARCH_ROOM = Math.floor(ANSWER_ROOM / 2);
function isOpen(c) { return c && (c.state === 'open' || c.state === 'failed') ? 1 : 0; }
const DONE_STATES = ['answered', 'cleared', 'voided'];
function shownChecks(it) {
  return (it.checks || []).filter(function (c) { return c.state !== 'answered' && c.state !== 'cleared' && c.state !== 'voided'; });
}
function largestPanel(s, id) {
  const it = s.items[id];
  if (!it) return 0;
  return Math.max(
    oneAnswerBytes(id, JSON.stringify(facts(s, it))),
    Buffer.byteLength(JSON.stringify({ box: it.box, version: it.version }), 'utf8'),
    Buffer.byteLength(JSON.stringify({ checks: shownChecks(it) }), 'utf8'));
}

function parsed(json) {
  const v = JSON.parse(String(json));
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not a JSON object');
  return v;
}
function walked(walk, pairOf, room) {
  const limit = room || ANSWER_ROOM;
  const bucket = createProbabilityBucket(Infinity);
  let skipped = false;
  let bytes = 0;
  for (const obj of walk) {
    if (bytes > limit) { skipped = true; break; }
    const pair = pairOf(obj);
    const one = oneAnswerBytes(pair.key, pair.label);
    if (one > limit) { skipped = true; continue; }
    bucket.seatFor(0, pair);
    bytes += Buffer.byteLength(JSON.stringify(pair), 'utf8') + 1;
  }
  const r = bucket.serialize(null, limit);
  return { items: r.items, more: !!r.more || skipped };
}

const probabilityStringMatch = spirit.requireScript('spirit/search/string/script.js').probabilityStringMatch;
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const MAX_SCANNED_ITEMS = 1000;
function lineProbability(text, line) { return text ? probabilityStringMatch(text, String(line.text)) : 0; }
function itemProbability(text, row, lines) {
  if (!text) return 0;
  const fields = probabilityStringObjectMatch(text, row);
  const chat = lines.length ? lines.reduce(function (n, l) { return n + lineProbability(text, l); }, 0) / lines.length : 0;
  return 0.5 * fields + 0.5 * chat;
}
function ranked(walk, room) {
  const bucket = createProbabilityBucket(Infinity);
  let scanned = 0;
  let more = false;
  for (const one of walk) {
    if (scanned >= MAX_SCANNED_ITEMS) { more = true; break; }
    scanned += 1;
    if (oneAnswerBytes(one.pair.key, one.pair.label) > room) { more = true; continue; }
    bucket.seatFor(one.probability, one.pair);
  }
  const r = bucket.serialize(null, room);
  return { items: r.items, more: r.more || more };
}

function tableSearch(spec) {
  return {
    accepts: spec.accepts,
    handler: function (a, caller) {
      const text = String((a && a.text) || '').trim();
      const rows = spec.rows(a || {}, walkState(), caller, text);
      return ranked(rows.map(function (r) {
        let row = r.row !== undefined ? r.row : r.label;
        if (typeof row === 'string') { try { row = JSON.parse(row); } catch (e) { row = { text: row }; } }
        const p = typeof r.probability === 'number' ? r.probability : text ? probabilityStringObjectMatch(text, row && typeof row === 'object' && !Array.isArray(row) ? row : { value: String(row) }) : 0;
        return { probability: p, pair: { key: String(r.key), label: typeof r.label === 'string' ? r.label : JSON.stringify(r.label) } };
      }), spec.room || ANSWER_ROOM);
    },
  };
}
function itemFor(st, a) {
  const it = st.items[String((a && a.id) || '')];
  if (!it) throw refused('no-such-item');
  return it;
}

const GOAL_RE = /^goal\/G(\d+)(?:\.(\d+))?$/;
function numbersOf(id) { const m = GOAL_RE.exec(String(id || '')); return m ? [Number(m[1]), Number(m[2] || 0)] : null; }
function idOf(goal, item) { return 'goal/G' + goal + (item ? '.' + item : ''); }

db.exec(
  'DROP TABLE IF EXISTS rules; DROP TABLE IF EXISTS rule_drafts; DROP TABLE IF EXISTS rule_chat;' +
  'DROP TABLE IF EXISTS claims; DROP TABLE IF EXISTS agents; DROP TABLE IF EXISTS files;' +
  'CREATE TABLE IF NOT EXISTS items (goal INTEGER NOT NULL, item INTEGER NOT NULL, creator TEXT NOT NULL, special INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL,' +
  " change INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item));" +
  'CREATE INDEX IF NOT EXISTS items_change ON items (change);' +
  'CREATE TABLE IF NOT EXISTS chat (goal INTEGER NOT NULL, item INTEGER NOT NULL, seq INTEGER NOT NULL, created INTEGER NOT NULL, creator TEXT NOT NULL, data TEXT NOT NULL,' +
  ' change INTEGER NOT NULL DEFAULT 0, born INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item, seq));' +
  'CREATE INDEX IF NOT EXISTS chat_born ON chat (born);' +
  'CREATE INDEX IF NOT EXISTS chat_created ON chat (goal, item, created, creator);' +
  'CREATE TABLE IF NOT EXISTS box (goal INTEGER NOT NULL, item INTEGER NOT NULL, version INTEGER NOT NULL, creator TEXT NOT NULL, created INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (goal, item, version));' +
  'CREATE TABLE IF NOT EXISTS checks (goal INTEGER NOT NULL, item INTEGER NOT NULL, number TEXT NOT NULL, pos INTEGER NOT NULL, creator TEXT NOT NULL, data TEXT NOT NULL, change INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item, number));' +
  'CREATE TABLE IF NOT EXISTS desk_state (k TEXT PRIMARY KEY, v TEXT NOT NULL);'
);

function inGoalOf(goal, id) { const g = numbersOf(goal); const x = numbersOf(id); return !!g && !!x && g[0] === x[0]; }

function newState() {
  return { change: 0, goals: Object.create(null), items: Object.create(null), current: '', addGrant: 0, addGrantGoal: '', goalGrant: 0 };
}
let S = null;
function walkState() { return S; }

const SIDE_FIELDS = ['chat', 'checks', 'box', 'boxBy', 'boxKey', 'boxCreated', 'boxHistory'];
const NULL_PROTO = ['checkHigh'];
function goalData(g) { const o = Object.assign({}, g); delete o.id; return o; }
function madeBy(r) { return String((r && (r.key || r.by)) || 'desk'); }
const LINE_JSON = new WeakMap();
function lineJson(l) {
  const sig = String(l.q);
  const kept = LINE_JSON.get(l);
  if (kept && kept.sig === sig) return kept.json;
  const json = JSON.stringify(l);
  LINE_JSON.set(l, { sig: sig, json: json });
  return json;
}
function rowsOf(s, it) {
  const k = numbersOf(it.id);
  if (!k) return [];
  const out = [];
  const data = {};
  Object.keys(it).forEach(function (f) { if (SIDE_FIELDS.indexOf(f) === -1) data[f] = it[f]; });
  const gs = it.goal ? s.goals[it.id] : null;
  if (gs) data.goalState = goalData(gs);
  out.push({ key: 'items', table: 'items', cols: [String(it.made || it.creatorKey || it.creator || 'desk'), gs && gs.special ? 1 : 0, Number(it.created || 0), JSON.stringify(data)] });
  it.chat.forEach(function (l, i) {
    out.push({ key: 'chat|' + i, table: 'chat', id: i, cols: [i, Number(l.created || 0), String(l.key || l.by || 'desk'), lineJson(l)], out: function () { return shownLine(l); } });
  });
  if (it.version > 0) out.push({ key: 'box', table: 'box', cols: [it.version, String(it.boxKey || it.boxBy || 'desk'), Number(it.boxCreated || 0), String(it.box)],
    out: function () { return { version: it.version, text: String(it.box), by: String(it.boxBy || ''), created: Number(it.boxCreated || 0) }; } });
  it.checks.forEach(function (c, i) {
    out.push({ key: 'checks|' + c.number, table: 'checks', id: c.number, cols: [c.number, i, String(c.made || c.placedKey || c.placedBy || c.by || 'desk'), JSON.stringify(c)], out: function () { return c; } });
  });
  return out;
}
const UPSERT = {
  items: db.prepare('INSERT INTO items (goal, item, creator, special, created, data, change) VALUES (?, ?, ?, ?, ?, ?, ?)' +
    ' ON CONFLICT(goal, item) DO UPDATE SET creator = excluded.creator, special = excluded.special, created = excluded.created, data = excluded.data, change = excluded.change'),
  chat: db.prepare('INSERT INTO chat (goal, item, seq, created, creator, data, change, born) VALUES (?, ?, ?, ?, ?, ?, ?, ?)' +
    ' ON CONFLICT(goal, item, seq) DO UPDATE SET created = excluded.created, creator = excluded.creator, data = excluded.data, change = excluded.change'),
  box: db.prepare('INSERT OR REPLACE INTO box (goal, item, version, creator, created, text) VALUES (?, ?, ?, ?, ?, ?)'),
  olderBoxes: db.prepare('DELETE FROM box WHERE goal = ? AND item = ? AND version < ?'),
  checks: db.prepare('INSERT INTO checks (goal, item, number, pos, creator, data, change) VALUES (?, ?, ?, ?, ?, ?, ?)' +
    ' ON CONFLICT(goal, item, number) DO UPDATE SET pos = excluded.pos, creator = excluded.creator, data = excluded.data, change = excluded.change'),
};
const DELETE = {
  items: db.prepare('DELETE FROM items WHERE goal = ? AND item = ?'),
  chat: db.prepare('DELETE FROM chat WHERE goal = ? AND item = ? AND seq = ?'),
  box: db.prepare('DELETE FROM box WHERE goal = ? AND item = ?'),
  checks: db.prepare('DELETE FROM checks WHERE goal = ? AND item = ? AND number = ?'),
};
const ROWS = new Map();
function rowSig(x) { return x.table === 'chat' ? x.cols[3] : JSON.stringify(x.cols); }
function writeRow(k, x, r) {
  const c = x.cols;
  if (x.table === 'items') UPSERT.items.run(k[0], k[1], c[0], c[1], c[2], c[3], r.n);
  else if (x.table === 'chat') UPSERT.chat.run(k[0], k[1], c[0], c[1], c[2], c[3], r.n, r.n);
  else if (x.table === 'box') { UPSERT.box.run(k[0], k[1], c[0], c[1], c[2], c[3]); UPSERT.olderBoxes.run(k[0], k[1], c[0]); }
  else if (x.table === 'checks') UPSERT.checks.run(k[0], k[1], c[0], c[1], c[2], c[3], r.n);
}
function deleteRow(k, key) {
  const parts = key.split('|');
  const table = parts[0];
  if (table === 'items') DELETE.items.run(k[0], k[1]);
  else if (table === 'chat') DELETE.chat.run(k[0], k[1], Number(parts[1]));
  else if (table === 'box') {  }
  else if (table === 'checks') DELETE.checks.run(k[0], k[1], parts.slice(1).join('|'));
}
function persistItem(s, it, r, written, body) {
  const k = numbersOf(it.id);
  if (!k) return [];
  const old = ROWS.get(it.id) || new Map();
  const now = new Map();
  const changed = [];
  rowsOf(s, it).forEach(function (x) {
    const j = rowSig(x);
    now.set(x.key, j);
    if (old.get(x.key) === j && !(written && x.table === 'items')) return;
    writeRow(k, x, r);
    if (old.get(x.key) !== j) changed.push({ table: x.table, key: x.key, x: x, removed: false });
  });
  old.forEach(function (j, key) {
    if (now.has(key)) return;
    deleteRow(k, key);
    changed.push({ table: key.split('|')[0], key: key, x: null, removed: true });
  });
  ROWS.set(it.id, now);
  return changed;
}
function dropGoalRows(n) {
  ['items', 'chat', 'box', 'checks'].forEach(function (t) { db.prepare('DELETE FROM ' + t + ' WHERE goal = ?').run(n); });
}

const putDeskState = db.prepare('INSERT INTO desk_state (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v');
const DESK_STATE_KEYS = ['change', 'current', 'addGrant', 'addGrantGoal', 'goalGrant'];
function persistDeskState(s) { DESK_STATE_KEYS.forEach(function (k) { putDeskState.run(k, JSON.stringify(s[k] === undefined ? null : s[k])); }); }

function loadState() {
  const s = newState();
  db.prepare('SELECT k, v FROM desk_state').all().forEach(function (row) {
    if (DESK_STATE_KEYS.indexOf(row.k) === -1) return;
    try { const v = JSON.parse(row.v); if (v !== null) s[row.k] = v; } catch (e) {  }
  });
  for (const row of db.prepare('SELECT goal, item, data FROM items ORDER BY goal, item').iterate()) {
    const id = idOf(row.goal, row.item);
    let d = {};
    try { d = JSON.parse(row.data) || {}; } catch (e) { d = {}; }
    const gs = d.goalState;
    delete d.goalState;
    const it = Object.assign(blank(id, '', ''), d);
    NULL_PROTO.forEach(function (f) { it[f] = Object.assign(Object.create(null), d[f] || {}); });
    it.chat = []; it.checks = []; it.box = ''; it.version = 0;
    s.items[id] = it;
    if (row.item === 0) s.goals[id] = Object.assign({ design: false, abandoned: false, members: [] }, gs || {}, { id: id });
  }
  const at = function (g, i) { return s.items[idOf(g, i)] || null; };
  for (const row of db.prepare('SELECT goal, item, data FROM chat ORDER BY goal, item, seq').iterate()) {
    const it = at(row.goal, row.item);
    if (it) { try { it.chat.push(JSON.parse(row.data)); } catch (e) {  } }
  }
  for (const row of db.prepare('SELECT goal, item, data FROM checks ORDER BY goal, item, pos').iterate()) {
    const it = at(row.goal, row.item);
    if (it) { try { const c = JSON.parse(row.data); if (!(c.kind === 'Q' && DONE_STATES.indexOf(c.state) !== -1)) it.checks.push(c); } catch (e) {  } }
  }
  for (const row of db.prepare('SELECT b.goal, b.item, b.version, b.creator, b.created, b.text FROM box b WHERE b.version = (SELECT MAX(version) FROM box WHERE goal = b.goal AND item = b.item)').iterate()) {
    const it = at(row.goal, row.item);
    if (it) { it.box = row.text; it.version = row.version; it.boxKey = row.creator; it.boxCreated = Number(row.created); it.boxBy = String(it.boxBy || ''); }
  }
  ROWS.clear();
  Object.keys(s.items).forEach(function (id) {
    const m = new Map();
    rowsOf(s, s.items[id]).forEach(function (x) { m.set(x.key, rowSig(x)); });
    ROWS.set(id, m);
  });
  return s;
}

function startState() {
  S = loadState();
}

const SHED_BYTES = Number(values.shedBytes) > 0 ? Number(values.shedBytes) : 16 * 1024 * 1024;
function usedBytes() {
  const pc = Number(db.prepare('PRAGMA page_count').get().page_count);
  const fl = Number(db.prepare('PRAGMA freelist_count').get().freelist_count);
  return (pc - fl) * Number(db.prepare('PRAGMA page_size').get().page_size);
}
function touchedAt(s, gid) {
  const g = s.goals[gid];
  return [gid].concat(g ? g.members : []).reduce(function (t, id) { const x = s.items[id]; return x && Number(x.created || 0) > t ? Number(x.created || 0) : t; }, 0);
}
function shed() {
  const s = S;
  const gone = [];
  while (usedBytes() > SHED_BYTES) {
    const open = Object.keys(s.goals).filter(function (gid) { return gid !== s.current && !s.goals[gid].special; });
    if (!open.length) break;
    open.sort(function (a, b) { const x = touchedAt(s, a); const y = touchedAt(s, b); return x < y ? -1 : x > y ? 1 : 0; });
    const gid = open[0];
    const ids = [gid].concat(s.goals[gid].members);
    db.exec('BEGIN');
    try { dropGoalRows(numbersOf(gid)[0]); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); console.error('desk: shedding ' + gid + ' failed: ' + e.message); break; }
    ids.forEach(function (id) { delete s.items[id]; ROWS.delete(id); });
    delete s.goals[gid];
    gone.push(gid);
    ids.forEach(function (id) {
      const k = numbersOf(id);
      publishOne({ change: s.change, verb: 'goal.shed', item: { id: id, goal: id === gid ? '' : gid }, listed: false, key: { goal: k[0], item: k[1] }, removed: true });
    });
  }
  if (gone.length) console.log('desk: shed ' + gone.join(', ') + ' past ' + SHED_BYTES + ' bytes (goal/G33.4)');
  return gone;
}
function addGrantOf(text) {
  if (/\badd\s+items\b/i.test(String(text))) return -1;
  return /\badd\s+item\b/i.test(String(text)) ? 1 : 0;
}
function goalGrantOf(text) { return /\badd\s+goal\b/i.test(String(text)) ? 1 : 0; }
function newItemsOf(s, sess) {
  return (Array.isArray(sess.items) ? sess.items : []).filter(function (x) { const id = String((x && x.id) || ''); return id && !s.items[id]; }).length;
}
function jobOutput(text) { return String(text).indexOf('from:') === 0; }
function toOf(text) {
  const m = /^\s*([\p{L}\p{N}]+)/u.exec(String(text || ''));
  return m ? m[1].toLowerCase() : '';
}
function shownLine(l) {
  const o = Object.assign({}, l, { key: String(l.key || '') });
  ['taken', 'takenKey', 'answered', 'bound', 'took', 'all', 'name'].forEach(function (k) { delete o[k]; });
  if (typeof o.to !== 'string') delete o.to;
  return o;
}
function blank(id, title, goalId) {
  return { id: id, title: title, goal: !goalId, goalId: goalId || '', status: '', went: false, go: false, done: false,
    closed: false, designComplete: false, alert: false, checkHigh: Object.create(null), box: '', version: 0, checks: [], chat: [], created: 0 };
}

function apply(s, r, b, item, goalOf) {
  const it = b.id ? item(String(b.id)) : null;
  if (it) it.created = r.created;
  switch (r.verb) {
    case 'session.set': {
      const sess = b.session;
      const gid = String(sess.goal.id);
      const fresh = !s.goals[gid];
      if (r.by !== 'andy' && r.by !== 'desk' && s.addGrant > 0 && newItemsOf(s, sess)) s.addGrant = 0;
      const g = s.goals[gid] || (s.goals[gid] = { id: gid, design: true, abandoned: false, members: [] });
      const goalItem = s.items[gid] || (s.items[gid] = blank(gid, '', ''));
      if (!goalItem.made) goalItem.made = madeBy(r);
      goalItem.title = String(sess.goal.title || goalItem.title);
      goalItem.created = r.created;
      const ids = [];
      (sess.items || []).forEach(function (x) {
        const id = String(x.id || '');
        if (!id) return;
        if (!s.items[id]) { s.items[id] = blank(id, '', gid); s.items[id].design = true; s.items[id].made = madeBy(r); }
        const one = s.items[id];
        one.title = String(x.title || one.title);
        one.goalId = gid;
        one.created = r.created;
        one.leftOut = false;
        ids.push(id);
      });
      const kept = g.members.filter(function (id) { return ids.indexOf(id) === -1 && s.items[id]; });
      kept.forEach(function (id) { s.items[id].closed = true; s.items[id].leftOut = true; });
      g.members = ids.concat(kept);
      if (fresh || !s.current || !s.items[s.current]) s.current = gid;
      return;
    }
    case 'box.write':
      it.box = String(b.text);
      it.version += 1;
      it.boxBy = String(r.by || ''); it.boxKey = madeBy(r); it.boxCreated = Number(r.created || 0);
      return;
    case 'check.add': {
      const kind = String(b.kind);
      const number = nextCheckNumber(it, kind);
      const c = { number: number, kind: kind, words: String(b.words), test: String(b.test || ''), state: 'open', by: String(b.asked || ''), created: b.asked ? Number(r.created) : 0, made: madeBy(r) };
      if (kind === 'Q') { c.placedBy = String(r.by); c.placedKey = String(r.key || ''); }
      it.checks.push(c);
      if (typeof b.forLine === 'number' && it.chat[b.forLine]) it.chat[b.forLine].q = number;
      return;
    }
    case 'check.set': {
      const set = String(b.check) === 'all' && String(b.state) === 'granted'
        ? it.checks.filter(function (x) { return x.kind === 'G' && x.state === 'open'; })
        : it.checks.filter(function (x) { return x.number === String(b.check); }).slice(0, 1);
      set.forEach(function (c) { c.state = String(b.state); c.by = r.by; c.created = r.created; });
      it.checks = it.checks.filter(function (c) { return !(c.kind === 'Q' && DONE_STATES.indexOf(c.state) !== -1); });
      return;
    }
    case 'chat.add': {
      const line = { by: r.by, created: r.created, text: String(b.text), key: String(r.key || '') };
      const to = toOf(b.text);
      if (to) line.to = to;
      it.chat.push(line);
      if (r.by === 'andy' && !jobOutput(b.text)) { s.addGrant = addGrantOf(b.text); s.addGrantGoal = it.goal ? it.id : it.goalId; s.goalGrant = goalGrantOf(b.text); }
      return;
    }
    case 'item.rename': it.title = String(b.title); return;
    case 'item.status': {
      const word = String(b.word);
      it.status = /[\\/]/.test(word) ? word.split(/[\\/]/).pop() : word;
      it.statusTone = b.tone === 'test' || b.tone === 'code' ? b.tone : '';
      it.toneWord = it.status;
      return;
    }
    case 'goal.emptied': {
      const g = s.goals[String(b.id)];
      if (g) g.emptied = true;
      return;
    }
    case 'goal.add': {
      const gid = String(b.minted || '');
      if (!gid) return;
      if (!s.goals[gid]) s.goals[gid] = { id: gid, design: true, abandoned: false, members: [] };
      const gi = s.items[gid] || (s.items[gid] = blank(gid, '', ''));
      if (!gi.made) gi.made = madeBy(r);
      gi.title = String(b.title || gi.title);
      gi.created = r.created;
      if (r.by !== 'andy' && r.by !== 'desk' && s.goalGrant > 0) s.goalGrant -= 1;
      return;
    }
    case 'item.add': {
      const gid = String(b.goal || '');
      const id = String(b.minted || '');
      const g = s.goals[gid];
      if (!id || !g) return;
      if (!s.items[id]) { s.items[id] = blank(id, '', gid); s.items[id].design = true; s.items[id].made = madeBy(r); }
      const one = s.items[id];
      one.title = String(b.title || one.title);
      one.goalId = gid;
      one.blocks = [String(b.blocks || gid)];
      one.created = r.created;
      if (!one.creator) { one.creator = r.by; one.creatorKey = String(r.key || ''); }
      if (g.members.indexOf(id) === -1) g.members.push(id);
      if (r.by !== 'andy' && r.by !== 'desk' && s.addGrant > 0) s.addGrant -= 1;
      return;
    }
    case 'item.delete': {
      if (!it || it.goal) return;
      it.closed = true;
      it.leftOut = true;
      return;
    }
    case 'press': press(s, it, String(b.what), r, goalOf, b); return;
    default: return;
  }
}

function nextCheckNumber(it, kind) {
  let high = it.checkHigh[kind] || 0;
  it.checks.forEach(function (c) { if (c.kind === kind) { const n = Number(String(c.number).slice(kind.length)) || 0; if (n > high) high = n; } });
  it.checkHigh[kind] = high + 1;
  return kind + (high + 1);
}

function press(s, it, what, r, goalOf, b) {
  const g = goalOf(it.id);
  if (what === 'start-design' && !it.goal) it.design = true;
  else if (what === 'end-design' && !it.goal) it.design = false;
  else if (what === 'start-design' && g) g.design = true;
  else if (what === 'end-design' && g) { g.design = false; g.members.forEach(function (id) { if (s.items[id]) s.items[id].design = false; }); }
  else if (what === 'abandon' && g) g.abandoned = true;
  else if (what === 'make-current' && it.goal) s.current = it.id;
  else if (what === 'design-complete') { it.designComplete = true; it.status = 'ready'; }
  else if (what === 'go') { it.went = true; it.go = true; it.status = 'running'; }
  else if (what === 'go-all' && g) goable(s, g).forEach(function (m) { m.went = true; m.go = true; m.status = 'running'; });
  else if (what === 'done') it.done = true;
  else if (what === 'reopen') {
    it.done = false; it.closed = false;
    if (!it.goal) {
      it.design = true; it.go = false; it.went = false;
    }
    if (it.goal && g) { g.emptied = false; g.design = true; }
  }
  else if (what === 'close') it.closed = true;
  else if (what === 'bring-back') { it.closed = false; it.alert = true; }
}

function emptiedByPress(a) {
  const st = walkState();
  const it = st.items[String(a && a.id)];
  if (!it) return false;
  const gid = it.goal ? it.id : it.goalId;
  const g = st.goals[gid];
  if (!g || g.emptied) return false;
  const members = g.members.filter(function (id) { const m = st.items[id]; return m && !m.leftOut; });
  if (!members.length) return false;
  if (!members.every(function (id) { const m = st.items[id]; return m.done || m.closed; })) return false;
  write('goal.emptied', { id: gid, by: 'desk', key: '' });
  return true;
}

function buttons(s, it) {
  const g = s.goals[it.goal ? it.id : it.goalId];
  if (it.closed) return ['reopen'];
  if (it.done) return ['close', 'reopen'];
  const out = [];
  const grantsOpen = it.checks.some(function (c) { return c.kind === 'G' && c.state === 'open'; });
  if (!it.goal && it.design && g && !g.design) out.push('end-design');
  if (!it.goal && !it.design) out.push('start-design');
  if (!it.goal && g && !g.design && !it.design && !it.went) out.push('go');
  if (it.goal) {
    if (!grantsOpen && g && g.members.length > 0) out.push('done');
  } else if (!grantsOpen && it.go === true) out.push('done');
  if (it.goal && g && goable(s, g).length) out.push('go-all');
  if (!it.goal && !it.went) out.push('close');
  if (it.goal) out.push('close');
  if (it.goal && g && !g.abandoned && !g.special && s.current !== it.id) out.push('make-current');
  if (!it.goal && g) out.push('delete');
  return out;
}
function goable(s, g) {
  return g.members.map(function (id) { return s.items[id]; }).filter(function (m) {
    return m && !m.closed && !m.done && buttons(s, m).indexOf('go') !== -1;
  });
}

function listed(s, it) {
  const g = s.goals[it.goal ? it.id : it.goalId];
  const goalItem = g && !it.goal ? s.items[g.id] : null;
  return !!g && !g.abandoned && !it.closed && !(goalItem && goalItem.closed);
}

function asksOf(s, it) {
  const doneOffered = buttons(s, it).indexOf('done') !== -1;
  const open = it.checks.filter(function (c) {
    return c.state === 'open' && (c.kind === 'G' || c.kind === 'Q' || (c.kind === 'C' && doneOffered));
  }).length;
  return open;
}

function openQ(it) { return !!it && it.checks.some(function (c) { return c.kind === 'Q' && c.state === 'open'; }); }
function redWhy(it) {
  if (openQ(it)) return 'carries an open red question; answer or close it first';
  return '';
}
function notGreen(s, ids) {
  return ids.filter(function (id) { const m = s.items[id]; return m && !m.closed && !m.done && !!redWhy(m); });
}

function facts(s, it) {
  const f = { id: it.id, title: it.title, goal: it.goal ? '' : it.goalId, status: it.closed ? 'closed' : it.done ? 'done' : it.status,
    statusTone: !it.closed && !it.done && it.statusTone && it.toneWord === it.status ? it.statusTone : '',
    version: Number(it.version) || 0, buttons: buttons(s, it),
    go: it.go === true, alert: it.alert === true,
    design: it.design === true,
    green: !redWhy(it),
    creator: it.creator || '' };
  if (!it.goal && Array.isArray(it.blocks) && it.blocks.length) f.blocks = it.blocks.slice();
  f.asks = asksOf(s, it);
  if (it.goal) {
    const g = s.goals[it.id];
    f.design = g.design;
    if (g.special) f.special = true;
    f.waiting = g.members.map(function (id) { return s.items[id]; }).concat([it]).filter(function (o) {
      return o && listed(s, o) && (buttons(s, o).filter(function (b) { return b !== 'delete'; }).length > 0 || asksOf(s, o) > 0);
    }).length;
  }
  return f;
}
const FACTS_ROOM = ANSWER_ROOM - 512;

const LIST_FIELDS = ['id', 'goal', 'title', 'status', 'statusTone', 'buttons', 'asks', 'alert'];
const GOAL_FIELDS = ['waiting', 'design'];
function listRow(row) {
  const out = {};
  if (row.goal === '') GOAL_FIELDS.forEach(function (k) { if (row[k] !== undefined) out[k] = row[k]; });
  LIST_FIELDS.forEach(function (k) {
    const v = row[k];
    const empty = v === undefined || v === '' || v === false || v === 0 || (Array.isArray(v) && !v.length) || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
    if (k === 'goal' || !empty) out[k] = v;
  });
  return out;
}
function searchItems(a) {
  const s = walkState();
  const rawText = String(a.text || '').trim();
  const text = rawText.toLowerCase();
  const out = [];
  const cur = s.current && s.items[s.current];
  const latest = !!(a.currentGoalOnly && !text && cur && cur.closed && s.goals[s.current] && !s.goals[s.current].abandoned);
  const goals = Object.keys(s.goals).filter(function (gid) { return (!a.currentGoalOnly || gid === s.current) && !s.goals[gid].special; });
  goals.sort(function (x, y) { return x === s.current ? -1 : y === s.current ? 1 : 0; });
  goals.forEach(function (gid) {
    const ids = [gid].concat(a.goalsOnly ? [] : s.goals[gid].members);
    ids.forEach(function (id) {
      const it = s.items[id];
      const closedToo = (latest || a.includeClosed === true) && !s.goals[gid].abandoned;
      if (!it || !(listed(s, it) || closedToo)) return;
      const row = facts(s, it);
      out.push({ probability: itemProbability(rawText, row, it.chat), closed: row.status === 'closed', json: JSON.stringify(listRow(row)) });
    });
  });
  return out.filter(function (x) { return !x.closed; }).concat(out.filter(function (x) { return x.closed; }));
}


function refused(code) { const e = new Error(code); e.refusal = code; return e; }
function refusedWhy(code, why) { const e = refused(code); e.extra = { why: String(why) }; return e; }
function fieldWhy(what, value, paragraph) {
  const T = paragraph ? spirit.requireScript('spirit/type/string/paragraph/script.js') : spirit.requireScript('spirit/type/string/label/script.js');
  let p = '';
  try { T.isValid(value); } catch (e) { p = (e && e.message) || 'not valid'; }
  if (!p) return '';
  const max = T.MAX_BYTES;
  const bytes = Buffer.byteLength(paragraph ? spirit.normalizeParagraph(String(value)) : spirit.normalizeString(String(value)), 'utf8');
  return what + ': ' + p + (bytes > max ? ' (' + bytes + ' bytes, the limit is ' + max + ')' : '');
}
function notOffered(why) { const e = refused('not-offered'); e.extra = { why: String(why) }; return e; }
function whyNotOffered(st, it, what, offered) {
  const g = st.goals[it.goal ? it.id : it.goalId];
  if (what === 'go' || what === 'go-all') {
    if (g && g.design) return 'the goal ' + g.id + ' is in design mode; End design comes first';
    if (it.design) return it.id + ' is in design mode; End design on it comes first';
    if (it.went) return 'Go is already on record for ' + it.id;
  }
  if (what === 'make-current' && it.closed) return it.id + ' is closed; Reopen comes first';
  return what + ' is not among the buttons of ' + it.id + ' now (' + (offered.length ? offered.join(', ') : 'none') + ')';
}

function publishOne(o) {
  return appServer.publish(o);
}

function deskBootstrap() {
  if (!S || !S.current || !S.goals[S.current]) return [];
  const ids = [S.current].concat(S.goals[S.current].members).filter(function (id) { return !!S.items[id]; });
  return [currentRow(S)].concat(ids.map(function (id) { return rowPublish(S, id, 'goal.whole', S.change); }));
}
function rowPublish(s, id, verb, change) {
  const it = s.items[id];
  const k = numbersOf(id);
  const o = { change: change, verb: verb, item: it ? facts(s, it) : null, listed: it ? listed(s, it) : false, key: { goal: k ? k[0] : -1, item: k ? k[1] : -1 } };
  if (inSpecialGoal(s, k)) o.special = true;
  return o;
}
function inSpecialGoal(s, k) {
  if (!k || !k[0]) return false;
  const g = s.goals[idOf(k[0], 0)];
  return !!g && g.special === true;
}
function sidePublish(s, id, ch, change) {
  const k = numbersOf(id);
  const o = { change: change, table: ch.table, goal: k[0], item: k[1], id: id };
  if (inSpecialGoal(s, k)) o.special = true;
  if (ch.removed) { o.removed = true; o.at = ch.key.split('|').slice(1).join('|'); } else o.row = ch.x.out();
  if (o.row && o.table === 'chat' && typeof o.row.to === 'string') o.to = o.row.to;
  return o;
}
function currentRow(s) { return { current: String(s.current || ''), change: s.change }; }
function pushGoalWhole(gid) {
  const s = S;
  const g = s.goals[gid];
  if (!g) return;
  publishOne(currentRow(s));
  [gid].concat(g.members).filter(function (id) { return !!s.items[id]; })
    .forEach(function (id) { publishOne(rowPublish(s, id, 'goal.whole', s.change)); });
}
function goalIds(s, gid) { const g = s.goals[gid]; return g ? [gid].concat(g.members) : []; }
function write(verb, a, check) {
  const s = walkState();
  const it = a.id !== undefined ? s.items[String(a.id)] : null;
  if (a.id !== undefined && verb !== 'session.set' && !it) throw refused('no-such-item');
  if (check) check(s, it);
  const body = Object.assign({}, a);
  delete body.by;
  delete body.key;
  const by = String(a.by || '');
  const key = String(a.key || '');
  const sessGoal = verb === 'session.set' && body.session && body.session.goal ? String(body.session.goal.id) : '';
  const writtenId = it ? it.id : sessGoal || String(body.minted || '');
  const gidW = it ? (it.goal ? it.id : it.goalId) : sessGoal || (verb === 'item.add' ? String(body.goal || '') : verb === 'goal.add' ? String(body.minted || '') : '');
  const shownGoals = [gidW].filter(function (g) { return !!g; });
  const seen = function (id) { const x = s.items[id]; return x ? JSON.stringify([facts(s, x), listed(s, x)]) : ''; };
  const before = Object.create(null);
  shownGoals.forEach(function (g) { goalIds(s, g).forEach(function (id) { before[id] = seen(id); }); });
  const currentBefore = s.current;
  s.change += 1;
  const r = { n: s.change, created: Date.now(), verb: verb, by: by, key: key };
  const item = function (id) { return s.items[id] || null; };
  const goalOf = function (id) { const x = item(id); return x ? (x.goal ? s.goals[x.id] : s.goals[x.goalId]) : null; };
  apply(s, r, body, item, goalOf);
  const touched = sessGoal ? [sessGoal].concat((body.session.items || []).map(function (x) { return String(x.id || ''); })) : writtenId ? [writtenId] : [];
  try {
    touched.forEach(function (id) {
      const bytes = largestPanel(s, id);
      if (bytes > ANSWER_ROOM) throw tooLarge(bytes, ANSWER_ROOM);
    });
  } catch (e) { S = loadState(); throw e; }
  const dirty = goalIds(s, gidW);
  const side = [];
  db.exec('BEGIN');
  try {
    dirty.forEach(function (id) {
      const x = s.items[id];
      if (!x) return;
      persistItem(s, x, r, id === writtenId, body).forEach(function (ch) { if (ch.table !== 'items') side.push(sidePublish(s, id, ch, r.n)); });
    });
    persistDeskState(s);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    S = loadState();
    throw e;
  }
  const now = writtenId ? s.items[writtenId] || null : null;
  const out = rowPublish(s, now ? now.id : '', verb, r.n);
  if (!now) { out.item = null; delete out.listed; delete out.key; }
  if (verb === 'press') out.what = String(body.what || '');
  const byWriter = function (o) { o.by = String(r.by || ''); o.byKey = String(r.key || ''); return o; };
  publishOne(byWriter(out));
  shownGoals.forEach(function (g) {
    goalIds(s, g).forEach(function (id) {
      if (now && id === now.id) return;
      if (s.items[id] && seen(id) !== before[id]) publishOne(byWriter(rowPublish(s, id, verb, r.n)));
    });
  });
  side.forEach(function (o) { publishOne(byWriter(o)); });
  if (s.current && s.current !== currentBefore) pushGoalWhole(s.current);
  shed();
  return s;
}


function newGoal(w) {
  const st = walkState();
  const open = Object.keys(st.goals).some(function (gid) { const g = st.items[gid]; return g && !st.goals[gid].special && listed(st, g) && !g.closed; });
  if (open) throw refusedWhy('bad-request', 'a goal is open already; close it before a new one starts');
  const id = nextGoalId(st);
  return write('session.set', { session: { goal: { id: id, title: 'New goal' }, items: [] }, by: w.by, key: w.key });
}

const PRESSES = ['go', 'go-all', 'done', 'reopen', 'close', 'bring-back', 'abandon', 'start-design', 'end-design', 'design-complete', 'make-current'];
const OWNER_PRESSES = ['go', 'go-all', 'done', 'reopen', 'close', 'abandon', 'start-design', 'end-design', 'make-current'];
function ownerOnly(caller) { if (!caller || caller.owner !== true) throw refused('not-owner'); }

function nextGoalId(s) {
  let top = 0;
  Object.keys(s.goals).forEach(function (id) { const k = numbersOf(id); if (k) top = Math.max(top, k[0]); });
  return idOf(top + 1, 0);
}
function nextItemId(s, gid) {
  const k = numbersOf(gid);
  let top = 0;
  ((s.goals[gid] || {}).members || []).forEach(function (id) { const x = numbersOf(id); if (x && k && x[0] === k[0]) top = Math.max(top, x[1]); });
  return idOf(k ? k[0] : 0, top + 1);
}

function writerOf(caller) {
  if (!caller || typeof caller !== 'object') throw refusedWhy('bad-request', 'the write came with no caller, so it has no writer');
  if (caller.owner === true) return { by: 'andy', key: String(caller.key || '') };
  if (typeof caller.key !== 'string' || !caller.key) throw refusedWhy('bad-request', 'the caller carries no key, so it has no writer');
  const label = String(caller.label || '').trim();
  return { by: label || caller.key, key: caller.key };
}


startState();
shed();

function chatAdd(a, caller) {
  const w = writerOf(caller);
  const st0 = walkState();
  const it0 = st0.items[String(a.id)];
  const bytes = chatLineBytes(it0 ? it0.chat.length : 0, { by: w.by, created: Date.now(), text: String(a.text), key: w.key, to: toOf(a.text) });
  if (bytes > CHAT_ROOM) throw tooLarge(bytes, CHAT_ROOM);
  const clear = caller.owner === true && it0 ? clearOf(a.text) : null;
  const cleared = clear ? it0.checks.filter(function (c) { return c.kind === 'Q' && c.state === 'open' && (!clear.number || c.number === clear.number); }) : [];
  if (clear && !cleared.length) throw refusedWhy('bad-request', clear.number ? clear.number + ' is not an open red Q on ' + a.id : 'there is no open red Q on ' + a.id + ' to clear');
  const after = write('chat.add', Object.assign({}, a, { by: w.by, key: w.key }));
  cleared.forEach(function (c) { write('check.set', { id: a.id, check: c.number, state: 'cleared', by: w.by, key: w.key }); });
  return { change: after.change };
}

function pressVerb(what) {
  return {
    handler: function (given, caller) {
      const a = Object.assign({}, given, { what: what });
      if (OWNER_PRESSES.indexOf(what) !== -1) ownerOnly(caller);
      const w = writerOf(caller);
      if (what === 'start-design' && a.id === '') return { change: newGoal(w).change };
      const body = Object.assign({}, a, { by: w.by, key: w.key });
      const landed = write('press', body, pressCheck(a));
      emptiedByPress(a);
      return { change: landed.change };
    },
  };
}

appServer.serve(module.exports = {
  'items.search': tableSearch({
    rows: function (a) { return searchItems(a).map(function (x) { return { key: JSON.parse(x.json).id, label: x.json, probability: x.probability }; }); },
  }),
  'item.get': {
    handler: function (a) {
      const s = walkState();
      const it = s.items[String(a.id)];
      if (!it) throw refused('no-such-item');
      return { item: JSON.stringify(facts(s, it)), version: it.version, change: s.change };
    },
  },
  'item.box': {
    handler: function (a) {
      const it = walkState().items[String(a.id)];
      if (!it) throw refused('no-such-item');
      return { box: it.box, version: it.version };
    },
  },
  'item.checks': {
    handler: function (a) {
      const it = walkState().items[String(a.id)];
      if (!it) throw refused('no-such-item');
      const shown = shownChecks(it);
      const room = ANSWER_ROOM - Buffer.byteLength(JSON.stringify({ checksMore: true }), 'utf8');
      const order = shown.map(function (c, i) { return i; }).sort(function (x, y) { return (isOpen(shown[y]) - isOpen(shown[x])) || (y - x); });
      const found = walked(order, function (i) { return { key: String(i), label: JSON.stringify(shown[i]) }; }, room);
      const checks = found.items.map(function (p) { return Number(p.key); }).sort(function (x, y) { return x - y; }).map(function (i) { return shown[i]; });
      return { checks: checks, checksMore: checks.length < shown.length };
    },
  },
  'item.chat': {
    handler: function (a) {
      const st = walkState();
      let it = st.items[String(a.id)];
      if (!it) throw refused('no-such-item');
      it = { chat: it.chat.map(shownLine) };
      const newest = [];
      for (let i = it.chat.length - 1; i >= 0; i--) newest.push(i);
      const found = walked(newest, function (i) { return { key: String(i), label: JSON.stringify(it.chat[i]) }; }, CHAT_ROOM);
      const chat = found.items.map(function (p) { return JSON.parse(p.label); }).reverse();
      return { chat: chat, chatMore: chat.length < it.chat.length };
    },
  },
  'chat.search': tableSearch({
    room: SEARCH_ROOM,
    rows: function (a, st) {
      const id = String(a.id);
      const it = st.items[id];
      if (!it) throw refused('no-such-item');
      const scope = String(a.scope || '');
      if (scope && scope !== 'goal' && scope !== 'items') throw refusedWhy('bad-request', 'scope is goal, items or empty');
      const g = st.goals[id];
      const chats = [id].concat(scope === 'items' && g ? (g.members || []).filter(function (m) { return m !== id && st.items[m]; }) : []);
      const across = chats.length > 1;
      const text = String(a.text || '').trim();
      const lines = [];
      chats.forEach(function (c) {
        const chat = st.items[c].chat;
        for (let i = chat.length - 1; i >= 0; i--) {
          const l = chat[i];
          if (a.by && l.by !== a.by) continue;
          if (a.since && !(Number(l.created) >= a.since)) continue;
          if (a.before && !(Number(l.created) < a.before)) continue;
          lines.push({ item: c, i: i, l: l });
        }
      });
      if (across) lines.sort(function (x, y) { return Number(y.l.created) - Number(x.l.created); });
      return lines.map(function (x) {
        const l = x.l;
        const label = { by: l.by, key: String(l.key || ''), created: Number(l.created), text: l.text };
        if (scope) label.item = x.item;
        return { key: across ? x.item + '#' + x.i : String(x.i), label: label, probability: lineProbability(text, l) };
      });
    },
  }),
  'goal.add': {
    handler: function (a, caller) {
      const w = writerOf(caller);
      const title = String(a.title || '').trim();
      if (!title) throw refusedWhy('bad-request', 'a goal needs a title');
      const args = { title: title, by: w.by, key: w.key };
      const r = write('goal.add', args, function (st) {
        if (w.by !== 'andy' && !(st.goalGrant > 0)) throw refusedWhy('not-granted', 'an agent creates a goal only while Andy\'s newest line says "add goal"; propose it to him instead');
        args.minted = nextGoalId(st);
      });
      return { id: args.minted, change: r.change };
    },
  },
  'item.add': {
    accepts: function (x) {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
      return Object.keys(x).every(function (k) { return k === 'goal' || k === 'title' || k === 'blocks'; }) &&
        typeof x.goal === 'string' && typeof x.title === 'string' && (x.blocks === undefined || typeof x.blocks === 'string');
    },
    handler: function (a, caller) {
      const w = writerOf(caller);
      const gid = String(a.goal || '');
      const title = String(a.title || '').trim();
      if (!title) throw refusedWhy('bad-request', 'an item needs a title');
      if (fieldWhy('title', title)) throw refusedWhy('bad-request', fieldWhy('title', title));
      const args = { goal: gid, title: title, by: w.by, key: w.key };
      if (a.blocks !== undefined && String(a.blocks) && String(a.blocks) !== gid) args.blocks = String(a.blocks);
      const r = write('item.add', args, function (st) {
        if (!st.goals[gid] || !st.items[gid]) throw refused('no-such-item');
        if (args.blocks && !(st.items[args.blocks] && st.items[args.blocks].goalId === gid)) throw refusedWhy('no-such-item', args.blocks + ' is no item of ' + gid);
        if (w.by !== 'andy' && !(st.addGrant && st.addGrantGoal === gid)) throw refusedWhy('not-granted', 'an agent adds an item only while Andy\'s newest line, written in this goal, says "add item" (one) or "add items" (several); propose it to him instead');
        args.minted = nextItemId(st, gid);
      });
      return { id: args.minted, change: r.change };
    },
  },
  'box.write': {
    handler: function (a, caller) {
      const w = writerOf(caller);
      const boxBytes = Buffer.byteLength(JSON.stringify({ box: String(a.text), version: 0 }), 'utf8');
      if (boxBytes > ANSWER_ROOM) {
        const e = tooLarge(boxBytes, ANSWER_ROOM);
        e.extra.why = 'the box is ' + boxBytes + ' bytes, the limit is ' + ANSWER_ROOM + ': split the item into items';
        throw e;
      }
      if (/^OPEN(?:\b|:)/m.test(String(a.text))) throw refusedWhy('bad-request', 'a line starting OPEN is not box text: an open point is a Q check');
      const s = write('box.write', Object.assign({}, a, { by: w.by, key: w.key }), function (st, it) {
        if (a.version !== it.version) throw refused('box-moved');
      });
      return { change: s.change, version: s.items[a.id].version };
    },
  },
  'check.add': {
    handler: function (a, caller) {
      const w = writerOf(caller);
      if (['C', 'T', 'G', 'Q'].indexOf(a.kind) === -1) throw refusedWhy('bad-request', 'a check is C, T, G or Q');
      if (a.kind === 'Q' && qWhy(a.words)) throw refusedWhy('bad-request', qWhy(a.words));
      return { change: write('check.add', Object.assign({}, a, { by: w.by, key: w.key }), function (st, it) {
        if (a.kind !== 'Q') return;
        const mine = it.checks.filter(function (c) {
          return c.kind === 'Q' && c.state === 'open' && (w.key ? placerOf(st, c) === w.key : c.placedBy === w.by);
        })[0];
        if (mine) throw refusedWhy('bad-request', 'one open red Q per agent per item: ' + mine.number + ' of yours is still open on ' + it.id + '; it must be answered or cleared first');
      }).change };
    },
  },
  'check.set': {
    handler: function (a, caller) {
      const w = writerOf(caller);
      if (['open', 'passed', 'failed', 'granted', 'answered'].indexOf(a.state) === -1) throw refusedWhy('bad-request', 'a check is open, passed, failed, granted or answered');
      if (a.state === 'granted') ownerOnly(caller);
      return { change: write('check.set', Object.assign({}, a, { by: w.by, key: w.key }), function (st, it) {
        if (a.check === 'all') {
          if (a.state !== 'granted') throw refusedWhy('bad-request', 'check all is for granted only');
          if (!it.checks.some(function (x) { return x.kind === 'G' && x.state === 'open'; })) throw refusedWhy('bad-request', 'no open grant on ' + it.id);
          return;
        }
        const c = it.checks.filter(function (x) { return x.number === a.check; })[0];
        if (!c) throw refused('no-row');
        if ((a.state === 'granted' && c.kind !== 'G') || (a.state === 'answered' && c.kind !== 'Q')) throw refusedWhy('bad-request', a.check + ' is a ' + c.kind + ' check: ' + a.state + ' is for ' + (a.state === 'granted' ? 'a G' : 'a Q') + ' check');
      }).change };
    },
  },
  'chat.add': { handler: chatAdd },
  'chat.reply': {
    handler: function (a, caller) {
      const h = a.answer.head;
      if ((h.tokensIn === undefined) !== (h.tokensOut === undefined)) throw refusedWhy('bad-request', 'chat.reply: tokensIn and tokensOut are both given or both left out');
      const words = h.mode === 'not answered' || !a.answer.answer ? 'Not answered: ' + String(h.why || '') : String(a.answer.answer.text);
      const from = 'from: ' + [h.job, h.model || '?', h.provider || '?'].join('/').replace(/\s+/g, ' ');
      const text = from + '\n\n' + words;
      const bad = spirit.checkArgs('chat.reply', { text: 'spirit/type/string/paragraph/script.js' }, { text: text });
      if (bad) throw refusedWhy('bad-request', 'chat.reply: the line ' + String(bad.message).replace(/^chat\.reply: /, ''));
      return chatAdd({ id: a.id, text: text }, caller);
    },
  },
  'item.rename': { handler: function (a, caller) { ownerOnly(caller); const w = writerOf(caller); return { change: write('item.rename', Object.assign({}, a, { by: w.by, key: w.key })).change }; } },
  'item.delete': {
    handler: function (a, caller) {
      ownerOnly(caller);
      const w = writerOf(caller);
      return { change: write('item.delete', Object.assign({}, a, { by: w.by, key: w.key }), function (st, it) {
        if (buttons(st, it).indexOf('delete') === -1) throw refused('not-offered');
      }).change };
    },
  },
  'item.status': {
    accepts: function (x) {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
      return Object.keys(x).every(function (k) { return ['id', 'word', 'tone'].indexOf(k) !== -1; }) &&
        typeof x.id === 'string' && typeof x.word === 'string' && (x.tone === undefined || x.tone === '' || x.tone === 'test' || x.tone === 'code');
    },
    handler: function (a, caller) { const w = writerOf(caller); return { change: write('item.status', Object.assign({}, a, { by: w.by, key: w.key })).change }; } },
  'press.go': pressVerb('go'),
  'press.go.all': pressVerb('go-all'),
  'press.done': pressVerb('done'),
  'press.reopen': pressVerb('reopen'),
  'press.close': pressVerb('close'),
  'press.bring.back': pressVerb('bring-back'),
  'press.abandon': pressVerb('abandon'),
  'press.start.design': pressVerb('start-design'),
  'press.end.design': pressVerb('end-design'),
  'press.design.complete': pressVerb('design-complete'),
  'press.make.current': pressVerb('make-current'),
},

{ publisher: { bootstrap: function () { return deskBootstrap(); } }, codes: {
  'box-moved': { status: 409, text: 'the box has changed since that version' },
  'not-offered': { status: 409, text: 'that press is not offered for this item now' },
  'no-such-item': { status: 404, text: 'no such item' },
} });

function pressCheck(a) {
  return function (st, it) {
    const offered = buttons(st, it);
    if ((a.what === 'go' || a.what === 'go-all' || a.what === 'close' || a.what === 'reopen' || a.what === 'make-current') && offered.indexOf(a.what) === -1) throw notOffered(whyNotOffered(st, it, a.what, offered));
    if (a.what === 'bring-back' && !it.closed) throw notOffered(it.id + ' is not closed, so there is nothing to bring back');
    const gOf = st.goals[it.goal ? it.id : it.goalId];
    const members = gOf ? gOf.members : [];
    const red = a.what === 'end-design' && !it.goal ? notGreen(st, [it.id])
      : (a.what === 'end-design' || a.what === 'go-all') ? notGreen(st, members.concat(it.goal ? [it.id] : [])) : [];
    if (red.length) throw notOffered(red.map(function (id) { return id + ' ' + redWhy(st.items[id]); }).join('; '));
    if (a.what === 'go' && redWhy(it)) throw notOffered(it.id + ' ' + redWhy(it));
  };
}

if (S.current) setImmediate(function () { pushGoalWhole(S.current); });
