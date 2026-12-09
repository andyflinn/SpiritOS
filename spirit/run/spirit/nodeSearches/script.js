'use strict';
require('../script.js');



var fs = require('fs');
var path = require('path');
var limits = spirit.requireScript('spirit/limits/script.js');
var probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
var probabilityStringMatch = spirit.requireScript('spirit/search/string/script.js').probabilityStringMatch;
var createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
var fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
var CONTENTS_MAX_BYTES = 1024 * 1024;
var FS_SEARCH_ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ ok: true, items: [], more: false }), 'utf8');

function createNodeSearches(opts) {
  var o = opts || {};
  var jobs = o.jobs;
  var rootDir = o.rootDir;
  var mimeTypes = o.mimeTypes || {};

  function jobLabel(j) { return String(j.id) + ' (' + String(j.status || '') + ')'; }

  function jobsSearch(body) {
    var q = String((body && body.q) || '').trim();
    if (q === '*') q = '';
    var bucket = createProbabilityBucket(Infinity);
    var all = jobs.listJobs();
    for (var i = 0; i < all.length; i += 1) {
      var j = all[i];
      var p = q ? probabilityStringObjectMatch(q, j) : 0;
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
    var out = {};
    Object.keys(job).forEach(function (k) { if (k.charAt(0) !== '_' && k !== 'data' && k !== 'app') out[k] = job[k]; });
    return limits.boundedGet({ ok: true, status: 200, key: key, job: out });
  }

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
    var servable = fileSystem.fileServable;
    for (var i = 0; i < files.length; i += 1) {
      var f = files[i];
      if (!servable(f.relativePath)) continue;
      var p = f.relativePath + (f.kind === 'folder' ? '/' : '');
      if (contents) {
        var found = (f.kind === 'file' && isText(f.name) ? contentsScore(f, words, ws) : null) || { score: 0, line: 0 };
        bucket.seatFor(found.score * (1 - 1e-9) + 1e-9 / (1 + i), { key: p, label: JSON.stringify({ path: p, score: found.score, line: found.line }) });
        continue;
      }
      var score = words ? probabilityStringObjectMatch(words, f) : 0;
      bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (1 + i) : 1 / (1 + i), { key: p, label: p });
    }
    var r = bucket.serialize(null, FS_SEARCH_ROOM);
    return { ok: true, status: 200, items: r.items, more: r.more };
  }

  return { jobsSearch: jobsSearch, jobsGet: jobsGet, fsSearch: fsSearch };
}

module.exports = { createNodeSearches: createNodeSearches };
