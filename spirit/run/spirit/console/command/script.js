'use strict';
const fs = require('fs');
const path = require('path');
const fsAsked = spirit.requireScript('spirit/fs/script.js');
Promise.resolve(fsAsked).then(null, function () {  });
const appAsked = spirit.requireScript('spirit/app/script.js');
Promise.resolve(appAsked).then(null, function () {  });
const arrivals = spirit.requireScript('spirit/peer/arrivals/script.js');
const streamBundle = spirit.requireScript('spirit/streamBundle/script.js');
const trafficLog = spirit.requireScript('spirit/trafficLog/script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

const RUN = spirit.runRoot;
const STATE = path.join(RUN, 'spirit', 'state', 'console', 'node.json');
const POINTER = path.join(RUN, 'spirit', 'state', 'console', 'since.json');
const POINTER_TRIES = 100;
const POINTER_WAIT_MS = 50;
function pointer() {
  try {
    const v = JSON.parse(fs.readFileSync(POINTER, 'utf8'));
    return v && typeof v.since === 'number' && isFinite(v.since) ? v.since : 0;
  } catch (e) { return 0; }
}
function pointerWritten(since) {
  fs.mkdirSync(path.dirname(POINTER), { recursive: true });
  for (let n = 1; ; n += 1) {
    try { fs.writeFileSync(POINTER, JSON.stringify({ since: since })); return; } catch (e) {
      if ((e.code !== 'EBUSY' && e.code !== 'EPERM') || n >= POINTER_TRIES) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, POINTER_WAIT_MS);
    }
  }
}
const HISTORY_MAX = 256;
const NAME = /^[A-Za-z0-9_-]+$/;
const ROOT = 'spirit';

const WAIT_TIMEOUT_DEFAULT = 600;
function state() {
  let s = null;
  try { s = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) { s = null; }
  const p = s && typeof s.path === 'string' && (s.path === ROOT || s.path.indexOf(ROOT + '.') === 0) ? s.path : ROOT;
  const h = s && Array.isArray(s.history) ? s.history.filter(function (l) { return typeof l === 'string'; }) : [];
  const w = s && Array.isArray(s.waits) ? s.waits.filter(function (l) { return typeof l === 'string' && l; }) : [];
  const t = s && Number.isInteger(s.timeout) && s.timeout > 0 ? s.timeout : WAIT_TIMEOUT_DEFAULT;
  return { path: p, history: h.slice(-HISTORY_MAX), waits: w, timeout: t, since: pointer() };
}
function save(s) {
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify({ path: s.path, history: s.history.slice(-HISTORY_MAX), waits: s.waits || [],
    timeout: s.timeout || WAIT_TIMEOUT_DEFAULT }, null, 2));
}
function relative(p) { return p === ROOT ? '' : p.slice(ROOT.length + 1); }

function there(p) {
  return Promise.resolve(fsAsked).then(function (f) { return f.stat({ path: spirit.slashedPath(p) }); })
    .then(function (b) { return !!b && typeof b.size === 'number'; }, function () { return false; });
}

function refused(s, code, why) { return { ok: false, out: JSON.stringify({ ok: false, code: code, error: why }, null, 2), path: s.path }; }
function logged(s, line) {
  const l = String(line || '').trim();
  s.history.push(s.path !== ROOT ? relative(s.path) + ' ' + l : l);
  save(s);
}
function moved(s, to) {
  s.path = to;
  s.history.push(to !== ROOT ? 'path ' + relative(to) : 'path <<');
  save(s);
  return { ok: true, out: to, path: to };
}

