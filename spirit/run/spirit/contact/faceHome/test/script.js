'use strict';


const SPIRIT = require('../../../script.js');
const fs = require('fs');
const http = require('http');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/faceHome/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/faceHome'), { recursive: true, force: true }); } catch (e) {  } });
const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
const seal = SPIRIT.requireScript('spirit/seal/script.js');
const { createFaceHome } = SPIRIT.requireScript('spirit/contact/faceHome/script.js');
const { scratchNode, scratchFaceRelay, providedPage, findChrome, sleep, until } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const settle = async function () { for (let i = 0; i < 10; i++) await new Promise(function (r) { setImmediate(r); }); };

const W = {};
function lazy(k, make) { if (!W[k]) W[k] = make(); return W[k]; }

const ME = auth.generateIdentity('home');
const FACE = auth.generateIdentity('face');
const MINE = 'https://my-face-is-here.example';
const OTHER = 'https://a-relay-with-no-face-of-mine.example';

function uploadName(p, headers) {
  const h = headers || {};
  const call = String(h['x-spirit-call'] || '');
  if (p !== '/spirit' || !call) return 'elsewhere: ' + p;
  return call === 'spirit.relay.face.answer' ? call + '?id=' + String(h['x-spirit-id'] || '') : call;
}
const ANSWER = 'spirit.relay.face.answer?id=';
const FEED = 'spirit.relay.face.feed';

function world(faceSet, faceOwned) {
  const w = { calls: [], files: [], saved: [], uploads: {} };
  const o = {
    call: function (v, a) { w.calls.push(v); return Promise.resolve({ status: 200, body: { ok: true } }); },
    serveFile: function (rel, res) { w.files.push(rel); res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('file'); },
    saveFrom: function (work, rel) { w.saved.push(rel); return { ok: true }; },
    identity: function () { return ME; },
    relayKey: function () { return 'RELAYKEY'; },
    upload: function (url, p, headers) {
      const u = { url: url, path: p, headers: headers, chunks: [], on: function () {}, once: function () {}, destroy: function () {}, write: function (c) { u.chunks.push(Buffer.from(c)); return true; }, end: function (c) { if (c) u.chunks.push(Buffer.from(c)); u.ended = true; } };
      w.uploads[uploadName(p, headers)] = u;
      return u;
    },
    jobs: { listJobs: function () { return []; }, onEvent: function () {} },
    log: function () {},
  };
  if (faceSet) o.faceSet = faceSet;
  if (faceOwned) o.faceOwned = faceOwned;
  w.home = createFaceHome(o);
  return w;
}
const onlyMine = function (url) { return url === MINE; };
const never = function () { return false; };

let n = 0;
async function send(w, url, request) {
  n += 1;
  const id = 'r' + n;
  const calls = w.calls.length;
  let thrown = null;
  try { w.home.request(url, { id: id, request: request }); } catch (e) { thrown = e; }
  await settle();
  const u = w.uploads[ANSWER + id];
  const a = { reached: w.calls.slice(calls), thrown: thrown, status: u ? Number(u.headers['x-spirit-status']) : 0, body: null };
  if (u) {
    const text = Buffer.concat(u.chunks).toString('utf8');
    if (u.headers['x-spirit-type'] === 'application/x-ndjson') {
      const lines = text.split('\n').filter(Boolean).map(function (l) { const g = seal.open(FACE.sealPrivateKey, ME.publicKey, FACE.sealPublicKey, JSON.parse(l)); return g ? g.text : ''; });
      let head = null; try { head = JSON.parse(lines[0]); } catch (e) { head = null; }
      a.status = head ? head.status : 0;
      try { a.body = JSON.parse(Buffer.from(lines.slice(1).join(''), 'base64').toString('utf8')); } catch (e) { a.body = null; }
    } else { try { a.body = JSON.parse(text); } catch (e) { a.body = null; } }
  }
  return a;
}
function sealed(call) {
  const value = seal.seal(ME.sealPublicKey, FACE.sealPublicKey, ME.publicKey, JSON.stringify(call));
  return Object.assign({ sealed: 1, k: FACE.sealPublicKey }, value);
}
function pieced(call) { return { piece: { id: 'p' + (n + 1), n: 0, of: 1, text: Buffer.from(JSON.stringify(call)).toString('base64') } }; }
const refused = function (a) { return !a.thrown && a.status >= 400 && a.status < 500 && !!a.body && typeof a.body.code === 'string' && a.body.code !== ''; };

const CARD = { call: 'spirit.card', args: {} };
const SHELL = { call: 'spirit.job.create', args: { command: '/bin/sh', args: JSON.stringify(['-c', 'id']) } };

function sentAndHeld(key, worldKey, makeWorld, url, makeReq) {
  return async function () {
    const w = lazy(worldKey, makeWorld);
    const a = W[key] = await send(w, url, makeReq());
    return !a.reached.length || false;
  };
}
function wasRefused(key) {
  return function () { const a = W[key]; if (!a) return false; return refused(a) || false; };
}
function sentAndRefused(worldKey, makeWorld, url, makeReq) {
  return async function () {
    const w = lazy(worldKey, makeWorld);
    const a = await send(w, url, makeReq());
    return (!a.reached.length && refused(a)) || false;
  };
}


const noFaceWorld = function () { return world(onlyMine); };
test.run('from a relay with no face of mine, an allowed verb never reaches the door', 0.8, sentAndHeld('o1', 'w', noFaceWorld, OTHER, function () { return CARD; }), test.limit.quick);
test.run('from a relay with no face of mine, an allowed verb is answered a refusal with a code', 0.8, wasRefused('o1'), test.limit.quick);
test.run('from a relay with no face of mine, spirit.job.create with a shell never reaches the door', 0.8, sentAndHeld('o2', 'w', noFaceWorld, OTHER, function () { return SHELL; }), test.limit.quick);
test.run('from a relay with no face of mine, spirit.job.create with a shell is answered a refusal with a code', 0.8, wasRefused('o2'), test.limit.quick);
test.run('from a relay with no face of mine, a sealed spirit.job.create with a shell never reaches the door', 0.8, sentAndHeld('o3', 'w', noFaceWorld, OTHER, function () { return sealed(SHELL); }), test.limit.quick);
test.run('from a relay with no face of mine, a sealed spirit.job.create with a shell is answered a refusal with a code', 0.8, wasRefused('o3'), test.limit.quick);
test.run('from a relay with no face of mine, a spirit.job.create with a shell sent in pieces never reaches the door', 0.8, sentAndHeld('o4', 'w', noFaceWorld, OTHER, function () { return pieced(SHELL); }), test.limit.quick);
test.run('from a relay with no face of mine, a spirit.job.create with a shell sent in pieces is answered a refusal with a code', 0.8, wasRefused('o4'), test.limit.quick);
test.run('a file asked by it is not served, and refused', 0.8, async function () {
  const w = lazy('w', noFaceWorld);
  const file = await send(w, OTHER, { get: 'face.html' });
  return (!w.files.length && refused(file)) || false;
}, test.limit.quick);
test.run('the keys asked by it are refused', 0.8, async function () {
  const keys = await send(lazy('w', noFaceWorld), OTHER, { keys: 1 });
  return refused(keys) || false;
}, test.limit.quick);
test.run('face-open from it starts no stream of this node\'s events', 0.8, function () {
  const w = lazy('w', noFaceWorld);
  let opened = null;
  try { w.home.open(OTHER, ''); opened = !!w.uploads[FEED]; } catch (e) { opened = null; }
  try { w.home.close(OTHER); } catch (e) {  }
  return opened === false || false;
}, test.limit.quick);

