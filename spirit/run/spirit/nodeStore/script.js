'use strict';
(function () {


const spiritTime = spirit.requireScript('spirit/time/script.js');
const fs = require('fs');
const path = require('path');

let sqlite = null;
let noSqlite = null;
try { sqlite = require('node:sqlite'); } catch (e) { noSqlite = e; }

function driver() {
  if (!sqlite) throw noSqlite;
  return sqlite;
}

const open_ = new Map();

function dbPath(rootDir) {
  return path.join(rootDir, 'spirit', 'state', 'node.db');
}

const TRAFFIC_TYPES = {
  at: 'int', dir: 'text', kind: 'text', peer: 'text', relay: 'text', hash: 'text', outcome: 'text',
  status: 'int', code: 'text', ms: 'int', payload: 'text', bytes: 'int',
  event: 'text', label: 'text', invite: 'text', key: 'text', why: 'text', owner: 'bool',
  revoked: 'int', invitesRevoked: 'int', expiresAt: 'int', cause: 'text', mark: 'text',
};
const TRAFFIC_COLUMNS = Object.keys(TRAFFIC_TYPES);
const SQL_TYPE = { text: 'TEXT', int: 'INTEGER', bool: 'INTEGER' };
function trafficFits(type, v) {
  if (type === 'text') return typeof v === 'string';
  if (type === 'int') return typeof v === 'number' && isFinite(v);
  return typeof v === 'boolean';
}

function available() {
  try { driver(); return true; }
  catch (e) { return false; }
}

const MAX_DB_BYTES = 16 * 1024 * 1024;
const SHED_CHUNK = 256;
const MAX_NEVER_SHED = 20000;
const WAL_PAGES = 256;
const WAL_BYTES = 1024 * 1024;
const BACKLOG_MS = 24 * 60 * 60 * 1000;
const CONTACT_FLAGS = ['keep', 'mine', 'relay', 'ignored', 'blocked', 'seated', 'faceable', 'member'];
const SQL = {
  contactGet: 'SELECT * FROM contact WHERE publicKey = ?',
  granted: 'SELECT 1 FROM grants WHERE peer_id = ? LIMIT 1',
  memberGet: 'SELECT * FROM contact WHERE publicKey = ? AND member = 1',
  memberByLabel: 'SELECT * FROM contact WHERE trim(label) = ? AND member = 1 LIMIT ?',
  memberCount: 'SELECT COUNT(*) AS n FROM contact WHERE member = 1',
  inviteAll: 'SELECT * FROM invites ORDER BY expiresAt',
  trafficSince: 'SELECT * FROM traffic WHERE at >= ? ORDER BY seq',
};

function row(r) {
  if (!r) return null;
  const out = {
    publicKey: r.publicKey, label: r.label, labelRank: r.labelRank, labelAt: r.labelAt,
    present: r.present < 0 ? null : !!r.present,
    myLabel: r.myLabel || '', card: r.card || '', face: r.face || '', firstSeen: r.firstSeen, lastSeen: r.lastSeen,
    url: r.url || '',
  };
  CONTACT_FLAGS.forEach(function (f) { out[f] = !!r[f]; });
  return out;
}
function member(r) {
  if (!r) return null;
  return {
    publicKey: r.publicKey, publicLabel: r.label || '', claimedAt: Number(r.claimedAt) || 0, card: r.card || '',
    faceName: r.face || '', faceEmail: r.faceEmail || '', email: r.email || '', emailVerified: !!r.emailVerified,
  };
}
function invite(r) { return r ? { token: r.token, label: r.label, expiresAt: Number(r.expiresAt) || 0, invitedBy: r.invitedBy } : null; }
function trafficRow(r) {
  const out = {};
  TRAFFIC_COLUMNS.forEach(function (c) {
    if (r[c] === null || r[c] === undefined) return;
    out[c] = TRAFFIC_TYPES[c] === 'bool' ? r[c] === 1 : TRAFFIC_TYPES[c] === 'int' ? Number(r[c]) : r[c];
  });
  if (r.extra) {
    try {
      const x = JSON.parse(r.extra);
      Object.keys(x).forEach(function (k) { out[k] = x[k]; });
    } catch (e) {  }
  }
  return out;
}

function keyedTable(db, name, columns) {
  const quoted = function (c) { return '"' + c + '"'; };
  const get = db.prepare('SELECT * FROM ' + name + ' WHERE id = ?');
  const all = db.prepare('SELECT * FROM ' + name + ' ORDER BY label, id');
  const del = db.prepare('DELETE FROM ' + name + ' WHERE id = ?');
  const put = function (row) {
    const named = columns.filter(function (c) { return row[c] !== undefined; });
    const st = db.prepare('INSERT INTO ' + name + ' (id, ' + named.map(quoted).join(', ') + ') VALUES (?, ' + named.map(function () { return '?'; }).join(', ') + ')');
    st.run.apply(st, [row.id].concat(named.map(function (c) { return row[c]; })));
  };
  return {
    get: function (id) { return get.get(String(id)) || null; },
    all: function () { return all.all(); },
    add: function (row) { put(row); return get.get(row.id); },
    set: function (id, changes) {
      const named = columns.filter(function (c) { return changes[c] !== undefined; });
      if (named.length) { const st = db.prepare('UPDATE ' + name + ' SET ' + named.map(function (c) { return quoted(c) + ' = ?'; }).join(', ') + ' WHERE id = ?'); st.run.apply(st, named.map(function (c) { return changes[c]; }).concat([String(id)])); }
      return get.get(String(id));
    },
    del: function (id) { return del.run(String(id)).changes > 0; },
  };
}

function open(rootDir, opts) {
  const key = path.resolve(rootDir);
  if (open_.has(key)) return open_.get(key);

  fs.mkdirSync(path.join(rootDir, 'spirit', 'state'), { recursive: true });
  const db = new (driver().DatabaseSync)(dbPath(rootDir));
  db.exec('PRAGMA busy_timeout = 100');
  db.exec('PRAGMA auto_vacuum = INCREMENTAL');
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA synchronous = NORMAL');
  db.exec('PRAGMA wal_autocheckpoint = ' + WAL_PAGES);
  db.exec('PRAGMA journal_size_limit = ' + WAL_BYTES);
  db.exec('PRAGMA secure_delete = ON');


  const GRANT_NAME = "COALESCE(NULLIF(s.myLabel, ''), s.label, '')";
  const CONTACT_COLUMNS = [
    ['label', "TEXT NOT NULL DEFAULT ''"], ['labelRank', 'INTEGER NOT NULL DEFAULT 4'], ['labelAt', 'INTEGER NOT NULL DEFAULT 0'],
    ['present', 'INTEGER NOT NULL DEFAULT -1'], ['myLabel', "TEXT NOT NULL DEFAULT ''"], ['card', "TEXT NOT NULL DEFAULT ''"],
    ['face', "TEXT NOT NULL DEFAULT ''"], ['firstSeen', 'INTEGER NOT NULL DEFAULT 0'], ['lastSeen', 'INTEGER NOT NULL DEFAULT 0'],
    ['url', "TEXT NOT NULL DEFAULT ''"],
    ['claimedAt', 'INTEGER NOT NULL DEFAULT 0'], ['faceEmail', "TEXT NOT NULL DEFAULT ''"], ['email', "TEXT NOT NULL DEFAULT ''"],
    ['emailVerified', 'INTEGER NOT NULL DEFAULT 0'], ['faceLogins', "TEXT NOT NULL DEFAULT '[]'"],
  ].concat(CONTACT_FLAGS.map(function (f) { return [f, 'INTEGER NOT NULL DEFAULT 0']; }));
  db.exec('CREATE TABLE IF NOT EXISTS contact (publicKey TEXT PRIMARY KEY, ' + CONTACT_COLUMNS.map(function (c) { return c[0] + ' ' + c[1]; }).join(', ') + ')');
  const contactHas = db.prepare('PRAGMA table_info(contact)').all().map(function (c) { return c.name; });
  CONTACT_COLUMNS.forEach(function (c) { if (contactHas.indexOf(c[0]) === -1) db.exec('ALTER TABLE contact ADD COLUMN ' + c[0] + ' ' + c[1]); });
  db.exec("CREATE INDEX IF NOT EXISTS contact_url ON contact (url) WHERE url <> ''");
  db.exec(CONTACT_FLAGS.map(function (f) {
    return 'CREATE INDEX IF NOT EXISTS contact_' + f + ' ON contact (lastSeen) WHERE ' + f + ' = 1;';
  }).join('\n') + '\nCREATE INDEX IF NOT EXISTS contact_shed ON contact (lastSeen) WHERE keep = 0 AND mine = 0 AND member = 0;');


  db.exec(`
    CREATE TABLE IF NOT EXISTS queue (
      hash      TEXT    PRIMARY KEY,
      seq       INTEGER NOT NULL,
      relayUrl  TEXT    NOT NULL DEFAULT '',
      toKey     TEXT    NOT NULL DEFAULT '',
      kind      TEXT    NOT NULL DEFAULT '',
      body      TEXT    NOT NULL,
      bytes     INTEGER NOT NULL DEFAULT 0,
      attempts  INTEGER NOT NULL DEFAULT 0,
      atWall    INTEGER NOT NULL DEFAULT 0,
      untilWall INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS queue_order ON queue (seq);
    CREATE TABLE IF NOT EXISTS queue_backoff (
      relayUrl  TEXT    NOT NULL,
      toKey     TEXT    NOT NULL,
      untilWall INTEGER NOT NULL DEFAULT 0,
      lastWait  INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (relayUrl, toKey)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS replay (
      hash TEXT PRIMARY KEY,
      at   INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS replay_at ON replay (at);
  `);

  (function dropTextTrafficLog() {
    const at = db.prepare('PRAGMA table_info(traffic)').all().filter(function (c) { return c.name === 'at'; })[0];
    if (at && String(at.type).toUpperCase() === 'TEXT') db.exec('DROP TABLE traffic');
  }());
  db.exec(`
    CREATE TABLE IF NOT EXISTS traffic (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      ${TRAFFIC_COLUMNS.map(function (c) { return '"' + c + '" ' + SQL_TYPE[TRAFFIC_TYPES[c]]; }).join(',\n      ')},
      extra TEXT
    );
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS traffic_hash ON traffic (hash) WHERE hash <> '';
    CREATE INDEX IF NOT EXISTS traffic_owner_at ON traffic (at) WHERE kind = 'owner';
    CREATE INDEX IF NOT EXISTS traffic_delivered_at ON traffic (at) WHERE dir = 'in' AND outcome = 'delivered';
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS grants (
      peer_id TEXT NOT NULL,
      path    TEXT NOT NULL,
      PRIMARY KEY (peer_id, path)
    );
  `);
  if (db.prepare("SELECT 1 FROM pragma_table_info('bundle') WHERE name = 'id'").get()) db.exec('DROP TABLE bundle; DROP TABLE IF EXISTS branch;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS bundle (
      owner TEXT NOT NULL,
      label TEXT NOT NULL,
      PRIMARY KEY (owner, label)
    );
    CREATE TABLE IF NOT EXISTS entry (
      owner TEXT NOT NULL,
      label TEXT NOT NULL,
      path  TEXT NOT NULL,
      PRIMARY KEY (owner, label, path)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS provider (
      id         TEXT PRIMARY KEY,
      icon       TEXT NOT NULL,
      label      TEXT NOT NULL,
      url        TEXT NOT NULL,
      plugin     TEXT NOT NULL DEFAULT '',
      secrets    TEXT NOT NULL DEFAULT '{}',
      unusable   INTEGER NOT NULL DEFAULT 0,
      refuseMultipleRequests INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS offer (
      id         TEXT PRIMARY KEY,
      api        TEXT NOT NULL,
      provider   TEXT NOT NULL,
      icon       TEXT NOT NULL,
      label      TEXT NOT NULL,
      "default"  INTEGER NOT NULL DEFAULT 0,
      settings   TEXT NOT NULL DEFAULT '{}'
    );
    CREATE UNIQUE INDEX IF NOT EXISTS offer_default ON offer (api) WHERE "default" = 1;
    CREATE INDEX IF NOT EXISTS offer_api ON offer (api);
    CREATE INDEX IF NOT EXISTS offer_provider ON offer (provider);
  `);
  if (db.prepare('PRAGMA table_info(provider)').all().every(function (c) { return c.name !== 'refuseMultipleRequests'; })) db.exec('ALTER TABLE provider ADD COLUMN refuseMultipleRequests INTEGER NOT NULL DEFAULT 0');
  ['provider', 'offer'].forEach(function (table) { if (db.prepare('PRAGMA table_info(' + table + ')').all().some(function (c) { return c.name === 'spentSince'; })) db.exec('ALTER TABLE ' + table + ' DROP COLUMN spentSince'); });

  db.exec(`
    CREATE TABLE IF NOT EXISTS invites (
      token     TEXT PRIMARY KEY,
      label     TEXT NOT NULL,
      expiresAt INTEGER NOT NULL,
      invitedBy TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS invites_label ON invites (label);
  `);
  db.exec('DROP INDEX IF EXISTS contact_label');
  db.exec('CREATE INDEX IF NOT EXISTS contact_label_trim ON contact (trim(label)) WHERE member = 1');

  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS contact_face ON contact (face) WHERE face <> ''");

  const q = {
    get: db.prepare(SQL.contactGet),
    byUrl: db.prepare("SELECT * FROM contact WHERE url = ? AND url <> ''"),
    byFace: db.prepare("SELECT * FROM contact WHERE face = ? AND face <> ''"),
    qPut: db.prepare(`INSERT INTO queue
      (hash, seq, relayUrl, toKey, kind, body, bytes, attempts, atWall, untilWall)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(hash) DO UPDATE SET attempts = excluded.attempts,
        untilWall = excluded.untilWall`),
    qAttempts: db.prepare('UPDATE queue SET attempts = ? WHERE hash = ?'),
    qDel: db.prepare('DELETE FROM queue WHERE hash = ?'),
    qAll: db.prepare('SELECT * FROM queue ORDER BY seq ASC'),
    qMaxSeq: db.prepare('SELECT COALESCE(MAX(seq), 0) AS n FROM queue'),
    rSeen: db.prepare('SELECT at FROM replay WHERE hash = ?'),
    rPut: db.prepare('INSERT OR IGNORE INTO replay (hash, at) VALUES (?, ?)'),
    rSweep: db.prepare('DELETE FROM replay WHERE at < ?'),
    rCount: db.prepare('SELECT COUNT(*) AS n FROM replay'),
    bPut: db.prepare(`INSERT INTO queue_backoff (relayUrl, toKey, untilWall, lastWait)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(relayUrl, toKey) DO UPDATE SET untilWall = excluded.untilWall,
        lastWait = excluded.lastWait`),
    bDel: db.prepare('DELETE FROM queue_backoff WHERE relayUrl = ? AND toKey = ?'),
    bAll: db.prepare('SELECT * FROM queue_backoff'),
    bExpired: db.prepare('DELETE FROM queue_backoff WHERE untilWall <= ?'),
    aHas: db.prepare('SELECT 1 FROM grants WHERE peer_id = ? AND path = ?'),
    aPaths: db.prepare('SELECT path FROM grants WHERE peer_id = ? ORDER BY path'),
    aAll: db.prepare(`SELECT g.peer_id AS key, ${GRANT_NAME} AS label, g.path AS path FROM grants g
      LEFT JOIN contact s ON s.publicKey = g.peer_id ORDER BY label, g.path`),
    aKnownPath: db.prepare('SELECT 1 FROM grants WHERE path = ? LIMIT 1'),
    aGranted: db.prepare(SQL.granted),
    aGrantPut: db.prepare('INSERT INTO grants (peer_id, path) VALUES (?, ?)'),
    aGrantDel: db.prepare('DELETE FROM grants WHERE peer_id = ? AND path = ?'),
    bundleGet: db.prepare('SELECT owner, label FROM bundle WHERE owner = ? AND label = ?'),
    bundleAll: db.prepare('SELECT owner, label FROM bundle ORDER BY label, owner'),
    bundlePut: db.prepare('INSERT INTO bundle (owner, label) VALUES (?, ?)'),
    bundleDel: db.prepare('DELETE FROM bundle WHERE owner = ? AND label = ?'),
    entryGet: db.prepare('SELECT owner, label, path FROM entry WHERE owner = ? AND label = ? AND path = ?'),
    entryAll: db.prepare('SELECT owner, label, path FROM entry ORDER BY owner, label, path'),
    entryPut: db.prepare('INSERT INTO entry (owner, label, path) VALUES (?, ?, ?)'),
    entryDel: db.prepare('DELETE FROM entry WHERE owner = ? AND label = ? AND path = ?'),
    entryDelOf: db.prepare('DELETE FROM entry WHERE owner = ? AND label = ?'),
    put: db.prepare(`INSERT INTO contact (publicKey, label, labelRank, labelAt, present, firstSeen, lastSeen, relay)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(publicKey) DO UPDATE SET
        label     = CASE WHEN excluded.label <> '' AND excluded.labelRank <= contact.labelRank
                         THEN excluded.label ELSE contact.label END,
        labelRank = CASE WHEN excluded.label <> '' AND excluded.labelRank <= contact.labelRank
                         THEN excluded.labelRank ELSE contact.labelRank END,
        labelAt   = CASE WHEN excluded.label <> '' AND excluded.labelRank <= contact.labelRank
                         THEN excluded.labelAt ELSE contact.labelAt END,
        present   = CASE WHEN excluded.present < 0 THEN contact.present ELSE excluded.present END,
        firstSeen = CASE WHEN contact.firstSeen = 0 THEN excluded.firstSeen ELSE contact.firstSeen END,
        lastSeen  = excluded.lastSeen,
        relay     = MAX(contact.relay, excluded.relay)`),
    make: db.prepare('INSERT OR IGNORE INTO contact (publicKey) VALUES (?)'),
    del: db.prepare('DELETE FROM contact WHERE publicKey = ?'),
    count: db.prepare('SELECT COUNT(*) AS n FROM contact'),
    shedCount: db.prepare('SELECT COUNT(*) AS n FROM contact WHERE keep = 0 AND mine = 0 AND member = 0'),
    overflow: db.prepare(`DELETE FROM contact WHERE publicKey IN (
      SELECT publicKey FROM contact WHERE keep = 0 AND mine = 0 AND member = 0
      ORDER BY CASE WHEN ignored = 1 OR blocked = 1 THEN 1 ELSE 0 END ASC, lastSeen ASC
      LIMIT ?)`),
    listed: db.prepare('SELECT * FROM contact WHERE keep = 1 UNION SELECT * FROM contact WHERE mine = 1 UNION SELECT * FROM contact WHERE member = 1'),
    clear: db.prepare('DELETE FROM contact'),
    pages: db.prepare('PRAGMA page_count'),
    pageSize: db.prepare('PRAGMA page_size'),
    cacheBytes: db.prepare(`SELECT COALESCE(SUM(pgsize), 0) AS n FROM dbstat
      WHERE name IN (SELECT name FROM sqlite_schema WHERE tbl_name = 'contact')`),
  };
  const mq = {
    neverShed: db.prepare('SELECT COUNT(*) AS n FROM contact WHERE keep = 1 OR mine = 1 OR member = 1'),
    isNeverShed: db.prepare('SELECT 1 FROM contact WHERE publicKey = ? AND (keep = 1 OR mine = 1 OR member = 1)'),
    get: db.prepare(SQL.memberGet),
    byLabel: db.prepare(SQL.memberByLabel),
    count: db.prepare(SQL.memberCount),
    all: db.prepare('SELECT * FROM contact WHERE member = 1 ORDER BY claimedAt'),
    seat: db.prepare(`UPDATE contact SET member = 1, label = ?, claimedAt = CASE WHEN ? > 0 THEN ? ELSE claimedAt END,
      card = CASE WHEN ? = '' THEN card ELSE ? END WHERE publicKey = ?`),
    unseat: db.prepare(`UPDATE contact SET member = 0, claimedAt = 0, face = '', faceEmail = '', email = '', emailVerified = 0,
      faceLogins = '[]' WHERE publicKey = ? AND member = 1`),
    dropUnkept: db.prepare('DELETE FROM contact WHERE publicKey = ? AND keep = 0 AND mine = 0 AND member = 0'),
    byFace: db.prepare('SELECT * FROM contact WHERE face = ? AND member = 1 LIMIT 1'),
    setFace: db.prepare('UPDATE contact SET face = ?, faceEmail = ? WHERE publicKey = ? AND member = 1'),
    setEmail: db.prepare('UPDATE contact SET email = ?, emailVerified = 1 WHERE publicKey = ? AND member = 1'),
    loginsGet: db.prepare('SELECT faceLogins FROM contact WHERE publicKey = ? AND member = 1'),
    loginsSet: db.prepare('UPDATE contact SET faceLogins = ? WHERE publicKey = ? AND member = 1'),
    loginsBy: db.prepare('SELECT * FROM contact WHERE member = 1 AND instr(faceLogins, ?) > 0 LIMIT 1'),
    inviteAll: db.prepare(SQL.inviteAll),
    inviteGet: db.prepare('SELECT * FROM invites WHERE token = ?'),
    inviteByLabel: db.prepare('SELECT * FROM invites WHERE label = ?'),
    invitePut: db.prepare('INSERT INTO invites (token, label, expiresAt, invitedBy) VALUES (?, ?, ?, ?)'),
    inviteDel: db.prepare('DELETE FROM invites WHERE token = ?'),
    inviteDelLabel: db.prepare('DELETE FROM invites WHERE label = ?'),
    inviteSweep: db.prepare('DELETE FROM invites WHERE expiresAt < ?'),
  };
  let capNeverShed = opts && Number(opts.maxNeverShed) > 0 ? Number(opts.maxNeverShed) : MAX_NEVER_SHED;
  let capWords = 'memory is full of the people you added';
  function roomForNeverShed(key) {
    if (mq.isNeverShed.get(key)) return;
    if (mq.neverShed.get().n >= capNeverShed) throw Object.assign(new Error('the never-shed rows are at their cap of ' + capNeverShed), { code: 'contact-full' });
  }
  const byFlag = {};
  CONTACT_FLAGS.forEach(function (f) {
    byFlag[f] = db.prepare('SELECT * FROM contact WHERE ' + f + ' = 1 ORDER BY lastSeen DESC');
  });
  const SET_TEXT = ['myLabel', 'card', 'face', 'url'];

  const listeners = [];
  function changed(publicKey, before) {
    if (!listeners.length) return;
    const after = q.get.get(publicKey);
    if (JSON.stringify(after || null) === JSON.stringify(before || null)) return;
    const shown = after ? row(after) : { publicKey: publicKey, gone: true };
    listeners.slice().forEach(function (fn) { try { fn(shown); } catch (e) {  } });
  }
  function writing(publicKey, fn) {
    const before = listeners.length ? q.get.get(publicKey) : null;
    const out = fn();
    changed(publicKey, before);
    return out;
  }

  const tq = {
    add: db.prepare('INSERT INTO traffic (' + TRAFFIC_COLUMNS.map(function (c) { return '"' + c + '"'; }).join(', ') +
      ', extra) VALUES (' + TRAFFIC_COLUMNS.map(function () { return '?'; }).join(', ') + ', ?)'),
    all: db.prepare('SELECT * FROM traffic ORDER BY seq'),
    count: db.prepare('SELECT COUNT(*) AS n FROM traffic'),
    byHash: db.prepare("SELECT * FROM traffic WHERE hash = ? AND hash <> '' ORDER BY seq"),
    arrivals: db.prepare("SELECT * FROM traffic WHERE dir = 'in' AND outcome = 'delivered' AND at > ? ORDER BY at LIMIT ?"),
    untaken: db.prepare("SELECT t.* FROM traffic t WHERE t.dir = 'in' AND t.outcome = 'delivered' AND t.at > ? AND NOT EXISTS " +
      "(SELECT 1 FROM traffic m WHERE m.hash = t.hash AND m.hash <> '' AND m.mark = 'taken') ORDER BY t.at"),
    shed: db.prepare('DELETE FROM traffic WHERE seq IN (SELECT seq FROM traffic WHERE seq < ? ORDER BY seq LIMIT ?)'),
    lastAt: db.prepare('SELECT MAX(at) AS at FROM traffic'),
    bytes: db.prepare(`SELECT COALESCE(SUM(pgsize), 0) AS n FROM dbstat
      WHERE name IN (SELECT name FROM sqlite_schema WHERE tbl_name = 'traffic')`),
  };

  function walBytes() { try { return fs.statSync(dbPath(rootDir) + '-wal').size; } catch (e) { return 0; } }
  function fileBytes() { return q.pages.get().page_count * q.pageSize.get().page_size + walBytes(); }
  function foldIn() { try { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); } catch (e) {  } }
  function shedToCap(newest) {
    if (fileBytes() <= MAX_DB_BYTES) return;
    foldIn();
    if (fileBytes() <= MAX_DB_BYTES) return;
    if (q.rSweep.run(Date.now() - BACKLOG_MS).changes) db.exec('PRAGMA incremental_vacuum');
    foldIn();
    for (let pass = 0; pass < 64 && fileBytes() > MAX_DB_BYTES; pass += 1) {
      if (!tq.shed.run(Number(newest) || 0, SHED_CHUNK).changes) break;
      db.exec('PRAGMA incremental_vacuum');
      foldIn();
    }
  }

  const store = {
    path: dbPath(rootDir),
    fileBytes: fileBytes,

    traffic: {
      add: function (row) {
        const extra = {};
        Object.keys(row || {}).forEach(function (k) {
          if (!TRAFFIC_TYPES[k] || !trafficFits(TRAFFIC_TYPES[k], row[k])) extra[k] = row[k];
        });
        const vals = TRAFFIC_COLUMNS.map(function (c) {
          const v = row ? row[c] : undefined;
          if (v === undefined || !trafficFits(TRAFFIC_TYPES[c], v)) return null;
          return TRAFFIC_TYPES[c] === 'bool' ? (v ? 1 : 0) : v;
        });
        vals.push(Object.keys(extra).length ? JSON.stringify(extra) : null);
        const seq = Number(tq.add.run.apply(tq.add, vals).lastInsertRowid);
        shedToCap(seq);
        return seq;
      },
      all: function () { return tq.all.all().map(trafficRow); },
      byHash: function (hash) { return tq.byHash.all(String(hash || '')).map(trafficRow); },
      arrivals: function (since, limit) { return tq.arrivals.all(Number(since) || 0, Number(limit) || 200).map(trafficRow); },
      untaken: function () { return tq.untaken.all(Date.now() - BACKLOG_MS).map(trafficRow); },
      lastAt: function () { const r = tq.lastAt.get(); return Number(r && r.at) || 0; },
      count: function () { return tq.count.get().n; },
      bytes: function () { return tq.bytes.get().n; },
    },

    CONTACT_FLAGS: CONTACT_FLAGS,
    contact: {
      get: function (publicKey) { return row(q.get.get(String(publicKey || ''))); },
      put: function (publicKey, what) {
        const w = what || {};
        const key = String(publicKey || '');
        const present = w.present === true ? 1 : (w.present === false ? 0 : -1);
        const when = Number(w.seen || 0);
        writing(key, function () {
          q.put.run(key, String(w.label || ''), Number(w.labelRank || 4), Number(w.labelAt || w.seen || 0),
            present, when, when, w.relay === true ? 1 : 0);
        });
        return row(q.get.get(key));
      },
      set: function (publicKey, fields) {
        const key = String(publicKey || '').trim();
        const f = fields || {};
        if (!key) return null;
        const cols = [];
        const vals = [];
        CONTACT_FLAGS.forEach(function (k) { if (typeof f[k] === 'boolean') { cols.push(k + ' = ?'); vals.push(f[k] ? 1 : 0); } });
        SET_TEXT.forEach(function (k) { if (typeof f[k] === 'string') { cols.push(k + ' = ?'); vals.push(f[k]); } });
        if (typeof f.firstSeen === 'number' && f.firstSeen > 0) { cols.push('firstSeen = CASE WHEN firstSeen = 0 THEN ? ELSE firstSeen END'); vals.push(f.firstSeen); }
        if (f.keep === true || f.mine === true || f.member === true) roomForNeverShed(key);
        writing(key, function () {
          q.make.run(key);
          if (cols.length) db.prepare('UPDATE contact SET ' + cols.join(', ') + ' WHERE publicKey = ?').run(...vals, key);
        });
        return row(q.get.get(key));
      },
      flagged: function (flag) {
        return byFlag[flag] ? byFlag[flag].all().map(row) : [];
      },
      listed: function () { return q.listed.all().map(row); },
      byUrl: function (url) { return row(q.byUrl.get(String(url || ''))); },
      byFace: function (name) { return row(q.byFace.get(String(name || ''))); },
      forget: function (publicKey) {
        const key = String(publicKey || '');
        const gone = writing(key, function () { return q.del.run(key).changes > 0; });
        if (gone) foldIn();
        return gone;
      },
      size: function () { return q.count.get().n; },
      onChange: function (fn) {
        if (typeof fn !== 'function') return function () {};
        listeners.push(fn);
        return function () { const i = listeners.indexOf(fn); if (i !== -1) listeners.splice(i, 1); };
      },
      sheddable: function () { return q.shedCount.get().n; },
      bytes: function () { return q.cacheBytes.get().n; },
      fileBytes: function () { return q.pages.get().page_count * q.pageSize.get().page_size; },
      sweepToBytes: function (maxBytes) {
        const cap = Number(maxBytes);
        if (!(cap > 0) || store.contact.bytes() <= cap) return 0;
        let gone = 0;
        for (let pass = 0; pass < 64; pass += 1) {
          const left = q.shedCount.get().n;
          if (!left || store.contact.bytes() <= cap) break;
          gone += q.overflow.run(Math.max(1, Math.ceil(left / 8))).changes;
          db.exec('PRAGMA incremental_vacuum');
        }
        if (gone) foldIn();
        return gone;
      },
      clear: function () {
        const gone = q.clear.run().changes;
        if (gone) { db.exec('PRAGMA incremental_vacuum'); foldIn(); }
        return gone;
      },
    },

    replay: {
      WINDOW_MS: 24 * 60 * 60 * 1000,
      SKEW_MS: 60 * 60 * 1000,

      ms: function (at) {
        return typeof at === 'number' && at > 0 ? at : 0;
      },
      seen: function (hash, at, now) {
        const key = String(hash || '');
        const when = this.ms(at);
        const n = now == null ? Date.now() : now;
        if (!key) return 'old';
        if (when > n + this.SKEW_MS) return 'ahead';
        if (when < n - this.WINDOW_MS) return 'old';
        return q.rSeen.get(key) ? 'again' : 'new';
      },
      remember: function (hash, at) {
        q.rPut.run(String(hash || ''), this.ms(at));
      },
      sweep: function (now) {
        const n = now == null ? Date.now() : now;
        return q.rSweep.run(n - this.WINDOW_MS).changes;
      },
      count: function () { return q.rCount.get().n; },
      rebuild: function (rows) {
        const self = this;
        let n = 0;
        (Array.isArray(rows) ? rows : []).forEach(function (r) {
          if (!r || !r.hash) return;
          q.rPut.run(String(r.hash), self.ms(r.at));
          n += 1;
        });
        return n;
      },
    },

    queue: {
      put: function (row) {
        const seq = row.seq || (q.qMaxSeq.get().n + 1);
        q.qPut.run(String(row.hash), seq, String(row.relayUrl || ''), String(row.toKey || ''),
          String(row.kind || ''), String(row.body || ''), Number(row.bytes) || 0,
          Number(row.attempts) || 0, Number(row.atWall) || 0, Number(row.untilWall) || 0);
        return seq;
      },
      attempts: function (hash, n) { q.qAttempts.run(Number(n) || 0, String(hash)); },
      del: function (hash) { return q.qDel.run(String(hash)).changes > 0; },
      all: function () { return q.qAll.all(); },
    },
    backoff: {
      put: function (relayUrl, toKey, untilWall, lastWait) {
        q.bPut.run(String(relayUrl), String(toKey), Number(untilWall) || 0, Number(lastWait) || 0);
      },
      del: function (relayUrl, toKey) { q.bDel.run(String(relayUrl), String(toKey)); },
      all: function (nowWall) {
        if (nowWall) q.bExpired.run(Number(nowWall));
        return q.bAll.all();
      },
    },

    auth: {
      has: function (key, p) { return !!q.aHas.get(String(key), String(p)); },
      paths: function (key) { return q.aPaths.all(String(key)).map(function (r) { return r.path; }); },
      all: function () { return q.aAll.iterate(); },
      knownPath: function (p) { return !!q.aKnownPath.get(String(p)); },
      label: function (key) {
        if (!q.aGranted.get(String(key))) return null;
        const r = row(q.get.get(String(key)));
        return r ? (r.myLabel || r.label || '') : '';
      },
      grant: function (key, p, label) {
        store.transaction(function () {
          q.aGrantPut.run(String(key), String(p));
          const was = row(q.get.get(String(key)));
          if (label && !(was && was.myLabel)) store.contact.set(String(key), { myLabel: String(label) });
        });
      },
      revoke: function (key, p) { return q.aGrantDel.run(String(key), String(p)).changes > 0; },
    },

    bundles: {
      get: function (owner, label) { const r = q.bundleGet.get(String(owner), String(label)); return r ? { owner: r.owner, label: r.label } : null; },
      all: function () { return q.bundleAll.all().map(function (r) { return { owner: r.owner, label: r.label }; }); },
      add: function (owner, label) { q.bundlePut.run(String(owner), String(label)); return { owner: String(owner), label: String(label) }; },
      del: function (owner, label) {
        db.exec('BEGIN');
        try { q.entryDelOf.run(String(owner), String(label)); const gone = q.bundleDel.run(String(owner), String(label)).changes > 0; db.exec('COMMIT'); return gone; }
        catch (e) { db.exec('ROLLBACK'); throw e; }
      },
    },
    entries: {
      get: function (owner, label, p) { const r = q.entryGet.get(String(owner), String(label), String(p)); return r ? { owner: r.owner, label: r.label, path: r.path } : null; },
      all: function () { return q.entryAll.all().map(function (r) { return { owner: r.owner, label: r.label, path: r.path }; }); },
      add: function (owner, label, p) { q.entryPut.run(String(owner), String(label), String(p)); return { owner: String(owner), label: String(label), path: String(p) }; },
      del: function (owner, label, p) { return q.entryDel.run(String(owner), String(label), String(p)).changes > 0; },
    },

    providers: keyedTable(db, 'provider', ['icon', 'label', 'url', 'plugin', 'secrets', 'unusable', 'refuseMultipleRequests']),
    offers: keyedTable(db, 'offer', ['api', 'provider', 'icon', 'label', 'default', 'settings']),

    members: {
      get: function (publicKey) { return member(mq.get.get(String(publicKey || ''))); },
      byLabel: function (label, limit) { return mq.byLabel.all(String(label == null ? '' : label).trim(), limit || 2).map(member); },
      byKeys: function (keys) { return (keys || []).map(function (k) { return member(mq.get.get(String(k || ''))); }).filter(Boolean); },
      count: function () { return mq.count.get().n; },
      each: function (fn) { for (const r of mq.all.iterate()) { if (fn(member(r)) === false) break; } },
      put: function (m) {
        const key = String(m.publicKey);
        const card = String(m.card || '');
        roomForNeverShed(key);
        writing(key, function () {
          db.exec('SAVEPOINT seat');
          try {
            q.make.run(key);
            const at = Number(m.claimedAt) || 0;
            mq.seat.run(String(m.publicLabel || ''), at, at, card, card, key);
            db.exec('RELEASE seat');
          } catch (e) { db.exec('ROLLBACK TO seat'); db.exec('RELEASE seat'); throw e; }
        });
        return member(mq.get.get(key));
      },
      remove: function (publicKey) {
        const key = String(publicKey || '');
        const gone = writing(key, function () { const n = mq.unseat.run(key).changes > 0; mq.dropUnkept.run(key); return n; });
        if (gone) foldIn();
        return gone;
      },
      byFace: function (name) { return member(mq.byFace.get(String(name || ''))); },
      setFace: function (publicKey, name, email) {
        try { return mq.setFace.run(String(name || ''), String(email || ''), String(publicKey || '')).changes > 0; }
        catch (e) { if (/UNIQUE/i.test(String(e && e.message))) return false; throw e; }
      },
      setEmail: function (publicKey, email) { return mq.setEmail.run(String(email || ''), String(publicKey || '')).changes > 0; },
      faceLogins: function (publicKey) {
        const r = mq.loginsGet.get(String(publicKey || ''));
        try { const list = JSON.parse((r && r.faceLogins) || '[]'); return Array.isArray(list) ? list : []; } catch (e) { return []; }
      },
      setFaceLogins: function (publicKey, list) { return mq.loginsSet.run(JSON.stringify(Array.isArray(list) ? list : []), String(publicKey || '')).changes > 0; },
      byFaceLogin: function (hash) { const h = String(hash || ''); return h ? member(mq.loginsBy.get('"' + h + '"')) : null; },
      bytes: function () { return q.cacheBytes.get().n; },
    },
    invites: {
      all: function () { return mq.inviteAll.all().map(invite); },
      get: function (token) { return invite(mq.inviteGet.get(String(token || ''))); },
      byLabel: function (label) { return mq.inviteByLabel.all(String(label || '')).map(invite); },
      add: function (r) { mq.invitePut.run(String(r.token), String(r.label), Number(r.expiresAt) || 0, String(r.invitedBy || '')); return invite(mq.inviteGet.get(String(r.token))); },
      remove: function (token) { return mq.inviteDel.run(String(token || '')).changes > 0; },
      removeLabel: function (label) { return mq.inviteDelLabel.run(String(label || '')).changes; },
      sweepExpired: function (nowMs) { return mq.inviteSweep.run(Number(nowMs) || 0).changes; },
    },

    neverShedCount: function () { return mq.neverShed.get().n; },
    neverShedCap: function () { return capNeverShed; },
    setNeverShedCap: function (n, words) { if (Number(n) > 0) capNeverShed = Math.floor(Number(n)); if (typeof words === 'string' && words) capWords = words; return capNeverShed; },
    neverShedFullWords: function () { return capWords; },
    roomForNeverShed: function (publicKey) { const k = String(publicKey || ''); return !!mq.isNeverShed.get(k) || mq.neverShed.get().n < capNeverShed; },

    transaction: function (fn) {
      db.exec('BEGIN');
      try { const out = fn(); db.exec('COMMIT'); return out; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    },

    close: function () {
      try { db.close(); } catch (e) {  }
      open_.delete(key);
    },
  };

  open_.set(key, store);
  return store;
}

function read(rootDir) {
  const file = dbPath(rootDir);
  if (!fs.existsSync(file)) return null;
  const db = new (driver().DatabaseSync)(file, { readOnly: true });
  db.exec('PRAGMA busy_timeout = 100');
  const made = {};
  const st = function (name) { return made[name] || (made[name] = db.prepare(SQL[name])); };
  return {
    path: file,
    traffic: { since: function (at) { return st('trafficSince').all(Number(at) || 0).map(trafficRow); } },
    contact: { get: function (publicKey) { return row(st('contactGet').get(String(publicKey || ''))); } },
    auth: { granted: function (key) { return !!st('granted').get(String(key || '')); } },
    members: {
      get: function (publicKey) { return member(st('memberGet').get(String(publicKey || ''))); },
      byLabel: function (label, limit) { return st('memberByLabel').all(String(label == null ? '' : label).trim(), limit || 2).map(member); },
      count: function () { return st('memberCount').get().n; },
    },
    invites: { all: function () { return st('inviteAll').all().map(invite); } },
    close: function () { try { db.close(); } catch (e) {  } },
  };
}

function isDiscFailure(e) {
  const code = e && typeof e.errcode === 'number' ? (e.errcode & 0xff) : null;
  if (code === 13 || code === 8 || code === 10 || code === 14) return true;
  const said = String((e && e.message) || e);
  return /database or disk is full|readonly database|attempt to write|disk I\/O|unable to open database|no space|ENOSPC|EROFS|EACCES|EPERM/i.test(said);
}

module.exports = {
  open: open,
  read: read,
  isDiscFailure: isDiscFailure,
  MAX_DB_BYTES: MAX_DB_BYTES,
  MAX_NEVER_SHED: MAX_NEVER_SHED,
  available: available,
  dbPath: dbPath,
};
}());