function pathCommand(s, arg) {
  if (!arg) return Promise.resolve({ ok: true, out: s.path, path: s.path });
  if (arg === '<' || arg === '<<') {
    if (s.path === ROOT) return Promise.resolve(refused(s, 'at-the-root', 'already at the root: spirit'));
    return Promise.resolve(moved(s, arg === '<<' ? ROOT : s.path.split('.').slice(0, -1).join('.')));
  }
  const asked = arg.split('.');
  if (!asked.every(function (n) { return NAME.test(n); })) return Promise.resolve(refused(s, 'no-such-path', 'no such path: ' + arg));
  const to = spirit.childPath(s.path, asked.join('.'));
  return there(to).then(function (yes) { return yes ? moved(s, to) : refused(s, 'no-such-path', 'no such path: ' + to); });
}

function dirOf(p) { return spirit.slashedPath(p); }
function apiFiles(p) { return [spirit.appParts(dirOf(p)).script]; }
function branchAt(file) {
  return Promise.resolve(spirit.requireScript(file));
}
function apiAt(p) {
  const files = apiFiles(p);
  const one = function (i) {
    if (i >= files.length) return Promise.resolve(null);
    const file = files[i];
    return Promise.resolve(fsAsked).then(function (f) { return f.stat({ path: file }); }).then(function (b) {
      if (!b || typeof b.size !== 'number') return null;
      return branchAt(file);
    }).then(function (at) {
      return at && at.verbs && typeof at.verbs === 'object' ? at : null;
    }).then(null, function () { return null; }).then(function (at) { return at || one(i + 1); });
  };
  return one(0);
}
const BUILT_IN = spirit.requireScript('spirit/server/app/verbs/script.js');
const AUTO_VERBS = { remote: BUILT_IN.verbs.remote, debug: BUILT_IN.verbs.debug };
function served(p) {
  const m = /^spirit\.app\.([A-Za-z0-9_-]+)$/.exec(p);
  if (!m) return Promise.resolve(false);
  const dir = spirit.slashedPath(p);
  const onDisc = function () {
    try {
      const run = spirit.runRoot;
      return fs.existsSync(path.join(run, ...spirit.appParts(dir).server.split('/')));
    } catch (e) { return null; }
  };
  const fresh = function () {
    if (typeof spirit.isNode === 'function' && spirit.isNode()) { const yes = onDisc(); if (yes !== null) return Promise.resolve(yes); }
    const key = p;
    return Promise.resolve(appAsked).then(function () {
      return spirit.app.searchApp({ q: m[1] });
    }).then(function (r) {
      const row = ((r && r.items) || []).filter(function (it) { return it && it.key === key; })[0];
      let o = null;
      try { o = row ? JSON.parse(String(row.label || '')) : null; } catch (e) { o = null; }
      return !!(o && o.nodeMount === true);
    }, function () { return false; });
  };
  return fresh();
}
function verbsAt(p) {
  return apiAt(p).then(function (at) {
    if (!at) return null;
    return served(p).then(function (yes) { return yes ? Object.assign({}, AUTO_VERBS, at.verbs) : at.verbs; });
  });
}
function usageOf(verb, request) {
  return [verb].concat(Object.keys(rulesOf(request)).map(function (k) {
    const rule = typeof rulesOf(request)[k] === 'string' ? rulesOf(request)[k] : JSON.stringify(rulesOf(request)[k]);
    const one = k + '=<' + rule.replace(/\?$/, '') + '>';
    return /\?$/.test(rule) ? '[' + one + ']' : one;
  })).join(' ');
}
function verbCommandOf(s, verb, line) {
  return verbsAt(s.path).then(function (verbs) {
    if (!verbs) return refused(s, 'no-branch', 'no branch here: ' + s.path + ' has no script.js');
    if (!verb) { logged(s, line); return { ok: true, out: JSON.stringify(Object.keys(verbs).sort(), null, 2), path: s.path }; }
    if (!Object.prototype.hasOwnProperty.call(verbs, verb)) return refused(s, 'no-such-verb', 'no such verb at ' + s.path + ': ' + verb);
    const file = dirOf(s.path) + '/' + verb + '.json';
    return Promise.resolve(fsAsked).then(function (f) { return f.load({ path: file }); }).then(function (r) {
      const j = JSON.parse(String((r && r.text) || ''));
      const out = Object.assign({}, j, { usage: usageOf(verb, verbs[verb]) });
      logged(s, line);
      return { ok: true, out: JSON.stringify(out, null, 2), path: s.path };
    }, function () { return refused(s, 'no-such-verb', 'no description of ' + verb + ' at ' + s.path); });
  });
}

