'use strict';

// spirit/run/spirit/contact/faceHome/test/script.js
// The tests of spirit/contact/faceHome/script.js, and of no other module (spec: ./script.md). This file holds goal/G41.30, the review's
// RC1: "any relay a node is connected to can run every owner verb on that node by sending a face event". The verbs G41.30
// took off the face went with the half face (goal/G43.18, box v29: "a face it answers is a full face"), so a relay with no
// face of this node's, or no star, gets nothing at all. createFaceHome runs on stand-ins that keep what reached them: the door
// (o.call), the file route and the save. An answer is read from the stand-in upload, sealed or not.
// The one test file of faceHome.js: the star part (the star end to end, on a real node, relay and face) and the
// starApps part (a star shows every app, read in a real Chrome), once faceHome-star.js and faceHome-starApps.js, are
// sections of it, run after its own checks.
// ONE test.run PER CHECK (goal/G47.2): the tests run in order and share W, what earlier ones made; a test whose world is
// missing fails, saying so, never skips. A refusal that keeps a relay out is a security check, 0.8.

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const http = require('http');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/faceHome/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/faceHome'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
const seal = SPIRIT.requireScript('spirit/seal/script.js');
const { createFaceHome } = SPIRIT.requireScript('spirit/contact/faceHome/script.js');
const { scratchNode, scratchFaceRelay, chromePage, findChrome, sleep, until } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const settle = async function () { for (let i = 0; i < 10; i++) await new Promise(function (r) { setImmediate(r); }); };

// What the tests made, for the tests after them.
const W = {};
// A thing of W, made the first time a test needs it, so a throw lands on that test.
function lazy(k, make) { if (!W[k]) W[k] = make(); return W[k]; }

const ME = auth.generateIdentity('home');
const FACE = auth.generateIdentity('face');
const MINE = 'https://my-face-is-here.example';
const OTHER = 'https://a-relay-with-no-face-of-mine.example';

// AN UPLOAD BY ITS CALL (goal/G49.25, Q10: the relay's one door, POST /spirit, the call named in X-Spirit-Call; the old addresses
// /spirit/relay/face/answer?id= and /spirit/relay/face/stream are gone): spirit.relay.faceAnswer?id=<its id>, or
// spirit.relay.faceFeed; an upload to any other address, or naming no call, is kept under a name no check reads.
function uploadName(p, headers) {
  const h = headers || {};
  const call = String(h['x-spirit-call'] || '');
  if (p !== '/spirit' || !call) return 'elsewhere: ' + p;
  return call === 'spirit.relay.faceAnswer' ? call + '?id=' + String(h['x-spirit-id'] || '') : call;
}
const ANSWER = 'spirit.relay.faceAnswer?id=';
const FEED = 'spirit.relay.faceFeed';

// THE OPTIONS THE FIX NEEDS: faceSet(url), true when this node set a face on that relay, and faceOwned(url), the star
// (server.js gives both from the relay's row; see the spec).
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
// One request through the relay: what the door got, and the answer: { status, body }, opened if it came sealed.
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

// spirit.card, node.card before goal/G49.23 (box v22 Part 2).
const CARD = { call: 'spirit.card', args: {} };
const SHELL = { call: 'spirit.job.create', args: { command: '/bin/sh', args: JSON.stringify(['-c', 'id']) } };

// A request sent to a stand-in world, its answer kept under key; then that the answer never reached the door.
function sentAndHeld(key, worldKey, makeWorld, url, makeReq) {
  return async function () {
    const w = lazy(worldKey, makeWorld);
    const a = W[key] = await send(w, url, makeReq());
    return !a.reached.length || false;
  };
}
// The answer kept under key was a refusal with a code.
function wasRefused(key) {
  return function () { const a = W[key]; if (!a) return false; return refused(a) || false; };
}
// A request sent to a stand-in world: refused, and it never reached the door.
function sentAndRefused(worldKey, makeWorld, url, makeReq) {
  return async function () {
    const w = lazy(worldKey, makeWorld);
    const a = await send(w, url, makeReq());
    return (!a.reached.length && refused(a)) || false;
  };
}

// ── ITS OWN CHECKS ──────────────────────────────────────────────────────────────────────────────────────────────────────

// A relay where this node set no face gets nothing. The review: "the node never checks that it set a face on that relay,
// that a face is open, or who asked."; its fix: "accept face* events only from a relay where this node set a face".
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
  try { w.home.close(OTHER); } catch (e) { /* its own check is this one */ }
  return opened === false || false;
}, test.limit.quick);

// With no faceSet given at all, it refuses: closed, not open.
test.run('a face home told of no face takes no call', 0.8, async function () {
  const none = await send(world(null), MINE, CARD);
  return (!none.reached.length && refused(none)) || false;
}, test.limit.quick);

// Box v29: "The home node answers a face only from a starred relay, one check; a face it answers is a full face." The relay
// where this node set a face, and starred, works as before.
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
  try { m.home.close(MINE); } catch (e) { /* the stream is the stand-in's */ }
  return streaming || false;
}, test.limit.quick);

