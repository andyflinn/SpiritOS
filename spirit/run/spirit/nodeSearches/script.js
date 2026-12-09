'use strict';
require('../script.js');

// spirit/run/spirit/nodeSearches/script.js
// THE NODE'S JOBS AND FILES, SEARCHED RATHER THAN LISTED (puppets/G2).
//
//   Andy, 2026-09-27: "the verb changes changing list fetches to a
//   search(labe) and geKey(key) pair are approved", and "get is fine".
//
// job.list answered every job whole, and one of them, the file watcher,
// carried the node's entire file list: 42,570 bytes on a fresh node, too
// big for a puppet to answer its owner with. So:
//
//   spirit.job.search { q }    key/label pairs, one per job
//   spirit.job.get    { key }  one job, WITHOUT the watcher's file list, which is
//                        a collection of its own and searched as one
//   fs.search   { q }    the files the node will serve, by path
//
// ── fs.search's WORDS ARE A PERSON'S, NOT A PATTERN (goal/G29.8) ─────
//
// The words are ranked over each entry's name and path by the probability
// modules, as the shared list ranks a page's rows; no * or ?, and nothing to
// climb out with, since only the tree's own entries are ever offered.

// ── WHAT IT CAN LIST IS WHAT THE NODE WOULD SERVE ────────────────────
//
// The walk is the file watcher's list, and scanFolder builds that from
// fileServable alone: a refused folder is not even entered. So no words
// can name the node's state or anything else a read would refuse, because
// nothing outside the servable set is ever offered. Symbolic links are
// neither file nor folder to scanFolder and are never followed. The limit
// that remains (wsl-claude): fileServable is lexical and never realpaths,
// so a link the box's owner makes inside app/ already reads through for
// loadFile. That is his own act on his own box, recorded here, not fixed.

var fs = require('fs');
var path = require('path');
var limits = spirit.requireScript('spirit/limits/script.js');
var probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
var probabilityStringMatch = spirit.requireScript('spirit/search/string/script.js').probabilityStringMatch;
var createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
var fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
// THE CONTENTS SEARCH'S BOUND (goal/G29.11, the box: "the node also reads text files up to 1 MB (larger ones are found by
// name only)"): a file bigger than this is never read.
var CONTENTS_MAX_BYTES = 1024 * 1024;
// What one fs.search answer may hold: the plaintext room, less its own frame.
var FS_SEARCH_ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ ok: true, items: [], more: false }), 'utf8');

