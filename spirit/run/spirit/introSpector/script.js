'use strict';


require('../script.js');
const fs = require('fs');
const path = require('path');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const limits = spirit.requireScript('spirit/limits/script.js');

const AGENTS_FILE = 'AGENTS.md';
const STEM_RE = /^[a-z_][A-Za-z0-9_.-]{0,63}$/;

function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function refusal(code, extra) {
  const e = new Error(code);
  e.refusal = code;
  if (extra) e.extra = extra;
  return e;
}

function room() { return limits.ANSWER_MAX; }

function readFolder(dir, declared, manifest) {
  const out = { files: Object.create(null), stale: [] };
  let names = [];
  try { names = fs.readdirSync(dir); } catch (e) { return out; }
  names.sort().forEach(function (name) {
    if (!/\.json$/.test(name) || name === manifest) return;
    const stem = name.slice(0, -5);
    if (!STEM_RE.test(stem)) return;
    let parsed = null;
    try { parsed = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')); } catch (e) { parsed = null; }
    if (!isPlain(parsed) || typeof parsed.description !== 'string') return;
    if (declared.indexOf(stem) === -1) { out.stale.push(name); return; }
    out.files[stem] = name;
  });
  return out;
}

function fsVerbs(dir, prefix) {
  const root = path.resolve(String(dir || ''));
  function inside(p) {
    const rel = String(p == null ? '' : p);
    if (!rel || path.isAbsolute(rel)) throw refusal('bad-request', { why: 'a path inside the branch folder' });
    if (rel.indexOf('\0') !== -1) throw refusal('bad-request', { why: 'a path holds no NUL' });
    const full = path.resolve(root, rel);
    if (full.indexOf(root + path.sep) !== 0) throw refusal('bad-request', { why: 'nothing above the branch folder' });
    return full;
  }
  function read(full) { try { return fs.readFileSync(full, 'utf8'); } catch (e) { return null; } }
  function writable(full) {
    const rel = path.relative(fileSystem.ROOT_DIR, full);
    if (!rel || rel.indexOf('..') === 0 || path.isAbsolute(rel)) return full;
    if (!fileSystem.fileWritable(rel.split(path.sep).join('/'))) throw refusal('bad-request', { why: 'a core file is not written: ' + rel.split(path.sep).join('/') });
    return full;
  }
  function write(full, text) {
    writable(full);
    try {
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, String(text == null ? '' : text), 'utf8');
    } catch (e) { throw refusal('bad-request', { why: 'the file system refused this path: ' + String((e && e.code) || 'error') }); }
    return { saved: true };
  }
  const v = {};
  v[prefix + 'FS.loadFile'] = { request: { path: '' }, reply: {}, handler: function (a) { return { text: read(inside(a.path)) }; } };
  v[prefix + 'FS.saveFile'] = { request: { path: '', content: '' }, reply: { saved: true }, handler: function (a) { return write(inside(a.path), a.content); } };
  v[prefix + 'FS.deleteFile'] = { request: { path: '' }, reply: { deleted: false }, handler: function (a) {
    const full = writable(inside(a.path));
    try { fs.unlinkSync(full); return { deleted: true }; } catch (e) { return { deleted: false }; }
  } };
  v[prefix + 'FS.statFile'] = { request: { path: '' }, reply: {}, handler: function (a) {
    try { const s = fs.statSync(inside(a.path)); return { size: s.size, mtimeMs: s.mtimeMs, birthtimeMs: s.birthtimeMs }; } catch (e) { if (e && e.refusal) throw e; return {}; }
  } };
  v[prefix + 'FS.fileExists'] = { request: { path: '' }, reply: { exists: false }, handler: function (a) { return { exists: fs.existsSync(inside(a.path)) }; } };
  v[prefix + 'FS.path'] = { request: { path: '' }, reply: {}, handler: function (a) {
    const full = inside(a.path);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return { path: null };
    const rel = path.relative(fileSystem.ROOT_DIR, full);
    if (!rel || rel.indexOf('..') === 0 || path.isAbsolute(rel)) return { path: null };
    return { path: rel.split(path.sep).join('/') };
  } };
  v[prefix + 'FS.loadJsonValue'] = { request: { path: '' }, reply: {}, handler: function (a) {
    const text = read(inside(a.path));
    try { return { value: text == null ? null : JSON.parse(text) }; } catch (e) { return { value: null }; }
  } };
  v[prefix + 'FS.saveJsonValue'] = { request: { path: '', value: {} }, reply: { saved: true }, handler: function (a) { return write(inside(a.path), JSON.stringify(a.value, null, 2)); } };
  v[prefix + 'FS.search'] = { request: { q: '' }, reply: { items: [{ key: '', label: '' }], more: false }, handler: function (a) {
    const words = String((a && a.q) || '').trim();
    let names = [];
    try { names = fs.readdirSync(root).sort(); } catch (e) { names = []; }
    const bucket = createProbabilityBucket(Infinity);
    names.map(function (name) { return { key: name, label: name }; }).forEach(function (item, i) {
      const tie = 1e-9 / (1 + i);
      if (!words) { bucket.seatFor(0.5 + tie, item); return; }
      const p = Number(probabilityStringObjectMatch(words, item)) || 0;
      bucket.seatFor(Math.min(1, p * (1 - 1e-6) + tie), item);
    });
    const out = bucket.serialize(function (item) { return item; }, room() - 512);
    return { items: out.items, more: !!out.more };
  } };
  return v;
}

function branch(dir, opts) {
  const o = opts || {};
  const prefix = String(o.prefix || '');
  const verbs = Object.assign(Object.create(null), fsVerbs(dir, prefix));
  const stale = o.declared ? readFolder(dir, o.declared, o.manifest || '').stale : [];
  return { verbs: verbs, stale: stale };
}
function stale(dir, declared) { return readFolder(dir, declared || [], '').stale; }


module.exports = { branch: branch, stale: stale, AGENTS_FILE: AGENTS_FILE };
