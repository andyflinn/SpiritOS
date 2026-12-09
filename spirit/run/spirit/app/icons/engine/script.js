'use strict';

// spirit/run/spirit/app/icons/engine/script.js
// THE ICON SET, ITS NODE HALF (goal/G43.19, box v16). Andy: "icons is an app with a face, and an api, no fucking process for
// some trivial shit like a quickie applet", "the node must execute spirit/app/<name>/<name>.js with the request, instead of
// routing it to a server, like a cgi-script, and that process lives only as long as the request." Its contract and its
// test: ./test/script.md and ./test/script.js.
//
// ONE CALL, ONE PROCESS: cgi/script.js requires this in node (a cgi app since goal/G49.35); the node starts it for one call (appClient.js, a one-shot row), it
// answers that call on the pipe the node names, and the node ends it. It holds nothing between calls but the file.
//
// THE TABLE IS ONE FILE (the box: "./node<Name>.js will maintain the table (run://spirit/state/icons/data/iconSet.json)"):
// { glyph: [keywords] } in the folder the node hands over as --state, never in git. "it is initialized from
// run://spirit/iconSet.json when it does not exist yet": the system set, which only Andy changes, is never written.
// ONLY THIS FILE WRITES IT (the box: "the page writes no file of its own"), whole, through a file beside it renamed over it,
// so a reader never meets half a set.
//
// IT PUBLISHES LIKE ANY OTHER SERVER (the box, 10; Andy: "there's no reason that icons shouldn't publish like any other
// server."): a changed row goes out on the app's one job, spirit.app.icons, before the answer, so every open page hears it
// through client/script.js: { icons: { row } }, or { icons: { glyph, removed: true } }.

require('../../../script.js');
const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
// The shared format of a row (goal/G49.35): the type both this engine and the icon selector's list check a row with.
const ICON_ROW = spirit.requireScript('spirit/type/object/iconRow/script.js');

const argv = process.argv;
const at = argv.indexOf('--state');
const STATE = at !== -1 ? argv[at + 1] : '';
if (!STATE) { console.error('icons: no --state; the node that starts an app names its state folder'); process.exit(2); }
const SET = path.join(STATE, 'iconSet.json');
const SYSTEM = path.resolve(__dirname, '..', '..', '..', 'iconSet.json');

// The same picture under another spelling: the variation selectors (U+FE0E, U+FE0F) are invisible, so a glyph pasted with
// or without one is the same icon (Andy: "the icon app allowed me to add a duplicate icon.... that shouldn't work").
function bare(g) { return String(g || '').replace(/[︎️]/g, ''); }
function readSet() {
  let text = null;
  try { text = fs.readFileSync(SET, 'utf8'); } catch (e) { text = null; }
  if (text === null) { try { text = fs.readFileSync(SYSTEM, 'utf8'); } catch (e) { text = '{}'; } }
  let set = {};
  try { set = JSON.parse(text); } catch (e) { set = {}; }
  if (!set || typeof set !== 'object' || Array.isArray(set)) return {};
  // EACH ROW CHECKED AS THE SHARED FORMAT (goal/G49.35, box v3: "the icons app's engine and the selector's list each check a row
  // they read with iconRow"): a row that is no icon row is left out of what is read.
  const kept = {};
  Object.keys(set).forEach(function (g) { try { if (ICON_ROW.isValid({ glyph: g, keywords: set[g] })) kept[g] = set[g]; } catch (e) { /* no icon row */ } });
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
// THE KEYWORDS COME AS A LIST IN JSON, ONE STRING (goal/G48.4, Q6, Andy: lists are "spirit.type.string.json"): a list of
// strings, or null for anything else.
function listOf(json) {
  let v = null;
  try { v = JSON.parse(json); } catch (e) { return null; }
  return Array.isArray(v) && v.every(function (w) { return typeof w === 'string'; }) ? v : null;
}
function words(json) { return (listOf(json) || []).map(function (w) { return String(w).trim(); }).filter(Boolean); }
// A row seen by its glyph and keywords, as the shared search reads it.
function itemOf(glyph, keywords) { return { key: glyph, label: JSON.stringify(rowOf(glyph, keywords)) }; }
// ONE VERB PER ACTION (goal/G49.50), each its arguments in its own icon.<action>.json: a glyph for all but search, never blank,
// keywords a list in json.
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
    // NO LIST, A SEARCH (Andy's rule): every icon is ranked by the words over the whole row, its glyph and its keywords (goal/G49.61: "every fucking search must return the
    // fullest bucket possible"; "ouse" ranks house and mouse high and couch lower, none out), the answer filled to its room, more past it.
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
  // ROW IS LEFT OUT WHERE THE SET HOLDS NO SUCH ICON (goal/G49.50, box: a reply declared in a verb file cannot be null).
  if (action === 'get') return Promise.resolve(have ? { row: rowOf(have, set[have]) } : {});
  if (action === 'add') {
    // A DUPLICATE IS NOT ADDED (Andy: "that shouldn't work"), and the set is not written: the answer names the icon there.
    if (have) return Promise.resolve({ added: false, known: have, row: rowOf(have, set[have]) });
    // A NEW ICON GOES ON TOP, where the add row is: a search with no words answers the set from its first icon, cut to one
    // answer, so an icon written last would never be among what a page that opens later is first shown.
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
  // delete
  if (!have) return Promise.resolve({ deleted: false });
  delete set[have];
  writeSet(set);
  return publish({ icons: { glyph: have, removed: true } }).then(function () { return { deleted: true, glyph: have }; });
}
// THE PUBLISH IS ON THE NODE BEFORE THE ANSWER: a one-shot run is ended once it has answered, and spirit.eventStream.publish
// posts without waiting, so its post would die with the run. The same post, event.publish with this job's id and the row
// as its app (spirit.js), awaited: spirit/job/processJob/script.js's report({ app }). One that cannot reach the node leaves the answer standing:
// the file is written, the next search reads it.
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
