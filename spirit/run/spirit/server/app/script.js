'use strict';



const fs = require('fs');
const path = require('path');
const http = require('http');
const errors = spirit.requireScript('spirit/error/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const streamBundle = spirit.requireScript('spirit/streamBundle/script.js');
const streamData = spirit.requireScript('spirit/client/script.js');
const processJob = spirit.requireScript('spirit/job/processjob/script.js');
const peerClient = spirit.requireScript('spirit/peer/client/script.js');
const introSpector = spirit.requireScript('spirit/introSpector/script.js');
const coreFiles = spirit.requireScript('spirit/fs/coreFiles/script.js');
const grantBranch = spirit.requireScript('spirit/grant/script.js');
[grantBranch].forEach(function (b) { Promise.resolve(b).then(null, function () {  }); });

const RESERVED = ['ok'];
const VERB_RE = /^[A-Za-z_][A-Za-z0-9_.-]{0,63}$/;

function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function takesNothing(a) { return isPlain(a) && Object.keys(a).length === 0; }

function matches(proto, value, more) {
  if (isPlain(proto)) {
    if (!isPlain(value)) return false;
    const want = Object.keys(proto).sort();
    if (more) {
      if (!want.every(function (k) { return Object.prototype.hasOwnProperty.call(value, k); })) return false;
    } else if (want.join('\n') !== Object.keys(value).sort().join('\n')) return false;
    return want.every(function (k) { return matches(proto[k], value[k], more); });
  }
  if (Array.isArray(proto)) {
    if (!Array.isArray(value)) return false;
    return proto.length === 0 || value.every(function (v) { return matches(proto[0], v, more); });
  }
  if (proto === null) return value === null;
  return typeof value === typeof proto;
}

const declared = Object.create(null);
let declaredBy = '';

function declareCodes(name, codes) {
  declaredBy = String(name || '');
  declared['no-remote-support'] = { status: 409, text: 'no remote support' };
  if (codes === undefined || codes === null) return;
  if (!isPlain(codes)) throw new Error('appServer: codes must be an object of {code: {status, text}}');
  Object.keys(codes).forEach(function (code) {
    const row = codes[code];
    if (!/^[a-z][a-z0-9-]*$/.test(code)) throw new Error('appServer: "' + code + '" is not a code name');
    if (!isPlain(row) || typeof row.text !== 'string' || !row.text || typeof row.status !== 'number') {
      throw new Error('appServer: code "' + code + '" needs status (a number) and text (a string)');
    }
    if (errors.byCode(code)) throw new Error('appServer: code "' + code + '" is the shared register\'s and cannot be declared');
    declared[code] = { status: row.status, text: row.text };
  });
}

function knownCode(code) { return !!declared[code] || !!errors.byCode(code); }

function refusal(code, extra) {
  const own = declared[code];
  if (own) {
    const out = { ok: false, code: code, error: declaredBy + ': ' + own.text };
    if (extra) out.extra = extra;
    return { status: own.status, body: out };
  }
  const e = errors.byCode(code);
  const out = { ok: false, code: code, error: e ? e.text : code };
  if (extra) out.extra = extra;
  return { status: e ? e.status : 500, body: out };
}

function checkVerbs(verbs) {
  if (!isPlain(verbs)) throw new Error('appServer: verbs must be an object of {name: {handler}}');
  Object.keys(verbs).forEach(function (name) {
    if (RESERVED.indexOf(name) !== -1) throw new Error('appServer: "' + name + '" is reserved and cannot be a verb');
    if (!VERB_RE.test(name)) throw new Error('appServer: "' + name + '" is not a verb name');
    const v = verbs[name];
    if (!isPlain(v) || typeof v.handler !== 'function') {
      throw new Error('appServer: verb "' + name + '" needs a handler');
    }
    if ('background' in v && v.background !== true) {
      throw new Error('appServer: verb "' + name + '" declares background, which takes true or nothing');
    }
  });
}

function createAppServer(verbs, opts) {
  checkVerbs(verbs);
  const fallback = opts && typeof opts.fallback === 'function' ? opts.fallback : null;
  const gate = opts && typeof opts.gate === 'function' ? opts.gate : null;
  const runtime = Object.create(null);

  function route(req, caller) {
    if (!isPlain(req) || Object.keys(req).length !== 1) return Promise.resolve(refusal('bad-request', { why: 'one verb per call, as {verb: {args}}' }));
    const name = Object.keys(req)[0];
    const gated = gate ? gate(name, req[name], caller) : null;
    if (gated) return gated;
    if (!Object.prototype.hasOwnProperty.call(verbs, name)) return Promise.resolve(refusal('no-such-verb', { verb: name }));
    const args = req[name];
    const fits = typeof verbs[name].accepts === 'function' ? verbs[name].accepts(args) : takesNothing(args);
    if (!fits) return Promise.resolve(refusal('no-such-argument', { verb: name }));
    const marked = verbs[name].background === true
      ? function (a) { return Object.assign({ kind: 'background' }, a); }
      : function (a) { return a; };
    return Promise.resolve().then(function () {
      return caller === undefined ? verbs[name].handler(args) : verbs[name].handler(args, caller);
    }).then(function (reply) {
      return marked({ status: 200, body: reply });
    }, function (e) {
      if (e && e.checked && typeof e.checked === 'object' && e.checked.body) return marked(e.checked);
      if (e && typeof e.refusal === 'string' && knownCode(e.refusal)) return marked(refusal(e.refusal, Object.assign({ verb: name }, e.extra && typeof e.extra === 'object' ? e.extra : {})));
      return marked(refusal('handler-failed', { verb: name }));
    });
  }

  function claims(httpReq) {
    const p = String(httpReq.url || '').split('?')[0];
    return httpReq.method === 'POST' && p === '/' && /^application\/json\b/i.test(String(httpReq.headers['content-type'] || ''));
  }

  function handle(httpReq, res) {
    if (fallback && !claims(httpReq)) return fallback(httpReq, res);
    const chunks = [];
    let size = 0;
    let over = false;
    httpReq.on('data', function (c) {
      size += c.length;
      if (size > limits.BODY_MAX) over = true; else chunks.push(c);
    });
    httpReq.on('end', function () {
      let answer;
      if (over) answer = Promise.resolve(refusal('app-request-too-large', { bytes: size, max: limits.BODY_MAX }));
      else if (httpReq.method !== 'POST') answer = Promise.resolve(refusal('bad-request', { why: 'POST only' }));
      else {
        let parsed;
        let ok = true;
        try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { ok = false; }
        const callerKey = String(httpReq.headers['x-spirit-caller'] || '');
        const callerLabel = String(httpReq.headers['x-spirit-label'] || '');
        let caller;
        if (httpReq.headers['x-spirit-owner'] === '1') caller = httpReq.headers['x-spirit-loopback'] === '1' ? { owner: true, loopback: true, key: callerKey, label: callerLabel } : { owner: true, key: callerKey, label: callerLabel };
        else if (callerKey) caller = { key: callerKey, label: callerLabel };
        answer = ok ? route(parsed, caller) : Promise.resolve(refusal('bad-request', { why: 'not JSON' }));
      }
      answer.then(function (a) {
        if (!(Number.isInteger(a.status) && a.status >= 100 && a.status <= 599)) {
          const said = a.body && typeof a.body === 'object' ? { code: a.body.code || '', error: a.body.error || '' } : undefined;
          a = refusal('target-unreached', said);
        }
        let text = JSON.stringify(a.body);
        const max = limits.ANSWER_MAX;
        const bytes = Buffer.byteLength(text, 'utf8');
        const local = httpReq.headers['x-spirit-owner'] === '1' && httpReq.headers['x-spirit-loopback'] === '1';
        if (bytes > max && !local) {
          a = refusal('app-answer-too-large', { bytes: bytes, max: max });
          text = JSON.stringify(a.body);
        }
        const head = { 'Content-Type': 'application/json; charset=utf-8' };
        if (a.kind === 'background') head['X-Spirit-Kind'] = 'background';
        res.writeHead(a.status, head);
        res.end(text);
      });
    });
  }

  let server = null;
  return {
    route: route,
    addVerb: function (name, declaration) {
      if (Object.prototype.hasOwnProperty.call(verbs, name)) throw new Error('appServer: verb "' + name + '" already exists');
      const one = {};
      one[name] = declaration;
      checkVerbs(one);
      verbs[name] = declaration;
      runtime[name] = true;
    },
    dropVerb: function (name) {
      if (!runtime[name]) throw new Error('appServer: "' + name + '" is not a runtime verb and cannot be dropped');
      delete verbs[name];
      delete runtime[name];
    },
    listen: function (target, cb) {
      server = http.createServer(handle);
      if (process.platform !== 'win32') { try { fs.unlinkSync(target); } catch (e) {  } }
      server.listen(target, cb);
      return server;
    },
    close: function (cb) { if (server) server.close(cb); else if (cb) cb(); },
  };
}

function withDebug(verbs) {
  if (Object.prototype.hasOwnProperty.call(verbs, 'debug')) return verbs;
  const all = Object.assign({}, verbs);
  all.debug = {
    handler: function (a) {
      const was = spirit.debugLog();
      const now = spirit.debugLog(typeof a.on === 'boolean' ? a.on : undefined);
      if (now !== was) reportDebug();
      return { debug: now };
    },
  };
  return all;
}
function reportDebug() {
  try {
    Promise.resolve(processJob.report({ data: { debug: spirit.debugLog() === true } })).catch(function () {  });
  } catch (e) {  }
}

const crypto = require('crypto');
const RUN_ROOT = spirit.runRoot;

const CACHE_LIMIT = limits.CACHE_MAX_NODE;
const CACHE_SAVE_MS = 10;
function dataSet() { return streamData; }
function blank(key) { return { key: String(key || ''), run: '', n: 0, rows: [], pushing: null, saving: null }; }
let C = blank('');
let following = null;
let stateHome = '';
function cacheDir() { return path.join(stateHome, 'cache'); }
function cacheFile(key) { return path.join(cacheDir(), dataSet().nodeId(key) + '.json'); }
function cacheBranch() { return following && following.module ? following.module : remote.name; }
const clients = new Map();
function clientOf(branch) {
  if (!branch || !/^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(String(branch))) return null;
  const file = spirit.appParts(spirit.slashedPath(String(branch))).client;
  if (clients.has(file)) return clients.get(file);
  if (!fs.existsSync(path.join(RUN_ROOT, file))) return null;
  try { const client = spirit.requireScript(file); clients.set(file, client); return client; } catch (e) { return null; }
}
function storeOfBranch() { return dataSet().storeView(clientOf(cacheBranch())); }
function drop(p) {
  const v = storeOfBranch();
  const pre = cacheBranch() + '/';
  if (v && String(p).indexOf(pre) === 0) v.del(String(p).slice(pre.length)); else dataSet().delPath(p);
}
function rules() { const c = clientOf(cacheBranch()); return c && c.cache && typeof c.cache === 'object' ? c.cache : null; }
function caching() { return !!clientOf(cacheBranch()) && (clientMode() || !!(following && following.cache)); }
function written(row) {
  const D = dataSet();
  return D.recordPaths(function () { D.takeJob({ module: cacheBranch(), data: {}, app: row }); });
}
function take(key) {
  const k = String(key || '');
  if (C.key === k) return C;
  if (C.key) { if (C.saving) { clearTimeout(C.saving); C.saving = null; } try { if (caching()) saveCache(); } catch (e) {  } }
  dataSet().clearStore(clientOf(cacheBranch()));
  C = blank(k);
  if (k && caching()) restoreCache();
  return C;
}
const rowTexts = new WeakMap();
function textOfRow(row) {
  if (!rowTexts.has(row)) { const text = JSON.stringify(row); rowTexts.set(row, { text: text, bytes: Buffer.byteLength(text, 'utf8') }); }
  return rowTexts.get(row);
}
function bytesOfRow(row) { return textOfRow(row).bytes; }
function bytesFor() {
  const envelope = Buffer.byteLength(JSON.stringify({ key: C.key, run: 'r'.repeat(16), n: Number.MAX_SAFE_INTEGER, rows: [] }), 'utf8');
  return function (rows) {
    let n = envelope + Math.max(0, rows.length - 1);
    rows.forEach(function (r) { n += bytesOfRow(r); });
    return n;
  };
}
function shedOldest(rows, limit, bytes) {
  let n = bytes(rows);
  let first = 0;
  while (rows.length - first > 1 && n > limit) { n -= bytesOfRow(rows[first]) + 1; first += 1; }
  return rows.slice(first);
}
function placedBy(R, rec) {
  const plain = C.rows.concat([rec]);
  if (!R || typeof R.keep !== 'function') return { placed: plain, rows: plain.map(function (r) { return r.row; }) };
  const byRow = new Map();
  plain.forEach(function (r) { byRow.set(r.row, r); });
  let rows = C.rows.map(function (r) { return r.row; });
  try { rows = R.keep(rows, rec.row); } catch (e) { rows = null; }
  if (!Array.isArray(rows)) rows = plain.map(function (r) { return r.row; });
  return { placed: rows.map(function (r) { return byRow.get(r); }).filter(Boolean), rows: rows };
}
function keepRow(rec) {
  const R = rules();
  const by = placedBy(R, rec);
  const rows = by.rows;
  const placed = by.placed;
  const bytes = bytesFor();
  let kept = placed;
  if (bytes(rows) > CACHE_LIMIT) {
    let left = rows;
    try { left = R && typeof R.shed === 'function' ? R.shed(rows, CACHE_LIMIT, bytes) : shedOldest(rows, CACHE_LIMIT, bytes); } catch (e) { left = shedOldest(rows, CACHE_LIMIT, bytes); }
    if (!Array.isArray(left)) left = shedOldest(rows, CACHE_LIMIT, bytes);
    const stay = new Set(left);
    kept = placed.filter(function (r) { return stay.has(r.row); });
    rewrite(kept, placed.filter(function (r) { return !stay.has(r.row); }));
  }
  C.rows = kept;
}
function rewrite(kept, gone) {
  const lost = new Set();
  gone.forEach(function (r) { r.paths.forEach(function (p) { lost.add(p); }); });
  if (!lost.size) return;
  lost.forEach(drop);
  kept.forEach(function (r) { if (r.paths.some(function (p) { return lost.has(p); })) r.paths = written(r.row); });
}
function landed() {
  const fresh = C.pushing || [];
  C.pushing = null;
  fresh.forEach(function (r) { keepRow(r); });
}
function saveSoon() {
  if (!C.key || C.saving || !caching()) return;
  C.saving = setTimeout(function () {
    C.saving = null;
    try { saveCache(); } catch (e) {  }
  }, CACHE_SAVE_MS);
}
function saveCache() {
  if (!C.key) return;
  const file = cacheFile(C.key);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const head = JSON.stringify({ key: C.key, run: C.run, n: C.n, rows: [] });
  fs.writeFileSync(file + '.tmp', head.slice(0, -2) + C.rows.map(function (r) { return textOfRow(r.row).text; }).join(',') + ']}');
  fs.renameSync(file + '.tmp', file);
}
function restoreCache() {
  let kept = null;
  try { kept = JSON.parse(fs.readFileSync(cacheFile(C.key), 'utf8')); } catch (e) { kept = null; }
  if (!isPlain(kept) || kept.key !== C.key || !Array.isArray(kept.rows)) return;
  C.run = typeof kept.run === 'string' ? kept.run : '';
  C.n = Number.isInteger(kept.n) && kept.n >= 0 ? kept.n : 0;
  dataSet().holdSeats(function () { kept.rows.filter(isPlain).forEach(function (row) { C.rows.push({ row: row, paths: written(row) }); }); });
}
function lastHeard() {
  let best = null;
  try {
    fs.readdirSync(cacheDir()).filter(function (f) { return /^[A-Za-z0-9_-]+\.json$/.test(f); }).forEach(function (f) {
      const at = fs.statSync(path.join(cacheDir(), f)).mtimeMs;
      if (!best || at > best.at) best = { f: f, at: at };
    });
  } catch (e) { return ''; }
  if (!best) return '';
  try { const kept = JSON.parse(fs.readFileSync(path.join(cacheDir(), best.f), 'utf8')); return isPlain(kept) && typeof kept.key === 'string' ? kept.key : ''; } catch (e) { return ''; }
}
function heard(from, e) {
  take(from);
  if (!isPlain(e) || typeof e.run !== 'string' || typeof e.n !== 'number') return null;
  if (e.full === true && !C.pushing) C.pushing = [];
  if (e.end === true) {
    if (C.pushing) landed();
    C.run = e.run; C.n = e.n;
    saveSoon();
    return null;
  }
  if (!isPlain(e.row)) return null;
  const rec = { row: e.row, paths: written(e.row) };
  if (e.full === true) C.pushing.push(rec);
  else { keepRow(rec); C.run = e.run; C.n = e.n; saveSoon(); }
  if (clientMode() && from === remote.current) { try { spirit.eventStream.publish(e.row); } catch (err) {  } }
  return following ? following.onRow(e.row, from) : null;
}
function withStreamListener(verbs, stream, followed, name) {
  if (!stream || typeof stream !== 'object' || Object.prototype.hasOwnProperty.call(verbs, 'listener')) return verbs;
  dataSet();
  if (stream.translator) spirit.requireScript(stream.translator);
  const cache = stream.cache === true || isPlain(stream.cache);
  following = {
    module: String(stream.module || ''),
    onRow: typeof stream.onRow === 'function' ? stream.onRow : function () {},
    cache: cache,
    name: String(name || 'server'),
  };
  if (cache) take(lastHeard());
  const all = Object.assign({}, verbs);
  all.listener = {
    handler: function (a, caller) {
      if (!caller || caller.owner === true || !followed.has(String(caller.key || ''))) throw Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'this server follows no stream from this key' } });
      const bundle = streamBundle.unpack(a.json);
      if (!bundle) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'a delivery is one bundle: a JSON array of entries' } });
      const from = String(caller.key);
      let chain = Promise.resolve();
      bundle.forEach(function (e) { chain = chain.then(function () { return heard(from, e); }); });
      return chain.then(function () { return { heard: true }; });
    },
  };
  return all;
}

