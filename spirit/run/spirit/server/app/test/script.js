'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const http = require('http');
const Module = require('module');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/server/app/script.js';
const FILE = path.join(RUN, SUBJECT);
const SELF_FILE = __filename;
const TREE = path.resolve(process.env.SPIRIT_MOUNT_RUN || '');
const subject = function () { return require(path.join(TREE, SUBJECT)); };
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const BRANCH = 'zzstream';
const SHED_BRANCH = 'zzshed';
const idOf = function (n) { return LOADER.dottedPath('spirit/app/' + n); };
const BRANCH_ID = idOf(BRANCH);
const TRANSLATOR = 'spirit/app/' + BRANCH + '/client/script.js';
function plantBranches() {
  const at = function (n) { const d = path.join(TREE, 'spirit', 'app', n); P.plant(path.relative(TREE, path.join(d, 'manifest.json')), JSON.stringify({ icon: '🧪', label: 'Zz ' + n, intrinsic: false })); P.plant(path.relative(TREE, path.join(d, 'element', 'script.js')), "'use strict';\n"); return d; };
  const head = "'use strict';\n";
  const put = function (f, text) { P.plant(path.relative(TREE, f), text); };
  put(path.join(at(BRANCH), 'script.js'), head + 'module.exports = { verbs: {} };\n');
  put(path.join(at(BRANCH), 'client', 'script.js'), head + [
    "const D = require('../../../script.js').requireScript('spirit/client/script.js');",
    "module.exports = D.makeStore({}, '" + BRANCH_ID + "', function (V) {",
    "  D.addTranslator({ onJob: function (job) {",
    "    if (!(job && job.module === '" + BRANCH_ID + "' && job.app && job.app.item && job.app.item.id)) return;",
    "    V.set('rows/' + job.app.item.id, job.app.item);",
    "  } });",
    "  return { item: function (id) { return id ? V.get('rows/' + id) || null : null; } };",
    "});",
  ].join('\n') + '\n');
  put(path.join(at(SHED_BRANCH), 'script.js'), head + 'module.exports = { verbs: {} };\n');
  put(path.join(at(SHED_BRANCH), 'client', 'script.js'), head + [
    "module.exports = { cache: { shed: function (rows, limit, bytes) {",
    "  const kept = rows.slice();",
    "  while (kept.length > 1 && bytes(kept) > limit) kept.pop();",
    "  return kept;",
    "} } };",
  ].join('\n') + '\n');
}
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const P = LOADER.requireScript('spirit/testicle/planter/script.js').planter(TREE, test);
const plantAt = function (f, text) { return P.plant(path.relative(TREE, f), text); };
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/appServer/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/appServer'), { recursive: true, force: true }); } catch (e) {  } });

const tick = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 20); }); };
const pollUntil = async function (fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await tick(20); } return !!(await fn()); };

const PUBLISHER = 'MCowBQYDK2VwAyEA' + ('KEYDESK+/+/' + 'A'.repeat(43)).slice(0, 43) + '=';
const SELF = 'MCowBQYDK2VwAyEAKEYCLIENTAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

const TMP = ownTemp('appServer-test-');
let NAME = 'streamprobe';
const ID = idOf(NAME);
const stateOf = function (name) { return path.join(TMP, 'state', 'app', name); };
const pipeOf = function (name) { return process.platform === 'win32' ? LOADER.requireScript('spirit/app/adapter/script.js').pipePathFor(TMP, 'spirit/app/' + name, 'win32') : path.join(TMP, name + '.sock'); };
let PIPE = pipeOf(NAME);
function post(verb, args, callerKey) {
  return new Promise(function (resolve) {
    const body = JSON.stringify({ [verb]: args });
    const req = http.request({ socketPath: PIPE, path: '/', method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Spirit-Caller': callerKey } }, function (res) {
      const chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () { let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
    });
    req.on('error', function () { resolve({ status: 0, body: null }); });
    req.end(body);
  });
}
const gate = { held: false, refuse: false, waiting: [] };
const posts = [];
const delivered = [];
const flaky = [];
function deliver(json) {
  let parsed = null;
  try { parsed = JSON.parse(json); } catch (e) { parsed = null; }
  posts.push(parsed);
  if (gate.refuse) return Promise.reject(new Error());
  const go = function () { return post('listener', { json: json }, PUBLISHER).then(function (r) { if (r.status !== 200) return Promise.reject(new Error()); delivered.push({ at: Date.now(), json: json }); return r.body; }); };
  if (!gate.held) return go();
  return new Promise(function (resolve, reject) { gate.waiting.push(function () { go().then(resolve, reject); }); });
}
function release() { gate.held = false; const w = gate.waiting.splice(0); w.forEach(function (fn) { fn(); }); }
const asked = [];
const search = { runs: [], refuse: false };
const sibling = { hold: false, waiting: [] };
delete require.cache[require.resolve(path.join(RUN, 'spirit', 'client', 'script.js'))];
const fake = {
  runRoot: TREE,
  checkArgs: LOADER.checkArgs,
  checkRefusal: LOADER.checkRefusal,
  requireScript: function (p, key) {
    const q = String(p);
    if (/spirit\/server\/app\/verbs\/script\.js$/.test(q)) return LOADER.requireScript('spirit/server/app/verbs/script.js');
    if (/spirit\/grant\/script\.js$/.test(q)) {
      return ({
        add: function (a) { asked.push({ verb: 'spirit.grant.add', args: a }); return Promise.resolve({ ok: true }); },
        search: function () { return Promise.resolve({ items: [], more: false }); },
      });
    }
    if (/spirit\/job\/peerbranchsearch\/script\.js$/.test(q)) {
      return ({ run: function (a) { search.runs.push(a); return search.refuse ? Promise.reject({ status: 409, body: { ok: false, code: 'already-running' } }) : Promise.resolve({ ok: true }); } });
    }
    if (/spirit\/contact\/script\.js$/.test(q)) {
      return ({ search: function () { return Promise.resolve({ items: [{ key: 'MCowBQYDK2VwAyEAKEYPEERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', name: 'Peer' }], more: false }); } });
    }
    if (key === 'MCowBQYDK2VwAyEAKEYFLAKYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' && /\/script\.js$/.test(q)) {
      return ({
        subscribe: function (a) { flaky.push(a); return flaky.length === 1 ? Promise.reject({ status: 0, body: { ok: false, code: 'no-answer' } }) : Promise.resolve({ subscribed: true }); },
        listener: function (a) { return deliver(a.json); },
        ping: function () { return Promise.resolve({ pong: 'flaky' }); },
        remote: function () { return Promise.reject({ status: 403, body: { ok: false, code: 'owner-only' } }); },
      });
    }
    if (key && /^spirit\/(?:app\/)?[^/]+\/script\.js$/.test(q)) {
      return Promise.resolve({
        subscribe: function (a) { asked.push({ verb: 'subscribe', key: key, args: a }); return post('subscribe', a, SELF).then(function (r) { return r.body; }); },
        listener: function (a) { return deliver(a.json); },
        ping: function () {
          const t = { verb: 'sibling.ping', key: key, start: Date.now(), end: 0 };
          asked.push(t);
          return new Promise(function (r) { const go = function () { t.end = Date.now(); r({ pong: 'sibling' }); }; if (sibling.hold) sibling.waiting.push(go); else Promise.resolve().then(go); });
        },
        remote: function () { asked.push({ verb: 'sibling.remote', key: key }); return Promise.reject({ status: 403, body: { ok: false, code: 'owner-only' } }); },
      });
    }
    if (fs.existsSync(path.join(TREE, q))) return require(path.join(TREE, q));
    return ({});
  },
  callOutcome: function (p) { return Promise.resolve(p).then(function (b) { return { status: 200, body: b }; }, function (e) { return { status: (e && e.status) || 500, body: (e && e.body) || { ok: false } }; }); },
  eventStream: { published: [], publish: function (e) { fake.eventStream.published.push(e); }, subscribe: function () {} },
  processJob: { report: function () { return Promise.resolve({ ok: true }); } },
  dottedPath: LOADER.dottedPath,
  slashedPath: LOADER.slashedPath,
  appParts: LOADER.appParts,
  debugLog: (function () { let on = false; return function (v) { if (typeof v === 'boolean') on = v; return on; }; }()),
};
const realLoad = Module._load;
const SPIRIT_OBJECT_FILE = path.join(TREE, 'spirit', 'script.js');
Module._load = function (request, parent) {
  if (parent && String(parent.filename).indexOf(TREE) === 0 && /script\.js$/.test(request)) {
    let at = '';
    try { at = Module._resolveFilename(request, parent); } catch (e) { at = ''; }
    if (at === SPIRIT_OBJECT_FILE) { globalThis.spirit = fake; return fake; }
  }
  return realLoad.apply(this, arguments);
};
globalThis.spirit = fake;
const realArgv = process.argv.slice();
const argvOf = function (name) { return [realArgv[0], path.join(TREE, 'spirit', 'app', name, name + '.js'), '--pipe', pipeOf(name), '--state', path.join(stateOf(name), 'data')]; };
process.argv = argvOf(NAME);

let bootstrap = [];
let bootstraps = 0;
const GOAL = { id: 'head', title: 'the head row' };
const item = function (n, extra, group) { return Object.assign({ id: (group || 'a') + n, title: 'item ' + n }, extra || {}); };
const row = function (f) { return { item: f }; };
const SENDER = Buffer.from(PUBLISHER, 'base64');
const namesSender = function (n) { return /^[A-Za-z0-9_-]+=*$/.test(n) && Buffer.from(n, 'base64url').equals(SENDER); };
const cacheFile = function (name) {
  const dir = path.join(stateOf(name), 'cache');
  let found = '';
  try { found = fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f) && namesSender(f.slice(0, -5)); })[0] || ''; } catch (e) { found = ''; }
  return found ? path.join(dir, found) : path.join(dir, SENDER.toString('base64url') + '.json');
};

function start(streamOpts, publisherOpts) {
  const A = subject();
  const s = A.serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } },
    whoami: { request: {}, reply: { owner: false, loopback: false }, handler: function (a, caller) { return { owner: !!(caller && caller.owner === true), loopback: !!(caller && caller.loopback === true) }; } } }, {
    stream: Object.assign({ module: BRANCH_ID, translator: TRANSLATOR }, streamOpts || {}),
    publisher: Object.assign({ bootstrap: function () { bootstraps += 1; return bootstrap.slice(); }, waitMs: 5000 }, publisherOpts || {}),
  });
  return { A: A, s: s, D: A.data };
}
const kept = function () { const K = fake.requireScript(TRANSLATOR); return (K && typeof K.item === 'function') ? K : null; };
const itemOf = function (id) { const K = kept(); return K ? K.item(id) : null; };
const hasIn = function (D, n, group) { return !!itemOf((group || 'a') + n); };

