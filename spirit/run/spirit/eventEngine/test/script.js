'use strict';

// spirit/run/spirit/eventEngine/test/script.js
// The tests of spirit/eventEngine/script.js (spec: ./script.md; goal/G43.3). Andy, the box: "no leftover timers after a stream
// closes". spirit.subscribe (event.subscribe before goal/G49.23, box v22 Part 2) runs on a real http server here, with stand-ins for what feeds it, and a real client opens
// the stream and closes it, the way a process does when its one reply has come.

const LOADER = require('../../script.js');
const http = require('http');
const path = require('path');
const { EventEmitter } = require('events');
const RUN = path.resolve(__dirname, '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { createEvents } = LOADER.requireScript('spirit/eventEngine/script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function until(fn, ms) { for (let i = 0; i < ms / 20; i++) { if (fn()) return true; await sleep(20); } return !!fn(); }

// The heartbeats alive: every setInterval made and not cleared since this suite began, whoever made it.
const timers = new Set();
const realSet = global.setInterval;
const realClear = global.clearInterval;
global.setInterval = function () { const t = realSet.apply(this, arguments); timers.add(t); return t; };
global.clearInterval = function (t) { timers.delete(t); return realClear.call(this, t); };

// What feeds event.js, each source counting the subscribers it holds.
function source() {
  const subs = new Set();
  return { subs: subs, subscribe: function (fn) { subs.add(fn); return function () { subs.delete(fn); }; } };
}
function world() {
  const jobs = { events: new EventEmitter(), listJobs: function () { return []; }, fsTreeCommands: function () { return []; } };
  const relayEvents = source(); const renames = source(); const taken = source(); const witnessed = source();
  const arrivals = { subscribe: taken.subscribe, witness: witnessed.subscribe };
  const pageStreams = new Set();
  const events = createEvents({ jobs: jobs, relayEvents: relayEvents, arrivals: arrivals, renames: renames, pageStreams: pageStreams,
    readJsonBody: function () { return Promise.resolve({}); }, bodyRefused: function () {} });
  // AS THE NODE'S DOOR HANDS IT OVER: the call's body read to its end first ({ call, args }, POST /spirit), so the
  // request is over before handleSubscribe sees it. Called straight from the request, its close still comes, and the leak
  // does not show.
  const server = http.createServer(function (req, res) {
    req.resume();
    req.on('end', function () { setTimeout(function () { events.handleSubscribe(req, res); }, 10); });
  });
  const held = function () {
    return { timers: timers.size, jobUpdated: jobs.events.listenerCount('job-updated'), jobDeleted: jobs.events.listenerCount('job-deleted'),
      relay: relayEvents.subs.size, renames: renames.subs.size, packets: taken.subs.size + witnessed.subs.size, pageStreams: pageStreams.size };
  };
  return { jobs: jobs, server: server, held: held };
}
// One stream, open once its first bytes came: what it heard, and how it closes.
function open(port, headers) {
  return new Promise(function (resolve, reject) {
    const heard = [];
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/', headers: headers || {} }, function (res) {
      res.on('data', function (c) { heard.push(String(c)); });
      res.on('error', function () { /* the close below */ });
      resolve({ heard: heard, req: req, res: res });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: {} }));
  }).then(function (s) { s.req.on('error', function () {}); return s; });
}
const nothingHeld = { timers: 0, jobUpdated: 0, jobDeleted: 0, relay: 0, renames: 0, packets: 0, pageStreams: 0 };
const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

// event.js: a stream that closed leaves nothing behind (goal/G43.3). One test.run per test (goal/G47.2).
// What the world made, for the tests after it.
const W = {};
test.after(function () {
  if (W.w) { W.w.server.closeAllConnections(); W.w.server.close(); }
  global.setInterval = realSet;
  global.clearInterval = realClear;
});

test.run('a server with spirit.subscribe on it listens', 0.2, async function () {
  const w = world();
  await new Promise(function (r) { w.server.listen(0, '127.0.0.1', r); });
  W.w = w;
  W.port = w.server.address().port;
  return !!W.port || false;
}, test.limit.quick);