// A QUIET NODE IS NEVER TAKEN FOR DEAD ON A FACE (goal/G47.1, box v148: "the node beats each second when it has nothing else to
// send, on the page's stream ... and on a face's (spirit/contact/faceHome/script.js, none today)"). A face's stream open on a node with nothing
// to send, what it writes to the relay timed for 4 s: no gap between two writes is longer than 1.5 s.
test.run('a quiet face stream carries a beat each second: no gap of more than 1.5 s in 4 s', 0.8, async function () {
  const w = starredWorld();
  try { w.home.open(MINE, ''); } catch (e) { return false; }
  const u = w.uploads[FEED];
  if (!u) return false;
  await settle();
  const times = [];
  const write = u.write;
  u.write = function (c) { times.push(Date.now()); return write.call(u, c); };
  const t0 = Date.now();
  await sleep(4000);
  try { w.home.close(MINE); } catch (e) { /* the stand-in's */ }
  const marks = [t0].concat(times).concat([t0 + 4000]);
  let worst = 0;
  for (let i = 1; i < marks.length; i++) worst = Math.max(worst, marks[i] - marks[i - 1]);
  return worst <= 1500 || false;
}, test.limit.slow, { why: 'it listens to the face stream for 4 seconds' });

// Every verb the trunk's branches declare, from their own script.js: each folder of spirit/ that spirit.isBranchPath takes, by its
// script.js and client/script.js (goal/G49.38: the old api.js branches are gone), called spirit.<folder>.<verb>.
const allBranches = function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  return fs.readdirSync(path.join(RUN, 'spirit'), { withFileTypes: true }).filter(function (e) { return e.isDirectory() && e.name !== 'test' && SPIRIT.isBranchPath('spirit/' + e.name, has) === true; })
    .map(function (e) { return ['spirit.' + e.name, 'spirit/' + e.name + '/script.js']; });
};
const verbsOf = function (file) { return Object.keys(require(path.join(RUN, file)).verbs); };

// GOAL/G43.18, BOX V29, "A face is whole, or there is none" (Andy: "we remove ALL the star shit, like this,", "on the home
// node, NO face is offered (faceForm hides itself) for a relay without star."): the half face of G41.30 and G41.33 is gone.
// A relay with my face and no star gets nothing at all.
const plainWorld = function () { return world(onlyMine, never); };
test.run('with no star, spirit.card is refused and never reaches the door', 0.8, sentAndRefused('plain', plainWorld, MINE, function () { return CARD; }), test.limit.quick);

// Starring takes the node's own word, and a face there.
test.run('only true counts as a star, so a truthy answer opens nothing', 0.8, sentAndRefused('loose', function () { return world(onlyMine, function () { return 'yes'; }); }, MINE, function () { return CARD; }), test.limit.quick);
test.run('a starred relay where this node set no face gets nothing', 0.8, sentAndRefused('noFace', function () { return world(never, function () { return true; }); }, MINE, function () { return CARD; }), test.limit.quick);

// THE STAR IS SET AT HOME (Andy: "so this button will put the star on relays and puppets. AND take it away."; every
// contact's panel has it "at home"). From a face, even on a relay this node owns, it would let whoever is in on one
// face hand the machine to another relay. contact.faceable never comes through a face.
// goal/G49.22: the branch's calls are spirit.contact.<verb> (were contact.<verb>) here and below.
const OWN_CALL = { call: 'spirit.contact.faceable', args: { key: 'K', faceable: true } };
test.run('an unsealed spirit.contact.faceable on a relay this node owns is refused with a code and never reaches the door', 0.8, sentAndRefused('ownMine', starredWorld, MINE, function () { return OWN_CALL; }), test.limit.quick);
test.run('a sealed spirit.contact.faceable on a relay this node owns is refused with a code and never reaches the door', 0.8, sentAndRefused('ownMine', starredWorld, MINE, function () { return sealed(OWN_CALL); }), test.limit.quick);