function createNodeSearches(opts) {
  var o = opts || {};
  var jobs = o.jobs;
  // goal/G29.11: the run folder the files are read from, and the kernel's mimetype table that says which are text.
  var rootDir = o.rootDir;
  var mimeTypes = o.mimeTypes || {};

  // A job's id is its route (goal/G43.20), and says what it is.
  function jobLabel(j) { return String(j.id) + ' (' + String(j.status || '') + ')'; }

  // goal/G29.22: every job, ranked by the words over the whole job (probabilityStringObjectMatch, goal/G41.28), the
  // listing's order among equals, cut by bytes; no words (or '*', the kernel's empty ask) is every job in that order.
  function jobsSearch(body) {
    var q = String((body && body.q) || '').trim();
    if (q === '*') q = '';
    var bucket = createProbabilityBucket(Infinity);
    var all = jobs.listJobs();
    for (var i = 0; i < all.length; i += 1) {
      var j = all[i];
      // THE JOB AS IT IS SERVED (goal/G41.28; Andy, box v15: "search the whole bloody ROW, as it is served"): the whole job,
      // as the job list serves it, not its type, status and kind alone.
      var p = q ? probabilityStringObjectMatch(q, j) : 0;
      // THE JOB WHOSE ID IS THE WORD COMES FIRST (a job's id is its spirit path): another job's row that holds the same words ranks beneath it.
      if (q && j.id === q) p = 1; else p = p * (1 - 1e-6);
      bucket.seatFor(p, { key: j.id, label: jobLabel(j) });
    }
    var r = bucket.serialize(null, FS_SEARCH_ROOM);
    return { ok: true, status: 200, items: r.items, more: !!r.more };
  }

  function jobsGet(body) {
    var key = String((body && body.key) || '');
    if (!key) return { ok: false, status: 400, error: 'key required' };
    var job = jobs.getJob(key);
    if (!job) return { ok: false, status: 404, error: 'job not found' };
    // A copy without the internals (a leading _). The watcher carries no
    // file list since goal/G4.25 (fs.search serves the tree); its count is
    // added, so the job still says how much it is watching.
    var out = {};
    // NO data AND NO app (goal/G49.52; Andy: only publish and subscribe carry what a process puts out, unchecked): what a process published
    // is heard on the stream, and no other verb hands it back.
    Object.keys(job).forEach(function (k) { if (k.charAt(0) !== '_' && k !== 'data' && k !== 'app') out[k] = job[k]; });
    return limits.boundedGet({ ok: true, status: 200, key: key, job: out });
  }

  // FILES BY WORDS, ON THE NODE'S OWN TREE (goal/G29.8). The item's box: "It stays, on the node's own cached tree (the
  // watcher's), as Files sits on the shell's: the agents' file tool and every caller that is not a page", and "It
  // ranks words by the same probability modules as the shared list, best first; fs.search's patterns (* and ?)
  // go." Each entry is scored by probabilityStringObjectMatch over its name and path; no words
  // is the whole tree in path order. A folder reads with its trailing slash, so a person can tell the two apart.
  // Bounded by bytes, never by rows: what does not fit says more.
  //
  // INSIDE THE TEXT FILES, RANKED BY THEIR CONTENTS (goal/G29.11, the box; the verb change approved by Andy): with
  // contents: yes, every text file up to CONTENTS_MAX_BYTES is read and the files are ranked by their contents score
  // alone, never by their names: the three choices (names, paths, contents) mean different things and are not mixed.
  // The words are one cluster: each line is scored against the whole expression by probabilityStringMatch, and a line
  // holding any of the words (case ignored, partial words included) is a matched line. A file's score is the average
  // quality of its matched lines x m / (m + 10), m the number of matched lines, never the file's length. Each file is
  // answered with label {path, score, line}: the score and its first matched line.
  var CONTENTS_K = 10;
  function isText(name) {
    var dot = String(name).lastIndexOf('.');
    var mime = String(mimeTypes[dot === -1 ? '' : String(name).slice(dot).toLowerCase()] || '');
    return mime.indexOf('text/') === 0 || /json|javascript/.test(mime);
  }
  function contentsScore(file, words, ws) {
    var full = path.join(rootDir, file.relativePath);
    var st = null;
    try { st = fs.statSync(full); } catch (e) { return null; }
    if (!st.isFile() || st.size > CONTENTS_MAX_BYTES) return null;
    var text = '';
    try { text = fs.readFileSync(full, 'utf8'); } catch (e) { return null; }
    var lines = text.split('\n');
    var m = 0;
    var quality = 0;
    var first = 0;
    for (var i = 0; i < lines.length; i += 1) {
      var lower = lines[i].toLowerCase();
      if (!ws.some(function (w) { return lower.indexOf(w) !== -1; })) continue;
      m += 1;
      quality += Number(probabilityStringMatch(words, lines[i].replace(/\r$/, ''))) || 0;
      if (!first) first = i + 1;
    }
    if (!m) return null;
    return { score: (quality / m) * (m / (m + CONTENTS_K)), line: first };
  }
  function fsSearch(body) {
    var words = String((body && body.q) == null ? '' : body.q).trim();
    var contents = !!(body && body.contents === true) && !!rootDir && !!words;
    var ws = words.toLowerCase().split(/\s+/).filter(Boolean);
    var files = spirit.requireScript('spirit/fs/dataset/script.js').entries();
    var bucket = createProbabilityBucket(Infinity);
    // The tree is whole (goal/G49.2); fs.search answers what may be served, as it always has.
    var servable = fileSystem.fileServable;
    for (var i = 0; i < files.length; i += 1) {
      var f = files[i];
      if (!servable(f.relativePath)) continue;
      var p = f.relativePath + (f.kind === 'folder' ? '/' : '');
      if (contents) {
        // EVERY FILE IS A ROW, THE WORDS ONLY RANK (goal/G49.61): a file the words do not hit, or no text file, takes the lowest place, 0.
        var found = (f.kind === 'file' && isText(f.name) ? contentsScore(f, words, ws) : null) || { score: 0, line: 0 };
        bucket.seatFor(found.score * (1 - 1e-9) + 1e-9 / (1 + i), { key: p, label: JSON.stringify({ path: p, score: found.score, line: found.line }) });
        continue;
      }
      // THE ROW WHOLE (spirit/testicle/test/any/searchRules/script.js): the entry as the tree holds and serves it, never fields picked from it.
      var score = words ? probabilityStringObjectMatch(words, f) : 0;
      // A tie keeps the tree's order: the earlier entry a hair ahead.
      bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (1 + i) : 1 / (1 + i), { key: p, label: p });
    }
    var r = bucket.serialize(null, FS_SEARCH_ROOM);
    return { ok: true, status: 200, items: r.items, more: r.more };
  }

  return { jobsSearch: jobsSearch, jobsGet: jobsGet, fsSearch: fsSearch };
}

module.exports = { createNodeSearches: createNodeSearches };