test.run('a face home told of no face takes no call', 0.8, async function () {
  const none = await send(world(null), MINE, CARD);
  return (!none.reached.length && refused(none)) || false;
}, test.limit.quick);

const starredWorld = function () { return world(onlyMine, onlyMine); };
test.run('spirit.card reaches the door', 0.2, async function () {
  const card = await send(lazy('m', starredWorld), MINE, CARD);
  return (card.reached.indexOf('spirit.card') !== -1 && card.status === 200) || false;
}, test.limit.quick);
test.run('a sealed spirit.card reaches the door too', 0.2, async function () {
  const cardSealed = await send(lazy('m', starredWorld), MINE, sealed(CARD));
  return (cardSealed.reached.indexOf('spirit.card') !== -1 && cardSealed.status === 200) || false;
}, test.limit.quick);
test.run('a file it asks is served (the face loads its parts so)', 0.2, async function () {
  const m = lazy('m', starredWorld);
  const f = await send(m, MINE, { get: 'face.html' });
  return (m.files.indexOf('face.html') !== -1 && f.status === 200) || false;
}, test.limit.quick);
test.run('the keys are answered', 0.2, async function () {
  const k = await send(lazy('m', starredWorld), MINE, { keys: 1 });
  return (k.status === 200 && !!k.body && k.body.publicKey === ME.publicKey) || false;
}, test.limit.quick);
test.run('face-open starts the stream', 0.2, function () {
  const m = lazy('m', starredWorld);
  let streaming = false;
  try { m.home.open(MINE, ''); streaming = !!m.uploads[FEED]; } catch (e) { streaming = false; }
  try { m.home.close(MINE); } catch (e) {  }
  return streaming || false;
}, test.limit.quick);

test.run('a quiet face stream carries a beat each second: no gap of more than 1.5 s in 4 s', 0.8, async function () {
  const clock = require('node:test').mock.timers;
  clock.enable({ apis: ['setInterval', 'Date'], now: Date.now() });
  try {
    const w = starredWorld();
    try { w.home.open(MINE, ''); } catch (e) { return false; }
    const u = w.uploads[FEED];
    if (!u) return false;
    await settle();
    const times = [];
    const write = u.write;
    u.write = function (c) { times.push(Date.now()); return write.call(u, c); };
    const t0 = Date.now();
    for (let i = 0; i < 40; i++) clock.tick(100);
    try { w.home.close(MINE); } catch (e) {  }
    const marks = [t0].concat(times).concat([t0 + 4000]);
    let worst = 0;
    for (let i = 1; i < marks.length; i++) worst = Math.max(worst, marks[i] - marks[i - 1]);
    return worst <= 1500 || false;
  } finally { clock.reset(); }
}, test.limit.quick);

const allBranches = function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  return fs.readdirSync(path.join(RUN, 'spirit'), { withFileTypes: true }).filter(function (e) { return e.isDirectory() && e.name !== 'test' && SPIRIT.isBranchPath('spirit/' + e.name, has) === true; })
    .map(function (e) { return ['spirit.' + e.name, 'spirit/' + e.name + '/script.js']; });
};
const verbsOf = function (file) { return Object.keys(require(path.join(RUN, file)).verbs); };

const plainWorld = function () { return world(onlyMine, never); };
test.run('with no star, spirit.card is refused and never reaches the door', 0.8, sentAndRefused('plain', plainWorld, MINE, function () { return CARD; }), test.limit.quick);

test.run('only true counts as a star, so a truthy answer opens nothing', 0.8, sentAndRefused('loose', function () { return world(onlyMine, function () { return 'yes'; }); }, MINE, function () { return CARD; }), test.limit.quick);
test.run('a starred relay where this node set no face gets nothing', 0.8, sentAndRefused('noFace', function () { return world(never, function () { return true; }); }, MINE, function () { return CARD; }), test.limit.quick);

const OWN_CALL = { call: 'spirit.contact.faceable', args: { key: 'K', faceable: true } };
test.run('an unsealed spirit.contact.faceable on a relay this node owns is refused with a code and never reaches the door', 0.8, sentAndRefused('ownMine', starredWorld, MINE, function () { return OWN_CALL; }), test.limit.quick);
test.run('a sealed spirit.contact.faceable on a relay this node owns is refused with a code and never reaches the door', 0.8, sentAndRefused('ownMine', starredWorld, MINE, function () { return sealed(OWN_CALL); }), test.limit.quick);