// GOAL/G41.33. THE BOX: "anything andy gets on his loopback screen, he can get on his face, if he "stars" any relay he's
// a member of or owns", and "this includes" bundles, branches and grants; a job deleted; running jobs; join steps; relay
// events. "for a face(relay) with star, NO
// RESTRICTIONS AT ALL, except changing stars." Relay events "overrules goal/G30.13". Box v29 took the half face away: a
// face with no star hears nothing. Here o.events is a stand-in, and a relay event comes as server.js sends it, an
// owner's and the monitor's alike by the node's dispatcher alone (ownerEvent went with the half face).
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
  ['a running job of no module', 'job-updated', { id: 'spirit.app.zzOther', kind: 'process', status: 'running', log: [], data: {} }],
  ['a job of an id nobody has listed', 'job-updated', { id: 'spirit.zzNeverSeen', kind: 'zzKind', status: 'running', log: [], data: {} }],
  ['a server\'s job as a whole', 'job-updated', { id: 'spirit.app.zzServer', kind: 'server', status: 'running', module: 'spirit.app.zzServer', log: [{ timestamp: 1, message: 'job created' }], data: { pid: 1 } }],
  ['the join steps', 'job-updated', { id: 'spirit', kind: 'permanent', status: 'running', log: [], data: { join: { steps: ['zz'] } } }],
  ['a relay event of the monitor, a post', 'relay-event', { kind: 'post', relay: STARRED, from: 'zz' }],
  ['a relay event of the monitor, a reply', 'relay-event', { kind: 'reply', relay: STARRED, from: 'zz' }],
  ['a relay event of the monitor, a refusal', 'relay-event', { kind: 'refused', relay: STARRED, from: 'zz' }],
  ['a relay\'s status', 'relay-event', { kind: 'relay-status', relay: STARRED, report: { members: 1 } }],
];
// The i-th event emitted: it reaches the starred face once.
function arrivesOnce(i) {
  return function () {
    const sx = W.sx; if (!sx) return false;
    const c = jobEvents[i];
    sx.emit(c[1], c[2]);
    const on = sx.got(STARRED, c[1], c[2]);
    return on === 1 || false;
  };
}

// A starred face hears what the loopback hears, each once. A relay with no faceable mark gets no stream at all (Q19; Andy:
// "absolutely. either there is a face, or there is not. NO inbetween."), as a relay where this node set no face gets none.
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

// What the loopback hears today reaches the starred face, once.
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
// An owner's event reaches a face by the node's dispatcher alone (ownerEvent went with the half face, box v29): one line.
const minted = { kind: 'invite-minted', relay: STARRED, invite: 'zz' };
test.run('when starred, an owner\'s relay event arrives once', 0.2, function () {
  const sx = W.sx; if (!sx) return false;
  sx.emit('relay-event', minted);
  return sx.got(STARRED, 'relay-event', minted) === 1 || false;
}, test.limit.quick);


// goal/G41.33: a starred face that opens gets what a loopback page gets on connect.
// event.js handleSubscribe: "snapshot", { jobs: o.jobs.listJobs() }. The envelope is the builder's; the jobs are the box's.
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
test.run('when starred, the job spirit.app.zzOther is there on opening', 0.2, onOpening('spirit.app.zzOther'), test.limit.quick);
test.run('when starred, the job spirit.zzNeverSeen is there on opening', 0.2, onOpening('spirit.zzNeverSeen'), test.limit.quick);
test.run('when starred, the job spirit is there on opening', 0.2, onOpening('spirit'), test.limit.quick);

// goal/G41.33: the queue does not change, and it loses none of the new ones.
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