async function selfSubscribe() {
  const publishedAt = fake.eventStream.published.length;
  const postsAt = posts.length;
  const status = (await post('subscribe', { branch: idOf(NAME) }, SELF)).status;
  const ids = function (list) { const out = []; list.forEach(function (e) { (Array.isArray(e) ? e : [e]).forEach(function (x) { const r = x && (x.row || x); if (r && r.item && r.item.id) out.push(r.item.id); }); }); return out; };
  await pollUntil(function () { return allOf(ids(fake.eventStream.published.slice(publishedAt))); }, 1500);
  return { selfStatus: status, toPages: ids(fake.eventStream.published.slice(publishedAt)), byPost: ids(posts.slice(postsAt)) };
}
const allOf = function (list) { return Array.isArray(list) && ['head', 'a1', 'a2'].every(function (id) { return list.indexOf(id) !== -1; }); };

async function scenario(mode, FAM, opened) {
  const out = {};
  const ready = function () { return pollUntil(function () { return post('ping', {}, SELF).then(function (r) { return r.status === 200; }); }, 2000); };
  const served = function (s) { opened.push(s); return s; };
  const owner = function (body) {
    return new Promise(function (resolve) {
      const req = http.request({ socketPath: PIPE, path: '/', method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Spirit-Caller': SELF, 'X-Spirit-Owner': '1', 'X-Spirit-Loopback': '1' } }, function (res) {
        res.resume(); res.on('end', function () { resolve(res.statusCode); });
      });
      req.on('error', function () { resolve(0); });
      req.end(JSON.stringify(body));
    });
  };
  const fileIds = function (file) { return file && Array.isArray(file.rows) ? file.rows.map(function (r) { return r && r.item ? r.item.id : ''; }) : []; };
  const readCache = function () { try { return JSON.parse(fs.readFileSync(cacheFile(NAME), 'utf8')); } catch (e) { return null; } };
  const cacheHolds = function (ids) { return function () { const got = fileIds(readCache()); return ids.every(function (id) { return got.indexOf(id) !== -1; }); }; };
  if (mode === 'first') {
    const { s, D } = start({ cache: true });
    served(s);
    await ready();
    bootstrap = [row(GOAL), row(item(1)), row(item(2))];
    out.subscribed = await s.subscribe(PUBLISHER, FAM);
    await pollUntil(function () { return hasIn(D, 1) && hasIn(D, 2); }, 1500);
    out.one = hasIn(D, 1); out.two = hasIn(D, 2);
    await pollUntil(cacheHolds(['a1', 'a2']), 1500);
  } else if (mode === 'restart') {
    const { s, D } = start({ cache: true });
    served(s);
    await ready();
    await pollUntil(function () { return hasIn(D, 1) && hasIn(D, 2); }, 500);
    out.readOne = hasIn(D, 1); out.readTwo = hasIn(D, 2);
    bootstrap = [row(GOAL), row(item(1, { title: 'item 1, renamed', version: 2 }))];
    out.subscribed = await s.subscribe(PUBLISHER, FAM);
    await pollUntil(function () { return !!itemOf('a1') && itemOf('a1').title === 'item 1, renamed'; }, 1500);
    out.title = itemOf('a1') && itemOf('a1').title;
    out.two = hasIn(D, 2);
  } else if (mode === 'off' || mode === 'nobranch') {
    const { s } = start(mode === 'off' ? {} : { cache: true, module: FAM });
    served(s);
    await ready();
    bootstrap = [row(GOAL), row(item(1))];
    out.subscribed = await s.subscribe(PUBLISHER, FAM);
    await pollUntil(function () { return delivered.some(function (d) { return d.json.indexOf('"a1"') !== -1; }); }, 1500);
    await pollUntil(function () { return fs.existsSync(cacheFile(NAME)); }, 100);
  } else if (mode === 'every') {
    const { A, s } = start({ cache: true });
    served(s);
    await ready();
    bootstrap = [row(GOAL)];
    out.subscribed = await s.subscribe(PUBLISHER, FAM);
    await pollUntil(function () { return !!itemOf('head'); }, 1500);
    for (let i = 1; i <= 3; i++) A.publish(row(item(i)));
    await pollUntil(function () { return [1, 2, 3].every(function (i) { return !!itemOf('a' + i); }); }, 1500);
    for (let i = 1; i <= 3; i++) A.publish(row(item(i, {}, 'b')));
    await pollUntil(function () { return [1, 2, 3].every(function (i) { return !!itemOf('b' + i); }); }, 1500);
    out.a = []; out.b = [];
    for (let i = 1; i <= 3; i++) { if (itemOf('a' + i)) out.a.push(i); if (itemOf('b' + i)) out.b.push(i); }
  } else if (mode === 'limit') {
    const { A, s } = start({ cache: true, module: FAM });
    served(s);
    await ready();
    bootstrap = [row(GOAL)];
    out.subscribed = await s.subscribe(PUBLISHER, FAM);
    await pollUntil(function () { return delivered.some(function (d) { return d.json.indexOf('"head"') !== -1; }); }, 1500);
    const long = function (n) { return 'a row long enough to fill the cache, number ' + n + ' '.repeat(12000) + '.'; };
    for (let i = 1; i <= 700; i++) { await new Promise(setImmediate); A.publish(row(item(i, { title: long(i) }))); }
    for (let i = 1; i <= 700; i++) { await new Promise(setImmediate); A.publish(row(item(i, { title: long(i) }, 'b'))); }
    const last = function () { return delivered.filter(function (d) { return d.json.indexOf('"b700"') !== -1; })[0]; };
    await pollUntil(function () { return !!last(); }, 25000);
    const landed = last() ? last().at : Infinity;
    await pollUntil(function () { try { return fs.statSync(cacheFile(NAME)).mtimeMs >= landed; } catch (e) { return false; } }, 25000);
    out.kept = fileIds(readCache());
  } else if (mode === 'clientCache') {
    fake.nodeFacts = Object.assign({}, fake.nodeFacts || {}, { key: SELF, label: 'this node' });
    const A = subject();
    served(A.serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } }, { publisher: { bootstrap: function () { return []; }, waitMs: 5000 } }));
    await ready();
    out.switched = await owner({ remote: { id: PUBLISHER } });
    const push = [{ run: 'r1', n: 1, full: true, row: row(GOAL) }, { run: 'r1', n: 2, full: true, row: row(item(1)) }, { run: 'r1', n: 2, end: true }];
    out.pushed = (await post('listener', { json: JSON.stringify(push) }, PUBLISHER)).status;
    out.streamed = (await post('listener', { json: JSON.stringify([{ run: 'r1', n: 3, row: row(item(2)) }]) }, PUBLISHER)).status;
    await pollUntil(function () { const f = readCache(); return !!f && f.n === 3 && cacheHolds(['head', 'a1', 'a2'])(); }, 1500);
    const file = readCache();
    out.file = file ? { key: file.key, run: file.run, n: file.n, ids: fileIds(file) } : null;
    Object.assign(out, await selfSubscribe());
  } else if (mode === 'remoteSwitch') {
    fake.nodeFacts = Object.assign({}, fake.nodeFacts || {}, { key: SELF, label: 'this node' });
    const { s } = start({ cache: true });
    served(s);
    await ready();
    const PEER = 'MCowBQYDK2VwAyEAKEYPEERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
    const pushFrom = function (key, run, rows) {
      const list = rows.map(function (r, i) { return { run: run, n: i + 1, full: true, row: r }; }).concat([{ run: run, n: rows.length, end: true }]);
      return post('listener', { json: JSON.stringify(list) }, key).then(function (r) { return r.status; });
    };
    const now = function () { return { a1: !!itemOf('a1'), p7: !!itemOf('p7') }; };
    out.toFirst = await owner({ remote: { id: PUBLISHER } });
    out.firstPush = await pushFrom(PUBLISHER, 'r1', [row(item(1))]);
    await pollUntil(function () { return now().a1; }, 1500);
    out.first = now();
    out.toSecond = await owner({ remote: { id: PEER } });
    out.secondPush = await pushFrom(PEER, 'q1', [row(item(7, {}, 'p'))]);
    await pollUntil(function () { return now().p7 && !now().a1; }, 1500);
    out.second = now();
    out.toBack = await owner({ remote: { id: PUBLISHER } });
    await pollUntil(function () { return now().a1 && !now().p7; }, 1500);
    out.back = now();
    const dir = path.join(stateOf(NAME), 'cache');
    const files = function () {
      const byKey = {};
      let names = [];
      try { names = fs.readdirSync(dir).filter(function (n) { return /\.json$/.test(n); }); } catch (e) { names = []; }
      names.forEach(function (n) { let j = null; try { j = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); } catch (e) { j = null; } if (j && typeof j.key === 'string') byKey[j.key] = { name: n, file: j }; });
      return byKey;
    };
    await pollUntil(function () { const f = files(); return !!f[PUBLISHER] && !!f[PEER]; }, 1500);
    const byKey = files();
    const pub = byKey[PUBLISHER] ? byKey[PUBLISHER].file : null;
    const peer = byKey[PEER] ? byKey[PEER].file : null;
    if (byKey[PUBLISHER]) out.publisherFile = byKey[PUBLISHER].name;
    out.files = { publisher: pub ? fileIds(pub) : null, peer: peer ? fileIds(peer) : null, fields: pub ? Object.keys(pub).sort() : null };
  } else if (mode === 'selfServer') {
    fake.nodeFacts = Object.assign({}, fake.nodeFacts || {}, { key: SELF, label: 'this node' });
    const A = subject();
    served(A.serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } }, { publisher: { bootstrap: function () { return [row(GOAL), row(item(1)), row(item(2))]; }, waitMs: 5000 } }));
    await ready();
    Object.assign(out, await selfSubscribe());
  } else if (mode === 'publisherOnly' || mode === 'streamOnly') {
    const A = subject();
    const one = mode === 'publisherOnly'
      ? { publisher: { bootstrap: function () { return []; }, waitMs: 5000 } }
      : { stream: { module: FAM, translator: TRANSLATOR } };
    served(A.serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } }, one));
    await ready();
    const asks = function (verb) {
      return new Promise(function (resolve) {
        const req = http.request({ socketPath: PIPE, path: '/', method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Spirit-Caller': SELF, 'X-Spirit-Owner': '1', 'X-Spirit-Loopback': '1' } }, function (res) {
          const chunks = [];
          res.on('data', function (c) { chunks.push(c); });
          res.on('end', function () { let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; } resolve(!!res.statusCode && !!b && b.code !== 'no-such-verb'); });
        });
        req.on('error', function () { resolve(false); });
        req.end(JSON.stringify({ [verb]: { zzNoSuchArgument: 1 } }));
      });
    };
    out.verbs = [];
    for (const v of ['listener', 'ping', 'remote', 'streamListener', 'subscribe', 'unsubscribe']) { if (await asks(v)) out.verbs.push(v); }
  }
  return out;
}
async function runScenario(mode, name, fam) {
  const held = { name: NAME, pipe: PIPE, argv: process.argv, facts: fake.nodeFacts, bootstrap: bootstrap, bootstraps: bootstraps, modules: {}, lists: {} };
  const lists = { posts: posts, delivered: delivered, asked: asked, flaky: flaky, published: fake.eventStream.published };
  Object.keys(lists).forEach(function (k) { held.lists[k] = lists[k].splice(0); });
  Object.keys(require.cache).forEach(function (k) { if (k.indexOf(TREE) === 0) { held.modules[k] = require.cache[k]; delete require.cache[k]; } });
  const flags = { gate: { held: gate.held, refuse: gate.refuse }, search: search.refuse, sibling: sibling.hold, debug: fake.debugLog() };
  gate.held = false; gate.refuse = false; search.refuse = false; sibling.hold = false; fake.debugLog(false);
  delete fake.nodeFacts;
  NAME = name;
  PIPE = pipeOf(name);
  process.argv = argvOf(name);
  bootstrap = [];
  const opened = [];
  try {
    return await scenario(mode, idOf(fam || BRANCH), opened);
  } catch (e) {
    return {};
  } finally {
    await Promise.all(opened.map(function (s) { return new Promise(function (r) { try { s.close(function () { r(); }); } catch (e) { r(); } }); }));
    Object.keys(require.cache).forEach(function (k) { if (k.indexOf(TREE) === 0) delete require.cache[k]; });
    Object.assign(require.cache, held.modules);
    Object.keys(lists).forEach(function (k) { lists[k].splice(0, lists[k].length, ...held.lists[k]); });
    NAME = held.name;
    PIPE = held.pipe;
    process.argv = held.argv;
    if (held.facts === undefined) delete fake.nodeFacts; else fake.nodeFacts = held.facts;
    gate.held = flags.gate.held; gate.refuse = flags.gate.refuse; search.refuse = flags.search; sibling.hold = flags.sibling; fake.debugLog(flags.debug);
    bootstrap = held.bootstrap;
    bootstraps = held.bootstraps;
  }
}
function clearCache(name) { [stateOf(name)].forEach(function (d) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {  } }); }