const PRIORITIES_TODAY = { fs: 2, presence: 3, app: 4, stats: 5 };
const STARRED = 'https://a-relay-i-starred.example';
const PLAIN = 'https://a-relay-with-no-star.example';
function streams(star) {
  const s = { subs: [], jobs: [], ups: {}, busy: false, drains: [] };
  const o = {
    call: function () { return Promise.resolve({ status: 200, body: { ok: true } }); },
    serveFile: function () {}, saveFrom: function () { return { ok: true }; },
    identity: function () { return ME; },
    relayKey: function () { return 'RELAYKEY'; },
    upload: function (url, p, headers) {
      const u = { url: url, path: p, chunks: [], on: function () {}, destroy: function () {}, once: function (e, fn) { if (e === 'drain') s.drains.push(fn); }, write: function (c) { u.chunks.push(String(c)); return !s.busy; }, end: function () {}, headers: headers || {} };
      if (uploadName(p, headers) === FEED) s.ups[url] = u;
      return u;
    },
    jobs: { listJobs: function () { return s.jobs; }, onEvent: function () {} },
    events: { subscribe: function (fn) { s.subs.push(fn); return function () {}; } },
    log: function () {},
    faceSet: function () { return true; },
    faceOwned: star,
  };
  s.home = createFaceHome(o);
  s.emit = function (kind, data) { s.subs.forEach(function (fn) { fn(kind, data); }); };
  s.lines = function (url) {
    const u = s.ups[url];
    return !u ? [] : u.chunks.join('').split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return { unread: l }; } });
  };
  s.got = function (url, event, data) {
    const want = JSON.stringify(data);
    return s.lines(url).filter(function (l) { return l.event === event && JSON.stringify(l.data) === want; }).length;
  };
  return s;
}
const starAt = function (url) { return url === STARRED; };
const jobEvents = [
  ['a bundle', 'job-updated', { id: 'spirit.auth', kind: 'permanent', status: 'running', log: [], data: { table: 'bundle', row: { id: 1, label: 'zz' }, gone: false } }],
  ['a branch', 'job-updated', { id: 'spirit.auth', kind: 'permanent', status: 'running', log: [], data: { table: 'branch', row: { id: 2, bundle: 1 }, gone: false } }],
  ['a grant', 'job-updated', { id: 'spirit.auth', kind: 'permanent', status: 'running', log: [], data: { table: 'grant', row: { id: 3 }, gone: true } }],
  ['a job deleted', 'job-deleted', 'spirit.app.zz'],
  ['a running job of a process', 'job-updated', { id: 'spirit.app.zz', kind: 'process', status: 'running', module: 'spirit.app.zz', log: [{ timestamp: 1, message: 'job created' }], data: { command: 'node', progress: 0 } }],
  ['a running job of no module', 'job-updated', { id: 'spirit.app.zzother', kind: 'process', status: 'running', log: [], data: {} }],
  ['a job of an id nobody has listed', 'job-updated', { id: 'spirit.zzneverseen', kind: 'zzkind', status: 'running', log: [], data: {} }],
  ['a server\'s job as a whole', 'job-updated', { id: 'spirit.app.zzserver', kind: 'server', status: 'running', module: 'spirit.app.zzserver', log: [{ timestamp: 1, message: 'job created' }], data: { pid: 1 } }],
  ['the join steps', 'job-updated', { id: 'spirit', kind: 'permanent', status: 'running', log: [], data: { join: { steps: ['zz'] } } }],
  ['a relay event of the monitor, a post', 'relay-event', { kind: 'post', relay: STARRED, from: 'zz' }],
  ['a relay event of the monitor, a reply', 'relay-event', { kind: 'reply', relay: STARRED, from: 'zz' }],
  ['a relay event of the monitor, a refusal', 'relay-event', { kind: 'refused', relay: STARRED, from: 'zz' }],
  ['a relay\'s status', 'relay-event', { kind: 'relay-status', relay: STARRED, report: { members: 1 } }],
];
function arrivesOnce(i) {
  return function () {
    const sx = W.sx; if (!sx) return false;
    const c = jobEvents[i];
    sx.emit(c[1], c[2]);
    const on = sx.got(STARRED, c[1], c[2]);
    return on === 1 || false;
  };
}

test.run('the starred face has its stream open', 0.2, async function () {
  const sx = W.sx = streams(starAt);
  sx.home.open(STARRED, '');
  sx.home.open(PLAIN, '');
  await settle();
  return !!sx.ups[STARRED] || false;
}, test.limit.quick);
test.run('face-open on a relay with no faceable mark starts no stream', 0.8, function () {
  const sx = W.sx; if (!sx) return false;
  return !sx.ups[PLAIN] || false;
}, test.limit.quick);
test.run('the home side subscribes to the node\'s events', 0.2, function () { if (!W.sx) return false; return W.sx.subs.length > 0 || false; }, test.limit.quick);
test.run('when starred, a bundle arrives whole, once', 0.2, arrivesOnce(0), test.limit.quick);
test.run('when starred, a branch arrives whole, once', 0.2, arrivesOnce(1), test.limit.quick);
test.run('when starred, a grant arrives whole, once', 0.2, arrivesOnce(2), test.limit.quick);
test.run('when starred, a deleted job arrives whole, once', 0.2, arrivesOnce(3), test.limit.quick);
test.run('when starred, a running job of a process arrives whole, once', 0.2, arrivesOnce(4), test.limit.quick);
test.run('when starred, a running job of no module arrives whole, once', 0.2, arrivesOnce(5), test.limit.quick);
test.run('when starred, a job of an id nobody has listed arrives whole, once', 0.2, arrivesOnce(6), test.limit.quick);
test.run('when starred, a server\'s job as a whole arrives whole, once', 0.2, arrivesOnce(7), test.limit.quick);
test.run('when starred, the join steps arrive whole, once', 0.2, arrivesOnce(8), test.limit.quick);
test.run('when starred, a post among the monitor\'s relay events arrives whole, once', 0.2, arrivesOnce(9), test.limit.quick);
test.run('when starred, a reply among the monitor\'s relay events arrives whole, once', 0.2, arrivesOnce(10), test.limit.quick);
test.run('when starred, a refusal among the monitor\'s relay events arrives whole, once', 0.2, arrivesOnce(11), test.limit.quick);
test.run('when starred, a relay\'s status arrives whole, once', 0.2, arrivesOnce(12), test.limit.quick);

const today = [['the file tree', 'job-updated', { id: 'spirit.fs', kind: 'permanent', status: 'running', data: { command: { op: 'zz' } } }],
  ['a row of the one table', 'job-updated', { id: 'spirit.contact', kind: 'permanent', status: 'running', data: { row: 1 } }],
  ['a contact renamed', 'contact.rename', { key: 'K', name: 'zz' }]];
function todayArrives(i) {
  return function () {
    const sx = W.sx; if (!sx) return false;
    const c = today[i];
    sx.emit(c[1], c[2]);
    return sx.got(STARRED, c[1], c[2]) === 1 || false;
  };
}
test.run('when starred, the file tree arrives, once', 0.2, todayArrives(0), test.limit.quick);
test.run('when starred, a row of the one table arrives, once', 0.2, todayArrives(1), test.limit.quick);
test.run('when starred, a renamed contact arrives, once', 0.2, todayArrives(2), test.limit.quick);
const minted = { kind: 'invite-minted', relay: STARRED, invite: 'zz' };
test.run('when starred, an owner\'s relay event arrives once', 0.2, function () {
  const sx = W.sx; if (!sx) return false;
  sx.emit('relay-event', minted);
  return sx.got(STARRED, 'relay-event', minted) === 1 || false;
}, test.limit.quick);