function wordsOf(line) {
  const text = String(line || '');
  const out = [];
  let word = '';
  let open = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    const next = text.charAt(i + 1);
    if (c === '\\' && (next === '"' || next === '\\')) { word += next === '"' ? ESC_QUOTE : ESC_SLASH; i++; continue; }
    if (c === '"') open = !open;
    if (!open && /\s/.test(c)) { if (word) out.push(word); word = ''; continue; }
    word += c;
  }
  if (open) return null;
  if (word) out.push(word);
  return out.map(function (w) {
    const eq = w.indexOf('=');
    const name = eq > 0 && w.charAt(0) !== '"' ? w.slice(0, eq + 1) : '';
    const value = w.slice(name.length);
    return (name + (/^"[^"]*"$/.test(value) ? value.slice(1, -1) : value)).split(ESC_QUOTE).join('"').split(ESC_SLASH).join('\\');
  });
}
const ESC_QUOTE = '\u0000q';
const ESC_SLASH = '\u0000s';
const TYPE_KIND = /(^|\/)type\/(number|boolean|object)(\/|$)/;
function valueOf(rule, text) {
  if (rule !== null && typeof rule === 'object') { try { return JSON.parse(text); } catch (e) { return text; } }
  const r = String(rule || '').replace(/\?$/, '');
  const kind = (TYPE_KIND.exec(r) || [])[2] || '';
  if (kind === 'number') return text.trim() === '' ? text : Number(text);
  if (kind === 'boolean') return text === 'true' ? true : text === 'false' ? false : text;
  if (kind === 'object') { try { return JSON.parse(text); } catch (e) { return text; } }
  return text;
}
function rulesOf(spec) {
  if (typeof spec !== 'string') return spec || {};
  let T = null;
  const typePath = spec.replace(/\?$/, '');
  try { T = spirit.requireScript(typePath); } catch (e) { T = null; }
  return T && T.members && typeof T.members === 'object' && !Array.isArray(T.members) ? T.members : {};
}
function verbCommand(s, verbs, words, line) {
  const verb = words[0];
  const rules = rulesOf(verbs[verb]);
  const args = {};
  for (let i = 1; i < words.length; i++) {
    const eq = words[i].indexOf('=');
    if (eq < 1) return Promise.resolve(refused(s, 'bad-argument', 'not name=value: ' + words[i]));
    const name = words[i].slice(0, eq);
    if (!Object.prototype.hasOwnProperty.call(rules, name)) return Promise.resolve(refused(s, 'no-such-argument', verb + ' has no argument ' + name));
    args[name] = valueOf(rules[name], words[i].slice(eq + 1));
  }
  return apiAt(s.path).then(function (at) {
    const named = at && at.functions && typeof at.functions[verb] === 'string' ? at.functions[verb] : verb;
    const file = (at && at._spiritPath) || apiFiles(s.path)[apiFiles(s.path).length - 1];
    return branchAt(file).then(function (branch) { return branch[named](args); });
  }).then(function (answer) {
    logged(s, line);
    return { ok: true, out: JSON.stringify(answer === undefined ? null : answer, null, 2), path: s.path };
  }, function (e) {
    const body = e && e.body && typeof e.body === 'object' && !Array.isArray(e.body) && Object.keys(e.body).length ? e.body : { ok: false, code: (e && e.code) || 'refused', error: (e && e.message) || String(e) };
    return { ok: false, out: JSON.stringify(body, null, 2), path: s.path };
  });
}

const WAIT_TIMED_OUT = 3;
const WAIT_POLL_MS = 500;
const WAIT_READ_MAX = 500;
const WAIT_LOCK = path.join(RUN, 'spirit', 'state', 'console', 'wait.pid');