// A QUIET NODE IS NEVER TAKEN FOR DEAD (goal/G47.1, box v148: "the node beats each second when it has nothing else to send, on
// the page's stream (spirit/eventEngine/script.js, every 20 s today)"). One stream open on a node with nothing to send, its bytes timed
// as they come for 4 s: no gap between two of them is longer than 1.5 s.
test.run('a quiet stream hears a beat each second, with no gap of more than 1.5 s in 4 s', 0.8, async function () {
  if (!W.port) return false;
  const times = [];
  const t0 = Date.now();
  const s = await new Promise(function (resolve, reject) {
    const req = http.request({ port: W.port, host: '127.0.0.1', method: 'POST', path: '/' }, function (res) {
      res.on('data', function () { times.push(Date.now()); });
      res.on('error', function () { /* closed below */ });
      resolve({ req: req, res: res });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: {} }));
  });
  s.req.on('error', function () {});
  await sleep(4000);
  s.req.destroy();
  const marks = [t0].concat(times).concat([t0 + 4000]);
  let worst = 0;
  for (let i = 1; i < marks.length; i++) worst = Math.max(worst, marks[i] - marks[i - 1]);
  return worst <= 1500 || false;
}, test.limit.slow, { why: 'it listens to the stream for 4 seconds' });
// an open stream holds its heartbeat and its listeners, and hears every event
test.run('with one stream open, there is one heartbeat and one listener on the jobs', 0.2, async function () {
  if (!W.port) return false;
  const w = W.w;
  W.live = await open(W.port);
  await until(function () { return w.held().timers === 1; }, 2000);
  const openHeld = w.held();
  return openHeld.timers === 1 && openHeld.jobUpdated === 1 && openHeld.pageStreams === 1 ? true
    : false;
}, test.limit.quick);
test.run('the open stream hears a job change', 0.2, async function () {
  if (!W.live) return false;
  W.w.jobs.events.emit('job-updated', { id: 'one' });
  const heardIt = await until(function () { return W.live.heard.join('').indexOf('"id":"one"') !== -1; }, 2000);
  return heardIt || false;
}, test.limit.quick);

// closed by its client, as a process closes it when its reply has come
test.run('once its client closes the stream, no heartbeat is left, and no listener on any source', 0.2, async function () {
  if (!W.live) return false;
  W.live.req.destroy();
  const gone = await until(function () { return same(W.w.held(), nothingHeld); }, 3000);
  return gone || false;
}, test.limit.quick);

// a server's stream the same (X-Spirit-Reader: server, every peerPost opens one)
test.run('a server\'s stream, while open, witnesses the packets', 0.2, async function () {
  if (!W.port) return false;
  W.reader = await open(W.port, { 'x-spirit-reader': 'server' });
  await until(function () { return W.w.held().packets === 1; }, 2000);
  return W.w.held().packets === 1 || false;
}, test.limit.quick);
test.run('once a server\'s stream is closed, nothing is left', 0.2, async function () {
  if (!W.reader) return false;
  W.reader.res.destroy();
  const readerGone = await until(function () { return same(W.w.held(), nothingHeld); }, 3000);
  return readerGone || false;
}, test.limit.quick);

// twenty opened and closed, nothing grows
test.run('after twenty streams are opened and closed, no heartbeat and no listener is left', 0.2, async function () {
  if (!W.port) return false;
  for (let i = 0; i < 20; i++) { const s = await open(W.port, { 'x-spirit-reader': 'server' }); s.req.destroy(); }
  const flat = await until(function () { return same(W.w.held(), nothingHeld); }, 5000);
  return flat || false;
}, test.limit.quick);