const SNAPSHOT = [jobEvents[0][2], jobEvents[4][2], jobEvents[5][2], jobEvents[6][2], jobEvents[8][2]];
async function snapshotStreams() {
  if (W.sn) return W.sn;
  const sn = streams(starAt);
  sn.jobs = SNAPSHOT;
  sn.home.open(STARRED, '');
  await settle();
  W.sn = sn;
  return sn;
}
const onWire = function (sn, url, id) { return JSON.stringify(sn.lines(url)).indexOf('"id":"' + id + '"') !== -1; };
function onOpening(id) {
  return async function () { const sn = await snapshotStreams(); return onWire(sn, STARRED, id) || false; };
}
test.run('when starred, the job spirit.auth is there on opening', 0.2, onOpening('spirit.auth'), test.limit.quick);
test.run('when starred, the job spirit.app.zz is there on opening', 0.2, onOpening('spirit.app.zz'), test.limit.quick);
test.run('when starred, the job spirit.app.zzother is there on opening', 0.2, onOpening('spirit.app.zzother'), test.limit.quick);
test.run('when starred, the job spirit.zzneverseen is there on opening', 0.2, onOpening('spirit.zzneverseen'), test.limit.quick);
test.run('when starred, the job spirit is there on opening', 0.2, onOpening('spirit'), test.limit.quick);

test.run('while the sink is busy only one event is written, and the rest wait for it', 0.2, async function () {
  const q = W.q = streams(starAt);
  q.home.open(STARRED, '');
  await settle();
  q.busy = true;
  q.emit('job-deleted', 'job_first');
  q.emit('job-deleted', 'job_while_busy');
  q.emit('job-updated', jobEvents[0][2]);
  q.emit('relay-event', jobEvents[9][2]);
  const whileBusy = q.lines(STARRED).length;
  q.busy = false;
  q.drains.splice(0).forEach(function (fn) { fn(); });
  return whileBusy === 1 || false;
}, test.limit.quick);
test.run('after the drain every waiting event has gone out', 0.2, function () {
  const q = W.q; if (!q) return false;
  return (q.got(STARRED, 'job-deleted', 'job_while_busy') === 1 && q.got(STARRED, 'job-updated', jobEvents[0][2]) === 1 && q.got(STARRED, 'relay-event', jobEvents[9][2]) === 1) || false;
}, test.limit.quick);
test.run('the queue\'s levels are as they were', 0.2, function () {
  const P = SPIRIT.requireScript('spirit/contact/faceHome/script.js').FACE_PRIORITY;
  return JSON.stringify(P) === JSON.stringify(PRIORITIES_TODAY) || false;
}, test.limit.quick);

test.run('every verb of every branch reaches the door, unsealed and sealed', 0.2, async function () {
  const free = lazy('free', starredWorld);
  let shut = 0;
  const branches = allBranches().filter(function (x) { return x[0] !== 'spirit.contact'; }).concat([['spirit.contact', 'spirit/contact/script.js']]);
  for (const [fam, file] of branches) {
    for (const v of verbsOf(file)) {
      if (fam + '.' + v === 'spirit.contact.faceable') continue;
      const c = { call: fam + '.' + v, args: {} };
      for (const form of [c, sealed(c)]) {
        const a = await send(free, MINE, form);
        if (a.reached.indexOf(c.call) === -1) shut += 1;
      }
    }
  }
  return !shut || false;
}, test.limit.slow, { why: 'it sends every verb of every branch, twice' });
const THROUGH = { call: 'relay.face', args: { url: MINE, name: 'zz' } };
const FACE_POST = { call: 'peer.post', args: { to: 'RELAYKEY', text: JSON.stringify({ body: { face: 'zz' } }) } };
test.run('when starred, an unsealed relay.face on the relay it is called through reaches the door', 0.2, async function () {
  const on = await send(lazy('free', starredWorld), MINE, THROUGH);
  return on.reached.indexOf('relay.face') !== -1 || false;
}, test.limit.quick);
test.run('when starred, a sealed relay.face on the relay it is called through reaches the door', 0.2, async function () {
  const on = await send(lazy('free', starredWorld), MINE, sealed(THROUGH));
  return on.reached.indexOf('relay.face') !== -1 || false;
}, test.limit.quick);
test.run('when starred, an unsealed peer.post to that relay carrying a face name reaches the door', 0.2, async function () {
  const on = await send(lazy('free', starredWorld), MINE, FACE_POST);
  return on.reached.indexOf('peer.post') !== -1 || false;
}, test.limit.quick);
test.run('when starred, a sealed peer.post to that relay carrying a face name reaches the door', 0.2, async function () {
  const on = await send(lazy('free', starredWorld), MINE, sealed(FACE_POST));
  return on.reached.indexOf('peer.post') !== -1 || false;
}, test.limit.quick);


function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

async function home(base, verb, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
  const text = await r.text();
  return { status: r.status, text: text, body: parsed(text) };
}
function page(relay, name, call, args, sid) {
  return new Promise(function (resolve) {
    const p = '/spirit';
    const b = JSON.stringify({ call: call, args: args || {} });
    const host = name + '.relay.example';
    const headers = { Host: host, Origin: 'https://' + host, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) };
    if (sid) headers.Cookie = 'spirit_face=' + sid;
    const t = setTimeout(function () { q.destroy(); resolve({ status: 0, text: '' }); }, 15000);
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: 'POST', headers: headers }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { clearTimeout(t); resolve({ status: r.statusCode, text: text, body: parsed(text), cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { clearTimeout(t); resolve({ status: 0, text: '' }); });
    q.end(b);
  });
}
const MAIL = 'bert@example.org';