let publisher = null;
const subscribers = new Map();
let listenersName = '';
let listeners = {};
function listenersFile() { return path.join(stateHome, 'clientListeners.json'); }
function readListeners() {
  let held = null;
  try { held = JSON.parse(fs.readFileSync(listenersFile(), 'utf8')); } catch (e) { held = null; }
  listeners = {};
  if (isPlain(held)) Object.keys(held).forEach(function (k) { if (k && typeof held[k] === 'string' && /^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(held[k])) listeners[k] = held[k]; });
}
function saveListeners() {
  if (!listenersName) return;
  try {
    fs.mkdirSync(path.dirname(listenersFile()), { recursive: true });
    fs.writeFileSync(listenersFile(), JSON.stringify(listeners));
  } catch (e) {  }
}
const QUEUE_MAX = 1000;
const LOG_MAX = 1000;
const RUN_ID = crypto.randomBytes(8).toString('hex');
let published = 0;
const log = [];
function appApiPath(id) {
  const parts = spirit.appParts(spirit.slashedPath(String(id)));
  return parts.script;
}
const faces = new Map();
function peerFace(id, key) {
  const face = appApiPath(id);
  const at = String(key) + ' ' + face;
  if (faces.has(at)) return faces.get(at);
  const bound = spirit.requireScript(face, key);
  faces.set(at, bound);
  Promise.resolve(bound).then(null, function () { if (faces.get(at) === bound) faces.delete(at); });
  return bound;
}
const peerChains = new Map();
function refusedOpen(r) { return !!r && typeof r === 'object' && !!r.body && r.body.code === 'post-open'; }
function onePerPeer(key, ask) {
  const k = String(key || '');
  const before = peerChains.get(k) || Promise.resolve();
  let free = null;
  const freed = new Promise(function (resolve) { free = resolve; });
  const run = before.then(function () {
    const off = peerClient.watch(k, function (s) { if (s === 'closed') free(); });
    const once = function () {
      return Promise.resolve(ask()).then(function (r) { return refusedOpen(r) ? peerClient.whenFree(k).then(once) : r; });
    };
    const done = once();
    done.then(function () { off(); free(); }, function () { off(); free(); });
    return done;
  });
  peerChains.set(k, freed);
  freed.then(function () { if (peerChains.get(k) === freed) peerChains.delete(k); });
  return run;
}
function deliver(key, q, bundle) {
  return onePerPeer(key, function () {
    return Promise.resolve(peerFace(q.branch, key)).then(function (branch) {
      if (!branch || typeof branch.listener !== 'function') return null;
      return spirit.callOutcome(branch.listener({ json: JSON.stringify(bundle) }));
    });
  }).then(function (r) { return r && r.status === 200 ? 'taken' : 'away'; }, function () { return 'away'; });
}
function pumpTo(key) {
  const q = subscribers.get(key);
  if (!q || q.busy || !q.rows.length) return;
  q.busy = true;
  const bundle = streamBundle.pack(q.rows);
  deliver(key, q, bundle).then(function (said) {
    if (said !== 'taken') { if (subscribers.get(key) === q) subscribers.delete(key); return; }
    q.busy = false;
    q.rows.splice(0, bundle.length);
    pumpTo(key);
  });
}
function sendTo(key, entry) {
  const q = subscribers.get(key);
  if (!q) return;
  q.rows.push(entry);
  if (q.rows.length > QUEUE_MAX) { subscribers.delete(key); return; }
  pumpTo(key);
}
function toSubscribers(row) {
  if (!publisher) return;
  if (cgiRun && !granted.asked) granted.asked = subscribersFromGrants(listenersName);
  published += 1;
  const entry = { run: RUN_ID, n: published, row: row };
  log.push(entry);
  if (log.length > publisher.logMax) log.splice(0, log.length - publisher.logMax);
  subscribers.forEach(function (q, key) { sendTo(key, entry); });
}
function publish(row) {
  const out = spirit.eventStream.publish(row);
  toSubscribers(row);
  return out;
}
function publishTo(branch, row) {
  return processJob.report({ id: String(branch), app: row });
}
function publishAndWait(row) {
  toSubscribers(row);
  return processJob.report({ app: row });
}
function subscribe(key, branch, run, since) {
  const k = String(key || '');
  subscribers.set(k, { branch: branch, busy: false, rows: [] });
  const n = Number(since);
  const inLog = run === RUN_ID && Number.isInteger(n) && n >= 0 && n <= published && (n === published || (log.length > 0 && n >= log[0].n - 1));
  if (inLog) {
    log.forEach(function (e) { if (e.n > n) sendTo(k, e); });
    return true;
  }
  let rows = [];
  try { rows = (publisher.bootstrap && publisher.bootstrap(k)) || []; } catch (e) { rows = []; }
  const at = published;
  rows.forEach(function (row) { sendTo(k, { run: RUN_ID, n: at, row: row, full: true }); });
  sendTo(k, { run: RUN_ID, n: at, full: true, end: true });
  return true;
}
function isLoopbackSubscribe(caller, a) {
  return !!caller && caller.owner !== true && String(caller.key || '') === selfKey() && !!selfKey() && String(a.branch) === listenersName;
}
function pushToPages() {
  let rows = [];
  if (clientMode()) {
    rows = C.key === remote.current ? C.rows.map(function (r) { return r.row; }) : [];
  } else {
    try { rows = (publisher && publisher.bootstrap && publisher.bootstrap(selfKey())) || []; } catch (e) { rows = []; }
  }
  rows.forEach(function (row) { if (isPlain(row)) { try { spirit.eventStream.publish(row); } catch (e) {  } } });
}
function withPublisher(verbs, opts) {
  if (!opts || typeof opts !== 'object') return verbs;
  publisher = {
    bootstrap: typeof opts.bootstrap === 'function' ? opts.bootstrap : null,
    logMax: Number(opts.logMax) > 0 ? Math.floor(Number(opts.logMax)) : LOG_MAX,
  };
  const all = Object.assign({}, verbs);
  const refusedNoKey = function () { return Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'a subscriber is a peer\'s key' } }); };
  all.subscribe = {
    handler: function (a, caller) {
      if (!caller || !caller.key) throw refusedNoKey();
      if (!/^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(String(a.branch || ''))) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'branch names the subscriber\'s branch, its listener\'s' } });
      if (isLoopbackSubscribe(caller, a)) { pushToPages(); return { subscribed: true }; }
      subscribe(caller.key, String(a.branch), a.run, a.since);
      if (listeners[String(caller.key)] !== String(a.branch)) { listeners[String(caller.key)] = String(a.branch); saveListeners(); }
      return { subscribed: true };
    },
  };
  all.unsubscribe = {
    handler: function (a, caller) {
      if (!caller || !caller.key) throw refusedNoKey();
      subscribers.delete(String(caller.key));
      if (Object.prototype.hasOwnProperty.call(listeners, String(caller.key))) { delete listeners[String(caller.key)]; saveListeners(); }
      return { unsubscribed: true };
    },
  };
  return all;
}
function subscribersFromGrants(name) {
  if (!publisher) return Promise.resolve(0);
  readListeners();
  return spirit.callOutcome(Promise.resolve(grantBranch).then(function (grant) { return grant.search({ text: name }); })).then(function (r) {
    const items = (r.body && Array.isArray(r.body.items)) ? r.body.items : [];
    const records = items.map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean);
    let n = 0;
    records.forEach(function (g) {
      const p = String(g.path || '');
      if (!g.key || (p !== name && p !== name + '.subscribe') || subscribers.has(String(g.key))) return;
      const branch = listeners[String(g.key)];
      if (!branch) return;
      subscribe(String(g.key), branch);
      n += 1;
    });
    return n;
  }, function () { return 0; });
}