function jsonFiles(dir, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) jsonFiles(p, out);
    else if (/\.json$/.test(d.name)) out.push(p);
  });
  return out;
}
function codeFiles(dir, out) {
  const isVendored = LOADER.requireScript('spirit/path/script.js').isVendored;
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) {
      if (isVendored(p) || d.name === '.git' || p === path.join(RUN, 'spirit', 'state')) return;
      codeFiles(p, out);
    } else if (/\.(js|html)$/.test(d.name)) out.push(p);
  });
  return out;
}


function gateSection() {
  const G = { accepted: [], r: null };
  test.run('a verb with an accepts() of its own is asked that alone: garbage it lets through reaches its handler', 0.2, async function () {
    const A = subject();
    const s = A.createAppServer({
      own: { request: { id: '' }, reply: {}, accepts: function (a) { G.accepted.push(a); return true; }, handler: function () { return {}; } },
      shared: { handler: function () { return {}; } },
    });
    G.r = await Promise.all([s.route({ own: { garbage: 12345 } }), s.route({ shared: { garbage: 12345 } })]);
    return (G.accepted.length === 1 && G.r[0].status === 200) || false;
  }, test.limit.quick);
  test.run('a verb with no check of its own is refused that garbage by the gate', 0.2, function () {
    if (!G.r) return false;
    return (!!G.r[1].body && G.r[1].body.code === 'no-such-argument') || false;
  }, test.limit.quick);
  const Z = { out: null };
  test.run('a server whose gate answers status 0 answers that call 502 and still answers the next', 0.8, function () {
    const src = [
      "require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");",
      "const A = spirit.requireScript('spirit/server/app/script.js');",
      "const pipe = spirit.requireScript('spirit/app/adapter/script.js').pipePathFor(process.argv[1], 'spirit/app/zzStatusZero', process.platform);",
      "require('fs').mkdirSync(require('path').dirname(pipe), { recursive: true });",
      "const s = A.createAppServer({ zero: { request: {}, reply: {}, handler: function () { return {}; } }, ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } },",
      "  { gate: function (verb) { return verb === 'zero' ? Promise.resolve({ status: 0, body: { ok: false, code: 'peer-unreachable' } }) : null; } });",
      "const http = require('http');",
      "const ask = function (verb) { return new Promise(function (r) { const b = JSON.stringify({ [verb]: {} }); const q = http.request({ socketPath: pipe, path: '/', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } }, function (res) { res.resume(); res.on('end', function () { r(res.statusCode); }); }); q.on('error', function () { r(-1); }); q.end(b); }); };",
      "s.listen(pipe, async function () { const zero = await ask('zero'); await new Promise(function (r) { setTimeout(r, 300); }); const ping = await ask('ping'); console.log(JSON.stringify({ zero: zero, ping: ping })); process.exit(0); });",
    ].join('\n');
    const dir = ownTemp('statusZero');
    const r = childNode.run({ args: ['-e', src, dir], cwd: RUN, limitMs: 20000 });
    try { Z.out = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { Z.out = null; }
    return (!!Z.out && Z.out.zero === 502) || false;
  }, test.limit.slow, { why: 'it spawns an app server process and calls it twice' });
  test.run('after the 502, the server answers ping 200: it did not die', 0.8, function () {
    return (!!Z.out && Z.out.ping === 200) || false;
  }, test.limit.quick);
}

let realPutBack = false;
function putBackTheRealSpirit() {
  if (realPutBack) return;
  realPutBack = true;
  Module._load = realLoad;
  globalThis.spirit = LOADER;
  process.argv = realArgv;
}


