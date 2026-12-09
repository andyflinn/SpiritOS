'use strict';
require('../../../script.js');

const { generateIdentity } = spirit.requireScript('spirit/relayAuth/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');

const KEYSET = ['id', 'privateKey', 'sealPublicKey', 'sealPrivateKey'];
const PRIVATE = ['privateKey', 'sealPrivateKey'];
const COMMON = { icon: 'text?', label: 'name?' };
const SEARCH_ROOM = limits.ANSWER_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }

const JSON_RULE = 'spirit/type/string/json/script.js';
function parsed(text) { try { return JSON.parse(text || '[]'); } catch (e) { return []; } }
function numberDefault(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (!/^spirit\/(app\/agent\/)?type\/number\/[A-Za-z]+\/script\.js$/.test(r)) return 0;
  const v = spirit.requireScript(r).defaultValue();
  return typeof v === 'number' ? v : 0;
}
function sqlType(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (r === 'spirit/type/number/probability/script.js' || r === 'spirit/type/number/temperature/script.js') return 'REAL';
  return r === 'bool' || r === 'spirit/type/number/integer/script.js' ? 'INTEGER' : 'TEXT';
}

function rowTable(db, def, publish) {
  const name = def.name;
  const fields = Object.assign({}, COMMON, def.fields);
  const secret = def.secret || [];
  const listed = Array.isArray(def.listed) ? def.listed : ['icon', 'label'];
  const required = Array.isArray(def['required']) ? def['required'] : [];
  function missing(r) { return required.filter(function (f) { return r[f] === undefined || r[f] === null || String(r[f]).trim() === ''; }); }
  const t = '"' + name + '"';
  function column(f) { return '"' + f + '" ' + sqlType(fields[f]) + ' NOT NULL DEFAULT ' + (sqlType(fields[f]) === 'TEXT' ? "''" : String(numberDefault(fields[f]))); }
  db.exec('CREATE TABLE IF NOT EXISTS ' + t + ' (id TEXT PRIMARY KEY, privateKey TEXT NOT NULL, sealPublicKey TEXT NOT NULL, ' +
    'sealPrivateKey TEXT NOT NULL, ' + Object.keys(fields).map(column).join(', ') + ')');
  const has = db.prepare('PRAGMA table_info(' + t + ')').all().map(function (c) { return c.name; });
  Object.keys(fields).forEach(function (f) { if (has.indexOf(f) === -1) db.exec('ALTER TABLE ' + t + ' ADD COLUMN ' + column(f)); });
  const q = {
    get: db.prepare('SELECT * FROM ' + t + ' WHERE id = ?'),
    all: db.prepare('SELECT * FROM ' + t + ' ORDER BY label, id'),
    del: db.prepare('DELETE FROM ' + t + ' WHERE id = ?'),
  };

  function shown(r) {
    if (!r) return null;
    const out = {};
    Object.keys(r).forEach(function (k) {
      if (PRIVATE.indexOf(k) !== -1 || secret.indexOf(k) !== -1 || (KEYSET.indexOf(k) === -1 && !Object.prototype.hasOwnProperty.call(fields, k))) return;
      const rule = String(fields[k] || '').replace(/\?$/, '');
      out[k] = rule === 'bool' ? r[k] === 1 : rule === JSON_RULE ? parsed(r[k]) : r[k];
    });
    secret.forEach(function (k) { out[k + 'Set'] = !!r[k]; });
    if (def.shows) Object.assign(out, def.shows(out));
    return out;
  }
  function stored(f, v) {
    const rule = String(fields[f]).replace(/\?$/, '');
    return rule === 'bool' ? (v ? 1 : 0) : v;
  }

  const takes = {
    add: Object.assign({}, fields),
    set: Object.assign({ id: 'key' }, fields),
    delete: { id: 'key' },
    get: { id: 'key' },
    search: Object.assign({ text: 'text?' }, Object.keys(fields).reduce(function (o, f) { o[f] = /\?$/.test(fields[f]) ? fields[f] : fields[f] + '?'; return o; }, {})),
  };
  function the(a) {
    const r = q.get.get(String(a.id));
    if (!r) throw refuse('no-such-row', name + ' has no row ' + a.id);
    return r;
  }
  function given(a) { return Object.keys(fields).filter(function (f) { return a[f] !== undefined; }); }
  function lacking(r) {
    const lacks = missing(r);
    if (lacks.length) throw refuse('bad-request', name + ': ' + lacks.join(', ') + (lacks.length > 1 ? ' are' : ' is') + ' required');
  }

  const acts = {
    add: function (a) {
      lacking(a);
      const key = generateIdentity('');
      const set = given(a);
      db.prepare('INSERT INTO ' + t + ' (' + KEYSET.concat(set).map(function (c) { return '"' + c + '"'; }).join(', ') + ') VALUES (' +
        KEYSET.concat(set).map(function () { return '?'; }).join(', ') + ')')
        .run(...[key.publicKey, key.privateKey, key.sealPublicKey, key.sealPrivateKey].concat(set.map(function (f) { return stored(f, a[f]); })));
      publish({ agent: { table: name, row: shown(q.get.get(key.publicKey)) } });
      return { id: key.publicKey };
    },
    set: function (a) {
      lacking(Object.assign({}, the(a), a));
      const set = given(a);
      if (set.length) {
        db.prepare('UPDATE ' + t + ' SET ' + set.map(function (f) { return '"' + f + '" = ?'; }).join(', ') + ' WHERE id = ?')
          .run(...set.map(function (f) { return stored(f, a[f]); }).concat([a.id]));
      }
      publish({ agent: { table: name, row: shown(q.get.get(a.id)) } });
      return { id: a.id };
    },
    delete: function (a) {
      the(a);
      q.del.run(a.id);
      if (def.deleted) def.deleted(a.id);
      publish({ agent: { table: name, id: a.id, removed: true } });
      return { id: a.id };
    },
    get: function (a) { return shown(the(a)); },
    search: function (a) {
      const words = String(a.text || '').trim();
      const bucket = createProbabilityBucket(Infinity);
      let n = 0;
      const narrow = given(a);
      q.all.all().forEach(function (r) {
        if (narrow.some(function (f) { return String(r[f] == null ? '' : r[f]) !== String(stored(f, a[f])); })) return;
        const row = shown(r);
        const worth = typeof def.boost === 'function' ? Math.min(1, Math.max(0, Number(def.boost(row)) || 0)) : 1;
        const score = (words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1) * (typeof def.boost === 'function' ? 0.9 + 0.1 * worth : 1);
        n += 1;
        const slim = { id: row.id };
        listed.concat(narrow).forEach(function (k) { if (row[k] !== undefined) slim[k] = row[k]; });
        bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.id, label: JSON.stringify(slim) });
      });
      const r = bucket.serialize(null, SEARCH_ROOM);
      return { items: r.items, more: !!r.more };
    },
  };
  function verbOf(action) {
    return {
      accepts: function (a) { return !!a && typeof a === 'object' && !Array.isArray(a); },
      handler: function (a) {
        const bad = spirit.checkArgs(name + '.' + action, takes[action], a);
        if (bad) throw refuse(bad.code === 'no-such-argument' ? 'no-such-argument' : 'bad-request', bad.message);
        const why = def.check ? def.check(a, db) : '';
        if (why) throw refuse('bad-request', name + ': ' + why);
        return acts[action](a);
      },
    };
  }
  const verbs = {};
  Object.keys(acts).forEach(function (action) { verbs[action] = verbOf(action); });

  return {
    verbs: verbs,
    required: required.slice(),
    has: function (id) { return !!q.get.get(String(id)); },
    label: function (id) { const r = q.get.get(String(id)); return r ? String(r.label || '') : ''; },
    icon: function (id) { const r = q.get.get(String(id)); return r ? String(r.icon || '') : ''; },
  };
}

module.exports = { rowTable: rowTable };
