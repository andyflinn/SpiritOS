'use strict';

// spirit/run/spirit/introSpector/script.js
// ONE BRANCH FOLDER, READ AND WRITTEN BY ITS OWNER (goal/G10.5, made FS alone by goal/G30.4).
//
//   A branch folder holds AGENTS.md and one description file per verb (<verb>.json), and whatever its consumers
//   place there (verb.design.md, README.md), and the branch's script.js, which spirit.js reads
//   (some hold more code beside it: desk's cacheRules.js, a test/ folder). Where it sits: an app of
//   spirit/app/<name>/ has it at its top (appServer.withAgents, goal/G43.27), a node branch's is spirit/<branch>/
//   (asked by that path alone).
//
//   branch(folder) answers the folder's FS verbs, FS.<name> with the kernel's fs names and a search, scoped to the
//   folder. The AGENTS verbs that stood here (AGENTS, AGENTS.introspect, AGENTS.<verb>) are gone: an agent reads
//   AGENTS.md and the verb files through FS (Andy, 2026-10-20: "cannot the agent simply use FS to retrieve the
//   AGENTS.md file of the verb.json files?"). The verb file is still the allow mark: a verb without one is not offered.
//
// WHICH .json FILES ARE VERB FILES: one whose name is a verb name, that is not the server's manifest, and that
// parses to an object with a string description. A verb file naming a verb nobody declared is said at boot.

// The spirit object first, as the global spirit (goal/G40.1): app servers load this file too, so it takes what it needs from spirit.
require('../script.js');
const fs = require('fs');
const path = require('path');
// The node's file system: its write gate for a path under spirit/run (goal/G40.6).
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
// The probability modules (goal/G29.19): FS.search ranks with them.
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const limits = spirit.requireScript('spirit/limits/script.js');

const AGENTS_FILE = 'AGENTS.md';
// A verb name as the server takes it, without the branch's own uppercase.
const STEM_RE = /^[a-z_][A-Za-z0-9_.-]{0,63}$/;

function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function refusal(code, extra) {
  const e = new Error(code);
  e.refusal = code;
  if (extra) e.extra = extra;
  return e;
}

// The room one answer has.
function room() { return limits.ANSWER_MAX; }

// The verb files of a folder: {stem: fileName}, and the files that name no
// declared verb. `declared` is the list of verb names the module answers,
// each as the file's stem names it (with the namespace prefix stripped on
// the node, where the folder is the namespace).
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