// one closing leaves the other open
test.run('when one of two streams closes, the other keeps its heartbeat and goes on hearing', 0.2, async function () {
  if (!W.port) return false;
  const w = W.w;
  const a = await open(W.port); const b = await open(W.port);
  await until(function () { return w.held().timers === 2; }, 2000);
  a.req.destroy();
  await until(function () { return w.held().timers === 1; }, 3000);
  w.jobs.events.emit('job-updated', { id: 'two' });
  const bHeard = await until(function () { return b.heard.join('').indexOf('"id":"two"') !== -1; }, 2000);
  const held = w.held();
  b.req.destroy();
  return held.timers === 1 && bHeard ? true : false;
}, test.limit.quick);

// A PAGE'S CONNECT REACHES EVERY APP SERVER (goal/G47.5, part 2; Andy: "the node forwards a loopback connect to the as server as
// a normal request, so that spirit/server/app/script.js knows a loopback client connected", "the connect to all app servers doesn't
// need a loopback mark, it will reach the app server with the local node's ID", "47.5 WILL NOT HAVE ANY APP-SPECIFIC SHIT IN
// IT.", "Go on 47.5 fix, part two"). On a scratch node of lab's: a planted app server whose bootstrap writes down every
// subscriber that is its own node; a page opens the node's event stream, and that subscriber is written down.
const LABH = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const fs = require('fs');
const SELFSUB = 'zzselfsub';
const N = {};
test.after(async function () {
  try { if (N.child) N.child.kill(); } catch (e) { /* gone */ }
  await sleep(500);
  try { if (N.s) LABH.freeTree(N.s); } catch (e) { /* scratch */ }
});
function selfSubTree() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  const dir = path.join(run, 'spirit', 'app', SELFSUB);
  // An app server of the one format (goal/G49.38): its manifest.json, its interface script.js, its client and its server/script.js.
  fs.mkdirSync(path.join(dir, 'server'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: SELFSUB, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'server', 'script.js'), [
    "'use strict';",
    "require('../../../script.js');", // the loader is spirit/script.js (goal/G49.23; spirit.js is gone)
    "const fs = require('fs');",
    "const path = require('path');",
    "const SEEN = path.join(__dirname, '..', '..', '..', 'state', 'app', '" + SELFSUB + "', 'seen.json');",
    "spirit.requireScript('spirit/server/app/script.js').serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } }, {",
    "  publisher: { branch: '" + SELFSUB + "', waitMs: 5000, bootstrap: function (key) {",
    "    if (spirit.nodeFacts && key && key === spirit.nodeFacts.key) { try { fs.appendFileSync(SEEN, 'self\\n'); } catch (e) { /* judged by its absence */ } }",
    "    return [];",
    "  } },",
    "});",
  ].join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'script.js'), 'module.exports = { verbs: { ping: {} } };\n');
  // Its state folder by spirit.statePath (goal/G49.17): spirit/state/app/<name>/, where active switches its server on.
  const state = path.join(run, ...LOADER.statePath('spirit/app/' + SELFSUB).split('/'));
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  return { root: root, run: run, seen: path.join(state, 'seen.json') };
}
const nodePost = function (call, args) {
  return fetch(N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.status; }, function () { return 0; });
};
const selfSubs = function () { try { return fs.readFileSync(N.s.seen, 'utf8').split('\n').filter(Boolean).length; } catch (e) { return 0; } };
test.run('a page\'s connect to the node\'s event stream reaches each app server as a subscribe under the node\'s own key', 0.2, async function () {
  N.s = selfSubTree();
  const port = await LABH.freePort();
  N.child = LABH.startNodeOn(N.s.run, port);
  N.base = 'http://127.0.0.1:' + port;
  const up = await LABH.until(function () { return nodePost(LOADER.dottedPath('spirit/app/' + SELFSUB) + '.ping', {}).then(function (s) { return s === 200; }); }, 60000);
  if (!up) return false;
  const before = selfSubs();
  const page = await new Promise(function (resolve) {
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/spirit', headers: { 'content-type': 'application/json' } }, function (res) {
      res.on('data', function () {}); res.on('error', function () {}); resolve(req);
    });
    req.on('error', function () { resolve(null); });
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: {} }));
  });
  if (!page) return false;
  page.on('error', function () {});
  const reached = await until(function () { return selfSubs() > before; }, 8000);
  page.destroy();
  return reached || false;
}, test.limit.slow, { why: 'it starts a node and waits for its subscribe' });

