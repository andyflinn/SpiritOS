'use strict';
require('../../../script.js');

// spirit/run/spirit/app/agent/row/script.js
// ONE KEYED TABLE OF agent.db AND ITS VERBS (goal/G41.4), what the model, persona and job tables share; each
// table's script.js names its own fields and nothing else. The contract and the test: ./test/script.md and ./test/script.js.
//
// EVERY ROW IS KEYED AS THE SHADOW ROLL KEYS A PEER (Andy, box v22: "keyed by ID same as the shadow-roll"; "the ID-key for
// each row of these tables is generated at \"add-row\", including the rest of the key-set stored on that table row"): its
// id is the public key of a whole identity, the one maker of it spirit/relayAuth/script.js generateIdentity, and its private
// key, seal public key and seal private key sit on the row beside it.
//
// THE SECRETS NEVER LEAVE THE AGENT PROCESS (Andy: "The private halves of that set stay in the agent process"): no
// answer and no row on the stream carries privateKey, sealPrivateKey or a field the table names secret. In place of a
// secret field the row says whether it is set (<field>Set).
//
// ONE VERB PER ACTION (goal/G49.50; Andy: "ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO MOTHERFUCKING FIX THEM ALL"): no
// verb switches on an argument. rowTable(...).verbs holds one verb per action, which the server serves as <table>.<action>,
// each declared field by field in its own <table>.<action>.json (../):
//   add {fields}       a new row with its key set; answers { id }
//   set {id, fields}   changes the fields it names, keeps the rest; answers { id }
//   delete {id}        removes the row; answers { id }
//   get {id}           the row without its secrets; answers the row
//   search {text, fields to narrow}   the rows ranked against the words, best first, cut to one answer; { items, more }
// Every change is published as { agent: { table, row } } or { agent: { table, id, removed } }.
const { generateIdentity } = spirit.requireScript('spirit/relayAuth/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');

const KEYSET = ['id', 'privateKey', 'sealPublicKey', 'sealPrivateKey'];
const PRIVATE = ['privateKey', 'sealPrivateKey'];
// What every row has beside its key set, with its rule (spirit.js's standard). EVERY ROW HAS AN ICON (Andy, on G41.4:
// "all table rows will have an icon, by default the tables icon"): a glyph, which the page's Add sets to its table's
// icon and its editor lets him choose.
// No description (Andy: "ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS.", "ALL, from all
// agent-tables I mean...").
const COMMON = { icon: 'text?', label: 'name?' };
// One answer is what appServer lets leave, measured on the whole body.
const SEARCH_ROOM = limits.ANSWER_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }

// The table's SQL type of a field from its rule: a bool is 0 or 1, a probability is a REAL, a list is kept as the JSON text it comes as (goal/G48.4,
// Q6, Andy: lists are "spirit.type.string.json").
const JSON_RULE = 'spirit/type/string/json/script.js';
function parsed(text) { try { return JSON.parse(text || '[]'); } catch (e) { return []; } }
// What a number column holds when a row gives none: its type's own default (a temperature's is -1, none), else 0.
function numberDefault(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (!/^spirit\/(app\/agent\/)?type\/number\/[A-Za-z]+\/script\.js$/.test(r)) return 0;
  const v = spirit.requireScript(r).defaultValue();
  return typeof v === 'number' ? v : 0;
}
function sqlType(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (r === 'spirit/type/number/probability/script.js' || r === 'spirit/app/agent/type/number/temperature/script.js') return 'REAL';
  return r === 'bool' || r === 'spirit/type/number/integer/script.js' ? 'INTEGER' : 'TEXT';
}