function stateCachePart() {

  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const RUN = LOADER.runRoot;
  const REPO = path.resolve(RUN, '..', '..');
  let until, sleep;

  function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
  const NAME = 'follower';
  const SENDER = 'MCowBQYDK2VwAyEAgrEcBu0FkTzmGKs+oBS+OllzvZh+d/0Rr6fO/fXD+0c=';
  const BRANCH = 'zzkept';
  const KEPT_ID = LOADER.dottedPath('spirit/app/' + BRANCH);

  let root = '', run = '', id = '', state = '', cache = '';
  const kids = [];
  test.after(async function () {
    kids.forEach(function (k) { try { k.kill(); } catch (e) {  } });
    await Promise.race([Promise.all(kids.map(function (k) { return k.done; })), new Promise(function (r) { setTimeout(r, 5000); })]);
    if (root) { try { fs.rmSync(root, { recursive: true, force: true }); } catch (e) {  } }
  });
  const startWith = async function (where) {
    fs.rmSync(state, { recursive: true, force: true });
    fs.mkdirSync(where, { recursive: true });
    fs.writeFileSync(path.join(where, id + '.json'), JSON.stringify({ key: SENDER, run: 'r', n: 1, rows: [{ kept: where }] }));
    const seen = path.join(root, 'seen-' + kids.length + '.json');
    const saved = path.join(root, 'saved-' + kids.length + '.json');
    const pipe = process.platform === 'win32' ? require(path.join(run, 'spirit', 'app', 'adapter', 'script.js')).pipePathFor(root, 'spirit/app/' + NAME, process.platform) : path.join(ownTemp('f'), 'door.sock');
    if (process.platform !== 'win32') fs.mkdirSync(path.dirname(pipe), { recursive: true });
    const kid = childNode.start({ args: [path.join('spirit', 'app', NAME, NAME + '.js'), '--pipe', pipe, '--state', path.join(state, 'data')], cwd: run, env: Object.assign({}, process.env, { ROW_SEEN: seen, SAVED: saved }) });
    kids.push(kid);
    await until(function () { return Promise.resolve(readJson(saved) !== null); }, 8000);
    try { kid.kill(); } catch (e) {  }
    return { rowSeen: readJson(seen), saved: readJson(saved) };
  };
  const noTree = function () { return !id; };
  test.run('the sender\'s file name is its node id', 0.2, function () {
    putBackTheRealSpirit();
    ({ until, sleep } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js'));
    root = ownTemp('spirit-state-cache-');
    jobRun.output({ command: 'git', args: ['ls-files', '--', 'spirit/run'], cwd: REPO }).split('\n').filter(Boolean)
      .filter(function (f) { return fs.existsSync(path.join(REPO, f)); })
      .forEach(function (f) { const d = path.join(root, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(REPO, f), d); });
    run = path.join(root, 'spirit', 'run');
    const app = path.join(run, 'spirit', 'app', NAME);
    fs.mkdirSync(app, { recursive: true });
    const fam = path.join(run, 'spirit', 'app', BRANCH);
    fs.mkdirSync(fam, { recursive: true });
    fs.mkdirSync(path.join(fam, 'client'), { recursive: true });
    fs.writeFileSync(path.join(fam, 'manifest.json'), JSON.stringify({ icon: '🧪', label: 'Zz Kept', intrinsic: false }));
    fs.writeFileSync(path.join(fam, 'script.js'), 'module.exports = { verbs: {} };\n');
    fs.writeFileSync(path.join(fam, 'client', 'script.js'), 'module.exports = {};\n');
    fs.writeFileSync(path.join(app, 'rows.js'), [
      "const D = require('../../script.js').requireScript('spirit/client/script.js');",
      "D.addTranslator({ onJob: function (job) { if (job && job.app) require('fs').writeFileSync(process.env.ROW_SEEN, JSON.stringify(job.app)); } });",
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(app, NAME + '.js'), [
      "require('../../script.js');",
      "const path = require('path');",
      "const S = require('../../server/app/script.js');",
      "S.serve({}, { stream: { translator: 'spirit/app/" + NAME + "/rows.js', cache: true, module: '" + KEPT_ID + "' } });",
      "setTimeout(function () { require('fs').writeFileSync(process.env.SAVED, JSON.stringify(S.saveCaches())); }, 1500);",
    ].join('\n') + '\n');
    const nodeId = LOADER.requireScript('spirit/client/script.js').nodeId(SENDER);
    state = path.join(run, 'spirit', 'state', 'app', NAME);
    cache = path.join(state, 'cache');
    if (nodeId.length > 10) id = nodeId;
    return nodeId.length > 10 || false;
  }, test.limit.slow, { why: 'it copies the whole tracked tree into a temp folder' });

  let inCache = null;
  test.run('what it kept in spirit/state/follower/cache/ comes back at its start', 0.2, async function () {
    if (noTree()) return false;
    inCache = await startWith(cache);
    return (!!inCache.rowSeen && inCache.rowSeen.kept === cache) || false;
  }, test.limit.slow, { why: 'it starts the follower process and waits for its save' });
  test.run('its cache.dump writes the cache there again, as spirit/state/follower/cache/<id>.json', 0.2, function () {
    if (!inCache) return false;
    const wrote = Array.isArray(inCache.saved) ? inCache.saved.map(function (f) { return f.file; }) : [];
    return (wrote.indexOf(id + '.json') !== -1 && fs.existsSync(path.join(cache, id + '.json'))) || false;
  }, test.limit.quick);
  test.run('no cache file is written in spirit/state/follower/ itself', 0.2, function () {
    if (noTree()) return false;
    const top = fs.existsSync(state) ? fs.readdirSync(state).filter(function (f) { return /\.json$/.test(f) && f !== 'node.json'; }) : [];
    return !top.length || false;
  }, test.limit.quick);


  const spoiled = async function (spoil) {
    fs.rmSync(state, { recursive: true, force: true });
    fs.mkdirSync(cache, { recursive: true });
    spoil();
    const seen = path.join(root, 'seen-x' + kids.length + '.json');
    const saved = path.join(root, 'saved-x' + kids.length + '.json');
    const pipe = process.platform === 'win32' ? require(path.join(run, 'spirit', 'app', 'adapter', 'script.js')).pipePathFor(root, 'spirit/app/' + NAME, process.platform) : path.join(ownTemp('f'), 'door.sock');
    if (process.platform !== 'win32') fs.mkdirSync(path.dirname(pipe), { recursive: true });
    const kid = childNode.start({ args: [path.join('spirit', 'app', NAME, NAME + '.js'), '--pipe', pipe, '--state', path.join(state, 'data')], cwd: run, env: Object.assign({}, process.env, { ROW_SEEN: seen, SAVED: saved }) });
    kids.push(kid);
    const up = await until(function () { return Promise.resolve(readJson(saved) !== null); }, 8000);
    try { kid.kill(); } catch (e) {  }
    return { up: !!up, rowSeen: readJson(seen), saved: readJson(saved) };
  };
  const OTHER = 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=';
  test.run('a cache file named for one sender but holding another\'s key is not read, because a file is read only under its own sender\'s name', 0.8, async function () {
    if (noTree()) return false;
    const swapped = await spoiled(function () { fs.writeFileSync(path.join(cache, id + '.json'), JSON.stringify({ key: OTHER, run: 'r', n: 1, rows: [{ kept: 'swapped' }] })); });
    return (swapped.up && !swapped.rowSeen) || false;
  }, test.limit.slow, { why: 'it starts the follower process and waits for its save' });
  test.run('a .tmp is never read back', 0.2, async function () {
    if (noTree()) return false;
    const half = await spoiled(function () { fs.writeFileSync(path.join(cache, id + '.json.tmp'), JSON.stringify({ key: SENDER, run: 'r', n: 1, rows: [{ kept: 'half' }] })); });
    return (half.up && !half.rowSeen) || false;
  }, test.limit.slow, { why: 'it starts the follower process and waits for its save' });
  test.run('with a broken cache file the server still starts, reads nothing back, and saves', 0.2, async function () {
    if (noTree()) return false;
    const broken = await spoiled(function () { fs.writeFileSync(path.join(cache, id + '.json'), '{"key": "' + SENDER + '", "rows": [ {"kept": '); });
    return (broken.up && !broken.rowSeen && Array.isArray(broken.saved)) || false;
  }, test.limit.slow, { why: 'it starts the follower process and waits for its save' });
  test.run('with cached rows that are no list, nothing is read back and the server saves on', 0.2, async function () {
    if (noTree()) return false;
    const shape = await spoiled(function () { fs.writeFileSync(path.join(cache, id + '.json'), JSON.stringify({ key: SENDER, run: 7, n: -3, rows: 'not a list' })); });
    return (shape.up && !shape.rowSeen && Array.isArray(shape.saved)) || false;
  }, test.limit.slow, { why: 'it starts the follower process and waits for its save' });
  test.run('after all of it spirit/state/follower/ holds nothing beside cache/ and its socket', 0.2, function () {
    if (noTree()) return false;
    const strays = fs.existsSync(state) ? fs.readdirSync(state).filter(function (f) { return ['cache', 'data', 'node.json', 'door.sock'].indexOf(f) === -1; }) : [];
    return !strays.length || false;
  }, test.limit.quick);
}

function ownPart() {
  test.run('appServer exports appApiPath', 0.2, function () {
    const A0 = subject();
    return typeof A0.appApiPath === 'function' || false;
  }, test.limit.quick);
  test.run('the appApiPath of an app by its id spirit.app.<name> is spirit/app/<name>/script.js', 0.2, function () {
    const A0 = subject();
    const fp = typeof A0.appApiPath === 'function' ? A0.appApiPath(BRANCH_ID) : null;
    return fp === 'spirit/app/' + BRANCH + '/script.js' || false;
  }, test.limit.quick);
  test.run('the appApiPath of an id whose folder holds no manifest.json is still its script.js, never an api.js', 0.2, function () {
    const A0 = subject();
    const fp = typeof A0.appApiPath === 'function' ? A0.appApiPath(idOf('zzNoManifest')) : null;
    return fp === 'spirit/app/zzNoManifest/script.js' || false;
  }, test.limit.quick);
  test.run('no app folder of spirit/app/ holds a branch/ folder', 0.2, function () {
    const apps = path.join(RUN, 'spirit', 'app');
    let names = [];
    try { names = fs.readdirSync(apps, { withFileTypes: true }).filter(function (d) { return d.isDirectory(); }).map(function (d) { return d.name; }); } catch (e) { names = []; }
    return (names.length > 0 && !names.some(function (n) { return fs.existsSync(path.join(apps, n, 'branch')); })) || false;
  }, test.limit.quick);
  test.run('no file names the deskAgent server', 0.2, function () {
    const namers = codeFiles(RUN, []).filter(function (f) { return f !== FILE && f !== SELF_FILE && /['"]deskAgent\/|deskAgent\.js\b/.test(fs.readFileSync(f, 'utf8')); });
    return namers.length === 0 || false;
  }, test.limit.quick);

  test.run('no code file names DEPENDENCIES or hands serve() a dependencies list', 0.2, function () {
    const named = codeFiles(RUN, []).filter(function (f) { return f !== SELF_FILE && !/[\\/]test[\\/]/.test(f); }).filter(function (f) {
      const t = fs.readFileSync(f, 'utf8');
      return /DEPENDENCIES/.test(t) || /\bdependencies\s*:/.test(t) || /opts\.dependencies|withDependencies|checkDependencies/.test(t);
    });
    return named.length === 0 || false;
  }, test.limit.quick);

  test.run('no app folder holds a <name>Bundles.json', 0.2, function () {
    const bundleFiles = jsonFiles(path.join(RUN, 'spirit', 'app'), []).filter(function (f) { return /Bundles\.json$/.test(f); });
    return bundleFiles.length === 0 || false;
  }, test.limit.quick);


  const O = { A: null, s: null, D: null };
  const has = function (n) { return hasIn(O.D, n); };
  const tried = function (id) { return posts.some(function (p) { return JSON.stringify(p || '').indexOf('"id":"' + id + '"') !== -1; }); };
  const hasAll = function (list) { return function () { return list.every(function (n) { return has(n); }); }; };
  const noServer = function () { return !O.D || !O.s || typeof O.s.subscribe !== 'function'; };
  test.run('the app server serves, keeps a data set and has its client half, subscribe', 0.2, async function () {
    const { A, s, D } = start({}, { logMax: 5 });
    O.A = A; O.s = s; O.D = D;
    await pollUntil(function () { return post('ping', {}, SELF).then(function (r) { return r.status === 200; }); }, 5000);
    return (!!D && typeof D.getPath === 'function' && !!s && typeof s.subscribe === 'function') || false;
  }, test.limit.quick);

  test.run('a subscribe follows the publisher\'s key and asks its branch to subscribe it', 0.2, async function () {
    if (noServer()) return false;
    bootstrap = [row(GOAL), row(item(1)), row(item(2))];
    const first = await O.s.subscribe(PUBLISHER, ID);
    await pollUntil(function () { return has(1) && has(2) && asked.some(function (a) { return a.verb === 'spirit.grant.add'; }); }, 5000);
    return (first === true && asked.some(function (a) { return a.verb === 'subscribe' && a.key === PUBLISHER; }) && asked.some(function (a) { return a.verb === 'spirit.grant.add'; }))
      || false;
  }, test.limit.quick);
  test.run('the bootstrap lands in the cache with both items', 0.2, function () {
    if (noServer()) return false;
    return (has(1) && has(2)) || false;
  }, test.limit.quick);
  test.run('every delivery is a bundle, one JSON array of rows in one peerPost', 0.2, function () {
    return (posts.length > 0 && posts.every(Array.isArray)) || false;
  }, test.limit.quick);

  let before = 0;
  test.run('twenty rows published, twenty landed', 0.2, async function () {
    if (noServer()) return false;
    before = posts.length;
    gate.held = true;
    O.A.publish(row(item(10)));
    await tick(50);
    for (let i = 11; i < 30; i++) O.A.publish(row(item(i)));
    await pollUntil(function () { return gate.waiting.length >= 1; }, 5000);
    release();
    await pollUntil(function () { for (let i = 10; i < 30; i++) if (!has(i)) return false; return true; }, 5000);
    const landed = []; for (let i = 10; i < 30; i++) if (has(i)) landed.push(i);
    return landed.length === 20 || false;
  }, test.limit.slow, { why: 'it holds a delivery, lets it go and waits for the twenty rows' });
  test.run('nineteen rows backed up behind a held one went in a bundle, not one peerPost each', 0.2, function () {
    if (noServer()) return false;
    return posts.length - before <= 3 || false;
  }, test.limit.quick);

  test.run('leave ends the process only once what was published has reached the subscribers', 0.4, async function () {
    if (noServer()) return false;
    const real = process.exit;
    let left = false;
    process.exit = function () { left = true; };
    try {
      gate.held = true;
      O.A.publish(row(item(10)));
      O.A.leave(0);
      await pollUntil(function () { return gate.waiting.length >= 1; }, 5000);
      const waited = !left;
      release();
      await pollUntil(function () { return left; }, 5000);
      return (waited && left) || false;
    } finally { process.exit = real; }
  }, test.limit.slow, { why: 'it holds a delivery and waits for the process to be let go' });

  let again = null;
  test.run('dropped by a refused delivery, it subscribes again and is handed the rows it missed', 0.2, async function () {
    if (noServer()) return false;
    before = bootstraps;
    gate.refuse = true;
    O.A.publish(row(item(30)));
    await pollUntil(function () { return tried('a30'); }, 5000);
    gate.refuse = false;
    O.A.publish(row(item(31)));
    O.A.publish(row(item(32)));
    O.A.publish(Object.assign(row(item(33)), { to: ['MCowBQYDK2VwAyEAKEYSOMEONEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=-ELSE'] }));
    bootstrap = [row(GOAL), row(item(1))];
    again = await O.s.subscribe(PUBLISHER, ID);
    await pollUntil(hasAll([30, 31, 32, 33]), 5000);
    return (again === true && has(30) && has(31) && has(32)) || false;
  }, test.limit.slow, { why: 'it waits out a refused delivery and a new subscribe' });
  test.run('a row naming another key in its to is handed all the same, in the subscribe again\'s catch-up', 0.2, function () {
    if (noServer()) return false;
    return (again === true && has(32) && has(33)) || false;
  }, test.limit.quick);
  test.run('a row naming another key in its to is delivered all the same when it is published live', 0.2, async function () {
    if (noServer() || again !== true) return false;
    O.A.publish(Object.assign(row(item(34)), { to: ['MCowBQYDK2VwAyEAKEYSOMEONEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=-ELSE'] }));
    await pollUntil(hasAll([34]), 5000);
    return has(34) || false;
  }, test.limit.slow, { why: 'it waits for the live row to land' });
  test.run('spirit/server/app/script.js reads no to of a row', 0.2, function () {
    let t = '';
    try { t = fs.readFileSync(FILE, 'utf8'); } catch (e) { t = ''; }
    return (t !== '' && !/\brow\.to\b|\.to\.map\(|function forKey\(/.test(t)) || false;
  }, test.limit.quick);
  test.run('the sender\'s log answers the subscribe again, with no bootstrap, and the cache is not replaced', 0.2, function () {
    if (noServer()) return false;
    return (bootstraps === before && has(2)) || false;
  }, test.limit.quick);
  test.run('the subscribe again carries the position the client holds', 0.2, function () {
    const subArgs = asked.filter(function (a) { return a.verb === 'subscribe'; }).map(function (a) { return a.args; });
    const last = subArgs[subArgs.length - 1] || {};
    return (subArgs.length >= 2 && JSON.stringify(last) !== JSON.stringify(subArgs[0])) || false;
  }, test.limit.quick);

  test.run('with nine rows missed past a log of five, the sender pushes in full', 0.2, async function () {
    if (noServer()) return false;
    before = bootstraps;
    gate.refuse = true;
    O.A.publish(row(item(40)));
    await pollUntil(function () { return tried('a40'); }, 5000);
    gate.refuse = false;
    for (let i = 41; i < 50; i++) O.A.publish(row(item(i)));
    bootstrap = [row(GOAL), row(item(1, { title: 'item 1, pushed' }))];
    await O.s.subscribe(PUBLISHER, ID);
    await pollUntil(function () { const one = itemOf('a1'); return bootstraps === before + 1 && !!one && one.title === 'item 1, pushed'; }, 5000);
    return bootstraps === before + 1 || false;
  }, test.limit.slow, { why: 'it waits out a refused delivery and a new subscribe' });
  test.run('the push takes precedence, so a row it carries replaces the one kept', 0.2, function () {
    if (noServer()) return false;
    const one1 = itemOf('a1');
    return (!!one1 && one1.title === 'item 1, pushed') || false;
  }, test.limit.quick);
  test.run('the push drops nothing it does not carry, so items the push leaves out stay kept', 0.2, function () {
    if (noServer()) return false;
    return (has(2) && has(30)) || false;
  }, test.limit.quick);
  test.run('a row never delivered is not invented by the push', 0.2, function () {
    if (noServer()) return false;
    return !has(45) || false;
  }, test.limit.quick);
  test.run('its place in the stream moved to the push, so subscribed again it is handed nothing older and pushed nothing again', 0.2, async function () {
    if (noServer()) return false;
    const pushedAt = bootstraps;
    const subsBefore = asked.filter(function (a) { return a.verb === 'subscribe'; }).length;
    await O.s.subscribe(PUBLISHER, ID);
    O.A.publish(row(item(55)));
    await pollUntil(hasAll([55]), 5000);
    const lastSub = asked.filter(function (a) { return a.verb === 'subscribe'; }).map(function (a) { return a.args; }).pop() || {};
    const ends = [].concat.apply([], posts.filter(Array.isArray)).filter(function (e) { return e && e.full === true && e.end === true; });
    const pushEnd = ends[ends.length - 1] || {};
    return (asked.filter(function (a) { return a.verb === 'subscribe'; }).length === subsBefore + 1 && bootstraps === pushedAt && lastSub.since === pushEnd.n && lastSub.run === pushEnd.run)
      || false;
  }, test.limit.quick);

  const L = { subs: 0, boots: 0, posts: 0 };
  test.run('rows held at the subscriber until it lets them go still land and none is dropped', 0.2, async function () {
    if (noServer()) return false;
    L.subs = asked.filter(function (a) { return a.verb === 'subscribe'; }).length;
    L.boots = bootstraps;
    L.posts = posts.length;
    gate.held = true;
    O.A.publish(row(item(60)));
    await tick(50);
    O.A.publish(row(item(61)));
    O.A.publish(row(item(62)));
    await pollUntil(function () { return gate.waiting.length >= 1; }, 5000);
    release();
    await pollUntil(hasAll([60, 61, 62]), 5000);
    return (has(60) && has(61) && has(62)) || false;
  }, test.limit.slow, { why: 'it holds the rows at the subscriber, then lets them go' });
  test.run('what piled up while the first was out goes in one bundle after it', 0.2, function () {
    if (noServer()) return false;
    const sentLate = posts.slice(L.posts).filter(Array.isArray);
    return (sentLate.length === 2 && sentLate[1].length === 2) || false;
  }, test.limit.quick);
  test.run('the subscriber was never dropped, so the next row comes with no subscribe again and no push', 0.2, async function () {
    if (noServer()) return false;
    O.A.publish(row(item(63)));
    await pollUntil(hasAll([63]), 5000);
    const subs = asked.filter(function (a) { return a.verb === 'subscribe'; }).length;
    return (has(63) && bootstraps === L.boots && subs === L.subs)
      || false;
  }, test.limit.quick);
  test.run('appServer.js races no delivery and no subscribe against a clock of its own', 0.2, function () {
    return !/FAST_MS|Promise\.race/.test(fs.readFileSync(FILE, 'utf8')) || false;
  }, test.limit.quick);

  const R = {};
  const asOwner = function (verb, args) {
    return new Promise(function (resolve) {
      const req = http.request({ socketPath: PIPE, path: '/', method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Spirit-Caller': SELF, 'X-Spirit-Owner': '1', 'X-Spirit-Loopback': '1' } }, function (res) {
        const chunks = [];
        res.on('data', function (c) { chunks.push(c); });
        res.on('end', function () { let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
      });
      req.on('error', function () { resolve({ status: 0, body: null }); });
      req.end(JSON.stringify(verb === 'api' ? 'api' : { [verb]: args }));
    });
  };
  const remoteFile = path.join(stateOf(NAME), 'remote.json');
  const listenersFile = path.join(stateOf(NAME), 'clientListeners.json');
  const SUB_KEY = 'MCowBQYDK2VwAyEAKEYZZSUBSCRIBERAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  const listenersText = function () { try { return fs.readFileSync(listenersFile, 'utf8'); } catch (e) { return ''; } };
  test.after(function () { try { fs.rmSync(listenersFile, { force: true }); } catch (e) {  } });
  test.run('a subscribe writes its key and the branch it names to spirit/state/<server>/clientListeners.json', 0.2, async function () {
    if (noServer()) return false;
    const r = await post('subscribe', { branch: 'spirit.zzbranch' }, SUB_KEY);
    if (!(r.status === 200 && r.body && r.body.subscribed === true)) return false;
    let j = null;
    try { j = JSON.parse(listenersText()); } catch (e) { j = null; }
    const t = JSON.stringify(j);
    return !!j && t.indexOf(SUB_KEY) !== -1 && t.indexOf('spirit.zzbranch') !== -1 || false;
  }, test.limit.quick);
  test.run('an unsubscribe takes its key out of clientListeners.json', 0.2, async function () {
    if (noServer()) return false;
    if (listenersText().indexOf(SUB_KEY) === -1) return false;
    await post('unsubscribe', {}, SUB_KEY);
    const t = listenersText();
    return t !== '' && t.indexOf(SUB_KEY) === -1 || false;
  }, test.limit.quick);
  const asOwnerOnly = function (verb, args) {
    return new Promise(function (resolve) {
      const req = http.request({ socketPath: PIPE, path: '/', method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Spirit-Caller': SELF, 'X-Spirit-Owner': '1' } }, function (res) {
        const chunks = [];
        res.on('data', function (c) { chunks.push(c); });
        res.on('end', function () { let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
      });
      req.on('error', function () { resolve({ status: 0, body: null }); });
      req.end(JSON.stringify({ [verb]: args }));
    });
  };
  test.run('the owner\'s call through the loopback door reaches the server as owner and loopback', 0.2, async function () {
    if (noServer()) return false;
    const r = await asOwner('whoami', {});
    return r.status === 200 && !!r.body && r.body.owner === true && r.body.loopback === true || false;
  }, test.limit.quick);
  test.run('the owner\'s call without the loopback mark reaches the server as owner, not loopback', 0.2, async function () {
    if (noServer()) return false;
    const r = await asOwnerOnly('whoami', {});
    return r.status === 200 && !!r.body && r.body.owner === true && r.body.loopback === false || false;
  }, test.limit.quick);
  test.after(function () { try { fs.rmSync(remoteFile, { force: true }); } catch (e) {  } });
  test.run('the app server refuses the bare word api, bad-request: it answers no api tree', 0.2, async function () {
    if (noServer()) return false;
    globalThis.spirit.nodeFacts = Object.assign({}, globalThis.spirit.nodeFacts || {}, { key: SELF, label: 'this node' });
    const t = await asOwner('api', {});
    return (t.status === 400 && !!t.body && t.body.code === 'bad-request') || false;
  }, test.limit.quick);
  test.run('remote is an auto-verb: the server serves it', 0.2, async function () {
    if (noServer()) return false;
    const t = await asOwner('remote', { zzNoSuchArgument: 1 });
    return (t.status >= 400 && t.status < 500 && !!t.body && typeof t.body.code === 'string' && t.body.code !== 'no-such-verb') || false;
  }, test.limit.quick);
  test.run('remote called empty by the owner answers { current, items, more }, current this node in server mode', 0.2, async function () {
    if (noServer()) return false;
    const a = R.list = await asOwner('remote', {});
    const b = a.body || {};
    return (a.status === 200 && b.current === SELF && Array.isArray(b.items) && typeof b.more === 'boolean') || false;
  }, test.limit.quick);
  test.run('its list holds this node first, each row only a key and a label', 0.2, function () {
    const b = (R.list && R.list.body) || {};
    const items = Array.isArray(b.items) ? b.items : [];
    return (items.length > 0 && items[0].key === SELF && items.every(function (i) { return JSON.stringify(Object.keys(i).sort()) === '["key","label"]'; })) || false;
  }, test.limit.quick);
  test.run('a peer asking remote is refused', 0.2, async function () {
    if (noServer()) return false;
    const a = await post('remote', {}, 'MCowBQYDK2VwAyEAKEYOTHERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
    return (a.status >= 400 && a.status < 500) || false;
  }, test.limit.quick);
  test.run('remote with a peer id switches to client mode and answers { current } naming that peer', 0.2, async function () {
    if (noServer()) return false;
    const a = await asOwner('remote', { id: PUBLISHER });
    R.switched = a.status === 200 && !!a.body && a.body.current === PUBLISHER && JSON.stringify(Object.keys(a.body)) === '["current"]';
    return R.switched || false;
  }, test.limit.quick);
  test.run('the choice is kept in spirit/state/<appServerName>/remote.json', 0.2, function () {
    if (!R.switched) return false;
    let held = null; try { held = JSON.parse(fs.readFileSync(remoteFile, 'utf8')); } catch (e) { held = null; }
    return (!!held && JSON.stringify(held).indexOf(PUBLISHER) !== -1) || false;
  }, test.limit.quick);
  test.run('in client mode the owner\'s ask goes to the sibling, and its answer comes back', 0.2, async function () {
    if (!R.switched) return false;
    const at = asked.length;
    const a = await asOwner('ping', {});
    return (a.status === 200 && !!a.body && a.body.pong === 'sibling' && asked.slice(at).some(function (x) { return x.verb === 'sibling.ping' && x.key === PUBLISHER; })) || false;
  }, test.limit.quick);
  test.run('in client mode two asks of the owner at once both answer, the second going to the sibling only once the first ended', 0.2, async function () {
    if (!R.switched) return false;
    const at = asked.length;
    sibling.hold = true;
    let both = [];
    try {
      const two = Promise.all([asOwner('ping', {}), asOwner('ping', {})]);
      await pollUntil(function () { return asked.slice(at).some(function (x) { return x.verb === 'sibling.ping'; }); }, 5000);
      sibling.hold = false;
      sibling.waiting.splice(0).forEach(function (go) { go(); });
      both = await two;
    } finally { sibling.hold = false; sibling.waiting.splice(0).forEach(function (go) { go(); }); }
    const pings = asked.slice(at).filter(function (x) { return x.verb === 'sibling.ping'; });
    return (both.length === 2 && both.every(function (a) { return a.status === 200 && !!a.body && a.body.pong === 'sibling'; })
      && pings.length === 2 && pings[0].end > 0 && pings[1].start >= pings[0].end) || false;
  }, test.limit.quick);
  test.run('in client mode a peer\'s post is refused with a code saying it is in client mode', 0.2, async function () {
    if (!R.switched) return false;
    const a = await post('ping', {}, 'MCowBQYDK2VwAyEAKEYOTHERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
    return (a.status >= 400 && a.status < 500 && !!a.body && /client/i.test(String(a.body.code || ''))) || false;
  }, test.limit.quick);
  test.run('in client mode the chosen sibling\'s publishings still land', 0.2, async function () {
    if (!R.switched) return false;
    O.A.publish(row(item(70)));
    await pollUntil(hasAll([70]), 5000);
    return has(70) || false;
  }, test.limit.slow, { why: 'it waits for the row to land' });
  test.run('in client mode a row the sibling streams in is published to this node\'s own pages too', 0.2, async function () {
    if (!R.switched) return false;
    const last = posts.filter(Array.isArray).map(function (b) { return b[b.length - 1]; }).filter(function (e) { return e && e.run; }).pop();
    if (!last) return false;
    const before = (fake.eventStream.published || []).length;
    const sent = await post('listener', { json: JSON.stringify([{ run: last.run, n: Number(last.n) + 1, row: row(item(81)) }]) }, PUBLISHER);
    await pollUntil(function () { return (fake.eventStream.published || []).slice(before).some(function (e) { return e && e.item && e.item.id === 'a81'; }); }, 5000);
    const heard = (fake.eventStream.published || []).slice(before).some(function (e) { return e && e.item && e.item.id === 'a81'; });
    return (sent.status === 200 && heard) || false;
  }, test.limit.quick);
  test.run('remote with this node\'s id switches home: { current } is this node and its own verb answers again', 0.2, async function () {
    if (!R.switched) return false;
    const a = await asOwner('remote', { id: SELF });
    const p = await asOwner('ping', {});
    return (a.status === 200 && !!a.body && a.body.current === SELF && p.status === 200 && !!p.body && p.body.pong === true) || false;
  }, test.limit.quick);
  test.run('a switch publishes remote to its own pages, with current and the list', 0.2, function () {
    if (!R.switched) return false;
    const seen = (fake.eventStream.published || []).map(function (e) { return e && e.remote; }).filter(Boolean);
    return (seen.some(function (r) { return r.current === PUBLISHER && Array.isArray(r.items); }) && seen.some(function (r) { return r.current === SELF; })) || false;
  }, test.limit.quick);
  test.run('remote is never delivered to the peers subscribed to it', 0.2, function () {
    if (!R.switched) return false;
    return !posts.some(function (p) { return JSON.stringify(p).indexOf('"remote"') !== -1; }) || false;
  }, test.limit.quick);
  const LATE = 'MCowBQYDK2VwAyEAKEYLATEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  const held = function () { try { return JSON.parse(fs.readFileSync(remoteFile, 'utf8')); } catch (e) { return null; } };
  const jobWrote = function () {
    const had = held() || {};
    fs.writeFileSync(remoteFile + '.job', JSON.stringify({ current: had.current || '', known: [{ key: LATE, label: 'Late' }] }));
    fs.renameSync(remoteFile + '.job', remoteFile);
  };
  const keysOf = function (a) { return ((a && a.body && a.body.items) || []).map(function (i) { return i.key; }); };
  const knows = function () { return ((held() || {}).known || []).some(function (r) { return r.key === LATE; }); };
  test.run('remote {} answers the list remote.json holds now, as the search job left it', 0.2, async function () {
    if (noServer()) return false;
    jobWrote();
    const a = await asOwner('remote', {});
    return a.status === 200 && keysOf(a)[0] === SELF && keysOf(a).indexOf(LATE) !== -1 || false;
  }, test.limit.quick);
  test.run('remote {} starts spirit.job.peerbranchsearch.run with its own branch as targetBranch', 0.2, async function () {
    if (noServer()) return false;
    const at = search.runs.length;
    await asOwner('remote', {});
    await pollUntil(function () { return search.runs.length > at; }, 5000);
    return search.runs.slice(at).some(function (r) { return JSON.stringify(r) === JSON.stringify({ targetBranch: ID }); }) || false;
  }, test.limit.quick);
  test.run('remote {} asks no contact itself, the search job does', 0.2, async function () {
    if (noServer()) return false;
    const at = asked.length;
    const runsAt = search.runs.length;
    await asOwner('remote', {});
    await pollUntil(function () { return search.runs.length > runsAt; }, 5000);
    return !asked.slice(at).some(function (x) { return x.verb === 'sibling.remote'; }) || false;
  }, test.limit.quick);
  test.run('a refused search run is no error: remote {} answers the saved list', 0.2, async function () {
    if (noServer()) return false;
    jobWrote();
    search.refuse = true;
    const at = search.runs.length;
    const a = await asOwner('remote', {});
    await pollUntil(function () { return search.runs.length > at; }, 5000);
    const b = await asOwner('remote', {});
    search.refuse = false;
    return search.runs.length > at && a.status === 200 && b.status === 200 && keysOf(b).indexOf(LATE) !== -1 && knows() || false;
  }, test.limit.quick);
  test.run('a switch keeps the list the search job wrote: the app replaces the choice only', 0.2, async function () {
    if (noServer()) return false;
    jobWrote();
    const sw = await asOwner('remote', { id: PUBLISHER });
    const kept = sw.status === 200 && (held() || {}).current === PUBLISHER && knows();
    await asOwner('remote', { id: SELF });
    return kept && knows() || false;
  }, test.limit.quick);
  test.run('the app writes remote.json by rename, never over the standing file', 0.2, async function () {
    if (noServer()) return false;
    jobWrote();
    const before = fs.statSync(remoteFile).ino;
    const sw = await asOwner('remote', { id: PUBLISHER });
    const after = fs.statSync(remoteFile).ino;
    await asOwner('remote', { id: SELF });
    return sw.status === 200 && after !== before || false;
  }, test.limit.quick);

  test.run('in client mode, a subscribe the sibling did not take is asked again by itself until one is taken', 0.2, async function () {
    if (noServer()) return false;
    const sw = await asOwner('remote', { id: 'MCowBQYDK2VwAyEAKEYFLAKYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' });
    if (!(sw.status === 200 && sw.body && sw.body.current === 'MCowBQYDK2VwAyEAKEYFLAKYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=')) return false;
    await pollUntil(function () { return flaky.length >= 2; }, 30000);
    const again = flaky.length >= 2;
    await asOwner('remote', { id: SELF });
    return again || false;
  }, test.limit.long, { why: 'it polls until the sibling is asked to subscribe again' });

  const SIDES = ['listener', 'remote', 'subscribe', 'unsubscribe'];
  const sided = function (r) { return Array.isArray(r.verbs) && SIDES.every(function (v) { return r.verbs.indexOf(v) !== -1; }) && r.verbs.indexOf('streamListener') === -1; };
  test.run('a server with a publisher only, as the desk is, names listener, subscribe, unsubscribe and remote, and no streamListener', 0.2, async function () {
    const r = await runScenario('publisherOnly', 'zzpubonly');
    clearCache('zzpubonly');
    return sided(r) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('a server with a stream only, as deskClient is, names listener, subscribe, unsubscribe and remote, and no streamListener', 0.2, async function () {
    const r = await runScenario('streamOnly', 'zzstreamonly');
    clearCache('zzstreamonly');
    return sided(r) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  const SELFSUB = {};
  test.run('a desk-shaped server in client mode keeps the sibling\'s rows as spirit/state/<server>/cache/<sibling>.json', 0.2, async function () {
    clearCache(BRANCH);
    const r = SELFSUB.client = await runScenario('clientCache', BRANCH);
    clearCache(BRANCH);
    const f = r.file || {};
    return (r.switched === 200 && r.pushed === 200 && r.streamed === 200 && f.key === PUBLISHER && f.run === 'r1' && f.n === 3
      && Array.isArray(f.ids) && ['head', 'a1', 'a2'].every(function (id) { return f.ids.indexOf(id) !== -1; })) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  const SW = {};
  test.run("switched to a remote and sent a row, the server holds that row in its branch's client", 0.2, async function () {
    clearCache('zzswitchprobe');
    SW.r = await runScenario('remoteSwitch', 'zzswitchprobe', BRANCH);
    clearCache('zzswitchprobe');
    const r = SW.r || {};
    return (r.toFirst === 200 && r.firstPush === 200 && !!r.first && r.first.a1 === true) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run("switched to a second remote, the server holds only that remote's rows: the first remote's row is gone from memory", 0.2, function () {
    const r = SW.r || {};
    return (r.toSecond === 200 && r.secondPush === 200 && !!r.second && r.second.p7 === true && r.second.a1 === false) || false;
  }, test.limit.quick);
  test.run("switched back, the first remote's rows come back from its cache file and the second remote's leave memory", 0.2, function () {
    const r = SW.r || {};
    return (r.toBack === 200 && !!r.back && r.back.a1 === true && r.back.p7 === false) || false;
  }, test.limit.quick);
  test.run("each remote's rows are saved in the cache file named by its id: cache/<remote id>.json", 0.2, function () {
    const f = (SW.r || {}).files || {};
    const name = String((SW.r || {}).publisherFile || '');
    return (namesSender(name.replace(/\.json$/, '')) && Array.isArray(f.publisher) && f.publisher.indexOf('a1') !== -1 && f.publisher.indexOf('p7') === -1 &&
      Array.isArray(f.peer) && f.peer.indexOf('p7') !== -1 && f.peer.indexOf('a1') === -1) || false;
  }, test.limit.quick);
  test.run('a cache file holds no branch field: its folder already names the branch', 0.2, function () {
    const f = (SW.r || {}).files || {};
    return (Array.isArray(f.fields) && f.fields.length > 0 && f.fields.indexOf('branch') === -1) || false;
  }, test.limit.quick);
  test.run('in client mode a subscribe under this node\'s own key publishes the cache to its pages, none by peerPost', 0.2, function () {
    const r = SELFSUB.client || {};
    return (r.selfStatus === 200 && allOf(r.toPages) && Array.isArray(r.byPost) && r.byPost.length === 0) || false;
  }, test.limit.quick);
  test.run('in server mode a subscribe under this node\'s own key publishes its bootstrap to its pages, none by peerPost', 0.2, async function () {
    clearCache('zzselfserver');
    const r = await runScenario('selfServer', 'zzselfserver');
    clearCache('zzselfserver');
    return (r.selfStatus === 200 && allOf(r.toPages) && Array.isArray(r.byPost) && r.byPost.length === 0) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });

  const C = {};
  test.run('a client with the cache switch on takes the push', 0.2, async function () {
    clearCache('cacheprobe');
    C.one = await runScenario('first', 'cacheprobe');
    return (C.one.subscribed === true && !!C.one.one && !!C.one.two) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('it saves the cache as spirit/state/<client>/<sender key>.json', 0.2, function () {
    const file = cacheFile('cacheprobe');
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch (e) { text = ''; }
    return text.indexOf('item 2') !== -1 || false;
  }, test.limit.quick);
  test.run('started again, it reads its cache back before it subscribes', 0.2, async function () {
    C.two = await runScenario('restart', 'cacheprobe');
    return (!!C.two.readOne && !!C.two.readTwo) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('a sender of a new run pushes in full, its rows take precedence, and a kept row it does not carry stays', 0.2, function () {
    const two = C.two || {};
    return (two.subscribed === true && two.title === 'item 1, renamed' && !!two.two) || false;
  }, test.limit.quick);
  test.run('without the switch no cache file is kept', 0.2, async function () {
    clearCache('cacheoff');
    await runScenario('off', 'cacheoff');
    return !fs.existsSync(cacheFile('cacheoff')) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('a sender whose branch has no folder on this node is not cached', 0.2, async function () {
    clearCache('cachenofam');
    await runScenario('nobranch', 'cachenofam', 'noSuchServer');
    return !fs.existsSync(cacheFile('cachenofam')) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('within the limit the cache keeps every row the sender sends, no filtering on the client side', 0.2, async function () {
    clearCache('cacheevery');
    const every = await runScenario('every', 'cacheevery');
    return (Array.isArray(every.a) && every.a.length === 3 && Array.isArray(every.b) && every.b.length === 3) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  test.run('the cache keeps to the node cap, 16 MB and never below 4 MB, past it rows go', 0.2, async function () {
    clearCache('cachelimit');
    C.full = await runScenario('limit', 'cachelimit');
    let size = -1;
    try { size = fs.statSync(cacheFile('cachelimit')).size; } catch (e) { size = -1; }
    const kept = Array.isArray(C.full.kept) ? C.full.kept : [];
    return (size > 4 * 1024 * 1024 && size <= 16 * 1024 * 1024 && kept.length > 1 && kept.length < 1401) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
  const tail = function (kept, last) { return kept.length > 1 && kept.length < 1401 && kept[kept.length - 1] === last && kept.indexOf('head') === -1; };
  test.run('past the limit, a branch with no cache rules of its own loses its oldest rows first, and the newest stay', 0.2, function () {
    const kept = Array.isArray((C.full || {}).kept) ? C.full.kept : [];
    return (tail(kept, 'b700') && kept.indexOf('b1') !== -1) || false;
  }, test.limit.quick);
  test.run('past the limit, a branch with a shed of its own is shed by it, never by the app server\'s default', 0.2, async function () {
    clearCache('cacheshed');
    const shed = await runScenario('limit', 'cacheshed', SHED_BRANCH);
    const kept = Array.isArray(shed.kept) ? shed.kept : [];
    const sent = ['head'];
    for (let i = 1; i <= 700; i++) sent.push('a' + i);
    for (let i = 1; i <= 700; i++) sent.push('b' + i);
    const prefix = kept.length > 1 && kept.length < sent.length && kept.every(function (id, i) { return id === sent[i]; });
    return (prefix && kept.indexOf('b700') === -1) || false;
  }, test.limit.slow, { why: 'it runs the server in the suite\'s own process and waits for its rows' });
}

function sharedVerbsPart() {
  const FIVE = ['debug', 'listener', 'remote', 'subscribe', 'unsubscribe'];
  const kids = [];
  test.after(function () {
    kids.forEach(function (k) { try { k.kill(); } catch (e) {  } });
  });
  const where = path.join(TREE, 'spirit', 'state', 'environment.json');
  const giveItANode = function () {
    if (fs.existsSync(where)) return;
    plantAt(where, JSON.stringify({ PORT: 9 }));
  };
  const plantApp = function (name, verbs, reply, handled) {
    const dir = path.join(TREE, 'spirit', 'app', name);
    giveItANode();
    plantAt(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'z', label: name, intrinsic: false }));
    plantAt(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
    plantAt(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: " + JSON.stringify(verbs) + " };\n");
    verbs.forEach(function (v) { plantAt(path.join(dir, v + '.json'), JSON.stringify({ description: v, request: {}, reply: reply })); });
    plantAt(path.join(dir, 'server', 'script.js'), "'use strict';\nrequire('../../../script.js');\nspirit.requireScript('spirit/server/app/script.js').serve({ " +
      verbs.map(function (v) { return "'" + v + "': { handler: function () { return " + handled + "; } }"; }).join(', ') + " });\n");
  };
  const start = function (name) {
    const pipe = LOADER.requireScript('spirit/app/adapter/script.js').pipePathFor(path.dirname(path.dirname(TREE)), 'spirit/app/' + name, process.platform);
    if (process.platform !== 'win32') { fs.mkdirSync(path.dirname(pipe), { recursive: true }); try { fs.rmSync(pipe, { force: true }); } catch (e) {  } }
    const state = path.join(ownTemp('shared'), 'data');
    fs.mkdirSync(state, { recursive: true });
    const kid = childNode.start({ args: [path.join('spirit', 'app', name, 'server', 'script.js'), '--pipe', pipe, '--state', state], cwd: TREE });
    kids.push(kid);
    const run = { pipe: pipe, said: '', code: null };
    kid.onStderr(function (c) { run.said += c; });
    kid.done.then(function (d) { run.code = d.exitCode; });
    return run;
  };
  const ask = function (run, body) {
    return new Promise(function (resolve) {
      const r = http.request({ socketPath: run.pipe, path: '/', method: 'POST', headers: { 'content-type': 'application/json' } }, function (res) {
        let text = '';
        res.on('data', function (c) { text += c; });
        res.on('end', function () { let b = null; try { b = JSON.parse(text); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
      });
      r.on('error', function () { resolve({ status: 0, body: null }); });
      r.end(JSON.stringify(body));
    });
  };
  const answered = async function (run, body) {
    let got = { status: 0, body: null };
    await pollUntil(async function () { got = await ask(run, body); return got.status !== 0 || run.code !== null; }, 6000);
    return got;
  };
  const refusedToStart = async function (run, word) {
    await pollUntil(function () { return run.code !== null && run.said.indexOf(word) !== -1; }, 6000);
    return run.code !== null && run.code !== 0 && run.said.indexOf(word) !== -1;
  };
  test.run('an app that declares one of the five built-in verbs does not start, and its error names the verb', 0.6, async function () {
    let ok = true;
    for (let i = 0; i < FIVE.length; i += 1) {
      plantApp('zzfive' + i, [FIVE[i]], {}, '({})');
      if (!(await refusedToStart(start('zzfive' + i), '"' + FIVE[i] + '"'))) ok = false;
    }
    return ok;
  }, test.limit.long, { why: 'it starts five planted app servers' });
  test.run('a verb whose typed reply has a field named ok is not served', 0.6, async function () {
    plantApp('zzokreply', ['go'], { ok: 'spirit/type/boolean/script.js' }, '({ ok: true })');
    const run = start('zzokreply');
    const got = await answered(run, { go: {} });
    if (run.code !== null) return run.code !== 0 && run.said.indexOf('"ok"') !== -1;
    return got.status !== 0 && got.status !== 200;
  }, test.limit.slow, { why: 'it starts a planted app server' });
  test.run('DEBUG with a wrong argument is refused in the words of spirit/server/app/verbs', 0.6, async function () {
    let rule = null;
    try { rule = JSON.parse(fs.readFileSync(path.join(TREE, 'spirit', 'server', 'app', 'verbs', 'debug.json'), 'utf8')).request; } catch (e) { return false; }
    plantApp('zzshared', ['go'], {}, '({})');
    const run = start('zzshared');
    await answered(run, { go: {} });
    const got = await ask(run, { debug: { on: 'yes' } });
    const said = LOADER.checkArgs(idOf('zzshared') + '.debug', rule, { on: 'yes' });
    return !!said && got.status === 400 && !!got.body && got.body.error === said.message;
  }, test.limit.slow, { why: 'it starts a planted app server' });
  test.run('the spirit object refuses a wrong argument to listener, remote and subscribe in the words of spirit/server/app/verbs', 0.6, function () {
    plantApp('zzface', ['go'], {}, '({})');
    const wrong = { listener: { json: 5 }, remote: { id: 5 }, subscribe: { branch: 5 } };
    const src = "require(process.argv[1] + '/spirit/script.js');" +
      "const wrong = JSON.parse(process.argv[2]);" +
      "Promise.resolve(spirit.requireScript('spirit/app/zzface/script.js')).then(function (f) {" +
      "return Promise.all(Object.keys(wrong).map(function (v) { return Promise.resolve(f[v](wrong[v])).then(function () { return [v, '']; }, function (e) { return [v, String(e.message)]; }); }));" +
      "}).then(function (all) { process.stdout.write('SAID ' + JSON.stringify(all)); process.exit(0); }, function () { process.exit(1); });";
    const r = childNode.run({ args: ['-e', src, TREE, JSON.stringify(wrong)], cwd: TREE, limitMs: 20000 });
    let said = null;
    try { said = JSON.parse(String(r.stdout).split('SAID ')[1]); } catch (e) { return false; }
    return said.length === 3 && said.every(function (pair) {
      let rule = null;
      try { rule = JSON.parse(fs.readFileSync(path.join(TREE, 'spirit', 'server', 'app', 'verbs', pair[0] + '.json'), 'utf8')).request; } catch (e) { return false; }
      const typed = LOADER.checkArgs(idOf('zzface') + '.' + pair[0], rule, wrong[pair[0]]);
      return !!typed && pair[1] === typed.message;
    });
  }, test.limit.slow, { why: 'it binds a planted app in a process of its own' });
  test.run('its own code hands no request or reply sample beside a handler, and takes the five from spirit/server/app/verbs', 0.6, function () {
    const text = fs.readFileSync(FILE, 'utf8');
    return !/(^|[\s{,])(request|reply)\s*:\s*\{/.test(text) && text.indexOf('spirit/server/app/verbs/script.js') !== -1;
  }, test.limit.quick);
}
function interfacePart() {
  const walk = function (dir, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
      const full = path.join(dir, e.name);
      if (LOADER.requireScript('spirit/path/script.js').isVendored(full) || e.name === 'test' || e.name === 'state' || e.name.charAt(0) === '.') return;
      if (e.isDirectory()) walk(full, out);
      else if (e.name === 'script.js') out.push(full);
    });
    return out;
  };
  const servers = walk(path.join(RUN, 'spirit'), []).filter(function (f) { return f.indexOf('headLessChrome') === -1 && /\b(appServer|requireScript\('spirit\/server\/app\/script\.js'\))\.serve\(/.test(fs.readFileSync(f, 'utf8')); });
  const exported = function (f) {
    const text = fs.readFileSync(f, 'utf8');
    const m = /\.serve\(\s*([^,)\s]+(?:\s*=)?)/.exec(text);
    if (!m) return false;
    if (/^module\.exports/.test(m[1])) return true;
    return new RegExp('module\\.exports\\s*=\\s*' + m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(text);
  };
  test.run('the tree holds scripts that call appServer.serve, and a check that finds none is not a check', 0.2, function () {
    return servers.length >= 8;
  }, test.limit.quick);
  test.run('every app\'s server/script.js, the file the node starts, exports its interface: agent, chat, desk and testicle each assign module.exports', 0.8, function () {
    const apps = fs.readdirSync(path.join(RUN, 'spirit', 'app')).filter(function (n) { return fs.existsSync(path.join(RUN, 'spirit', 'app', n, 'server', 'script.js')); });
    return (apps.length >= 4 && apps.every(function (n) { return /module\.exports\s*=/.test(fs.readFileSync(path.join(RUN, 'spirit', 'app', n, 'server', 'script.js'), 'utf8')); })) || false;
  }, test.limit.quick);
  test.run('every script that calls appServer.serve exports what it serves: serve is handed module.exports = the verbs, or the very object the file exports', 0.8, function () {
    return (servers.length >= 8 && servers.every(exported)) || false;
  }, test.limit.quick);
}
function cgiLeavesPart() {
  const NAME_ = 'zzleaves';
  const SIBLING = 'MCowBQYDK2VwAyEAKEYSIBLINGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  const where = path.join(TREE, 'spirit', 'state', 'environment.json');
  const dir = path.join(TREE, 'spirit', 'app', NAME_);
  const kids = [];
  const stand = { server: null, port: 0, asked: [], answered: [], was: null, hold: false, held: [] };
  const release = function () { stand.hold = false; stand.held.splice(0).forEach(function (fn) { fn(); }); };
  test.after(function () {
    kids.forEach(function (k) { try { k.kill(); } catch (e) {  } });
    try { if (stand.server) stand.server.close(); } catch (e) {  }
  });
  const plant = function () {
    plantAt(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'z', label: NAME_, intrinsic: false }));
    plantAt(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
    plantAt(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['go'] };\n");
    plantAt(path.join(dir, 'go.json'), JSON.stringify({ description: 'go', request: {}, reply: {} }));
    plantAt(path.join(dir, 'cgi', 'script.js'), "'use strict';\nrequire('../../../script.js');\nconst S = spirit.requireScript('spirit/server/app/script.js');\n" +
      "S.serve({ go: { handler: function () { S.publish({ zz: 'one' }); S.publish({ zz: 'two' }); return {}; } } }, {});\n");
  };
  const standUp = function () {
    return new Promise(function (resolve) {
      stand.server = http.createServer(function (req, res) {
        let text = '';
        req.on('data', function (c) { text += c; });
        req.on('end', function () {
          stand.asked.push(text);
          const answer = function () {
            stand.answered.push(text);
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ id: idOf(NAME_), kind: 'server', status: 'running', createdAt: 1, updatedAt: 1, log: [], data: {} }));
          };
          if (stand.hold) stand.held.push(answer); else answer();
        });
      });
      stand.server.listen(0, '127.0.0.1', function () {
        stand.port = stand.server.address().port;
        plantAt(where, JSON.stringify({ PORT: stand.port }));
        resolve();
      });
    });
  };
  const start = function (remembered) {
    const pipe = LOADER.requireScript('spirit/app/adapter/script.js').pipePathFor(path.dirname(path.dirname(TREE)), 'spirit/app/' + NAME_, process.platform);
    if (process.platform !== 'win32') { fs.mkdirSync(path.dirname(pipe), { recursive: true }); try { fs.rmSync(pipe, { force: true }); } catch (e) {  } }
    const home = ownTemp('leaves');
    fs.mkdirSync(path.join(home, 'data'), { recursive: true });
    if (remembered) fs.writeFileSync(path.join(home, 'remote.json'), JSON.stringify(remembered));
    const kid = childNode.start({ args: [path.join('spirit', 'app', NAME_, 'cgi', 'script.js'), '--pipe', pipe, '--state', path.join(home, 'data')], cwd: TREE, env: Object.assign({}, process.env, { SPIRIT_JOB_ID: idOf(NAME_) }) });
    kids.push(kid);
    const run = { pipe: pipe, code: null, answeredAtExit: [] };
    kid.done.then(function (d) { run.code = d.exitCode; run.answeredAtExit = stand.answered.slice(); });
    return run;
  };
  const ask = function (run, body, headers) {
    return new Promise(function (resolve) {
      const r = http.request({ socketPath: run.pipe, path: '/', method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, headers || {}) }, function (res) {
        let text = '';
        res.on('data', function (c) { text += c; });
        res.on('end', function () { resolve(res.statusCode); });
      });
      r.on('error', function () { resolve(0); });
      r.end(JSON.stringify(body));
    });
  };
  const answered = async function (run, body, headers) {
    let status = 0;
    await pollUntil(async function () { status = await ask(run, body, headers); return status !== 0 || run.code !== null; }, 8000);
    return status;
  };
  const left = async function (run) { await pollUntil(function () { return run.code !== null; }, 10000); return run.code === 0; };
  const carried = function (list, word) { return list.some(function (b) { return b.indexOf(word) !== -1; }); };
  test.run('a cgi leaves by itself, and only once what it published has reached its node', 0.6, async function () {
    plant();
    await standUp();
    stand.hold = true;
    const run = start(null);
    if ((await answered(run, { go: {} })) !== 200) { release(); return false; }
    const held = await pollUntil(function () { return carried(stand.asked, '"one"') && carried(stand.asked, '"two"'); }, 10000);
    const stayed = run.code === null;
    release();
    return held && stayed && (await left(run)) && carried(run.answeredAtExit, '"one"') && carried(run.answeredAtExit, '"two"');
  }, test.limit.long, { why: 'it starts a planted cgi beside a stand-in node that holds its answers until the test lets them go' });
  test.run('in client mode a cgi hands its pages what its sibling pushes before it leaves', 0.6, async function () {
    if (!stand.server) return false;
    const run = start({ current: SIBLING, known: [{ key: SIBLING, label: 'sibling' }] });
    const bundle = JSON.stringify([{ run: 'r1', n: 1, row: { zz: 'from-sibling' } }]);
    if ((await answered(run, { listener: { json: bundle } }, { 'X-Spirit-Caller': SIBLING })) !== 200) return false;
    return (await left(run)) && carried(run.answeredAtExit, 'from-sibling');
  }, test.limit.long, { why: 'it starts a planted cgi beside a stand-in node' });
  test.run('in client mode a cgi woken by its sibling\'s push does not subscribe again, so two nodes cannot wake each other forever', 0.8, async function () {
    if (!stand.server) return false;
    const client = { current: SIBLING, known: [{ key: SIBLING, label: 'sibling' }] };
    const subscribes = function (from) { return stand.asked.slice(from).some(function (b) { return b.indexOf('.subscribe') !== -1; }); };
    let at = stand.asked.length;
    const asked = start(client);
    if ((await answered(asked, { go: {} }, { 'X-Spirit-Caller': SIBLING, 'X-Spirit-Owner': '1', 'X-Spirit-Loopback': '1' })) === 0) return false;
    await left(asked);
    const pageSubscribes = subscribes(at);
    at = stand.asked.length;
    const woken = start(client);
    const bundle = JSON.stringify([{ run: 'r2', n: 1, row: { zz: 'pushed-again' } }]);
    if ((await answered(woken, { listener: { json: bundle } }, { 'X-Spirit-Caller': SIBLING })) !== 200) return false;
    if (!(await left(woken))) return false;
    return pageSubscribes && !subscribes(at) || false;
  }, test.limit.long, { why: 'it starts two planted cgis beside a stand-in node' });
}

plantBranches();
test.after(function () {
  ['cacheprobe', 'cacheoff', 'cachenofam', 'cacheevery', 'cachelimit', 'cacheshed'].forEach(clearCache);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {  }
});
gateSection();
ownPart();
stateCachePart();
sharedVerbsPart();
cgiLeavesPart();
interfacePart();
killedNodePart();

function killedNodePart() {
  const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
  const K = { node: null };
  test.after(function () { if (K.node) return K.node.release(); });
  const inRun = async function (run) {
    const PL = LOADER.requireScript('spirit/app/testicle/engine/processes/script.js');
    const rows = await PL.list();
    PL.close();
    const inside = path.resolve(run).split(path.sep).join('/') + '/';
    return (rows || []).filter(function (r) { return r.pid !== process.pid && String(r.line).split('\\').join('/').indexOf(inside) !== -1; });
  };
  const doorsOf = function (rows) { return rows.map(function (r) { const m = / --pipe (\S+)/.exec(r.line); return m ? m[1] : ''; }).filter(Boolean); };
  test.run('a node killed outright leaves nothing of its app servers behind: each one ends, and no socket file of its door is left', 0.9, async function () {
    const n = K.node = await H.scratchNode({ servers: ['spirit.app.chat'] });
    if (!n.up || !n.child) return false;
    let doors = [];
    await H.until(function () { return inRun(n.run).then(function (rows) { doors = doorsOf(rows); return doors.length > 0; }); }, 20000);
    if (!doors.length) return false;
    process.kill(n.child.pid, 'SIGKILL');
    const ended = await H.until(function () { return inRun(n.run).then(function (rows) { return rows.length === 0; }); }, 10000);
    return (ended && doors.every(function (d) { return !fs.existsSync(d); })) || false;
  }, test.limit.slow, { why: 'it starts a scratch node, kills it and waits for its app servers to end' });
}