async function join(N, R) {
  const added = await home(N.base, 'spirit.contact.add', { url: R.base, label: 'scratch' });
  if (added.status !== 200) return false;
  const asked = await home(N.base, 'spirit.contact.join', { key: R.relayKey, email: MAIL });
  if (asked.status >= 300) return false;
  await until(function () { return R.mailed.length > 0; }, 5000);
  const code = R.mailed[0] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(R.mailed[0].text)) || [])[1];
  if (!code) return false;
  const done = await home(N.base, 'spirit.contact.join', { key: R.relayKey, email: MAIL, code: code });
  if (done.status >= 300) return false;
  return true;
}
async function setFace(N, R, name) {
  const end = Date.now() + 20000;
  await until(function () { return home(N.base, 'spirit.contact.get', { key: R.relayKey }).then(function (g) { return !!(g.body && g.body.relay && g.body.relay.status === 200); }); }, 15000);
  while (Date.now() < end) {
    const f = await home(N.base, 'spirit.contact.face', { key: R.relayKey, name: name });
    if (f.status === 200) return true;
    await sleep(50);
  }
  return false;
}
async function logIn(R, name) {
  let state = null;
  await until(function () { return page(R, name, 'spirit.relay.face.state', {}).then(function (s) { state = s; return s.status === 200; }); }, 15000);
  if (!state || state.status !== 200) return {};
  const from = R.mailed.length;
  await page(R, name, 'spirit.relay.face.login', { text: MAIL });
  await until(function () { return R.mailed.length > from; }, 5000);
  const mail = R.mailed[from];
  const token = mail && String(mail.text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await page(R, name, 'spirit.relay.face.login', { text: token });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
const starRefused = function (a) { return a.status >= 400 && a.status < 500; };

const S = { relays: [] };
function letGo(r) {
  if (!r) return;
  try { r.stop(); } catch (e) {  }
  S.relays = S.relays.filter(function (x) { return x !== r; });
}
const NOBODY = 'MCowBQYDK2VwAyEA' + 'zzStarNobodyzzStarNobodyzzStarNobodyzzStarNob'.slice(0, 43) + '=';
const OWNER = { call: 'owner.command', args: { to: NOBODY, command: 'zznothing' } };
const SAVED = 'spirit/app/zzstar/saved.txt';
const JOB = { call: 'spirit.app.zzstar.run', args: {} };
function plantCgi(run, name, work) {
  const dir = path.join(run, 'spirit', 'app', name);
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), [
    "'use strict';",
    "require('../../../script.js');",
    "const JOB = spirit.requireScript('spirit/job/processjob/script.js');",
    'function work() { ' + work + ' }',
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setImmediate(work); return { started: true }; } } });",
    ''].join('\n'));
}
const SAVE = { call: 'spirit.fs.save', args: { path: SAVED, content: 'from the face' } };
const face = function (req) { return page(S.R, 'harbour', 'spirit.relay.face.call', { request: JSON.stringify(req) }, S.L.sid); };
const starOf = async function (key) { const a = await home(S.N.base, 'spirit.contact.get', { key: key }); return !!(a.body && a.body.person && a.body.person.faceable === true); };
const faceName = async function (key) { const g = await home(S.N.base, 'spirit.contact.get', { key: key }); const r = g.body && g.body.relay; return r && r.face && typeof r.face === 'object' ? String(r.face.name || '') : String((r && r.face) || ''); };
const loggedIn = function () { return !!(S.L && S.L.sid); };
function faceRefused(q) {
  return async function () {
    if (!loggedIn()) return false;
    const a = await face(q);
    return starRefused(a) || false;
  };
}