// ── A STREAM NAMES THE BRANCHES IT WANTS (goal/G49.52, box v17, SUBSCRIBE; Andy: "an element ... only requires bundle branch, why
// would it not only subscribe to what it requires"; "a job-ID is its spirit-path and NOTHING ELSE") ── subscribe's request lists the
// branches wanted, and the stream delivers only their job events: a job-updated or job-deleted belongs to the branch its job id, a
// spirit path, names. The kinds that name no branch (relay-event, packet, contact.rename, the beat, the opening snapshot) every stream
// hears. A stream that names none hears all, as it does today. The call's arguments come to the engine as the node's door reads them,
// through the readJsonBody it is given: this world's reads the body its stream was opened with.
function branchWorld() {
  const jobs = { events: new EventEmitter(), listJobs: function () { return []; }, fsTreeCommands: function () { return []; } };
  const relayEvents = source(); const renames = source(); const taken = source(); const witnessed = source();
  const events = createEvents({ jobs: jobs, relayEvents: relayEvents, arrivals: { subscribe: taken.subscribe, witness: witnessed.subscribe }, renames: renames,
    pageStreams: new Set(), readJsonBody: function (req) { return Promise.resolve(req.zzArgs || {}); }, bodyRefused: function () {} });
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () { try { req.zzArgs = JSON.parse(body).args; } catch (e) { req.zzArgs = {}; } events.handleSubscribe(req, res); });
  });
  return { jobs: jobs, relayEvents: relayEvents, server: server };
}
function openWith(port, args) {
  return new Promise(function (resolve, reject) {
    const heard = [];
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/' }, function (res) {
      res.on('data', function (c) { heard.push(String(c)); });
      res.on('error', function () { /* the close */ });
      resolve({ heard: heard, req: req, res: res });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: args }));
  }).then(function (s) { s.req.on('error', function () {}); return s; });
}
const B = {};
test.after(function () { if (B.w) { B.w.server.closeAllConnections(); B.w.server.close(); } });
const heardOf = function (s, id) { return s.heard.join('').indexOf('"id":"' + id + '"') !== -1; };
test.run('a stream naming the branch spirit.app.agent hears the jobs under that path and not the jobs of another branch', 0.2, async function () {
  const w = branchWorld();
  await new Promise(function (r) { w.server.listen(0, '127.0.0.1', r); });
  B.w = w;
  B.port = w.server.address().port;
  B.agent = await openWith(B.port, { branches: ['spirit.app.agent'] });
  await sleep(150);
  w.jobs.events.emit('job-updated', { id: 'spirit.app.agent' });
  w.jobs.events.emit('job-updated', { id: 'spirit.app.agent.job' });
  w.jobs.events.emit('job-updated', { id: 'spirit.app.desk' });
  w.jobs.events.emit('job-deleted', { id: 'spirit.app.desk.zz' });
  await until(function () { return heardOf(B.agent, 'spirit.app.agent.job'); }, 2000);
  await sleep(200);
  return (heardOf(B.agent, 'spirit.app.agent') && heardOf(B.agent, 'spirit.app.agent.job') && !heardOf(B.agent, 'spirit.app.desk') && !heardOf(B.agent, 'spirit.app.desk.zz')) || false;
}, test.limit.quick);
test.run('a branch is a whole path: spirit.app.agent does not hear spirit.app.agentic', 0.2, async function () {
  if (!B.agent) return false;
  B.w.jobs.events.emit('job-updated', { id: 'spirit.app.agentic' });
  await sleep(300);
  return !heardOf(B.agent, 'spirit.app.agentic') || false;
}, test.limit.quick);
test.run('the kinds that name no branch, a relay event, are heard by a stream that named a branch', 0.2, async function () {
  if (!B.agent) return false;
  B.w.relayEvents.subs.forEach(function (fn) { fn({ id: 'zzrelay' }); });
  const heard = await until(function () { return heardOf(B.agent, 'zzrelay'); }, 2000);
  return heard || false;
}, test.limit.quick);
test.run('a stream that names no branch hears every job as before', 0.2, async function () {
  if (!B.port) return false;
  B.all = await openWith(B.port, {});
  await sleep(150);
  B.w.jobs.events.emit('job-updated', { id: 'spirit.app.desk' });
  const heard = await until(function () { return heardOf(B.all, 'spirit.app.desk'); }, 2000);
  return heard || false;
}, test.limit.quick);
test.run('a stream naming two branches hears the jobs of both', 0.2, async function () {
  if (!B.port) return false;
  const two = await openWith(B.port, { branches: ['spirit.app.agent', 'spirit.app.desk'] });
  await sleep(150);
  B.w.jobs.events.emit('job-updated', { id: 'spirit.app.agent.one' });
  B.w.jobs.events.emit('job-updated', { id: 'spirit.app.desk.two' });
  B.w.jobs.events.emit('job-updated', { id: 'spirit.app.chat.three' });
  await until(function () { return heardOf(two, 'spirit.app.desk.two'); }, 2000);
  await sleep(200);
  two.req.destroy();
  return (heardOf(two, 'spirit.app.agent.one') && heardOf(two, 'spirit.app.desk.two') && !heardOf(two, 'spirit.app.chat.three')) || false;
}, test.limit.quick);