// THE BRANCH OF ONE FOLDER, in the declaration form {request, reply, handler}.
// opts: { declared: [stem...], manifest, prefix }
//   prefix        '' on a process server, the namespace and a dot on the node ('fs.', 'contact.', server/node.js): it goes before
//                 every verb name the branch answers and lists
// Answers { verbs: {name: declaration}, stale: [fileName] }: the FS verbs
// (fsVerbs, below) on every folder, AGENTS.md or not.
// ── FS: THE BRANCH FOLDER, TO ITS OWNER (goal/G30.4) ─────────────────────
//
//   Andy, 2026-10-20: "introSpector will ALWAYS supply the following owner-VERB: FS: it will be a spirit.fs object,
//   scoped to the introSpectors folder", "it will allow any introSpector consumer to place it's on remarks into that
//   folder, for example verb.design.md, README.md for the branch", "the exact names that the kernel has in the fs
//   section, scoped to the branch folder in the same way that the kernel equivalents are scoped to spirit/run/", and
//   on listing, "then put a search in there."
//
// One owner verb, multiplexed as AGENTS was: FS.<name>, with the kernel's own names. A path is inside the folder or
// refused; nothing above it is ever reached. Annotations are the node's sidecars, so those two go through fileSystem.js,
// for a folder under spirit/run.
// A CORE FILE IS NOT WRITTEN (goal/G43.23, item 1; Andy, goal/G30.21, quoted in fileSystem.js: "only "core" files are
// write-protected"): FS.saveFile, FS.saveJsonValue and FS.deleteFile ask fileSystem.fileWritable, the kernel's own gate,
// for every path under spirit/run, and refuse what it refuses. On the node a branch folder is spirit/<branch>/, core
// every file, so <ns>.FS.saveFile cannot overwrite spirit/<ns>/script.js; a process server's branch folder takes its
// non-core files.
function fsVerbs(dir, prefix) {
  const root = path.resolve(String(dir || ''));
  function inside(p) {
    const rel = String(p == null ? '' : p);
    if (!rel || path.isAbsolute(rel)) throw refusal('bad-request', { why: 'a path inside the branch folder' });
    // A NUL IS NO PART OF A FILE NAME (goal/G41.30; the red: a NUL in the path made FS.saveFile throw, a handler failed):
    // refused here, the one gate of every FS verb.
    if (rel.indexOf('\0') !== -1) throw refusal('bad-request', { why: 'a path holds no NUL' });
    const full = path.resolve(root, rel);
    if (full.indexOf(root + path.sep) !== 0) throw refusal('bad-request', { why: 'nothing above the branch folder' });
    return full;
  }
  function read(full) { try { return fs.readFileSync(full, 'utf8'); } catch (e) { return null; } }
  // The kernel's write gate, for a path under spirit/run: a core file, a node state file or a sidecar is refused.
  function writable(full) {
    const rel = path.relative(fileSystem.ROOT_DIR, full);
    if (!rel || rel.indexOf('..') === 0 || path.isAbsolute(rel)) return full;
    if (!fileSystem.fileWritable(rel.split(path.sep).join('/'))) throw refusal('bad-request', { why: 'a core file is not written: ' + rel.split(path.sep).join('/') });
    return full;
  }
  // A NAME THE FILE SYSTEM WILL NOT TAKE IS REFUSED, NEVER A HANDLER FAILED (goal/G41.30; the red: control characters or
  // <, > in a path made every FS save answer 500): Windows refuses what Linux takes, so the file system decides and its
  // refusal is said.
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
  // WHERE A FILE OF THE FOLDER IS, FROM THE RUN ROOT (goal/G41.28; Andy, his approval set unless a valid objection, and
  // wsl withdrew its own): the path a GET of the node takes, so a file of any size travels as a GET does, on loopback and
  // through the face alike (faceHome streams it in pieces), where loadFile answers one answer. null when the folder holds
  // no such file. Owner only and ungrantable, as the whole FS group (apiDoor, apiAuth).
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
  // NO LIST, A SEARCH (Andy's rule: "no lists, only searches"): the folder's file names ranked against the words,
  // every file in name order with none, cut in bytes to one answer with `more`.
  v[prefix + 'FS.search'] = { request: { q: '' }, reply: { items: [{ key: '', label: '' }], more: false }, handler: function (a) {
    const words = String((a && a.q) || '').trim();
    let names = [];
    try { names = fs.readdirSync(root).sort(); } catch (e) { names = []; }
    const bucket = createProbabilityBucket(Infinity);
    // THE ROW WHOLE (spirit/testicle/test/any/searchRules/script.js): each item as the answer serves it, { key, label }, matched as it is.
    names.map(function (name) { return { key: name, label: name }; }).forEach(function (item, i) {
      const tie = 1e-9 / (1 + i);
      if (!words) { bucket.seatFor(0.5 + tie, item); return; }
      const p = Number(probabilityStringObjectMatch(words, item)) || 0;
      if (p > 0) bucket.seatFor(Math.min(1, p * (1 - 1e-6) + tie), item);
    });
    const out = bucket.serialize(function (item) { return item; }, room() - 512);
    return { items: out.items, more: !!out.more };
  } };
  return v;
}

function branch(dir, opts) {
  const o = opts || {};
  const prefix = String(o.prefix || '');
  // FS IS ALL THERE IS (goal/G30.4): the AGENTS verbs went (Andy, 2026-10-20: "cannot the agent simply use FS to
  // retrieve the AGENTS.md file of the verb.json files?"), so the folder is read through FS alone. A verb file naming
  // a verb nobody declared is still said at boot (stale).
  const verbs = Object.assign(Object.create(null), fsVerbs(dir, prefix));
  const stale = o.declared ? readFolder(dir, o.declared, o.manifest || '').stale : [];
  return { verbs: verbs, stale: stale };
}
// THE NODE'S ONE USE (goal/G43.20; Andy: "those owner only FS verbs are no longer needed, because not the api ID spirit.fs
// or spirit.api.desk ARE the path to all those files"): no branch of the node carries the FS set, so the node and its app
// servers ask only for the verb files of a folder that name no declared verb. branch() above stays the relay's, whose
// spirit/relay/ folder has no spirit.fs to be reached by.
function stale(dir, declared) { return readFolder(dir, declared || [], '').stale; }

// claim(table, namespace, by, declarations) STOOD HERE (goal/G10.5). It signed a module's verbs up on the node's
// table and wrapped their AGENTS verbs for the web door: the node's wiring, not introspection. It moved into
// the node's mount (goal/G30.4; Andy, 2026-10-20: "it does NOT belong in introSpector. a namespace container is not
// known by the namespace.").

module.exports = { branch: branch, stale: stale, AGENTS_FILE: AGENTS_FILE };