function withAgents(verbs, script) {
  const resolved = path.resolve(String(script || ''));
  introSpector.stale(path.dirname(resolved), Object.keys(verbs)).forEach(function (file) {
    console.error('appServer: ' + file + ' names a verb this server does not declare');
  });
  return Object.assign({}, verbs);
}

const BUILT_IN = spirit.requireScript('spirit/server/app/verbs/script.js');
const AUTO_VERBS = Object.keys(BUILT_IN.verbs);
function refuseDeclared(verbs) {
  Object.keys(verbs || {}).forEach(function (v) {
    if (AUTO_VERBS.indexOf(v) !== -1) throw new Error('appServer: "' + v + '" is built into every app server; an app does not declare it');
  });
}
function withBuiltIn(verbs, name) {
  const out = Object.assign({}, verbs);
  AUTO_VERBS.forEach(function (v) {
    if (!out[v]) return;
    const own = out[v].handler;
    out[v] = {
      accepts: function () { return true; },
      handler: function (a, caller) {
        const bad = spirit.checkArgs(name + '.' + v, BUILT_IN.verbs[v], a);
        if (bad) throw Object.assign(new Error(String(bad.message || 'bad-request')), { checked: spirit.checkRefusal(bad) });
        return own(a, caller);
      },
    };
  });
  return out;
}
function refuseOkReplies(dir, names) {
  names.forEach(function (v) {
    let file = null;
    try { file = JSON.parse(fs.readFileSync(path.join(RUN_ROOT, dir, v + '.json'), 'utf8')); } catch (e) { return; }
    if (file && isPlain(file.reply) && Object.prototype.hasOwnProperty.call(file.reply, 'ok')) {
      throw new Error('appServer: verb "' + v + '" declares a reply with the reserved key "ok"');
    }
  });
}
function withChecked(verbs, script) {
  const rel = path.relative(RUN_ROOT, path.resolve(RUN_ROOT, String(script || ''))).split(path.sep).join('/');
  const dir = /\/(server|cgi)\/script\.js$/.test(rel) ? rel.slice(0, rel.lastIndexOf('/', rel.length - '/script.js'.length - 1)) : '';
  if (!dir || rel.indexOf('..') === 0 || !fs.existsSync(path.join(RUN_ROOT, spirit.appParts(dir).manifest))) return verbs;
  const apiPath = spirit.appParts(dir).script;
  const branch = spirit.dottedPath(dir);
  refuseOkReplies(dir, Object.keys(verbs));
  if (!fs.existsSync(path.join(RUN_ROOT, apiPath))) return verbs;
  const NO_VERBS = {};
  let defined = null;
  let replies = {};
  try { defined = Promise.resolve(spirit.requireScript(apiPath)).then(function (b) { if (b instanceof Error) return null; replies = (b && b.replies) || {}; return b && b.verbs && typeof b.verbs === 'object' ? b.verbs : NO_VERBS; }); } catch (e) { return verbs; }
  const out = Object.assign({}, verbs);
  Object.keys(out).forEach(function (v) {
    if (!out[v] || typeof out[v].handler !== 'function' || AUTO_VERBS.indexOf(v) !== -1) return;
    const own = out[v].handler;
    const ownAccepts = typeof out[v].accepts === 'function' ? out[v].accepts : null;
    const shapeFits = function (args) { return ownAccepts ? ownAccepts(args) : takesNothing(args); };
    const shapeRefused = function () { return Object.assign(new Error('no-such-argument'), { refusal: 'no-such-argument', extra: { verb: v } }); };
    out[v] = Object.assign({}, out[v], {
      accepts: function () { return true; },
      handler: function () {
        const self = this;
        const given = arguments;
        return defined.then(function (declaredVerbs) {
          if (!declaredVerbs) throw Object.assign(new Error('its interface did not load'), { refusal: 'bad-request', extra: { why: branch + ': its interface did not load' } });
          if (declaredVerbs === NO_VERBS) { if (!shapeFits(given[0])) throw shapeRefused(); return own.apply(self, given); }
          const declared = Object.prototype.hasOwnProperty.call(declaredVerbs, v);
          const rule = declared ? declaredVerbs[v] : null;
          if (rule) {
            const bad = spirit.checkArgs(branch + '.' + v, rule, given[0]);
            if (bad) throw Object.assign(new Error(String(bad.message || 'bad-request')), { checked: spirit.checkRefusal(bad) });
          } else if (!shapeFits(given[0])) {
            throw shapeRefused();
          }
          return Promise.resolve(own.apply(self, given)).then(function (reply) {
            if (declared && Object.prototype.hasOwnProperty.call(replies, v)) {
              const badReply = spirit.checkReply(branch + '.' + v, replies[v], reply);
              if (badReply) throw Object.assign(new Error(String(badReply.message)), { checked: spirit.checkRefusal(badReply) });
            }
            return reply;
          });
        });
      },
    });
  });
  return out;
}