// goal/G41.33: a starred face has no restrictions at all, except changing stars.
test.run('every verb of every branch reaches the door, unsealed and sealed', 0.2, async function () {
  const free = lazy('free', starredWorld);
  let shut = 0;
  // goal/G49.22: the contact branch's verbs are spirit/contact/script.js's, called spirit.contact.<verb>; it is no branch by its folders
  // (it holds no client/script.js), so it is named here.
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

// ── THE STAR PART, once faceHome-star.js ────────────────────────────────────────────────────────────────────────────────
// THE STAR, END TO END (goal/G41.30; Andy: "why does no test assert the fix?", "wsl? do it."; "your face on a relay you
// own gets everything back, jobs, files, grants, puppets, under your login as it is now."; "so this button will put the star on relays and puppets. AND take it away."). spirit/test/
// faceHome.js stands in for "did this node set a face" and "is this relay starred"; here nothing of the node is stood in.
// A real scratch node joins real scratch relays by their mail, sets a face and logs in, and every call is what a page
// sends: spirit.relay.faceCall at the relay's one door, POST /spirit, with its cookie, its Origin and json (goal/G49.25). Only the relay's mailer keeps its mail. A step that could
// not run is red, never skipped.
// GOAL/G43.18, BOX V29, "A face is whole, or there is none" (Andy: "we remove ALL the star shit, like this,", "on the home
// node, NO face is offered (faceForm hides itself) for a relay without star."): "The home node answers a face only from a
// starred relay, one check; a face it answers is a full face.", "A star taken off a relay that has a face takes that face
// away (Q21).", "Starring is never asked from a face (contact.faceable)". So the half face of G41.30 and G41.33 is gone here:
// without the star the face gets no answer and no stream at all.

const WAIT_MS = 1500;
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

// The node's own loopback door, as the owner at home.
async function home(base, verb, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
  const text = await r.text();
  return { status: r.status, text: text, body: parsed(text) };
}
// One call as a page sends it, at the face's own host: { call, args } at the relay's one door, POST /spirit (goal/G49.25, box v25;
// spirit/script.js relayCall and faceCall; the old POST /face/api and /face/call are gone).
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

// A real join: the node asks, the relay mails, the node confirms with the mail's code. True when joined.
// THE CONTACT BRANCH'S VERBS (goal/G49.22, box v16, the contact branch in the new shape): a relay is added by its url, then joined
// and faced by its row's public key, the relay's own key.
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
// spirit.contact.face at home; the first ask may still be waiting for the relay's card. True when the face is set. Asked every quarter
// second for up to 20 s (goal/G49.41: it was every 2 s, ten times, so a card landing just after an ask cost the rest of the 2 s).
async function setFace(N, R, name) {
  const end = Date.now() + 20000;
  // FIRST UNTIL THE NODE HOLDS THE RELAY'S STREAM, its row's status 200 (goal/G49.41): a face asked before that waits 5 s for the
  // relay and answers 504, then the next ask lands at once; asked after it, the first ask lands.
  await until(function () { return home(N.base, 'spirit.contact.get', { key: R.relayKey }).then(function (g) { return !!(g.body && g.body.relay && g.body.relay.status === 200); }); }, 15000);
  while (Date.now() < end) {
    const f = await home(N.base, 'spirit.contact.face', { key: R.relayKey, name: name });
    if (f.status === 200) return true;
    await sleep(250);
  }
  return false;
}
// The face's login: the member's email, then the token the mail holds.
async function logIn(R, name) {
  let state = null;
  await until(function () { return page(R, name, 'spirit.relay.faceState', {}).then(function (s) { state = s; return s.status === 200; }); }, 15000);
  if (!state || state.status !== 200) return {};
  const from = R.mailed.length;
  await page(R, name, 'spirit.relay.faceLogin', { text: MAIL });
  await until(function () { return R.mailed.length > from; }, 5000);
  const mail = R.mailed[from];
  const token = mail && String(mail.text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await page(R, name, 'spirit.relay.faceLogin', { text: token });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
// Refused: an answer that is no answer, whatever its code (box v29 names none).
const starRefused = function (a) { return a.status >= 400 && a.status < 500; };

// The star part's world, in S; its relays, node and marks are stopped and removed by test.after.
const S = { relays: [] };
// A RELAY LET GO ONCE ITS PART IS DONE: the lab holds two relays (spirit/testicle/labNodes/script.js), and this file uses five in turn, so each
// part's relay is stopped, and freed to the lab, before the next part takes one; the cleanup then stops only those left.
function letGo(r) {
  if (!r) return;
  try { r.stop(); } catch (e) { /* gone */ }
  S.relays = S.relays.filter(function (x) { return x !== r; });
}
const NOBODY = 'MCowBQYDK2VwAyEA' + 'zzStarNobodyzzStarNobodyzzStarNobodyzzStarNob'.slice(0, 43) + '=';
const OWNER = { call: 'owner.command', args: { to: NOBODY, command: 'zzNothing' } };
const SAVED = 'spirit/app/zzStar/saved.txt';
// A face call that runs an app (goal/G49.32: spirit.job.create starts nothing any more; a cgi app's verb run is its Run).
const JOB = { call: 'spirit.app.zzStar.run', args: {} };
// A CGI APP OF THE TEST'S OWN (goal/G49.32; goal/G49.38: the new format alone): manifest.json, script.js naming run, client/script.js,
// and cgi/script.js serving run, whose body is work. Switched on, the node keeps one job for it, spirit.app.<name>.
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
    "const JOB = spirit.requireScript('spirit/job/processJob/script.js');",
    'function work() { ' + work + ' }',
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setImmediate(work); return { started: true }; } } });",
    ''].join('\n'));
}
const SAVE = { call: 'spirit.fs.save', args: { path: SAVED, content: 'from the face' } };
const face = function (req) { return page(S.R, 'harbour', 'spirit.relay.faceCall', { request: JSON.stringify(req) }, S.L.sid); };
// 😏 as the row says it (goal/G47.4, box v33: "😏 is the row field faceable").
const starOf = async function (key) { const a = await home(S.N.base, 'spirit.contact.get', { key: key }); return !!(a.body && a.body.person && a.body.person.faceable === true); };
// The relay's row by its key, spirit.contact.get (goal/G49.22): its relay part beside the person.
const faceName = async function (key) { const g = await home(S.N.base, 'spirit.contact.get', { key: key }); const r = g.body && g.body.relay; return r && r.face && typeof r.face === 'object' ? String(r.face.name || '') : String((r && r.face) || ''); };
const loggedIn = function () { return !!(S.L && S.L.sid); };
// The face on the first relay asked q, with no star or after it came off: refused.
function faceRefused(q) {
  return async function () {
    if (!loggedIn()) return false;
    const a = await face(q);
    return starRefused(a) || false;
  };
}