function waitRowOf(text) {
  const words = wordsOf(text);
  if (!words || !words.length) return null;
  const m = /^call=([A-Za-z]\w*(?:\.[A-Za-z]\w*)*\.\S+)$/.exec(words[0]);
  if (!m) return null;
  const filters = [];
  for (let i = 1; i < words.length; i++) {
    const eq = words[i].indexOf('=');
    if (eq < 1) return null;
    filters.push([words[i].slice(0, eq), words[i].slice(eq + 1)]);
  }
  return { name: m[1], filters: filters };
}
function argsOf(body, name) {
  if (!body || body.call !== name) return null;
  return body.args && typeof body.args === 'object' && !Array.isArray(body.args) ? body.args : {};
}
function fieldOf(o, name) { return String(name).split('.').reduce(function (v, k) { return v !== null && typeof v === 'object' ? v[k] : undefined; }, o); }
function matches(o, filters) {
  return filters.every(function (f) { const v = fieldOf(o, f[0]); return v !== undefined && v !== null && String(typeof v === 'object' ? JSON.stringify(v) : v) === f[1]; });
}
function matchesOf(row, rows) {
  const env = arrivals.envelopeOf(String(row.payload || ''));
  if (!env || !env.body || typeof env.body !== 'object') return [];
  const out = [];
  rows.forEach(function (text) {
    const w = waitRowOf(text);
    const args = w ? argsOf(env.body, w.name) : null;
    if (!args) return;
    const base = { wait: text, at: row.at, peer: row.peer || '', app: env.app, call: w.name };
    if (/\.listener$/.test(w.name) && typeof args.json === 'string') {
      (streamBundle.unpack(args.json) || []).forEach(function (e) {
        if (matches(e.row || {}, w.filters)) out.push(Object.assign({ entry: e }, base));
      });
    } else if (matches(args, w.filters)) out.push(Object.assign({ args: args }, base));
  });
  return out;
}
function liveLock() {
  let pid = 0;
  try { pid = Number(fs.readFileSync(WAIT_LOCK, 'utf8')); } catch (e) { pid = 0; }
  if (!(pid > 0) || pid === process.pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return false; }
}
function waitCommand(s, words, line) {
  const sub = words[0] || '';
  if (sub === 'list' && words.length === 1) { logged(s, line); return Promise.resolve({ ok: true, out: JSON.stringify(s.waits, null, 2), path: s.path }); }
  if (sub === 'timeout') {
    const n = Number(words[1]);
    if (words.length !== 2 || !Number.isInteger(n) || n <= 0) return Promise.resolve(refused(s, 'bad-argument', 'wait timeout <seconds>, a whole number above 0'));
    s.timeout = n; logged(s, line);
    return Promise.resolve({ ok: true, out: JSON.stringify({ timeout: n }, null, 2), path: s.path });
  }
  if (sub === 'add' || sub === 'remove') {
    const text = words.slice(1).join(' ');
    if (sub === 'add') {
      if (!waitRowOf(text)) return Promise.resolve(refused(s, 'bad-argument', 'wait add call=<branch>.<verb> [<field>=<value> ...]'));
      if (s.waits.indexOf(text) !== -1) return Promise.resolve(refused(s, 'already-there', 'already a wait-row: ' + text));
      s.waits.push(text);
    } else {
      const at = s.waits.indexOf(text);
      if (at === -1) return Promise.resolve(refused(s, 'no-such-wait', 'no such wait-row: ' + text));
      s.waits.splice(at, 1);
    }
    logged(s, line);
    return Promise.resolve({ ok: true, out: JSON.stringify(s.waits, null, 2), path: s.path });
  }
  if (sub) return Promise.resolve(refused(s, 'no-such-command', 'no such command: wait ' + words.join(' ')));
  if (!s.waits.length) return Promise.resolve(refused(s, 'no-waits', 'no wait-row is configured: wait add call=<branch>.<verb> first'));
  if (liveLock()) return Promise.resolve(refused(s, 'already-waiting', 'a wait already runs on this node'));
  fs.mkdirSync(path.dirname(WAIT_LOCK), { recursive: true });
  fs.writeFileSync(WAIT_LOCK, String(process.pid));
  const unlock = function () { try { if (Number(fs.readFileSync(WAIT_LOCK, 'utf8')) === process.pid) fs.unlinkSync(WAIT_LOCK); } catch (e) {  } };
  process.once('exit', unlock);
  const log = trafficLog.createTrafficLog({ rootDir: RUN });
  if (!s.since) { s.since = Date.now(); pointerWritten(s.since); }
  const deadline = Date.now() + s.timeout * 1000;
  const notes = [];
  const oldest = (log.arrivals({ limit: 1 }) || [])[0];
  if (oldest && Number(oldest.at) > s.since) notes.push({ shed: true, since: s.since, oldest: oldest.at });
  const movePointer = function (since, withLine) {
    pointerWritten(since);
    try { if (withLine) logged(state(), line); } catch (e) { if (!e || (e.code !== 'EBUSY' && e.code !== 'EPERM')) throw e; }
  };
  return new Promise(function (settle) {
    let timer = null;
    let watcher = null;
    let over = false;
    const resolve = function (r) { over = true; clearTimeout(timer); try { if (watcher) watcher.close(); } catch (e) {  } settle(r); };
    const soon = function (ms) { clearTimeout(timer); timer = setTimeout(look, ms); };
    try { watcher = fs.watch(path.dirname(nodeStore.dbPath(RUN)), function () { if (!over) soon(0); }); } catch (e) { watcher = null; }
    function look() {
      if (over) return;
      let rows = [];
      try { rows = log.arrivals({ since: s.since, limit: WAIT_READ_MAX }) || []; } catch (e) { rows = []; }
      const waits = state().waits;
      let found = [];
      rows.forEach(function (row) { found = found.concat(matchesOf(row, waits)); });
      if (rows.length) {
        const out = notes.concat(found).map(function (o) { return JSON.stringify(o); }).join('\n');
        s.since = rows[rows.length - 1].at;
        const since = s.since;
        if (found.length) { unlock(); resolve({ ok: true, out: out, path: s.path, printed: function () { movePointer(since, true); } }); return; }
        movePointer(since, false);
        if (rows.length >= WAIT_READ_MAX) { soon(0); return; }
      }
      if (Date.now() >= deadline) {
        unlock();
        resolve({ ok: false, exit: WAIT_TIMED_OUT, out: notes.concat([{ timeout: s.timeout, nothing: true }]).map(function (o) { return JSON.stringify(o); }).join('\n'), path: s.path });
        return;
      }
      soon(Math.min(WAIT_POLL_MS, Math.max(0, deadline - Date.now())));
    }
    look();
  });
}

function run(line) {
  const words = wordsOf(line);
  const s = state();
  if (words === null) return Promise.resolve(refused(s, 'open-quote', 'a quote is left open: ' + String(line).trim()));
  if (!words.length) return Promise.resolve({ ok: true, out: '', path: s.path });
  if (words[0] === 'path' && words.length <= 2) return pathCommand(s, words[1] || '');
  if (words[0] === 'verb' && words.length <= 2 && (words[1] || '').indexOf('=') === -1) return verbCommandOf(s, words[1] || '', line);
  if (words[0] === 'wait') return waitCommand(s, words.slice(1), line);
  return verbsAt(s.path).then(function (verbs) {
    if (verbs && Object.prototype.hasOwnProperty.call(verbs, words[0])) return verbCommand(s, verbs, words, line);
    return refused(s, 'no-such-command', 'no such command: ' + words.join(' '));
  });
}

module.exports = { run: run, state: state, verbsAt: verbsAt, relative: relative, ROOT: ROOT, HISTORY_MAX: HISTORY_MAX };