// def: { name, fields: { field: rule }, secret: [field], check(fields, db) -> why or '', shows(row) -> fields shown too,
//   boost(row) -> 0 to 1, optional: how far a row is delivered first by its own worth, as a model's rating (goal/G49.54); a search ranks the words' match
//   by it, up to a tenth of the match, so with no words the best-boosted come first and with words the match still rules
//   listed: [field] the fields its list shows, which alone a search answers beside the id (icon and label by default),
//   required: [field] its mandatory fields }
function rowTable(db, def, publish) {
  const name = def.name;
  const fields = Object.assign({}, COMMON, def.fields);
  const secret = def.secret || [];
  // The fields its list shows, all a search answers beside the id: icon and label, unless the table names its own.
  const listed = Array.isArray(def.listed) ? def.listed : ['icon', 'label'];
  // NO INVALID ROW GETS ONTO A TABLE (Andy: "NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!", "# mandatory fields
  // (server AND ui)"): an add without one of these, or a change that would empty one, is refused, naming each missing.
  const required = Array.isArray(def['required']) ? def['required'] : [];
  function missing(r) { return required.filter(function (f) { return r[f] === undefined || r[f] === null || String(r[f]).trim() === ''; }); }
  const t = '"' + name + '"';
  function column(f) { return '"' + f + '" ' + sqlType(fields[f]) + ' NOT NULL DEFAULT ' + (sqlType(fields[f]) === 'TEXT' ? "''" : String(numberDefault(fields[f]))); }
  db.exec('CREATE TABLE IF NOT EXISTS ' + t + ' (id TEXT PRIMARY KEY, privateKey TEXT NOT NULL, sealPublicKey TEXT NOT NULL, ' +
    'sealPrivateKey TEXT NOT NULL, ' + Object.keys(fields).map(column).join(', ') + ')');
  // A MISSING COLUMN IS ADDED AT START, with nothing in it (Andy, goal/G47.4: "adding a fucking field is not mending"). No
  // column is renamed or dropped (Andy, goal/G47.1: "old files or tables should not be mended").
  const has = db.prepare('PRAGMA table_info(' + t + ')').all().map(function (c) { return c.name; });
  Object.keys(fields).forEach(function (f) { if (has.indexOf(f) === -1) db.exec('ALTER TABLE ' + t + ' ADD COLUMN ' + column(f)); });
  const q = {
    get: db.prepare('SELECT * FROM ' + t + ' WHERE id = ?'),
    all: db.prepare('SELECT * FROM ' + t + ' ORDER BY label, id'),
    del: db.prepare('DELETE FROM ' + t + ' WHERE id = ?'),
  };

  // A row as it may leave the process: no private half, no secret, each secret's set flag in its place.
  function shown(r) {
    if (!r) return null;
    const out = {};
    // ITS KEY SET AND THE TABLE'S OWN FIELDS, NOTHING ELSE: a column an older table still holds is no field of its get.
    Object.keys(r).forEach(function (k) {
      if (PRIVATE.indexOf(k) !== -1 || secret.indexOf(k) !== -1 || (KEYSET.indexOf(k) === -1 && !Object.prototype.hasOwnProperty.call(fields, k))) return;
      const rule = String(fields[k] || '').replace(/\?$/, '');
      out[k] = rule === 'bool' ? r[k] === 1 : rule === JSON_RULE ? parsed(r[k]) : r[k];
    });
    secret.forEach(function (k) { out[k + 'Set'] = !!r[k]; });
    // What the table says with each row and keeps nowhere (the model's offerIcon, goal/G41.18).
    if (def.shows) Object.assign(out, def.shows(out));
    return out;
  }
  // A field as the table keeps it.
  function stored(f, v) {
    const rule = String(fields[f]).replace(/\?$/, '');
    return rule === 'bool' ? (v ? 1 : 0) : v;
  }

  // Which arguments each action takes, checked by spirit.js's rules (spirit.checkArgs), so a refusal says why.
  const takes = {
    add: Object.assign({}, fields),
    set: Object.assign({ id: 'key' }, fields),
    delete: { id: 'key' },
    get: { id: 'key' },
    // A SEARCH NARROWED BY A FIELD (goal/G41.21): any of the table's own fields may be named, each optional, and only the rows holding that value answer.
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
    // Every row ranked against the words over THE WHOLE ROW AS ITS GET SERVES IT (goal/G41.28; Andy, box v15: "a
    // probability search of a dataBase table must ALWAYS search the whole bloody ROW, as it is served through a
    // single-row \"get\""): shown(r), what get answers, its lists and numbers too; a secret no get serves never is.
    // With no words, all of them by label.
    search: function (a) {
      const words = String(a.text || '').trim();
      const bucket = createProbabilityBucket(Infinity);
      let n = 0;
      const narrow = given(a);
      q.all.all().forEach(function (r) {
        if (narrow.some(function (f) { return String(r[f] == null ? '' : r[f]) !== String(stored(f, a[f])); })) return;
        const row = shown(r);
        // THE ROW'S OWN WORTH DELIVERS IT FIRST (goal/G49.54; Andy: "the mark needs to be indexed, so the server side can deliver them first in a search (and the default search)"):
        // up to a tenth off a row of no worth, so the words' match still rules and a rated row leads where the match is equal.
        const worth = typeof def.boost === 'function' ? Math.min(1, Math.max(0, Number(def.boost(row)) || 0)) : 1;
        const score = (words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1) * (typeof def.boost === 'function' ? 0.9 + 0.1 * worth : 1);
        n += 1;
        // A FOUND ROW CARRIES ITS ID AND WHAT ITS LIST SHOWS, NOTHING MORE (Andy, on G41.18: "only the ID and the fields
        // shown in a table, that's all it needs"): the keys and the rest stay for get, so one answer holds four times
        // the rows. It is ranked by all it shows, above.
        // A narrowed search's rows carry the fields it was narrowed by too, so the page's cache knows whose they are
        // (goal/G41.21).
        const slim = { id: row.id };
        listed.concat(narrow).forEach(function (k) { if (row[k] !== undefined) slim[k] = row[k]; });
        if (score > 0) bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.id, label: JSON.stringify(slim) });
      });
      const r = bucket.serialize(null, SEARCH_ROOM);
      return { items: r.items, more: !!r.more };
    },
  };
  // One action as a verb: its arguments checked, the table's own check, then the act.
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

  // has(id): the row is there; label(id), icon(id): its label and its icon, '' when it is not.
  return {
    verbs: verbs,
    required: required.slice(),
    has: function (id) { return !!q.get.get(String(id)); },
    label: function (id) { const r = q.get.get(String(id)); return r ? String(r.label || '') : ''; },
    icon: function (id) { const r = q.get.get(String(id)); return r ? String(r.icon || '') : ''; },
  };
}

module.exports = { rowTable: rowTable };