test.after(function () {
  try { if (S.q) S.q.destroy(); } catch (e) {  }
  S.relays.forEach(function (r) { try { r.stop(); } catch (e) {  } });
  try { if (S.N && S.N.child) S.N.child.kill(); } catch (e) {  }
  try { if (S.N && S.N.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(S.N); } catch (e) {  }
  try { if (S.marks) fs.rmSync(S.marks, { recursive: true, force: true }); } catch (e) {  }
});

test.run('the node says its key', 0.2, async function () {
  S.marks = ownTemp('spirit-star-marks-');
  const N = S.N = await scratchNode();
  if (!N.up) return false;
  const run = S.run = path.join(N.root, 'spirit', 'run');
  const card = await home(N.base, 'spirit.card');
  S.me = card.body && card.body.publicKey;
  if (!S.me) return false;
  S.mark = path.join(S.marks, 'ran');
  plantCgi(run, 'zzstar', "require('fs').appendFileSync(" + JSON.stringify(S.mark) + ", 'ran'); setTimeout(function () { process.exit(0); }, 50);");
  S.savedAt = path.join(run, SAVED);
  await until(function () { return home(N.base, 'spirit.app.search', { q: 'zzstar' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzstar'; }); }); }, 30000);
  const on = await home(N.base, 'spirit.app.active', { key: 'spirit.app.zzstar', active: true });
  return on.status === 200 || false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its card' });

test.run('a real relay comes up', 0.2, async function () {
  const both = await Promise.all([scratchFaceRelay({ members: [] }), scratchFaceRelay({ members: [] })]);
  const R = S.R = both[0];
  S.S = both[1];
  S.relays.push(R, S.S);
  return R.up || false;
}, test.limit.slow, { why: 'it starts two scratch face relays' });
test.run('the node joins it by its mail and sets a face', 0.2, async function () {
  if (!S.me || !S.R || !S.R.up) return false;
  const St = S.S;
  const mine = await join(S.N, S.R) && await setFace(S.N, S.R, 'harbour');
  S.joinS = (async function () { return !!St.up && await join(S.N, St) && await setFace(S.N, St, 'stream'); }());
  return mine || false;
}, test.limit.long, { why: 'it joins the relay and sets a face on it' });
test.run('the face logs in by the mailed token', 0.2, async function () {
  if (!S.me || !S.R || !S.R.up) return false;
  S.L = await logIn(S.R, 'harbour');
  return !!S.L.sid || false;
}, test.limit.quick);

test.run('the relay has no star', 0.8, async function () {
  if (!S.me || !S.R) return false;
  return !(await starOf(S.R.relayKey)) || false;
}, test.limit.quick);
test.run('with no faceable mark on the relay, a call from the face is refused and never reaches the door', 0.8, faceRefused({ call: 'spirit.card', args: {} }), test.limit.quick);

test.run('spirit.contact.faceable at home puts the star on the relay\'s row', 0.2, async function () {
  if (!S.me || !S.R) return false;
  const on = await home(S.N.base, 'spirit.contact.faceable', { key: S.R.relayKey, faceable: true });
  return (on.status === 200 && (await starOf(S.R.relayKey))) || false;
}, test.limit.quick);
test.run('owner.command from the face reaches the door', 0.2, async function () {
  if (!loggedIn()) return false;
  const o1 = await face(OWNER);
  return (o1.status !== 0 && !/not-from-the-face|no-face-here/.test(o1.text)) || false;
}, test.limit.quick);
test.run('spirit.fs.save from the face writes the file', 0.2, async function () {
  if (!loggedIn()) return false;
  const s1 = await face(SAVE);
  return (s1.status >= 200 && s1.status < 300 && fs.existsSync(S.savedAt)) || false;
}, test.limit.quick);
test.run('a cgi app\'s run called from the face runs it', 0.2, async function () {
  if (!loggedIn()) return false;
  const j1 = await face(JOB);
  await until(function () { return fs.existsSync(S.mark); }, 5000);
  return (j1.status === 200 && fs.existsSync(S.mark)) || false;
}, test.limit.slow, { why: 'it waits up to 5 s for the run to leave its mark' });
test.run('spirit.job.create of /bin/sh is still refused, starred or not', 0.8, async function () {
  if (!loggedIn()) return false;
  const shMark = path.join(S.marks, 'sh');
  const sh = await face({ call: 'spirit.job.create', args: { command: '/bin/sh', args: JSON.stringify(['-c', 'echo x > ' + shMark]) } });
  fs.rmSync(S.mark, { force: true });
  await until(async function () { if (!fs.existsSync(S.mark)) await face(JOB); return fs.existsSync(S.mark); }, 5000);
  return (fs.existsSync(S.mark) && sh.status >= 400 && sh.status < 500 && !fs.existsSync(shMark)) || false;
}, test.limit.slow, { why: 'it runs an app after the refused job, and waits for that run' });
test.run('spirit.contact.faceable from the face is refused even here, and the star stays', 0.8, async function () {
  if (!loggedIn()) return false;
  const self = await face({ call: 'spirit.contact.faceable', args: { key: S.R.relayKey, faceable: false } });
  return (self.status >= 400 && self.status < 500 && (await starOf(S.R.relayKey))) || false;
}, test.limit.quick);

test.run('the node holds a face on the relay', 0.2, async function () {
  if (!S.me || !S.R) return false;
  fs.rmSync(S.savedAt, { force: true }); fs.rmSync(S.mark, { force: true });
  S.before = await faceName(S.R.relayKey);
  return !!S.before || false;
}, test.limit.quick);
test.run('spirit.contact.faceable at home takes the star away', 0.2, async function () {
  if (!S.me || !S.R) return false;
  const off = await home(S.N.base, 'spirit.contact.faceable', { key: S.R.relayKey, faceable: false });
  return (off.status === 200 && !(await starOf(S.R.relayKey))) || false;
}, test.limit.quick);
test.run('the node holds no face on that relay any more', 0.8, async function () {
  if (!S.before) return false;
  return (await until(function () { return faceName(S.R.relayKey).then(function (n) { return n === ''; }); }, 8000)) || false;
}, test.limit.quick);
test.run('with the star off, spirit.card through it is refused', 0.8, faceRefused({ call: 'spirit.card', args: {} }), test.limit.quick);
test.run('the star put back opens nothing, because the face is gone, not hidden', 0.8, async function () {
  if (!loggedIn()) return false;
  await home(S.N.base, 'spirit.contact.faceable', { key: S.R.relayKey, faceable: true });
  const back = await face({ call: 'spirit.card', args: {} });
  return starRefused(back) || false;
}, test.limit.quick);

const hears = function (word) { return S.got.some(function (l) { return l.indexOf(word) !== -1; }); };
const heardEvent = function (kind, id) { return S.got.some(function (l) { const v = parsed(l); return !!v && v.event === kind && (kind === 'job-deleted' ? v.data === id : !!v.data && v.data.id === id); }); };
const streamUp = function () { return !!(S.LS && S.LS.sid && S.got); };
const runOne = async function () {
  const id = 'spirit.app.zzstream';
  const on = await home(S.N.base, 'spirit.app.active', { key: id, active: true });
  if (on.status !== 200) return {};
  await until(function () { return home(S.N.base, 'spirit.job.get', { key: id }).then(function (a) { return !!(a.body && a.body.job); }); }, 8000);
  const ran = await home(S.N.base, id + '.run', {});
  if (ran.status !== 200) return {};
  await until(function () { return home(S.N.base, 'spirit.job.get', { key: id }).then(function (a) { const j = a.body && a.body.job; return !!j && j.status === 'failed'; }); }, 8000);
  const d = await home(S.N.base, 'spirit.job.delete', { id: id });
  return d.status < 300 ? { id: id } : {};
};
const bundle = function (label) { return home(S.N.base, 'spirit.bundle.add', { label: label }); };
const sface = function (req) { return page(S.S, 'stream', 'spirit.relay.face.call', { request: JSON.stringify(req) }, S.LS.sid); };

test.run('a relay for the stream is joined and a face is set on it', 0.2, async function () {
  if (!S.me || !S.joinS) return false;
  S.ok4 = (await S.joinS) === true;
  return S.ok4 || false;
}, test.limit.long, { why: 'it waits for the relay started and joined beside the first' });
test.run('the face logs in', 0.2, async function () {
  if (!S.S || S.ok4 !== true) return false;
  S.LS = await logIn(S.S, 'stream');
  return !!S.LS.sid || false;
}, test.limit.quick);
test.run('the star is put on at home', 0.2, async function () {
  if (!S.LS || !S.LS.sid) return false;
  const sOn = await home(S.N.base, 'spirit.contact.faceable', { key: S.S.relayKey, faceable: true });
  return sOn.status === 200 || false;
}, test.limit.quick);
test.run('the stream opens and carries the node\'s file tree', 0.2, async function () {
  if (!S.LS || !S.LS.sid) return false;
  plantCgi(S.run, 'zzstream', "Promise.resolve(JOB.fail('zzstream failed on purpose')).then(function () { process.exit(4); }, function () { process.exit(4); });");
  await until(function () { return home(S.N.base, 'spirit.app.search', { q: 'zzstream' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzstream'; }); }); }, 30000);
  S.got = [];
  let heldStream = '';
  const opening = JSON.stringify({ call: 'spirit.relay.face.events', args: {} });
  S.q = http.request({ host: '127.0.0.1', port: S.S.port, path: '/spirit', method: 'POST', headers: { Host: 'stream.relay.example', Origin: 'https://stream.relay.example', 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(opening), Cookie: 'spirit_face=' + S.LS.sid } }, function (r) {
    r.setEncoding('utf8');
    r.on('data', function (d) { heldStream += d; const parts = heldStream.split('\n'); heldStream = parts.pop(); parts.filter(Boolean).forEach(function (l) { S.got.push(l); }); });
  });
  S.q.on('error', function () {  });
  S.q.end(opening);
  return (await until(function () { return hears('spirit.fs'); }, 8000)) || false;
}, test.limit.slow, { why: 'it waits for the relay stream to carry the tree' });
test.run('when starred, a job runs and is deleted at home', 0.2, async function () {
  if (!streamUp()) return false;
  S.j1b = await runOne();
  return !!S.j1b.id || false;
}, test.limit.quick);
test.run('when starred, the running job reaches the face', 0.2, async function () {
  if (!streamUp() || !S.j1b) return false;
  await until(function () { return heardEvent('job-deleted', S.j1b.id); }, 5000);
  return (!!S.j1b.id && heardEvent('job-updated', S.j1b.id)) || false;
}, test.limit.quick);
test.run('when starred, the bundle reaches the face', 0.2, async function () {
  if (!streamUp()) return false;
  const b1 = await bundle('zzafter');
  await until(function () { return hears('zzafter'); }, 5000);
  return (b1.status < 300 && hears('zzafter')) || false;
}, test.limit.quick);
test.run('when starred, a first contact appears at home', 0.2, async function () {
  if (!streamUp()) return false;
  const someone = auth.generateIdentity('zz').publicKey;
  const blocked = await home(S.N.base, 'spirit.contact.block', { publicKey: someone });
  return blocked.status < 300 || false;
}, test.limit.quick);
test.run('when starred, the join steps reach the face as the join news of the spirit job', 0.2, async function () {
  if (!streamUp()) return false;
  await until(function () { return hears('"join":'); }, 5000);
  return hears('"join":') || false;
}, test.limit.quick);

test.run('the first relay\'s star is taken off again', 0.2, async function () {
  if (!streamUp() || !S.R) return false;
  const rOff = await home(S.N.base, 'spirit.contact.faceable', { key: S.R.relayKey, faceable: false });
  return rOff.status === 200 || false;
}, test.limit.quick);
test.run('starring another relay from it is refused, and no star lands', 0.8, async function () {
  if (!streamUp() || !S.R) return false;
  const anotherStar2 = await sface({ call: 'spirit.contact.faceable', args: { key: S.R.relayKey, faceable: true } });
  return (starRefused(anotherStar2) && !(await starOf(S.R.relayKey))) || false;
}, test.limit.quick);
test.run('taking its own star off from it is refused, and the star stays', 0.8, async function () {
  if (!streamUp()) return false;
  const ownOff = await sface({ call: 'spirit.contact.faceable', args: { key: S.S.relayKey, faceable: false } });
  return (starRefused(ownOff) && (await starOf(S.S.relayKey))) || false;
}, test.limit.quick);
test.run('when starred, spirit.contact.face on the relay it is called through is not refused by the face\'s rule', 0.2, async function () {
  if (!streamUp()) return false;
  const renamed = await sface({ call: 'spirit.contact.face', args: { key: S.S.relayKey, name: 'renamed' } });
  return (!/not-from-the-face/.test(renamed.text) && renamed.status < 400) || false;
}, test.limit.quick);
test.run('the face has its new name on the relay', 0.2, async function () {
  if (!streamUp()) return false;
  const moved = await until(function () { return page(S.S, 'renamed', 'spirit.relay.face.state', {}).then(function (a) { return a.status === 200; }); }, 8000);
  return !!moved || false;
}, test.limit.quick);
test.run('the star is taken off at home while the stream is open', 0.2, async function () {
  if (!streamUp()) return false;
  const sOff = await home(S.N.base, 'spirit.contact.faceable', { key: S.S.relayKey, faceable: false });
  return sOff.status === 200 || false;
}, test.limit.quick);
test.run('on the real stream, the node holds no face on that relay any more', 0.8, async function () {
  if (!streamUp()) return false;
  const gone = await until(function () { return faceName(S.S.relayKey).then(function (n) { return n === ''; }); }, 8000);
  try { S.q.destroy(); } catch (e) {  }
  return gone || false;
}, test.limit.quick);

test.run('a relay whose owner mark is this node\'s key is joined and a face is set on it', 0.2, async function () {
  if (!S.me) return false;
  letGo(S.R); letGo(S.S);
  const both = await Promise.all([scratchFaceRelay({ members: [] }), scratchFaceRelay({ members: [] })]);
  const O = S.O = both[0];
  const D = S.D = both[1];
  S.relays.push(O, D);
  let ok2 = !!O.up && await join(S.N, O) && await setFace(S.N, O, 'mine');
  S.joinD = (async function () { return !!D.up && await join(S.N, D); }());
  if (ok2 && !(await O.becomeOwned(S.me))) ok2 = false;
  S.ok2 = ok2;
  return ok2 || false;
}, test.limit.long, { why: 'it starts a relay, joins it and sets a face' });
test.run('the relay has sent this node its owner\'s report', 0.2, async function () {
  if (!S.O || S.ok2 !== true) return false;
  let owned = false;
  await until(function () { return home(S.N.base, 'spirit.contact.get', { key: S.O.relayKey }).then(function (a) { owned = !!(a.body && a.body.relay && a.body.relay.owned === true); return owned; }); }, 20000);
  S.report = owned;
  return S.report || false;
}, test.limit.slow, { why: 'it waits for the relay to send its report' });
test.run('the face logs in there', 0.2, async function () {
  if (!S.O || S.ok2 !== true) return false;
  S.L2 = await logIn(S.O, 'mine');
  return !!S.L2.sid || false;
}, test.limit.quick);
test.run('owner.command from that face is refused, because the relay\'s word opens nothing', 0.8, async function () {
  if (!S.L2 || !S.L2.sid) return false;
  const a = await page(S.O, 'mine', 'spirit.relay.face.call', { request: JSON.stringify(OWNER) }, S.L2.sid);
  return starRefused(a) || false;
}, test.limit.quick);

test.run('a third relay is joined and no face is asked for', 0.2, async function () {
  if (!S.me || !S.joinD) return false;
  letGo(S.O);
  S.ok3 = (await S.joinD) === true;
  return S.ok3 || false;
}, test.limit.slow, { why: 'it waits for the third relay started and joined beside the owner one' });
test.run('the relay has made a face this node never asked for, and logged in to it', 0.2, async function () {
  if (!S.D || S.ok3 !== true) return false;
  S.D.setFace(S.me, 'forged', MAIL);
  S.L3 = await logIn(S.D, 'forged');
  return !!S.L3.sid || false;
}, test.limit.slow, { why: 'it waits and logs in to the forged face' });
function forgedRefused(q) {
  return async function () {
    if (!S.L3 || !S.L3.sid) return false;
    const a = await page(S.D, 'forged', 'spirit.relay.face.call', { request: JSON.stringify(q) }, S.L3.sid);
    return (a.status === 403 && !!a.body && a.body.code === 'no-face-here') || false;
  };
}
test.run('spirit.card through it is refused with no-face-here', 0.8, forgedRefused({ call: 'spirit.card', args: {} }), test.limit.quick);
test.run('a star does not open it, because with no face of mine nothing opens', 0.8, async function () {
  if (!S.L3 || !S.L3.sid) return false;
  const on3 = await home(S.N.base, 'spirit.contact.faceable', { key: S.D.relayKey, faceable: true });
  const a3 = await page(S.D, 'forged', 'spirit.relay.face.call', { request: JSON.stringify(JOB) }, S.L3.sid);
  return (on3.status === 200 && a3.status === 403 && !!a3.body && a3.body.code === 'no-face-here') || false;
}, test.limit.quick);
test.run('no job ran through any of this', 0.8, async function () {
  if (!S.mark) return false;
  if (fs.existsSync(S.mark)) return false;
  await home(S.N.base, JOB.call, JOB.args);
  await until(function () { return fs.existsSync(S.mark); }, 5000);
  let ran = '';
  try { ran = fs.readFileSync(S.mark, 'utf8'); } catch (e) { return false; }
  return ran === 'ran' || false;
}, test.limit.slow, { why: 'it runs an app after the refused job, and waits for that run' });


const DOMAIN = 'localhost';
const NAME = 'apps';
const DRAWN_MS = 6000;
function appsPage(relay, call, args) {
  return new Promise(function (resolve) {
    const p = '/spirit';
    const b = JSON.stringify({ call: call, args: args || {} });
    const host = NAME + '.' + DOMAIN + ':' + relay.port;
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: 'POST', headers: { Host: host, Origin: 'http://' + host, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(b);
  });
}
async function faceOf(N, R) {
  if (!(await join(N, R)) || !(await setFace(N, R, NAME))) return {};
  await until(function () { return appsPage(R, 'spirit.relay.face.state', {}).then(function (s) { return s.status === 200; }); }, 15000);
  const from = R.mailed.length;
  await appsPage(R, 'spirit.relay.face.login', { text: MAIL });
  await until(function () { return R.mailed.length > from; }, 5000);
  const token = R.mailed[from] && String(R.mailed[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await appsPage(R, 'spirit.relay.face.login', { text: token });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
const linesOf = function (text) { return String(text).split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /[A-Za-z]/.test(l); }); };
async function desktop(chrome, url, ready) {
  await chrome.send('Page.navigate', { url: url });
  await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.eventStream)'); }, 20000);
  const enough = ready || function (now) { return now.length > 0; };
  const end = Date.now() + DRAWN_MS;
  let last = null; let since = Date.now();
  for (;;) {
    const now = linesOf(await chrome.evaluate('document.body.innerText'));
    if (JSON.stringify(now) !== JSON.stringify(last)) { last = now; since = Date.now(); }
    if (Date.now() >= end || (enough(now) && Date.now() - since >= 1000)) return now;
    await sleep(50);
  }
}
const OWN = ['Spirit', 'Your home node'];
const missing = function (want, have) { return want.filter(function (n) { return OWN.indexOf(n) === -1 && have.indexOf(n) === -1; }); };
const namesNow = async function () { return String(await A.chrome.evaluate('document.body.innerText')).split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /[A-Za-z]/.test(l); }); };

const A = {};
const browsing = function () { return !!(A.chrome && A.FACE && A.F && A.F.sid); };
test.after(function () {
  const chrome = A.chrome;
  try { if (chrome && chrome.sock) chrome.sock.close(); if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (A.R) A.R.stop(); } catch (e) {  }
});

test.run('a real node has a real face, logged in', 0.2, async function () {
  letGo(S.D);
  A.N = S.N;
  A.R = await scratchFaceRelay({ members: [], faceDomain: DOMAIN });
  if (!A.N || !A.N.up || !A.R.up) return false;
  const on = async function (key) {
    const r = await fetch(A.N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.active', args: { key: key, active: true } }) }).then(function (x) { return x.status; }, function () { return 0; });
    return r === 200;
  };
  if (!(await on(SPIRIT.dottedPath('spirit/app/text'))) || !(await on(SPIRIT.dottedPath('spirit/app/media')))) return false;
  A.F = await faceOf(A.N, A.R);
  return !!A.F.sid || false;
}, test.limit.long, { why: 'it starts a scratch node and relay and logs in' });
test.run('the browser holds the login', 0.2, async function () {
  if (!A.F || !A.F.sid) return false;
  const where = findChrome();
  if (!where) return false;
  const chrome = await providedPage(where);
  if (chrome.error) return false;
  A.chrome = chrome;
  A.FACE = 'http://' + NAME + '.' + DOMAIN + ':' + A.R.port + '/';
  const set = await chrome.send('Network.setCookie', { name: 'spirit_face', value: A.F.sid, url: A.FACE, path: '/' });
  return !!(set.result && set.result.success) || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('at home the desktop shows Text Editor and Media Viewer', 0.2, async function () {
  if (!browsing()) return false;
  const both = function (names) { return names.indexOf('Text Editor') !== -1 && names.indexOf('Media Viewer') !== -1; };
  A.atHome = await desktop(A.chrome, A.N.base + '/', both);
  return (A.atHome.indexOf('Text Editor') !== -1 && A.atHome.indexOf('Media Viewer') !== -1) || false;
}, test.limit.slow, { why: 'it opens the home desktop in Chrome, waits 6 s' });

function noApp(names) { return !!names && A.atHome && A.atHome.length > 0 && !A.atHome.some(function (n) { return OWN.indexOf(n) === -1 && names.indexOf(n) !== -1; }); }

test.run('the star is put on at home to check every app', 0.2, async function () {
  if (!browsing()) return false;
  const on = await home(A.N.base, 'spirit.contact.faceable', { key: A.R.relayKey, faceable: true });
  return on.status === 200 || false;
}, test.limit.quick);
test.run('every app on the home desktop is on the starred face', 0.2, async function () {
  if (!browsing() || !A.atHome) return false;
  A.starred = await desktop(A.chrome, A.FACE, function (names) { return names.length > 0 && !missing(A.atHome, names).length; });
  const gap = missing(A.atHome, A.starred);
  return (A.starred.length > 0 && !gap.length) || false;
}, test.limit.slow, { why: 'it opens the face desktop in Chrome, waits 6 s' });

test.run('the tile of an app it shows is there to press', 0.2, async function () {
  if (!browsing()) return false;
  A.pageErrors = A.chrome.heard.length;
  A.unpressed = await A.chrome.evaluate('document.body.innerText');
  A.opened = await A.chrome.evaluate('(function () { var all = Array.prototype.slice.call(document.querySelectorAll("*")); var hit = all.filter(function (e) { return e.children.length === 0 && e.textContent.trim() === "Text Editor"; })[0]; if (!hit) return false; hit.click(); return true; }())');
  return A.opened === true || false;
}, test.limit.quick);
test.run('pressing that tile throws nothing in the page', 0.2, async function () {
  if (!browsing()) return false;
  await until(function () { return A.chrome.evaluate('document.body.innerText').then(function (x) { return x !== A.unpressed; }); }, DRAWN_MS / 2);
  const threw = A.chrome.heard.slice(A.pageErrors || 0).filter(function (m) { return m.method === 'Runtime.exceptionThrown'; });
  return (A.opened === true && !threw.length) || false;
}, test.limit.slow, { why: 'it waits up to 3 s for the pressed tile to draw' });

test.run('the star is taken off at home', 0.2, async function () {
  if (!browsing()) return false;
  const off = await home(A.N.base, 'spirit.contact.faceable', { key: A.R.relayKey, faceable: false });
  return off.status === 200 || false;
}, test.limit.quick);
test.run('with the star off again, the face draws none of the apps of the home desktop', 0.8, async function () {
  if (!browsing()) return false;
  return noApp(await desktop(A.chrome, A.FACE)) || false;
}, test.limit.slow, { why: 'it opens the face desktop in Chrome, waits 6 s' });

test.run('the face refuses spirit.contact.faceable', 0.2, function () {
  const { faceRefuses } = SPIRIT.requireScript('spirit/contact/faceHome/script.js');
  return faceRefuses({ call: 'spirit.contact.faceable', args: { key: 'k', faceable: true } }) !== '' || false;
}, test.limit.quick);
