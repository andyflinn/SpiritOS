'use strict';


require('../../../script.js');
const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const ICON_ROW = spirit.requireScript('spirit/type/object/iconRow/script.js');

const argv = process.argv;
const at = argv.indexOf('--state');
const STATE = at !== -1 ? argv[at + 1] : '';
if (!STATE) { console.error('icons: no --state; the node that starts an app names its state folder'); process.exit(2); }
const SET = path.join(STATE, 'iconSet.json');
const SYSTEM = path.resolve(__dirname, '..', '..', '..', 'iconSet.json');

function bare(g) { return String(g || '').replace(/[︎️]/g, ''); }
function readSet() {
  let text = null;
  try { text = fs.readFileSync(SET, 'utf8'); } catch (e) { text = null; }
  if (text === null) { try { text = fs.readFileSync(SYSTEM, 'utf8'); } catch (e) { text = '{}'; } }
  let set = {};
  try { set = JSON.parse(text); } catch (e) { set = {}; }
  if (!set || typeof set !== 'object' || Array.isArray(set)) return {};
  const kept = {};
  Object.keys(set).forEach(function (g) { try { if (ICON_ROW.isValid({ glyph: g, keywords: set[g] })) kept[g] = set[g]; } catch (e) {  } });
  return kept;
}
function writeSet(set) {
  fs.mkdirSync(STATE, { recursive: true });
  const tmp = SET + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(set, null, 2) + '\n');
  fs.renameSync(tmp, SET);
}
function known(set, glyph) { return Object.keys(set).filter(function (g) { return bare(g) === bare(glyph); })[0] || ''; }
function rowOf(glyph, words) { return { glyph: glyph, keywords: Array.isArray(words) ? words.map(String) : [] }; }
function listOf(json) {
  let v = null;
  try { v = JSON.parse(json); } catch (e) { return null; }
  return Array.isArray(v) && v.every(function (w) { return typeof w === 'string'; }) ? v : null;
}
function words(json) { return (listOf(json) || []).map(function (w) { return String(w).trim(); }).filter(Boolean); }
function itemOf(glyph, keywords) { return { key: glyph, label: JSON.stringify(rowOf(glyph, keywords)) }; }
function bad(why) { const e = new Error('bad-request'); e.refusal = 'bad-request'; e.extra = { why: why }; return e; }
const TAKES = { search: ['text'], get: ['glyph'], add: ['glyph', 'keywords'], set: ['glyph', 'keywords'], delete: ['glyph'] };
function accepts(action, a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return false;
  if (Object.keys(a).some(function (k) { return TAKES[action].indexOf(k) === -1; })) return false;
  if ('glyph' in a && typeof a.glyph !== 'string') return false;
  if ('text' in a && typeof a.text !== 'string') return false;
  if ('keywords' in a && !(typeof a.keywords === 'string' && listOf(a.keywords))) return false;
  return action === 'search' || !!String(a.glyph || '').trim();
}

function handle(action, a) {
  const set = readSet();
  if (action === 'search') {
    const text = String(a.text || '').trim();
    const bucket = createProbabilityBucket(Infinity);
    let n = 0;
    Object.keys(set).forEach(function (g) {
      const kw = Array.isArray(set[g]) ? set[g] : [];
      const score = text ? Number(probabilityStringObjectMatch(text, rowOf(g, kw))) || 0 : 1;
      n += 1;
      bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), itemOf(g, kw));
    });
    const out = bucket.serialize(null, limits.ANSWER_MAX - 512);
    return Promise.resolve({ items: out.items, more: !!out.more });
  }
  const glyph = String(a.glyph).trim();
  const have = known(set, glyph);
  if (action === 'get') return Promise.resolve(have ? { row: rowOf(have, set[have]) } : {});
  if (action === 'add') {
    if (have) return Promise.resolve({ added: false, known: have, row: rowOf(have, set[have]) });
    const next = {};
    next[glyph] = words(a.keywords);
    Object.keys(set).forEach(function (g) { next[g] = set[g]; });
    writeSet(next);
    return publish({ icons: { row: rowOf(glyph, next[glyph]) } }).then(function () { return { added: true, row: rowOf(glyph, next[glyph]) }; });
  }
  if (action === 'set') {
    if (!have) return Promise.resolve({ changed: false });
    set[have] = words(a.keywords);
    writeSet(set);
    return publish({ icons: { row: rowOf(have, set[have]) } }).then(function () { return { changed: true, row: rowOf(have, set[have]) }; });
  }
  if (!have) return Promise.resolve({ deleted: false });
  delete set[have];
  writeSet(set);
  return publish({ icons: { glyph: have, removed: true } }).then(function () { return { deleted: true, glyph: have }; });
}
function publish(row) { return Promise.resolve(spirit.requireScript('spirit/job/processJob/script.js').report({ app: row })).then(function () {}, function () {}); }

const verbs = {};
Object.keys(TAKES).forEach(function (action) {
  verbs['icon.' + action] = {
    accepts: function (a) { return accepts(action, a); },
    handler: function (a) {
      if (!accepts(action, a)) throw bad('icon.' + action + ' takes ' + TAKES[action].join(' and ') + (action === 'search' ? '' : ', a glyph not blank, keywords a list in json'));
      return handle(action, a);
    },
  };
});
appServer.serve(verbs, {});