const remote = { name: '', current: '', known: [], refreshing: false, server: null, hasListener: false, refused: false };
function remoteFile() { return path.join(stateHome, 'remote.json'); }
function selfKey() { return String((spirit.nodeFacts && typeof spirit.nodeFacts.key === 'string' && spirit.nodeFacts.key) || ''); }
function selfLabel() { return String((spirit.nodeFacts && (spirit.nodeFacts.label || spirit.nodeFacts.name)) || ''); }
function clientMode() { return !!remote.current && remote.current !== selfKey(); }
function readRemote() {
  let held = null;
  try { held = JSON.parse(fs.readFileSync(remoteFile(), 'utf8')); } catch (e) { held = null; }
  remote.current = held && typeof held.current === 'string' ? held.current : '';
  remote.known = held && Array.isArray(held.known) ? held.known.filter(function (r) { return isPlain(r) && typeof r.key === 'string' && r.key; })
    .map(function (r) { return { key: r.key, label: String(r.label || '') }; }) : [];
}
function saveRemote() {
  try {
    fs.mkdirSync(path.dirname(remoteFile()), { recursive: true });
    let held = null;
    try { held = JSON.parse(fs.readFileSync(remoteFile(), 'utf8')); } catch (e) { held = null; }
    const known = held && Array.isArray(held.known) ? held.known : remote.known;
    const next = remoteFile() + '.' + process.pid + '.tmp';
    fs.writeFileSync(next, JSON.stringify({ current: remote.current, known: known }));
    fs.renameSync(next, remoteFile());
  } catch (e) {  }
}
function remoteList() {
  const me = selfKey();
  const rows = [{ key: me, label: selfLabel() }].concat(remote.known.filter(function (r) { return r.key !== me; }));
  const out = [];
  let more = false;
  for (let i = 0; i < rows.length; i++) {
    if (Buffer.byteLength(JSON.stringify({ current: remote.current || me, items: out.concat([rows[i]]), more: true }), 'utf8') > ANSWER_ROOM) { more = true; break; }
    out.push(rows[i]);
  }
  return { current: remote.current || me, items: out, more: more };
}
function publishRemote() {
  try { spirit.eventStream.publish({ remote: remoteList() }); } catch (e) {  }
}
const searching = { asked: null };
function searchPeers() {
  searching.asked = Promise.resolve(spirit.requireScript('spirit/job/peerbranchsearch/script.js')).then(function (job) { return job.run({ targetBranch: remote.name }); }).then(null, function () {  });
}
const siblingListener = {
  handler: function (a, caller) {
    if (!clientMode() || !caller || caller.owner === true || String(caller.key || '') !== remote.current) throw Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'this server hears its chosen sibling alone, in client mode' } });
    const bundle = streamBundle.unpack(a.json);
    if (!bundle) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'a delivery is one bundle: a JSON array of entries' } });
    bundle.forEach(function (e) { heard(remote.current, e); });
    return { heard: true };
  },
};
const SIBLING_RETRY_START_MS = 20;
const SIBLING_RETRY_MS = 15000;
const SIBLING_EVERY_MS = 60000;
const sibling = { timer: null, asking: null, wait: SIBLING_RETRY_START_MS };
let cgiRun = false;
const granted = { asked: null };
function siblingAgain(taken) {
  if (sibling.timer) clearTimeout(sibling.timer);
  sibling.timer = null;
  if (!clientMode()) return;
  const ms = taken ? SIBLING_EVERY_MS : sibling.wait;
  sibling.wait = taken ? SIBLING_RETRY_START_MS : Math.min(sibling.wait * 2, SIBLING_RETRY_MS);
  sibling.timer = setTimeout(listenToSibling, ms);
  if (sibling.timer && typeof sibling.timer.unref === 'function') sibling.timer.unref();
}
function listenToSibling() {
  const s = remote.server;
  if (!s || !clientMode()) return Promise.resolve(false);
  const key = remote.current;
  take(key);
  let asked;
  if (remote.hasListener) {
    asked = typeof s.subscribe === 'function' ? s.subscribe(key, remote.name).catch(function () { return false; }) : Promise.resolve(false);
  } else {
    const position = C.run ? { branch: remote.name, run: C.run, since: C.n } : { branch: remote.name };
    asked = spirit.callOutcome(Promise.resolve(grantBranch).then(function (grant) { return grant.add({ key: key, path: remote.name + '.listener' }); })).then(function () {
      return onePerPeer(key, function () {
        return spirit.callOutcome(Promise.resolve(peerFace(remote.name, key)).then(function (p) {
          if (!p || typeof p.subscribe !== 'function') throw Object.assign(new Error('the sibling takes no subscribe'), { status: 0 });
          return p.subscribe(position);
        }));
      });
    }).then(function (r) { return !!(r && r.status === 200 && r.body && r.body.subscribed === true); }, function () { return false; });
  }
  return asked.then(function (taken) { siblingAgain(taken === true); return taken === true; });
}
function switchRemote(id) {
  const me = selfKey();
  remote.current = id === me ? '' : id;
  saveRemote();
  if (clientMode()) {
    subscribers.forEach(function (q, key) { if (key !== me) subscribers.delete(key); });
    Object.keys(listeners).forEach(function (key) { if (key !== me) delete listeners[key]; });
    saveListeners();
    listenToSibling();
  }
  publishRemote();
  return { current: remote.current || me };
}
function remoteRefused(id) {
  const facts = coreFiles.appFacts(path.resolve(RUN_ROOT, '..', '..'), spirit.slashedPath(String(id)));
  return !!facts && facts.remote === false;
}
function withRemote(verbs, name) {
  remote.name = String(name || '');
  remote.hasListener = Object.prototype.hasOwnProperty.call(verbs, 'listener');
  remote.refused = remoteRefused(remote.name);
  readRemote();
  if (remote.refused) remote.current = '';
  const all = Object.assign({}, verbs);
  if (!remote.hasListener) all.listener = siblingListener;
  all.remote = {
    handler: function (a, caller) {
      if (remote.refused) throw Object.assign(new Error('no-remote-support'), { refusal: 'no-remote-support' });
      if (!caller || caller.owner !== true) throw Object.assign(new Error('owner-only'), { refusal: 'owner-only', extra: { why: 'remote is the owner\'s alone' } });
      readRemote();
      if (a.id === undefined) { publishRemote(); searchPeers(); return remoteList(); }
      return switchRemote(String(a.id));
    },
  };
  return all;
}
function gateRemote(verb, args, caller) {
  if (cgiRun && verb !== 'listener' && clientMode() && !sibling.asking && caller && caller.owner === true) sibling.asking = Promise.resolve(listenToSibling()).then(null, function () {  });
  if (!clientMode() || verb === 'remote' || verb === 'debug') return null;
  const key = String((caller && caller.key) || '');
  if (caller && caller.owner === true) {
    return onePerPeer(remote.current, function () {
      return spirit.callOutcome(Promise.resolve(peerFace(remote.name, remote.current)).then(function (p) {
        if (!p || typeof p[verb] !== 'function') throw Object.assign(new Error('the sibling serves no verb ' + verb), { code: 'no-such-verb' });
        return p[verb](args);
      }));
    }).then(function (r) { return { status: r.status, body: r.body }; });
  }
  if (verb === 'listener' && key === remote.current) return null;
  if (key && key === selfKey()) return null;
  return Promise.resolve(refusal('client-mode', { verb: verb }));
}