test.after(function () {
  try { if (S.q) S.q.destroy(); } catch (e) { /* gone */ }
  S.relays.forEach(function (r) { try { r.stop(); } catch (e) { /* gone */ } });
  try { if (S.N && S.N.child) S.N.child.kill(); } catch (e) { /* gone */ }
  try { if (S.N && S.N.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(S.N); } catch (e) { /* scratch */ }
  try { if (S.marks) fs.rmSync(S.marks, { recursive: true, force: true }); } catch (e) { /* scratch */ }
});

// faceHome-star: the star on a real node, a real relay and a real face (goal/G41.30).
test.run('the node says its key', 0.2, async function () {
  S.marks = ownTemp('spirit-star-marks-');
  const N = S.N = await scratchNode();
  if (!N.up) return false;
  const run = S.run = path.join(N.root, 'spirit', 'run');
  const card = await home(N.base, 'spirit.card');
  S.me = card.body && card.body.publicKey;
  if (!S.me) return false;
  // A cgi app this node runs (goal/G49.32), switched on: it leaves a mark when its run is called, as a face call calls it. Not
  // intrinsic, so a file of its folder may be saved.
  S.mark = path.join(S.marks, 'ran');
  plantCgi(run, 'zzStar', "require('fs').writeFileSync(" + JSON.stringify(S.mark) + ", 'ran'); setTimeout(function () { process.exit(0); }, 50);");
  S.savedAt = path.join(run, SAVED);
  await until(function () { return home(N.base, 'spirit.app.search', { q: 'zzStar' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzStar'; }); }); }, 30000);
  const on = await home(N.base, 'spirit.app.active', { key: 'spirit.app.zzStar', active: true });
  return on.status === 200 || false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its card' });

// A RELAY OF SOMEBODY ELSE'S, A FACE THIS NODE ASKED FOR.
// THE STREAM PART'S RELAY STARTS BESIDE THIS ONE, AND IS JOINED AS SOON AS THIS ONE IS (goal/G49.41): the lab holds two relays
// and these two parts use them at once anyway, so its join runs while this part's checks do; its own check below judges what it
// got. NOT TWO JOINS AT ONCE: asked together, the node took the second join's ask 2 s late, and its confirm came back 502, "no answer
// from that relay: too early — wait 64000 ms" (seen 2026-12-01).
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

// box v29: no star, no face: "The home node answers a face only from a starred relay". Not even the plainest read: there
// is no half face left to answer.
test.run('the relay has no star', 0.8, async function () {
  if (!S.me || !S.R) return false;
  return !(await starOf(S.R.relayKey)) || false;
}, test.limit.quick);
test.run('with no faceable mark on the relay, a call from the face is refused and never reaches the door', 0.8, faceRefused({ call: 'spirit.card', args: {} }), test.limit.quick);

// The star on, pressed at home: everything is back.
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
  await sleep(WAIT_MS);
  return (sh.status >= 400 && sh.status < 500 && !fs.existsSync(shMark)) || false;
}, test.limit.slow, { why: 'it waits 1.5 s to see no job ran' });
test.run('spirit.contact.faceable from the face is refused even here, and the star stays', 0.8, async function () {
  if (!loggedIn()) return false;
  const self = await face({ call: 'spirit.contact.faceable', args: { key: S.R.relayKey, faceable: false } });
  return (self.status >= 400 && self.status < 500 && (await starOf(S.R.relayKey))) || false;
}, test.limit.quick);

// box v29: "A star taken off a relay that has a face takes that face away (Q21)".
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

// GOAL/G41.33, ON THE REAL STREAM. "anything andy gets on his loopback screen, he can get on his face, if he "stars" any
// relay"; "NO RESTRICTIONS AT ALL, except changing stars". Without the star there is no face (box v29, Q19). What a page
// reads from its stream, the call spirit.relay.faceEvents at POST /spirit (goal/G49.25; GET /face/stream is gone), with its cookie, unsealed as a page that cannot seal: a job, a bundle and the join steps.
const hears = function (word) { return S.got.some(function (l) { return l.indexOf(word) !== -1; }); };
const heardEvent = function (kind, id) { return S.got.some(function (l) { const v = parsed(l); return !!v && v.event === kind && (kind === 'job-deleted' ? v.data === id : !!v.data && v.data.id === id); }); };
const streamUp = function () { return !!(S.LS && S.LS.sid && S.got); };
// One failed job, to delete: a cgi app's run fails its job (spirit/job/processJob/script.js), and a failed job stays until it is
// deleted (goal/G49.32: no process is started by spirit.job.create any more).
const runOne = async function () {
  const id = 'spirit.app.zzStream';
  const on = await home(S.N.base, 'spirit.app.active', { key: id, active: true });
  if (on.status !== 200) return {};
  await until(function () { return home(S.N.base, 'spirit.job.get', { key: id }).then(function (a) { return !!(a.body && a.body.job); }); }, 8000);
  const ran = await home(S.N.base, id + '.run', {});
  if (ran.status !== 200) return {};
  await until(function () { return home(S.N.base, 'spirit.job.get', { key: id }).then(function (a) { const j = a.body && a.body.job; return !!j && j.status === 'failed'; }); }, 8000);
  const d = await home(S.N.base, 'spirit.job.delete', { id: id });
  return d.status < 300 ? { id: id } : {};
};
// A bundle added by the bundle branch's own verb (goal/G49.21, box v24: the bundle table "a new branch").
const bundle = function (label) { return home(S.N.base, 'spirit.bundle.add', { label: label }); };
const sface = function (req) { return page(S.S, 'stream', 'spirit.relay.faceCall', { request: JSON.stringify(req) }, S.LS.sid); };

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
// Q19 (Andy: "either there is a face, or there is not. NO inbetween."): no stream stands on a relay with no faceable mark,
// so the mark goes on first and the stream opens on it.
test.run('the star is put on at home', 0.2, async function () {
  if (!S.LS || !S.LS.sid) return false;
  const sOn = await home(S.N.base, 'spirit.contact.faceable', { key: S.S.relayKey, faceable: true });
  return sOn.status === 200 || false;
}, test.limit.quick);
test.run('the stream opens and carries the node\'s file tree', 0.2, async function () {
  if (!S.LS || !S.LS.sid) return false;
  plantCgi(S.run, 'zzStream', "Promise.resolve(JOB.fail('zzStream failed on purpose')).then(function () { process.exit(4); }, function () { process.exit(4); });");
  await until(function () { return home(S.N.base, 'spirit.app.search', { q: 'zzStream' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzStream'; }); }); }, 30000);
  S.got = [];
  let heldStream = '';
  const opening = JSON.stringify({ call: 'spirit.relay.faceEvents', args: {} });
  S.q = http.request({ host: '127.0.0.1', port: S.S.port, path: '/spirit', method: 'POST', headers: { Host: 'stream.relay.example', Origin: 'https://stream.relay.example', 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(opening), Cookie: 'spirit_face=' + S.LS.sid } }, function (r) {
    r.setEncoding('utf8');
    r.on('data', function (d) { heldStream += d; const parts = heldStream.split('\n'); heldStream = parts.pop(); parts.filter(Boolean).forEach(function (l) { S.got.push(l); }); });
  });
  S.q.on('error', function () { /* the stream ends with the relay */ });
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
  const b1 = await bundle('zzAfter');
  await until(function () { return hears('zzAfter'); }, 5000);
  return (b1.status < 300 && hears('zzAfter')) || false;
}, test.limit.quick);
// The join steps are published only when their facts change (joinStepsJob.js): this node's first contact, here a key
// it blocks, makes "contact" true.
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

// A starred face has no restrictions, except changing stars.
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
// Last, since it takes the page's address away: the face you call through, renamed through it, on a star.
test.run('when starred, spirit.contact.face on the relay it is called through is not refused by the face\'s rule', 0.2, async function () {
  if (!streamUp()) return false;
  const renamed = await sface({ call: 'spirit.contact.face', args: { key: S.S.relayKey, name: 'renamed' } });
  return (!/not-from-the-face/.test(renamed.text) && renamed.status < 400) || false;
}, test.limit.quick);
test.run('the face has its new name on the relay', 0.2, async function () {
  if (!streamUp()) return false;
  const moved = await until(function () { return page(S.S, 'renamed', 'spirit.relay.faceState', {}).then(function (a) { return a.status === 200; }); }, 8000);
  return !!moved || false;
}, test.limit.quick);
// The star off with the stream open: the face goes, so the next event stays home.
test.run('the star is taken off at home while the stream is open', 0.2, async function () {
  if (!streamUp()) return false;
  const sOff = await home(S.N.base, 'spirit.contact.faceable', { key: S.S.relayKey, faceable: false });
  return sOff.status === 200 || false;
}, test.limit.quick);
// A job's id is its route, the same for every run (goal/G43.20): only what the stream says from here on is judged.
test.run('on the real stream, the node holds no face on that relay any more', 0.8, async function () {
  if (!streamUp()) return false;
  const gone = await until(function () { return faceName(S.S.relayKey).then(function (n) { return n === ''; }); }, 8000);
  try { S.q.destroy(); } catch (e) { /* gone */ }
  return gone || false;
}, test.limit.quick);

// A RELAY THAT SAYS THIS NODE OWNS IT: a relay's claim changes nothing: it says this node owns it, and no star is pressed.
// The face is set first, as a member, then the owner mark goes in: spirit.contact.face on a relay that already owns this node
// answers no text today, so the node cannot read it (a fault of its own, reported, not this rule's).
test.run('a relay whose owner mark is this node\'s key is joined and a face is set on it', 0.2, async function () {
  if (!S.me) return false;
  letGo(S.R); letGo(S.S);
  // The third relay's part starts beside this one, and is joined once this one is (goal/G49.41; not two joins at once, as above).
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
  // The report itself is no longer in contact.get (goal/G49.52: its owner hears it on the stream); that the relay sent it is its row's owned.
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
  const a = await page(S.O, 'mine', 'spirit.relay.faceCall', { request: JSON.stringify(OWNER) }, S.L2.sid);
  return starRefused(a) || false;
}, test.limit.quick);

// A RELAY WHERE THIS NODE SET NO FACE gets nothing, whatever it does.
test.run('a third relay is joined and no face is asked for', 0.2, async function () {
  if (!S.me || !S.joinD) return false;
  letGo(S.O);
  S.ok3 = (await S.joinD) === true;
  return S.ok3 || false;
}, test.limit.slow, { why: 'it waits for the third relay started and joined beside the owner one' });
test.run('the relay has made a face this node never asked for, and logged in to it', 0.2, async function () {
  if (!S.D || S.ok3 !== true) return false;
  // The dishonest relay: it gives the member a face on its own, so it can send this node face events.
  S.D.setFace(S.me, 'forged', MAIL);
  await sleep(300);
  S.L3 = await logIn(S.D, 'forged');
  return !!S.L3.sid || false;
}, test.limit.slow, { why: 'it waits and logs in to the forged face' });
function forgedRefused(q) {
  return async function () {
    if (!S.L3 || !S.L3.sid) return false;
    const a = await page(S.D, 'forged', 'spirit.relay.faceCall', { request: JSON.stringify(q) }, S.L3.sid);
    return (a.status === 403 && !!a.body && a.body.code === 'no-face-here') || false;
  };
}
test.run('spirit.card through it is refused with no-face-here', 0.8, forgedRefused({ call: 'spirit.card', args: {} }), test.limit.quick);
test.run('a star does not open it, because with no face of mine nothing opens', 0.8, async function () {
  if (!S.L3 || !S.L3.sid) return false;
  const on3 = await home(S.N.base, 'spirit.contact.faceable', { key: S.D.relayKey, faceable: true });
  const a3 = await page(S.D, 'forged', 'spirit.relay.faceCall', { request: JSON.stringify(JOB) }, S.L3.sid);
  return (on3.status === 200 && a3.status === 403 && !!a3.body && a3.body.code === 'no-face-here') || false;
}, test.limit.quick);
test.run('no job ran through any of this', 0.8, async function () {
  if (!S.mark) return false;
  await sleep(WAIT_MS);
  return !fs.existsSync(S.mark) || false;
}, test.limit.slow, { why: 'it waits 1.5 s to see no job ran' });

// ── THE STARAPPS PART, once faceHome-starApps.js ────────────────────────────────────────────────────────────────────────
// A STAR SHOWS EVERY APP (goal/G41.33, Q9; spec: ./script.md; Andy, of "Should a star show every app on the face, Text Editor and Media Viewer
// too, or does each app's face mark stay yours to set?": "yes. for now."). What the owner sees is the desktop, so a real
// Chrome reads it: a real scratch node, a real relay, a real face and its login, at home and on the face. What a face is
// handed, by its relay's star, is spirit/contact/faceHome/script.js's, so it is judged beside it (goal/G43.28; Andy: "you WILL FUCKING PLACE
// TESTS WHERE THEY FUCKING BELONG"; moved from shell/test/navigationWrapper-faceStarApps.js, its relay row section beside
// the contact row, spirit/element/search/contact/row/test/script.js, its relayOnFace part). A face at
// <name>.localhost is a secure context, as a face over https is. A step that could not run is red, never skipped.

const DOMAIN = 'localhost';
const NAME = 'apps';
const DRAWN_MS = 6000;
// One call of the face's page at the relay's one door, POST /spirit (goal/G49.25: POST /face/api is gone).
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
// A real join, a real face, a real login; answers the session, or none. The join and the face are the star part's own join and
// setFace (goal/G49.41: the face was asked every 2 s, so a card landing just after an ask cost the rest of the 2 s).
async function faceOf(N, R) {
  if (!(await join(N, R)) || !(await setFace(N, R, NAME))) return {};
  await until(function () { return appsPage(R, 'spirit.relay.faceState', {}).then(function (s) { return s.status === 200; }); }, 15000);
  const from = R.mailed.length;
  await appsPage(R, 'spirit.relay.faceLogin', { text: MAIL });
  await until(function () { return R.mailed.length > from; }, 5000);
  const token = R.mailed[from] && String(R.mailed[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await appsPage(R, 'spirit.relay.faceLogin', { text: token });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
// The names on a desktop, as it reads: icon and name line by line, the name lines only. With ready(names), read as soon as ready says
// the desktop is drawn, and the names have stood still for a second (goal/G49.41: a fixed 6 s each); still DRAWN_MS at most. Without
// it, a desktop judged for what it does NOT draw, the whole DRAWN_MS: nothing seen early proves nothing.
const linesOf = function (text) { return String(text).split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /[A-Za-z]/.test(l); }); };
async function desktop(chrome, url, ready) {
  await chrome.send('Page.navigate', { url: url });
  await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.eventStream)'); }, 20000);
  if (!ready) { await sleep(DRAWN_MS); return linesOf(await chrome.evaluate('document.body.innerText')); }
  const end = Date.now() + DRAWN_MS;
  let last = null; let since = Date.now();
  for (;;) {
    const now = linesOf(await chrome.evaluate('document.body.innerText'));
    if (JSON.stringify(now) !== JSON.stringify(last)) { last = now; since = Date.now(); }
    if (Date.now() >= end || (ready(now) && Date.now() - since >= 1000)) return now;
    await sleep(100);
  }
}
// The first tile is the home's own, and is named apart on each ("Spirit" at home, "Your home node" on a face).
const OWN = ['Spirit', 'Your home node'];
const missing = function (want, have) { return want.filter(function (n) { return OWN.indexOf(n) === -1 && have.indexOf(n) === -1; }); };
const namesNow = async function () { return String(await A.chrome.evaluate('document.body.innerText')).split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /[A-Za-z]/.test(l); }); };

// The starApps part's world, in A; its Chrome, relay and node are stopped by test.after.
const A = {};
const browsing = function () { return !!(A.chrome && A.FACE && A.F && A.F.sid); };
test.after(function () {
  const chrome = A.chrome;
  try { if (chrome && chrome.sock) chrome.sock.close(); if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) { /* scratch */ }
  try { if (A.R) A.R.stop(); } catch (e) { /* gone */ }
});

// faceHome-starApps: a star shows every app on the face (goal/G41.33, Q9).
test.run('a real node has a real face, logged in', 0.2, async function () {
  letGo(S.D);
  // THE STAR PART'S NODE, NOT A NODE OF ITS OWN (goal/G49.41, box: "where a node is truly needed, ONE node shared by its checks"):
  // the desktops below are judged against each other on this node, whatever apps the star part planted on it.
  A.N = S.N;
  A.R = await scratchFaceRelay({ members: [], faceDomain: DOMAIN });
  if (!A.N || !A.N.up || !A.R.up) return false;
  // TEXT EDITOR AND MEDIA VIEWER SWITCHED ON AT HOME, as an owner would: since goal/G43.17 they are apps of their own, not
  // intrinsic, so a fresh node shows them only once they are active.
  const on = async function (key) {
    const r = await fetch(A.N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.active', args: { key: key, active: true } }) }).then(function (x) { return x.status; }, function () { return 0; });
    return r === 200;
  };
  // An app is known by its id, its folder's path in dots (goal/G49.19): spirit.app.text, spirit.app.media.
  if (!(await on(SPIRIT.dottedPath('spirit/app/text'))) || !(await on(SPIRIT.dottedPath('spirit/app/media')))) return false;
  A.F = await faceOf(A.N, A.R);
  return !!A.F.sid || false;
}, test.limit.long, { why: 'it starts a scratch node and relay and logs in' });
test.run('the browser holds the login', 0.2, async function () {
  if (!A.F || !A.F.sid) return false;
  const where = findChrome();
  if (!where) return false;
  const chrome = await chromePage(where);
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

// THE STAR OFF, NOTHING (goal/G43.18, box v29: "A face is whole, or there is none"): the face is taken away, so its page
// draws no app of the home desktop at all.
function noApp(names) { return !!names && A.atHome && A.atHome.length > 0 && !A.atHome.some(function (n) { return OWN.indexOf(n) === -1 && names.indexOf(n) !== -1; }); }

// The star: every app the home desktop shows.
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

// An app it shows opens.
test.run('the tile of an app it shows is there to press', 0.2, async function () {
  if (!browsing()) return false;
  A.pageErrors = A.chrome.heard.length;
  A.opened = await A.chrome.evaluate('(function () { var all = Array.prototype.slice.call(document.querySelectorAll("*")); var hit = all.filter(function (e) { return e.children.length === 0 && e.textContent.trim() === "Text Editor"; })[0]; if (!hit) return false; hit.click(); return true; }())');
  return A.opened === true || false;
}, test.limit.quick);
test.run('pressing that tile throws nothing in the page', 0.2, async function () {
  if (!browsing()) return false;
  await sleep(DRAWN_MS / 2);
  const threw = A.chrome.heard.slice(A.pageErrors || 0).filter(function (m) { return m.method === 'Runtime.exceptionThrown'; });
  return (A.opened === true && !threw.length) || false;
}, test.limit.slow, { why: 'it waits 3 s for the pressed tile to draw' });

// The star off: nothing again.
test.run('the star is taken off at home', 0.2, async function () {
  if (!browsing()) return false;
  const off = await home(A.N.base, 'spirit.contact.faceable', { key: A.R.relayKey, faceable: false });
  return off.status === 200 || false;
}, test.limit.quick);
test.run('with the star off again, the face draws none of the apps of the home desktop', 0.8, async function () {
  if (!browsing()) return false;
  return noApp(await desktop(A.chrome, A.FACE)) || false;
}, test.limit.slow, { why: 'it opens the face desktop in Chrome, waits 6 s' });

// FACEABLE IS NEVER ASKED FROM A FACE, UNDER ITS NEW NAME (goal/G49.22, box v16: the contact branch in the new shape, "all
// verbs do the fucking same shit they did before"): the face's door refuses spirit.contact.faceable as it refused contact.faceable.
test.run('the face refuses spirit.contact.faceable', 0.2, function () {
  const { faceRefuses } = SPIRIT.requireScript('spirit/contact/faceHome/script.js');
  return faceRefuses({ call: 'spirit.contact.faceable', args: { key: 'k', faceable: true } }) !== '' || false;
}, test.limit.quick);