// ── subscribe.add ADDS A BRANCH TO A STREAM BY ITS ID (goal/G49.52, box v18, SUBSCRIBE; cw: "the snapshot carries the stream id,
// subscribe.add {stream, branch} -> {branches}, an id no open stream holds is refused not found and changes nothing ... no caller key,
// two pages of one owner each hold their own stream") ── The id is in the stream's first event, the snapshot, as "stream". Its handler is
// handleSubscribeAdd(req, res), as handleSubscribe and handlePublish are; it answers {branches}, the list the stream now holds.
function addWorld() {
  const jobs = { events: new EventEmitter(), listJobs: function () { return []; }, fsTreeCommands: function () { return []; } };
  const relayEvents = source(); const renames = source(); const taken = source(); const witnessed = source();
  const events = createEvents({ jobs: jobs, relayEvents: relayEvents, arrivals: { subscribe: taken.subscribe, witness: witnessed.subscribe }, renames: renames,
    pageStreams: new Set(), readJsonBody: function (req) { return Promise.resolve(req.zzArgs || {}); }, bodyRefused: function () {} });
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let call = ''; try { const j = JSON.parse(body); call = j.call; req.zzArgs = j.args; } catch (e) { req.zzArgs = {}; }
      if (call === 'spirit.subscribe.add') { if (typeof events.handleSubscribeAdd === 'function') events.handleSubscribeAdd(req, res); else { res.writeHead(500); res.end('no handleSubscribeAdd'); } } else events.handleSubscribe(req, res);
    });
  });
  return { jobs: jobs, server: server };
}
function callAs(port, caller, call, args) {
  return new Promise(function (resolve) {
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/', headers: { 'x-test-caller': caller } }, function (res) {
      let text = '';
      res.on('data', function (c) { text += c; });
      res.on('end', function () { let b = null; try { b = JSON.parse(text); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
      res.on('error', function () { resolve({ status: 0, body: null }); });
    });
    req.on('error', function () { resolve({ status: 0, body: null }); });
    req.end(JSON.stringify({ call: call, args: args }));
  });
}
function openAs(port, caller, args) {
  return new Promise(function (resolve, reject) {
    const heard = [];
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/', headers: { 'x-test-caller': caller } }, function (res) {
      res.on('data', function (c) { heard.push(String(c)); });
      res.on('error', function () { /* the close */ });
      resolve({ heard: heard, req: req, res: res, status: res.statusCode });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: args }));
  }).then(function (s) { s.req.on('error', function () {}); return s; });
}
const A = {};
// The stream id a stream's snapshot carries: "stream" in the first event's data.
const streamOf = function (s) { const m = /"stream"\s*:\s*"([^"]+)"/.exec(s.heard.join('')); return m ? m[1] : ''; };
test.after(function () { if (A.w) { A.w.server.closeAllConnections(); A.w.server.close(); } });
test.run('a stream\'s snapshot carries a stream id', 0.2, async function () {
  const w = addWorld();
  await new Promise(function (r) { w.server.listen(0, '127.0.0.1', r); });
  A.w = w; A.port = w.server.address().port;
  A.k = await openAs(A.port, 'keyK', { branches: ['spirit.app.agent'] });
  await sleep(250);
  A.id = streamOf(A.k);
  return A.id !== '' || false;
}, test.limit.quick);
test.run('subscribe.add {stream, branch} adds the branch, answers {branches}, and that stream then hears it', 0.2, async function () {
  if (!A.id) return false;
  A.w.jobs.events.emit('job-updated', { id: 'spirit.app.desk.before' });
  await sleep(250);
  const added = await callAs(A.port, 'keyK', 'spirit.subscribe.add', { stream: A.id, branch: 'spirit.app.desk' });
  A.w.jobs.events.emit('job-updated', { id: 'spirit.app.desk.after' });
  const heard = await until(function () { return heardOf(A.k, 'spirit.app.desk.after'); }, 2000);
  return (added.status === 200 && !!added.body && JSON.stringify(added.body.branches) === JSON.stringify(['spirit.app.agent', 'spirit.app.desk']) && heard && !heardOf(A.k, 'spirit.app.desk.before')) || false;
}, test.limit.quick);
test.run('subscribe.add of a branch the stream holds already answers the same list, once', 0.2, async function () {
  if (!A.id) return false;
  const again = await callAs(A.port, 'keyK', 'spirit.subscribe.add', { stream: A.id, branch: 'spirit.app.desk' });
  return (again.status === 200 && !!again.body && JSON.stringify(again.body.branches) === JSON.stringify(['spirit.app.agent', 'spirit.app.desk'])) || false;
}, test.limit.quick);
test.run('subscribe.add of a stream id no open stream holds is refused not found, and changes no stream', 0.2, async function () {
  if (!A.id) return false;
  const stray = await callAs(A.port, 'keyK', 'spirit.subscribe.add', { stream: 'no-such-stream', branch: 'spirit.app.chat' });
  A.w.jobs.events.emit('job-updated', { id: 'spirit.app.chat.x' });
  await sleep(300);
  return (stray.status === 404 && !heardOf(A.k, 'spirit.app.chat.x')) || false;
}, test.limit.quick);
test.run('one caller may hold two streams: each has its own id, and adding to one leaves the other as it was', 0.2, async function () {
  if (!A.id) return false;
  const second = await openAs(A.port, 'keyK', { branches: ['spirit.app.agent'] });
  await sleep(250);
  const id2 = streamOf(second);
  const added = await callAs(A.port, 'keyK', 'spirit.subscribe.add', { stream: id2, branch: 'spirit.app.chat' });
  A.w.jobs.events.emit('job-updated', { id: 'spirit.app.chat.y' });
  const heard = await until(function () { return heardOf(second, 'spirit.app.chat.y'); }, 2000);
  await sleep(200);
  const other = heardOf(A.k, 'spirit.app.chat.y');
  second.req.destroy();
  return (second.status === 200 && id2 !== '' && id2 !== A.id && added.status === 200 && heard && !other) || false;
}, test.limit.quick);
test.run('once a stream is closed, its id is refused not found', 0.2, async function () {
  if (!A.id) return false;
  A.k.req.destroy();
  await sleep(300);
  const late = await callAs(A.port, 'keyK', 'spirit.subscribe.add', { stream: A.id, branch: 'spirit.app.chat' });
  return late.status === 404 || false;
}, test.limit.quick);