const LEAVE_LOOK_MS = 25;
const LEAVE_LIMIT_MS = 20000;
function undelivered() {
  return Array.from(subscribers.values()).some(function (q) { return q.busy || q.rows.length; });
}
function leave(code) {
  let gone = false;
  const go = function () {
    if (gone) return;
    gone = true;
    try { saveCaches(); } catch (e) {  }
    process.exit(Number(code) || 0);
  };
  setTimeout(go, LEAVE_LIMIT_MS);
  const look = function () {
    Promise.all([sibling.asking, searching.asked, granted.asked]).then(function () { return processJob.settled(); }).then(function () {
      if (undelivered()) setTimeout(look, LEAVE_LOOK_MS); else go();
    });
  };
  look();
}

function serve(verbs, opts) {
  const argv = process.argv;
  const at = argv.indexOf('--pipe');
  const pipe = at !== -1 ? argv[at + 1] : '';
  if (!pipe) {
    console.error('appServer: no --pipe; the node that starts an app server names its pipe');
    process.exit(2);
  }
  if (typeof process.send === 'function') process.on('disconnect', function () { process.exit(0); });
  const followed = new Set();
  let ownDir = path.dirname(path.resolve(RUN_ROOT, String(argv[1] || '')));
  const isCgi = path.basename(ownDir) === 'cgi' && fs.existsSync(path.join(path.dirname(ownDir), 'manifest.json'));
  cgiRun = isCgi;
  if (/^(server|cgi)$/.test(path.basename(ownDir)) && fs.existsSync(path.join(path.dirname(ownDir), 'manifest.json'))) ownDir = path.dirname(ownDir);
  const name = spirit.dottedPath(path.relative(RUN_ROOT, ownDir).split(path.sep).join('/'));
  const stateAt = argv.indexOf('--state');
  if (stateAt === -1 || !argv[stateAt + 1]) {
    console.error(name + ': no --state; the node that starts a server names its state folder');
    process.exit(2);
  }
  stateHome = path.dirname(path.resolve(String(argv[stateAt + 1])));
  const debugAt = argv.indexOf('--debug');
  if (debugAt !== -1) spirit.debugLog(argv[debugAt + 1] === 'true');
  try {
    listenersName = name;
    processJob.watch(toSubscribers);
    refuseDeclared(verbs);
    verbs = withDebug(withRemote(withAgents(withPublisher(withStreamListener(verbs, opts && opts.stream, followed, name), (opts && opts.publisher) || {}), argv[1]), name));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  try {
    declareCodes(name, opts && opts.codes);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  try {
    verbs = withBuiltIn(withChecked(verbs, argv[1]), name);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  let letGo = false;
  if (isCgi && verbs.run && typeof verbs.run.handler === 'function') {
    const runHandler = verbs.run.handler;
    verbs = Object.assign({}, verbs, { run: Object.assign({}, verbs.run, { handler: function () { letGo = true; return runHandler.apply(this, arguments); } }) });
  }
  const s = createAppServer(verbs, { fallback: opts && typeof opts.fallback === 'function' ? opts.fallback : null, gate: gateRemote });
  remote.server = s;
  let door = null;
  process.on('exit', function () { try { if (door !== null && fs.statSync(pipe).ino === door) fs.unlinkSync(pipe); } catch (e) {  } });
  const srv = s.listen(pipe, function () {
    if (process.platform !== 'win32') { try { door = fs.statSync(pipe).ino; } catch (e) { door = null; } }
    if (!isCgi) subscribersFromGrants(name);
    if (clientMode() && !isCgi) sibling.asking = Promise.resolve(listenToSibling()).then(null, function () {  });
    if (!isCgi) reportDebug();
    if (isCgi && typeof process.send === 'function') { try { process.send({ listening: true }); } catch (e) {  } }
  });
  if (isCgi) srv.on('request', function (req, res) {
    res.on('finish', function () {
      srv.close();
      if (letGo) { letGo = false; return; }
      leave(0);
    });
  });
  srv.on('error', function (e) {
    console.error('appServer: could not listen on ' + pipe + ': ' + ((e && e.code) || e));
    process.exit(1);
  });
  s.subscribe = function (key, branch) {
    const k = String(key || '');
    const fam = String(branch || '');
    if (!k || !fam || !verbs.listener) return Promise.resolve(false);
    take(k);
    if (C.pushing) { const cut = C.pushing; C.pushing = null; cut.forEach(function (r) { keepRow(r); }); }
    const position = C.run ? { branch: name, run: C.run, since: C.n } : { branch: name };
    return s.follow(k).catch(function () { return false; }).then(function () {
      return onePerPeer(k, function () {
        return spirit.callOutcome(Promise.resolve(peerFace(fam, k)).then(function (p) {
          if (!p || typeof p.subscribe !== 'function') return { ok: false };
          return p.subscribe(position);
        }));
      });
    }).then(function (r) { return !!(r && r.status === 200 && r.body && r.body.subscribed === true); }, function () { return false; });
  };
  s.follow = function (key) {
    const k = String(key || '');
    if (!k || !verbs.listener) return Promise.resolve(false);
    followed.add(k);
    return spirit.callOutcome(Promise.resolve(grantBranch).then(function (grant) { return grant.add({ key: k, path: name + '.listener' }); })).then(function (r) {
      return r.status === 200 || (r.body && r.body.code === 'already-granted');
    });
  };
  s.unfollow = function (key) { followed.delete(String(key || '')); };
  s.cached = function (key, verb, args) {
    const R = rules();
    if (C.key !== String(key || '') || !R || typeof R.answer !== 'function') return null;
    try { return R.answer(String(verb), args || {}, storeOfBranch(), ANSWER_ROOM) || null; } catch (e) { return null; }
  };
  s.query = function (key, verb, args, how) {
    const k = String(key || '');
    const kept = s.cached(k, verb, args);
    if (kept || !(how && how.includeServer === true)) return Promise.resolve(kept);
    if (C.key !== k || !cacheBranch()) return Promise.resolve(null);
    const v = String(verb);
    return onePerPeer(k, function () {
      return spirit.callOutcome(Promise.resolve(peerFace(cacheBranch(), k)).then(function (p) {
        if (!p || typeof p[v] !== 'function') throw Object.assign(new Error('the sender serves no verb ' + v), { code: 'no-such-verb' });
        return p[v](args || {});
      }));
    }).then(function (r) {
      if (r.status !== 200 || !isPlain(r.body)) return null;
      const R = rules();
      if (R && typeof R.took === 'function') { try { R.took(v, args || {}, r.body, storeOfBranch()); } catch (e) {  } }
      return r.body;
    });
  };
  return s;
}
const ANSWER_ROOM = limits.ANSWER_MAX - 512;
function saveCaches() {
  const out = [];
  if (C.key && caching()) {
    if (C.saving) { clearTimeout(C.saving); C.saving = null; }
    saveCache();
    const file = cacheFile(C.key);
    out.push({ file: path.basename(file), bytes: fs.statSync(file).size });
  }
  return out;
}


module.exports = {
  get data() { return dataSet(); },
  publish: publish,
  publishAndWait: publishAndWait,
  publishTo: publishTo,
  leave: leave,
  job: processJob,
  appApiPath: appApiPath,
  saveCaches: saveCaches,
  createAppServer: createAppServer,
  serve: serve,
  matches: matches,
  RESERVED: RESERVED,
  AUTO_VERBS: AUTO_VERBS,
};

function start(script) {
  const loaded = spirit.requireScript(String(script));
  if (loaded instanceof Error) throw loaded;
}
module.exports.start = start;
