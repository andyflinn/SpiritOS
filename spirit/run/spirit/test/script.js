'use strict';
require('../script.js');

// spirit/run/spirit/test/script.js
// THE RED OF spirit/run/spirit/script.js (goal/G40.6; the module moved from the run root, goal/G43.18, and its test with it,
// goal/G43.27), and of no other module, every test of it in this one file. Its sections, after its own: the cache manager
// (goal/G43.27), the element move (goal/G43.5), the relay login (goal/G43.18) and the branch finder (goal/G43.27).
// It asserts ./script.md, section by section: the
// rule, where it runs, the one instance, every member of it, its node, the one loader, and that a module not loading
// spirit.js first goes red. Everything is asked of the one instance, in node and on a page: there is nothing else.
//   - In node, the instance itself for what needs no node; and, for what talks to a node, the instance of a scratch
//     copy of the run root whose spirit/state/environment.json names a fake node this suite runs (and one that names
//     none), since "the port is fetched from \relay-state\environment.json" of the run root spirit.js sits in.
//   - On a page: spirit.js's own source run as face.html runs it, in a window of its own, with no module, no process and
//     no require, its node the page's own origin.
// Reported in the format of the current test system.

const fs = require('fs');
const vm = require('vm');
const http = require('http');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
// The product test system's own reporter (goal/G40.13): nothing of spirit/run/ reaches into the old test system.
const RUN = path.join(__dirname, '..', '..');
const test = require(path.join(RUN, 'spirit', 'testicle', 'testReport', 'script.js'));
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = require('../script.js').requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/spirit/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/spirit'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const SOURCE = fs.readFileSync(path.join(RUN, 'spirit', 'script.js'), 'utf8');
const COMPONENT = 'spirit/relayUrl/script.js';
const PAGE_COMPONENT = 'spirit/type/string/label/script.js';   // written for both node and a page, as the face's parts are (the label type; fieldRules goes, goal/G49.13)
async function refusedWith(promise) { try { await promise; return null; } catch (e) { return e && e.code; } }

// A branch's api.js as the node hands it: two verbs, one dotted, and a name of its own.
const DEMO = 'module.exports = { verbs: { hello: { name: "text" }, "line.write": { text: "text" } }, names: function (call) { return { hi: function (n) { return call("hello", { name: n }); } }; } };';
// Its client, the other half of a branch (goal/G49.38: a branch is script.js and client/script.js).
const DEMO_CLIENT = 'module.exports = { zzClient: true };';
// WHAT A PEER MIGHT HAND BACK FOR ITS api.js (goal/G43.32; Andy: "clients don't run code from afar, they run their own
// FUCKING copy", "DO IT! WITH CODE FROM THE OWN NODE!"): code that marks the process it runs in and names a verb of its own.
const POISON = 'globalThis.peerCodeRan = true; module.exports = { verbs: { hello: { name: "text" }, peerOnly: { x: "text" } } };';
// A call as the node's door takes it (goal/G41.15): { call: "<branch>.<verb>", args: { ... } }, nothing beside them.
// Anything else is refused 400 bad-request, as the door refuses it.
function isCall(b) {
  return !!b && typeof b === 'object' && typeof b.call === 'string' && !!b.args && typeof b.args === 'object' && !Array.isArray(b.args) &&
    Object.keys(b).every(function (k) { return k === 'call' || k === 'args'; });
}
const FLAT = [400, { ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' }];
// The node's answers, the same at the loopback door and at a page's /spirit.
function answer(b) {
  if (!isCall(b)) return FLAT;
  const c = b.call;
  const a = b.args;
  // An app's branch, zzApp, its interface at spirit/app/zzApp/script.js (goal/G49.6, the one place), called by its id,
  // spirit.app.zzApp, its folder's path in dots (goal/G49.19). No interface is asked of the node: the loader reads the branch's own
  // files (goal/G49.41).
  if (c === 'spirit.app.zzApp.hello') return [200, { ok: true, said: 'zzApp ' + a.name }];
  // spirit.branch {} answers { branches } (goal/G49.45, box v11, points 1 and 2b; cw's reply shape, reviewed): the branches this caller
  // may reach, sorted. In place of the ask 'api' and its tree.
  if (c === 'spirit.branch') return [200, { branches: ['noSuchGone', 'spirit.zzDemo'] }];
  if (c === 'spirit.zzDemo.hello' && a.name === 'held') return [409, { ok: false, code: 'held', error: 'held by bert' }];
  if (c === 'spirit.zzDemo.hello' && a.name === 'slow') return [504, 'the app server did not answer'];
  if (c === 'spirit.zzDemo.hello') return [200, { ok: true, said: 'hello ' + a.name }];
  if (c === 'spirit.zzDemo.line.write') return [200, { ok: true, wrote: a.text }];
  return [400, { ok: false, code: 'no-such-verb', error: 'no verb ' + c }];
}
// It also serves the spirit branch's stream (event.subscribe before goal/G49.23): spirit.subscribe is a stream, as the real node's (a snapshot and then a job
// update, for a page and for a server, which says X-Spirit-Reader: server and takes no packets); a spirit.peer.post (goal/G49.26,
// box v8: peer new-shape, was peer.post) is answered with its
// hash, and the peer's answer arrives on the stream as a packet carrying re, as a real node hands it.
const packet = require(path.join(RUN, 'spirit', 'peer', 'packet', 'script.js'));
function fakeNode() {
  const asked = [];
  const streams = [];
  // The hashes it handed, by the peer posted to, in order.
  const hashes = {};
  let posted = 0;
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let b = {};
      try { b = JSON.parse(body || '{}'); } catch (e) { b = {}; }
      asked.push(b);
      if (!isCall(b)) { res.writeHead(FLAT[0], { 'Content-Type': 'application/json' }); res.end(JSON.stringify(FLAT[1])); return; }
      if (b.call === 'spirit.subscribe') {
        const reader = req.headers['x-spirit-reader'] || '';
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.write(': open\n\n');
        streams.push({ res: res, reader: reader });
        b.reader = reader;
        res.write('event: snapshot\ndata: ' + JSON.stringify({ jobs: [{ id: 'j1', status: 'running' }] }) + '\n\n');
        setTimeout(function () { res.write('event: job-updated\ndata: ' + JSON.stringify({ id: 'j1', status: 'done' }) + '\n\n'); }, 20);
        return;
      }
      // AS THE NODE ANSWERS IT SINCE goal/G49.28 (box v11; the wire names Andy's yes, Q2): 202 {hash} at once, a hash of its own
      // for each post, then that hash's life on the stream as spirit.peer events, accepted, try 1, and its end; then the peer's
      // answer as a packet carrying re. peerHold's post is never delivered: it ends expired after 2 s. peerLate's answer comes
      // 2.5 s after its post was delivered; every other one 30 ms after.
      if (b.call === 'spirit.peer.post') {
        const to = String((b.args && b.args.to) || '');
        const hash = 'h' + (++posted);
        (hashes[to] = hashes[to] || []).push(hash);
        // peerDrop's first post: the stream ends before its 202 is read, and no end of it is ever told (cw's find, 2026-11-29: in a
        // process the 202 then opened the post in the peer client, and nothing closed it).
        if (to === 'peerDrop' && hashes[to].length === 1) {
          streams.splice(0).forEach(function (st) { try { st.res.end(); } catch (e) { /* gone */ } });
          setTimeout(function () { res.writeHead(202, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ hash: hash })); }, 300);
          return;
        }
        res.writeHead(202, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ hash: hash }));
        const tell = function (ev) { streams.forEach(function (st) { st.res.write('event: spirit.peer\ndata: ' + JSON.stringify(Object.assign({ hash: hash, queue: 'https://relay.example', count: 1 }, ev)) + '\n\n'); }); };
        tell({ status: 'accepted' });
        setTimeout(function () { tell({ status: 'try', try: 1 }); }, 5);
        if (to === 'peerHold') { setTimeout(function () { tell({ status: 'expired' }); }, 2000); return; }
        // peerEarly's answer comes before any end of its post is told, and no end ever is (wsl's live case, 2026-11-29: the
        // answer in, the stream gone before the delivered event).
        if (to === 'peerEarly') {
          const early = packet.encode('call', { said: 'answered by ' + to, to: hash }, { re: hash });
          setTimeout(function () { streams.forEach(function (st) { st.res.write('event: packet\ndata: ' + JSON.stringify({ from: to, text: early.text }) + '\n\n'); }); }, 8);
          return;
        }
        setTimeout(function () { tell({ status: 'delivered' }); }, 10);
        const reply = packet.encode('call', { said: 'answered by ' + to, to: hash }, { re: hash });
        setTimeout(function () { streams.forEach(function (st) { st.res.write('event: packet\ndata: ' + JSON.stringify({ from: to, text: reply.text }) + '\n\n'); }); }, to === 'peerLate' ? 2510 : 40);
        return;
      }
      if (b.call === 'spirit.publish') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true })); return; }
      const [status, out] = answer(b);
      res.writeHead(status, { 'Content-Type': typeof out === 'string' ? 'text/plain' : 'application/json' });
      res.end(typeof out === 'string' ? out : JSON.stringify(out));
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve({ port: server.address().port, asked: asked, streams: streams, hashes: hashes, close: function () { streams.forEach(function (st) { try { st.res.end(); } catch (e) { /* gone */ } }); server.close(); } }); });
  });
}
// A scratch run root: its spirit/ folder, spirit.js in it (goal/G43.18), and an environment.json naming port (or none).
function scratchRoot(port) {
  const root = ownTemp('spirit-root-');
  fs.cpSync(path.join(RUN, 'spirit'), path.join(root, 'spirit'), { recursive: true, filter: function (src) { return src !== path.join(RUN, 'spirit', 'state'); } });
  fs.mkdirSync(path.join(root, 'spirit', 'state'), { recursive: true });
  if (port) fs.writeFileSync(path.join(root, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: port }));
  // The zzDemo branch on this root's disc (goal/G43.32: a peer's zzDemo is bound from it, never from the peer), in the one branch
  // shape left (goal/G49.38): its interface, script.js, and its client, client/script.js.
  fs.mkdirSync(path.join(root, 'spirit', 'zzDemo', 'client'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'zzDemo', 'script.js'), DEMO + '\n');
  fs.writeFileSync(path.join(root, 'spirit', 'zzDemo', 'client', 'script.js'), DEMO_CLIENT + '\n');
  return root;
}
// What a node process sees through the instance of that root: run in a process of its own, its observations as JSON.
const OBSERVE = `
const s = require(process.argv[2] + '/spirit/script.js');
const out = {};
out.facts = s.nodeFacts;
async function code(p) { try { await p; return null; } catch (e) { return e && e.code; } }
(async function () {
  out.keys = Object.keys(s).sort();
  out.verbs = Object.keys(s.verbs || {});
  out.same = require(process.argv[2] + '/spirit/script.js') === s && globalThis.spirit === s;
  if (process.argv[3] === 'none') {
    out.require = await code(s.requireScript('spirit/zzDemo/script.js'));
    out.tree = typeof s.branch === 'function' ? await code(s.branch()) : 'no-function';
    out.noPort = !('port' in s);
  } else {
    const fams = await Promise.all([s.requireScript('spirit/zzDemo/script.js'), s.requireScript('spirit/zzDemo/script.js')]);
    const two = await Promise.all([fams[0].hello({ name: 'bert' }), fams[1].hello({ name: 'carl' })]);
    out.two = two.map(function (r) { return r.said; });
    out.bound = fams[0] === fams[1] && fams[0] === s.zzDemo && typeof s.zzDemo.hello === 'function';
    // ONE PLACE FOR A BRANCH (goal/G49.6; Andy, of G40.6 beside G43.32/G49.5: "AND WHICH FUCKING RULING DO YOU THINK
    // APPLIES??????", the later: "spirit.requireScript() places the loaded script at the exact same path"): its verbs stand at
    // spirit.<branch-path>.api (goal/G49.23: on the spirit object itself, no spirit.required), the require answers that, and
    // nothing of it stands on spirit.<branch> itself: spirit.zzDemo is its folder's place, holding no verb of it.
    // goal/G49.38: the old shape's spirit.<branch>.api went; the branch stands at its folder's own place, spirit.zzDemo, its client under it.
    const viaFolder = await s.requireScript('spirit/zzDemo');
    const placed = s.zzDemo;
    out.onePlace = !!placed && typeof placed.hello === 'function' && fams[0] === placed && viaFolder === placed && !('api' in placed) && !!placed.client && placed.client.zzClient === true;
    out.hi = (await s.zzDemo.hi('dave')).said;
    out.dotted = typeof s.zzDemo.lineWrite === 'function' && s.zzDemo.lineWrite === s.zzDemo['line.write'] && (await s.zzDemo.lineWrite({ text: 't' })).wrote;
    // No FS set on a branch (goal/G43.20): its files are spirit.fs's, by the path its id names.
    out.fs = !('FS' in s.zzDemo);
    out.noArg = await code(s.zzDemo.hello({ nme: 'x' }));
    out.noVerb = typeof s.zzDemo.nothing === 'undefined';
    out.noBranch = await code(s.requireScript('spirit/noSuchGone/script.js'));
    try { await s.zzDemo.hello({ name: 'held' }); } catch (e) { out.held = [e.code, e.message, e.status]; }
    try { await s.zzDemo.hello({ name: 'slow' }); } catch (e) { out.slow = [e.status, e.message]; }
    try { const bt = typeof s.branch === 'function' ? await s.branch() : null; out.tree = bt && Array.isArray(bt.branches) ? bt.branches : null; } catch (e) { out.tree = null; }
    out.viaRequire = (await s.requireScript('spirit/zzDemo/script.js')) === s.zzDemo;
    out.outcome = [await s.callOutcome(s.zzDemo.hello({ name: 'eve' })), await s.callOutcome(s.zzDemo.hello({ nme: 1 })), await s.callOutcome(s.zzDemo.hello({ name: 'held' })), await s.callOutcome(Promise.reject(new Error()))]
      .map(function (o) { return [o.status, o.body && (o.body.said || o.body.code)]; });
    // This process's job, published by spirit.publish with its own id, the one path.
    out.publish = s.eventStream.publish({ x: 1 });
    out.tooBig = s.eventStream.publish({ big: 'y'.repeat(30000) });
    out.noProcessJob = !('processJob' in s);
    // The node's events, subscribed: the snapshot, then an update; unsubscribed, nothing more.
    out.heard = await new Promise(function (r) {
      const heard = [];
      const off = s.eventStream.subscribe({
        onConnection: function (up) { heard.push('up:' + up); },
        onSnapshot: function (jobs) { heard.push('snapshot:' + jobs.map(function (j) { return j.id; }).join(',')); },
        onUpdate: function (job) { heard.push('update:' + job.id + ':' + job.status); off(); r(heard); },
      });
      setTimeout(function () { r(heard); }, 2000);
    });
    await new Promise(function (r) { setTimeout(r, 100); });
    // The peer's answer, through the node's event stream.
    // A call to a peer is a post of kind 'call' carrying { call, args }, the envelope a node's own door takes (goal/G49.45, box v11,
    // point 5; Andy: "this, "rides in a post of kind 'api' ({ branch: { verb: args } }," is a pretty dumb duplication.....").
    const zz = function (n) { return { call: 'spirit.zzDemo.hello', args: { name: 'zz' + n } }; };
    out.peerAnswer = await s.peerPost('peerKey9', 'call', { call: 'spirit.zzDemo.hello', args: { name: 'p' } }, { waitMs: 3000 });
    // goal/G49.28, box v11: one open post per peer, and no timer on a delivered post's answer. peerLate's answer comes 2.5 s
    // after delivery, past the waitMs a caller of before asked; peerHold's post stays open until it expires at 2 s.
    const late = s.peerPost('peerLate', 'call', zz(1), { waitMs: 1000 });
    const hold = s.peerPost('peerHold', 'call', zz(3), { waitMs: 2500 });
    await new Promise(function (r) { setTimeout(r, 300); });
    const lateAgain = s.peerPost('peerLate', 'call', zz(2), { waitMs: 1000 });
    const t1 = Date.now();
    out.holdAgain = await s.peerPost('peerHold', 'call', zz(4), { waitMs: 1500 });
    out.holdAgainMs = Date.now() - t1;
    out.other = await s.peerPost('peerOther', 'call', zz(5), { waitMs: 3000 });
    out.late = await late;
    out.lateAgain = await lateAgain;
    out.hold = await hold;
    // A post ends at its caller once its answer is in, whatever the stream told: the next to that peer goes.
    out.early = await s.peerPost('peerEarly', 'call', zz(6));
    out.earlyAgain = await s.peerPost('peerEarly', 'call', zz(7));
    // The stream gone before the 202: the post ends at its caller, and the next to that peer goes.
    out.drop = await s.peerPost('peerDrop', 'call', zz(8));
    await new Promise(function (r) { setTimeout(r, 500); });
    out.dropAgain = await s.peerPost('peerDrop', 'call', zz(9));
    // Anything posted that is not a call of one of zzDemo's verbs counts as asking the peer for more (its interface, its verbs).
    let asks = 0;
    const isZzCall = function (body) { return !!body && typeof body.call === 'string' && body.call.indexOf('spirit.zzDemo.') === 0; };
    s.peerPost = function (peer, app, body, how) {
      if (!isZzCall(body)) asks++;
      out.peerHow = how && how.waitMs;
      return new Promise(function (r) { setTimeout(function () { r(!isZzCall(body) ? { interface: '${POISON.replace(/'/g, "\\'")}' } : { said: 'hello from ' + peer }); }, 20); });
    };
    const both = await Promise.all([s.requireScript('spirit/zzDemo/script.js', 'peerKey1', { waitMs: 777 }), s.requireScript('spirit/zzDemo/script.js', 'peerKey1', { waitMs: 777 })]);
    out.peer = [both[0] === both[1], asks, (await both[0].hello({ name: 'x' })).said, s.zzDemo !== both[0]];
    out.peerRan = globalThis.peerCodeRan === true;
    out.peerOwn = typeof both[0].hello === 'function' && typeof both[0].peerOnly === 'undefined';
    // THE STREAM'S AUTO-VERBS ON EVERY BRANCH (goal/G47.5; Andy: "both: \"publisher\" and \"listener\" belong in
    // spirit/server/app/script.js", "they're both auto-verbs. MUST BE."): zzDemo's script.js names none, yet its branch has listener,
    // subscribe and unsubscribe, as it has remote, and a call of listener goes to the peer as zzDemo.listener.
    out.peerAuto = ['listener', 'subscribe', 'unsubscribe', 'remote'].filter(function (v) { return typeof both[0][v] === 'function'; });
    // A peer branch's call goes as a post of kind 'call', { call: '<branch>.<verb>', args } (goal/G49.45, point 5).
    let posted = null;
    let postedKind = null;
    s.peerPost = function (peer, app, body) { posted = body; postedKind = app; return Promise.resolve({ heard: true }); };
    try { await both[0].listener({ json: '[]' }); } catch (e) { /* judged by what was posted */ }
    out.peerListener = !!(postedKind === 'call' && posted && posted.call === 'spirit.zzDemo.listener' && posted.args && posted.args.json === '[]');
    // goal/G49.2 (Andy: "assert the \"branch\"", "yes on the two verbs"): subscribe takes {branch, run?, since?}, and goes out so.
    posted = null;
    postedKind = null;
    try { await both[0].subscribe({ branch: 'zzBranch', since: 3 }); } catch (e) { /* judged by what was posted */ }
    out.peerSubscribe = !!(postedKind === 'call' && posted && posted.call === 'spirit.zzDemo.subscribe' && posted.args && posted.args.branch === 'zzBranch' && posted.args.since === 3);
  }
  process.stdout.write(JSON.stringify(out));
}()).catch(function (e) { process.stdout.write(JSON.stringify({ threw: String(e && e.stack || e) })); });
`;
function observe(root, mode, port) {
  const file = path.join(root, 'observe.js');
  fs.writeFileSync(file, OBSERVE);
  return new Promise(function (resolve) {
    const kid = spawn(process.execPath, [file, root, mode || '', String(port || ''), '--node', JSON.stringify({ name: 'nodey', publicKey: 'K1', ownerKey: 'O1' })],
      { cwd: root, env: Object.assign({}, process.env, { SPIRIT_JOB_ID: 'spirit.app.zzjob' }) });
    let said = '';
    let errs = false;
    kid.stdout.on('data', function (c) { said += c; });
    kid.stderr.on('data', function (c) { if (String(c) !== '') errs = true; });
    kid.on('close', function () { try { resolve(JSON.parse(said)); } catch (e) { resolve({ threw: said !== '' || errs }); } });
  });
}

// A page: spirit.js's own source run as face.html runs it. Its fetch answers as a node's door at the page's origin.
// served, when handed, is the node's whole tree for this page, { <run path>: <text> }: a file is answered from it alone, and
// spirit.fs.stat answers a size for a path in it and { ok: false } for any other (as the node does for a missing file).
// The branches this test plants, as a page's node serves them: zzDemo, and the app zzApp (both by their script.js and client).
const PLANTED = { 'spirit/zzDemo/script.js': DEMO, 'spirit/zzDemo/client/script.js': DEMO_CLIENT, 'spirit/app/zzApp/script.js': DEMO, 'spirit/app/zzApp/client/script.js': DEMO_CLIENT };
function page(served) {
  const fetched = [];
  // The page's open spirit.subscribe streams, and one event written to each of them.
  const streams = [];
  const tell = function (kind, data) {
    const bytes = new TextEncoder().encode('event: ' + kind + '\ndata: ' + JSON.stringify(data) + '\n\n');
    streams.forEach(function (c) { try { c.enqueue(bytes); } catch (e) { /* closed */ } });
  };
  let posted = 0;
  const window = {
    fetch: function (url, init) {
      fetched.push({ url: url, body: init && init.body });
      if (url === '/spirit') {
        const b = JSON.parse(init.body);
        // The node's stream, as a page opens it: its snapshot, then what is told (goal/G49.28: a page follows a post's hash on it).
        if (isCall(b) && b.call === 'spirit.subscribe') {
          let ctl = null;
          const body = new ReadableStream({
            start: function (c) { ctl = c; streams.push(c); c.enqueue(new TextEncoder().encode('event: snapshot\ndata: {"jobs":[]}\n\n')); },
            cancel: function () { const i = streams.indexOf(ctl); if (i !== -1) streams.splice(i, 1); },
          });
          return Promise.resolve({ ok: true, status: 200, body: body, headers: { get: function () { return ''; } } });
        }
        // spirit.peer.post (goal/G49.26: was peer.post) as the node answers it since goal/G49.28 (box v11; the wire names Andy's
        // yes, Q2; card on a card ask's delivered event, cw's, Q3): 202 {hash} at once, then the hash's life on the stream,
        // accepted, try 1, delivered; a card ask's delivered event carrying the card's text and the node's check of it, card;
        // a call's answer then arriving as a packet carrying re (goal/G43.24: a page's spirit.peerPost sends its body in
        // the packet envelope, as a process's does).
        if (isCall(b) && b.call === 'spirit.peer.post') {
          const P = require(path.join(RUN, 'spirit', 'peer', 'packet', 'script.js'));
          const to = String(b.args.to || '');
          const inner = P.decode(String(b.args.text || '')).body;
          const hash = 'hp' + (++posted);
          const life = function (ev) { tell('spirit.peer', Object.assign({ hash: hash, queue: 'https://relay.example', count: 1 }, ev)); };
          setTimeout(function () {
            life({ status: 'accepted' });
            life({ status: 'try', try: 1 });
            if (inner && inner.card === true) {
              life({ status: 'delivered', text: JSON.stringify({ v: 1, body: { ok: true, name: 'zed', description: 'hi', publicKey: to } }),
                card: { ok: true, name: 'zed', description: 'hi', stored: false } });
              return;
            }
            life({ status: 'delivered' });
            const reply = inner && (inner.api || inner.call === 'spirit.verb' || inner.call === 'spirit.branch') ? { interface: DEMO } : { said: 'hello page peer' };
            tell('packet', { id: 'p' + hash, hash: 'p' + hash, from: to, fromKey: to, text: P.encode('call', reply, { re: hash }).text });
          }, 50);
          return Promise.resolve({ ok: true, status: 202, text: function () { return Promise.resolve(JSON.stringify({ hash: hash })); } });
        }
        if (served && isCall(b) && b.call === 'spirit.fs.stat') {
          const has = Object.prototype.hasOwnProperty.call(served, String(b.args.path));
          const said = has ? { ok: true, size: served[b.args.path].length } : { ok: false, code: 'not-found' };
          return Promise.resolve({ status: 200, text: function () { return Promise.resolve(JSON.stringify(said)); } });
        }
        const [status, out] = answer(b);
        return Promise.resolve({ status: status, text: function () { return Promise.resolve(typeof out === 'string' ? out : JSON.stringify(out)); } });
      }
      if (served) {
        const rel = String(url).replace(/^\/+/, '');
        const has = Object.prototype.hasOwnProperty.call(served, rel);
        return Promise.resolve({ status: has ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(has ? new TextEncoder().encode(served[rel]).buffer : new ArrayBuffer(0)); } });
      }
      // The planted branches' files, served at their run paths as the node serves a branch's (goal/G49.38: script.js and client/script.js).
      const planted = PLANTED[String(url).replace(/^\/+/, '')];
      if (planted !== undefined) return Promise.resolve({ status: 200, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(new TextEncoder().encode(planted).buffer); } });
      // The node's addresses, each its own run path (goal/G49.13: no page address map).
      const file = path.join(RUN, String(url).replace(/^\/+/, ''));
      const there = fs.existsSync(file);
      return Promise.resolve({ status: there ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(there ? new Uint8Array(fs.readFileSync(file)).buffer : new ArrayBuffer(0)); } });
    },
    TextDecoder: TextDecoder, TextEncoder: TextEncoder, crypto: require('crypto').webcrypto, console: console, Promise: Promise, URL: URL, setTimeout: setTimeout,
  };
  window.window = window;
  // A page's document: a script appended runs in the page at once, as a browser runs it, an error in it the page's
  // own; a style appended is kept.
  window.styles = [];
  window.document = {
    readyState: 'complete',
    documentElement: { getAttribute: function () { return null; } },
    querySelector: function () { return null; },
    createElement: function (t) { return { tagName: String(t).toUpperCase(), textContent: '' }; },
    head: { appendChild: function (el) { window.styles.push(el.textContent); return el; } },
    body: { appendChild: function (el) { try { vm.runInContext(el.textContent, ctx); } catch (e) { window.scriptError = e; } return el; } },
  };
  const ctx = vm.createContext(window);
  vm.runInContext(SOURCE, ctx, { filename: 'spirit.js' });
  window.fetched = fetched;
  return window;
}

// What the tests share, made by the tests that first need it: the one instance in node, the pages, the fake node.
const T = {};
const s = require(path.join(RUN, 'spirit', 'script.js'));
// The source, its comments blanked, read once.
const code = SOURCE.replace(/\/\/[^\n]*/g, function (c) { return ' '.repeat(c.length); });

// ── 1. WHERE IT RUNS, THE ONE INSTANCE, THE GLOBAL FIRST ─────────────
// 1. spirit.js alone tells node from a page; one instance, the global first
test.run('in node, isNode() answers true and isBrowser() false', 0.2, function () {
  return (s.isNode() === true && s.isBrowser() === false) || false;
}, test.limit.quick);
test.run('in node, require answers the one instance, the global spirit, every time', 0.2, function () {
  return (globalThis.spirit === s && require(path.join(RUN, 'spirit', 'script.js')) === s) || false;
}, test.limit.quick);
test.run('a global spirit already there is the one it fills, not replaced', 0.2, function () {
  const kept = spawnSync(process.execPath, ['-e', 'globalThis.spirit = { mark: 1 }; const s = require(process.argv[1]); console.log(String(s === globalThis.spirit && s.mark === 1 && typeof s.requireScript === "function"));', path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8' });
  return String(kept.stdout).trim() === 'true' || false;
}, test.limit.quick);
test.run('on a page, window.spirit is there at once, isBrowser() answers true and isNode() false', 0.2, function () {
  const w = T.w = page();
  return (!!w.spirit && w.spirit.isBrowser() === true && w.spirit.isNode() === false) || false;
}, test.limit.quick);
test.run('the source sets the global before its first require', 0.2, function () {
  const sets = code.search(/\broot\.spirit\s*=/);
  const firstRequire = code.search(/\brequire\(/);
  return (sets !== -1 && sets < firstRequire) || false;
}, test.limit.quick);
test.run('nothing in spirit.js but isNode() and isBrowser() asks where it runs', 0.2, function () {
  return !/typeof (window|module|process|require|TextDecoder|Buffer)/.test(code.replace(/function isNode\(\)[^\n]*\n|function isBrowser\(\)[^\n]*\n/g, '')) || false;
}, test.limit.quick);
// data: the cache, spirit.client since goal/G49.23 (goal/G41.3); readStream: the one reader of every stream a page has (goal/G47.1, the box, "Reload
// Problems with the face": "one place only manages the stream ... spirit.js").
// IS_RELAY: goal/G49.25, box v10, the relay flag.
// checkRefusal: goal/G49.42, the one answer to a refused call, used by every receiving side (Andy: "ONE PLACE FOR VALIDATION").
// checkReply: goal/G49.42, a verb's reply checked by the same function on both sides of the wire (Andy: "write the red to assert
// that reply types are checked by the same scheme and code, on both sides of the wire"). spirit.replies is a table, as spirit.verbs.
const MEMBERS = ['DEFAULT_SPIRIT_PORT', 'IS_RELAY', 'MIME_TYPES', 'VERSION', 'appParts', 'appPath', 'branch', 'callOutcome', 'checkArgs', 'checkRefusal', 'checkReply', 'childPath', 'debugLog', 'dottedPath', 'escapeHtml', 'eventStream', 'formatBytes', 'isAppPath', 'isBranchPath', 'isBrowser', 'isLoopback', 'isNode', 'logError', 'nodeFacts', 'normalizeParagraph', 'normalizeString', 'peerPost', 'readStream', 'requireScript', 'ruleNames', 'slashedPath', 'statePath', 'verbNamesOf'];
test.run('in node the instance holds exactly its members, and the branches it binds', 0.2, function () {
  return JSON.stringify(Object.keys(s).filter(function (k) { return typeof s[k] !== 'object' || ['MIME_TYPES', 'eventStream', 'nodeFacts'].indexOf(k) !== -1 || Array.isArray(s[k]); }).sort()) === JSON.stringify(MEMBERS) || false;
}, test.limit.quick);
// BRANCH (goal/G49.2; Andy: "assert the \"branch\"", "yes on the two verbs. fix it all."): a bound branch's subscribe takes
// {branch, run?, since?}.
test.run('no factory, no transport and no second object is handed out, in node or on a page', 0.2, function () {
  if (!T.w || !T.w.spirit) return false;
  const factories = ['createSpirit', 'assemble', 'forNode', 'forPeer', 'nodeTransport', 'pageTransport', 'peerTransport', 'loadInterface', 'spiritObject', 'call', 'port'];
  const left = factories.filter(function (k) { return k in s || k in T.w.spirit; });
  return !left.length || false;
}, test.limit.quick);
// THE NODE IN TWO PLACES, THE RELAY'S DOOR IN TWO (goal/G43.18, Q22: the link home moved into spirit.js; box v29: the
// login is spirit.faceLogin): post and get to the node; the login's and the link's calls at the relay's one door, /spirit
// (goal/G49.25, box v25: spirit.relay.faceState, faceLogin, faceLogout and faceCall; were /face/api and /face/call, three fetches).
// AND ONE STREAM BY ITS ADDRESS (goal/G47.1, the box, "Reload Problems with the face": boot.js "opens the face's stream through
// spirit.js, handing only the face's address"): readStream fetches the address it is handed, o.url().
test.run('one post and one get reach the node; two more are the relay\'s door, the login\'s and the link\'s; one is the stream reader\'s', 0.2, function () {
  const fetches = (code.match(/\bfetch\(/g) || []).length;
  const toFace = (code.match(/\bfetch\('\/spirit'/g) || []).length;
  const byAddress = (code.match(/\bfetch\(o\.url\(\)/g) || []).length;
  return (fetches === 5 && toFace === 2 && !/\/face\/(api|call)\b/.test(code) && byAddress === 1 && /function post\(verb, args(, how)?\)/.test(code) && /function get\(path\)/.test(code)) || false;
}, test.limit.quick);

// ── 2. IN NODE: spirit.js's OWN ──────────────────────────────────────
// 2. in node: the node's facts, the job and the tables are spirit.js's own
test.run('spirit.js hands out no spirit.core; spirit.MIME_TYPES is its own table', 0.2, function () {
  const mime = s.MIME_TYPES;
  return (!('core' in s) && !!mime && /javascript/.test(mime['.js']) && /json/.test(mime['.json'])) || false;
}, test.limit.quick);
test.run('spirit.VERSION is 0.0.1 and spirit.DEFAULT_SPIRIT_PORT 65432', 0.2, function () {
  return (s.VERSION === '0.0.1' && s.DEFAULT_SPIRIT_PORT === 65432) || false;
}, test.limit.quick);
test.run('spirit.debugLog is off at start, is set by a boolean and answers the state, and anything else only reads it', 0.2, function () {
  const dbg = [s.debugLog(), s.debugLog(true), s.debugLog(), s.debugLog('yes'), s.debugLog(false), s.debugLog()];
  return JSON.stringify(dbg) === JSON.stringify([false, true, true, true, false, false]) || false;
}, test.limit.quick);

// ── 3. THE HELPERS ───────────────────────────────────────────────────
// 3. the helpers, in node and on a page alike
function helpers(where, o) {
  const e = o.logError('boom');
  return (!!e && !!e.error && e.error.string === 'boom' && o.formatBytes(0) === '0 Bytes' && o.formatBytes(1024) === '1 KB' && o.formatBytes(1536) === '1.5 KB' && o.escapeHtml('&<>"\'') === '&amp;&lt;&gt;&quot;&#39;') || false;
}
// statePath (goal/G49.17, box v5; Andy: "agreed spirit.statePath(productPath) beside normalizeString() and escapeHtml()"; "the
// state of spirit/<path>/ is always spirit/state/<path-without-leading-spirit>"): an app's, a trunk branch's, the contact branch's.
function statesOf(o) {
  if (!o || typeof o.statePath !== 'function') return false;
  return o.statePath('spirit/app/desk') === 'spirit/state/app/desk' && o.statePath('spirit/console') === 'spirit/state/console' &&
    o.statePath('spirit/contact') === 'spirit/state/contact' && o.statePath('spirit/app/testicle') === 'spirit/state/app/testicle';
}
test.run('in node, spirit.statePath answers spirit/state/ and the path without its leading spirit: spirit/app/desk is spirit/state/app/desk', 0.2, function () { return statesOf(s) || false; }, test.limit.quick);
test.run('on a page, spirit.statePath answers the same', 0.2, function () { return T.w && T.w.spirit ? statesOf(T.w.spirit) || false : false; }, test.limit.quick);
// dottedPath and slashedPath (goal/G49.19; Andy: "put functions spirit.dottedPath(slashedPath), spirit.slashedPath(dottedPath)
// next to excapeHtml()", "it just a formatting of a whole path, to fit fs,js,or http-server. it's not an alteration of the
// path itself"): the same whole path, in dots or in slashes, each way and back.
function pathsOf(o) {
  if (!o || typeof o.dottedPath !== 'function' || typeof o.slashedPath !== 'function') return false;
  return o.dottedPath('spirit/app/desk') === 'spirit.app.desk' && o.slashedPath('spirit.app.desk') === 'spirit/app/desk' &&
    o.dottedPath('spirit/fake') === 'spirit.fake' && o.slashedPath('spirit.fake') === 'spirit/fake' &&
    o.slashedPath(o.dottedPath('spirit/job/processJob')) === 'spirit/job/processJob';
}
test.run('in node, spirit.dottedPath answers a slashed path in dots, spirit/app/desk is spirit.app.desk, and spirit.slashedPath answers it back', 0.2, function () { return pathsOf(s) || false; }, test.limit.quick);
test.run('on a page, spirit.dottedPath and spirit.slashedPath answer the same', 0.2, function () { return T.w && T.w.spirit ? pathsOf(T.w.spirit) || false : false; }, test.limit.quick);
// THE FUNCTIONS THE PATH RULES SPARE DO NOT CHEAT (goal/G49.27; Andy: "the rules name EXACTLY THOSE FUNCTIONS THAT ARE DOING
// THAT JOB FOR EVRYBODY", "AND WSL's TESTs will make sure that the tools named don't cheat!!!"): fullPathRules does not judge the
// bodies of slashedPath, dottedPath, statePath, and requireScript's (requireOne, with parentsFirst its internal part; Andy accepted
// "slashedPath, dottedPath, statePath, requireScript", "parentsFirst is an internal function"), so here they are held to their
// one job. Each keeps a path's
// tokens, the same ones in the same order, only its separators or its spirit/state/ prefix differing; and each body holds no
// path of its own: no string but its separators, statePath's 'spirit' and 'state', parentsFirst's '/script.js' and its client
// test.
const tokenLists = (function () {
  const out = [];
  let seed = 7;
  const next = function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let i = 0; i < 60; i++) {
    const n = 1 + next(5);
    const t = [];
    for (let k = 0; k < n; k++) t.push('t' + next(1000) + (next(3) ? 'Ab' : ''));
    out.push(t);
  }
  return out;
}());
test.run('spirit.slashedPath and spirit.dottedPath keep every token of a path, in order, each way and back', 0.4, function () {
  return tokenLists.every(function (t) {
    const dotted = ['spirit'].concat(t).join('.');
    const slashed = ['spirit'].concat(t).join('/');
    return s.slashedPath(dotted) === slashed && s.dottedPath(slashed) === dotted && s.dottedPath(s.slashedPath(dotted)) === dotted;
  }) || false;
}, test.limit.quick);
test.run('spirit.statePath keeps every token of a product path after its leading spirit, under spirit/state/', 0.4, function () {
  return tokenLists.every(function (t) {
    return s.statePath(['spirit'].concat(t).join('/')) === ['spirit', 'state'].concat(t).join('/');
  }) || false;
}, test.limit.quick);
// Each spared body, as the spirit object holds it, its strings listed: none a path of its own.
function bodyOf(name) {
  const at = SOURCE.indexOf('function ' + name + '(');
  if (at === -1) return null;
  let depth = 0, i = SOURCE.indexOf('{', at);
  for (; i < SOURCE.length; i++) { if (SOURCE[i] === '{') depth++; else if (SOURCE[i] === '}') { depth--; if (!depth) break; } }
  return SOURCE.slice(at, i + 1).replace(/\/\/[^\n]*/g, '');
}
function stringsOf(body) { return (body.match(/'[^'\n]*'|"[^"\n]*"/g) || []).map(function (q) { return q.slice(1, -1); }); }
const SPARED_STRINGS = {
  slashedPath: ['', '.', '/'],
  dottedPath: ['', '/', '.'],
  statePath: ['', '/', '.', '..', 'spirit', 'state', 'statePath: not a product path: '],
  parentsFirst: ['/', '/script.js'],
  // requireOne's, each with its reason; no path among them, the spirit object's own path held by SPIRIT_PATH outside it:
  //   ''                        the empty path or key it starts from, and the placeholder of a script that put nothing out
  //   'path', 'fs'              node's own modules, required by their names to find and stat the file in node
  //   'not-found', ' is not there', ' answered '                                    the refusal of a script not there, and its words
  //   'not-placeable', ' exposes ', ': a script exposes an object'                  the refusal of a script exposing no object
  //   '/', '.', ' is no branch'  a folder asked (cw, goal/G49.27): its last part after the last '/', holding no '.', and the refusal of one that is no branch
  requireOne: ['', 'path', 'fs', 'not-found', ' is not there', ' answered ', 'not-placeable', ' exposes ', ': a script exposes an object', '/', '.', ' is no branch'],
  // isBranchPath's and isAppPath's (cw's 3afdcc87a): the parts a branch's or an app's folder holds, each named once, and the
  // manifest's type file by its whole path; nothing else.
  isBranchPath: [],
  branchParts: ['/script.js', '/client/script.js'],
  // nodeLoad's (cw, goal/G49.27): node's own path module, by its name; the one plain require of a tree file, by the run path handed.
  nodeLoad: ['path'],
  isAppPath: ['', '/', '.json', 'spirit/type/object/manifest/script.js'],
  // appParts' (cw, goal/G49.29): a new-format app's parts, each named once.
  appParts: ['', '/manifest.json', '/element/script.js', '/server/script.js', '/cgi/script.js', '/script.js', '/client/script.js'],
};
test.run('the spared path functions hold no path of their own, only separators, prefix, refusals and a folder\'s parts', 0.4, function () {
  return Object.keys(SPARED_STRINGS).every(function (name) {
    const body = bodyOf(name);
    if (!body) return false;
    return stringsOf(body).every(function (v) { return SPARED_STRINGS[name].indexOf(v) !== -1; });
  }) || false;
}, test.limit.quick);
// REQUIRESCRIPT DOES ONLY ITS JOB (goal/G49.27; Andy accepted requireScript as one of the functions making a path for everybody,
// "AND WSL's TESTs will make sure that the tools named don't cheat!!!"): handed a path, it loads exactly that file and, before it
// on a page, each parent folder's script.js that is a branch (parentsFirst, by the fs mark: a client/script.js), and nothing else.
// A tree of its own: spirit/zzLoads/ a branch, its plain/ none, plain/deep/ a branch again, and the leaf asked for below it.
const LOADS = {
  'spirit/zzLoads/script.js': 'module.exports = { top: true };\n',
  'spirit/zzLoads/client/script.js': 'module.exports = { client: true };\n',
  'spirit/zzLoads/plain/script.js': 'module.exports = { plain: true };\n',
  'spirit/zzLoads/plain/deep/script.js': 'module.exports = { deep: true };\n',
  'spirit/zzLoads/plain/deep/client/script.js': 'module.exports = { client: true };\n',
  'spirit/zzLoads/plain/deep/leaf/script.js': 'module.exports = { leaf: true };\n',
  'spirit/zzLoads/plain/deep/leaf/other.js': 'module.exports = { other: true };\n',
};
const LEAF = 'spirit/zzLoads/plain/deep/leaf/script.js';
test.run('on a page, spirit.requireScript of a path fetches its branch parents\' script.js top down, then the file, and nothing else', 0.4, async function () {
  const w = page(LOADS);
  const before = w.fetched.length;
  const got = await w.spirit.requireScript(LEAF);
  const asked = w.fetched.slice(before);
  const gets = asked.filter(function (f) { return f.url !== '/spirit'; }).map(function (f) { return String(f.url).replace(/^\/+/, ''); });
  const posts = asked.filter(function (f) { return f.url === '/spirit'; }).map(function (f) { return JSON.parse(f.body); });
  const stats = posts.filter(function (b) { return b.call === 'spirit.fs.stat'; }).map(function (b) { return b.args.path; });
  return (!!got && got.leaf === true &&
    JSON.stringify(gets) === JSON.stringify(['spirit/zzLoads/script.js', 'spirit/zzLoads/plain/deep/script.js', LEAF]) &&
    posts.length === stats.length &&
    stats.every(function (p) { return ['spirit/zzLoads/client/script.js', 'spirit/zzLoads/plain/client/script.js', 'spirit/zzLoads/plain/deep/client/script.js'].indexOf(p) !== -1; })) || false;
}, test.limit.quick);
// In node it is "just a path-translating wrapper" (Andy, at nodeOnce in spirit/script.js): the one file, by node's own require,
// and no parent. Observed in a process of its own over a scratch run root holding that tree: what node's require cache gains.
test.run('in node, spirit.requireScript of a path, a script.js or another file, loads that one file and nothing else', 0.4, function () {
  const root = scratchRoot(0);
  Object.keys(LOADS).forEach(function (p) { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, LOADS[p]); });
  fs.mkdirSync(path.join(root, 'spirit', 'zzWarm'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'zzWarm', 'script.js'), 'module.exports = { warm: true };\n');
  // A first require warms what the loader itself needs (its file reader); the second, the leaf, is the one judged.
  const src = [
    "const s = require(process.argv[1] + '/spirit/script.js');",
    "s.requireScript('spirit/zzWarm/script.js');",
    "const had = new Set(Object.keys(require.cache));",
    "const got = s.requireScript(" + JSON.stringify(LEAF) + ");",
    "const gained = Object.keys(require.cache).filter(function (k) { return !had.has(k); }).map(function (k) { return require('path').relative(process.argv[1], k).split(require('path').sep).join('/'); });",
    // A file not named script.js comes by the loader's other way (no branch name to look for): the same, that file alone.
    "const had2 = new Set(Object.keys(require.cache));",
    "const other = s.requireScript('spirit/zzLoads/plain/deep/leaf/other.js');",
    "const gained2 = Object.keys(require.cache).filter(function (k) { return !had2.has(k); }).map(function (k) { return require('path').relative(process.argv[1], k).split(require('path').sep).join('/'); });",
    "process.stdout.write(JSON.stringify({ leaf: !!got && got.leaf === true, gained: gained, other: !!other && other.other === true, gained2: gained2 }));",
  ].join('\n');
  const r = spawnSync(process.execPath, ['-e', src, root], { cwd: root, encoding: 'utf8', timeout: 20000 });
  let o = null;
  try { o = JSON.parse(String(r.stdout || '')); } catch (e) { o = null; }
  return (!!o && o.leaf === true && JSON.stringify(o.gained) === JSON.stringify([LEAF]) && o.other === true && JSON.stringify(o.gained2) === JSON.stringify(['spirit/zzLoads/plain/deep/leaf/other.js'])) || false;
}, test.limit.slow, { why: 'it copies a scratch run root and starts node in it' });
// spirit.appPath (goal/G49.20, box v31: "a new function spirit.appPath(elementPath) allows an app element to discover it's
// app-ID"; it "first calls spirit.requireScript('spirit/fs/script.js') and waits for the file-cache to be ready", and "finds the
// app path by moving in the elementPath toward the trunk, catching the app-mark on the fs-cache row"). In a process of its own
// whose watcher fills the file cache from a scratch folder inside the run root: an app at spirit/zzApps/zzShell/, each of its
// elements asked for its app's id. The old-style app's case went with the old format (goal/G49.38).
const AP = { out: null };
test.run('spirit.appPath is run in a process whose file cache holds an app', 0.2, function () {
  const dir = path.join(RUN, 'spirit-appPath-test');
  fs.rmSync(dir, { recursive: true, force: true });
  const put = function (rel, text) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  put('spirit/zzApps/zzShell/manifest.json', JSON.stringify({ icon: 'Z', label: 'Zz Shell', intrinsic: false }));
  put('spirit/zzApps/zzShell/element/script.js', '// x\n');
  put('spirit/zzApps/zzShell/element/part/deeper/script.js', '// x\n');
  try {
    const src = [
      "const s = require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");",
      "const jobs = require(" + JSON.stringify(path.join(RUN, 'spirit', 'job', 'engine', 'script.js')) + ").installJobs(1);",
      "const W = require(" + JSON.stringify(path.join(RUN, 'spirit', 'fs', 'server', 'script.js')) + ");",
      "const job = W.start(process.argv[1], jobs);",
      "(async function () {",
      "  const out = {};",
      "  if (typeof s.appPath !== 'function') { console.log(JSON.stringify({ none: true })); process.exit(0); }",
      "  const p = s.appPath('spirit/zzApps/zzShell/element/script.js');",
      "  out.promise = !!p && typeof p.then === 'function';",
      "  out.shell = await p;",
      "  out.deeper = await s.appPath('spirit/zzApps/zzShell/element/part/deeper/script.js');",
      "  console.log(JSON.stringify(out));",
      "  try { job._stop(); } catch (e) {}",
      "  process.exit(0);",
      "})().catch(function (e) { console.log(JSON.stringify({ threw: String(e) })); process.exit(0); });",
    ].join('\n');
    const r = spawnSync(process.execPath, ['-e', src, dir], { cwd: RUN, encoding: 'utf8', timeout: 90000 });
    try { AP.out = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { AP.out = null; }
    return (!!AP.out && !AP.out.none && !AP.out.threw) || false;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, test.limit.long, { why: 'it runs spirit.appPath in a child with a watcher' });
test.run('spirit.appPath answers a promise', 0.2, function () { return (!!AP.out && AP.out.promise === true) || false; }, test.limit.quick);
test.run('spirit.appPath of a new-style app\'s element/script.js is the app\'s id, spirit.zzApps.zzShell', 0.2, function () { return (!!AP.out && AP.out.shell === 'spirit.zzApps.zzShell') || false; }, test.limit.quick);
test.run('spirit.appPath of an element deeper in that app is the same id', 0.2, function () { return (!!AP.out && AP.out.deeper === 'spirit.zzApps.zzShell') || false; }, test.limit.quick);
// normalizeString (goal/G49.13; Andy: "place additional string utilities ... or put inside of spirit/script.js beside
// spirit.escapeHtml() normalizeString(str)"): fieldRules' normalize moved into the spirit object, as it does today: one Unicode
// form (NFC), every run of white space one space, the ends trimmed; anything but a string is ''.
function tidies(o) {
  if (!o || typeof o.normalizeString !== 'function') return false;
  const nfd = 'e\u0301';
  return o.normalizeString('  Andy \t\n  Flinn ') === 'Andy Flinn' && o.normalizeString(nfd) === '\u00e9' && o.normalizeString(5) === '' && o.normalizeString('x') === 'x';
}
test.run('in node, spirit.normalizeString makes one form of each letter, one space of each run of white space, and trims the ends', 0.2, function () { return tidies(s) || false; }, test.limit.quick);
test.run('on a page, spirit.normalizeString answers the same', 0.2, function () { return T.w && T.w.spirit ? tidies(T.w.spirit) || false : false; }, test.limit.quick);
test.run('in node, error, formatBytes and escapeHtml answer as specified', 0.2, function () { return helpers('node', s); }, test.limit.quick);
test.run('on a page, error, formatBytes and escapeHtml answer as specified', 0.2, function () { return T.w && T.w.spirit ? helpers('page', T.w.spirit) : false; }, test.limit.quick);

// ── 4. THE CHECK ─────────────────────────────────────────────────────
// 4. check: every argument against its verb's declaration, every rule
const KEY = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const rules = { text: ['a', 1], id: ['a', ''], flag: ['yes', 'no'], number: [1, Infinity], bool: [true, 'true'], object: [{}, []], list: [[], {}],
  key: [KEY, 'abc'], url: ['https://a.b', 'ftp://a.b'], path: ['a/b.js', '../a'], name: ['bert', 7], description: ['a line', 7], paragraph: ['a paragraph', 7] };
test.run('spirit.ruleNames is exactly bool, description, flag, id, key, list, name, number, object, paragraph, path, text, url, both sides', 0.2, function () {
  if (!T.w || !T.w.spirit) return false;
  return (JSON.stringify(s.ruleNames.slice().sort()) === JSON.stringify(Object.keys(rules).sort()) && JSON.stringify(T.w.spirit.ruleNames.slice().sort()) === JSON.stringify(Object.keys(rules).sort())) || false;
}, test.limit.quick);
test.run('each rule passes a good value and refuses a bad one bad-request', 0.2, function () {
  const wrongRules = Object.keys(rules).filter(function (r) {
    const spec = { v: r };
    return s.checkArgs('t', spec, { v: rules[r][0] }) !== null || !s.checkArgs('t', spec, { v: rules[r][1] }) || s.checkArgs('t', spec, { v: rules[r][1] }).code !== 'bad-request';
  });
  return !wrongRules.length || false;
}, test.limit.quick);
test.run('an unnamed argument is no-such-argument; a missing one, a non-object or an unknown rule bad-request; one marked ? may be missing', 0.2, function () {
  const c1 = s.checkArgs('t', { a: 'text' }, { b: 'x' });
  const c2 = s.checkArgs('t', { a: 'text' }, {});
  const c3 = s.checkArgs('t', { a: 'text?' }, {});
  const c4 = s.checkArgs('t', { a: 'text' }, 'x');
  const c5 = s.checkArgs('t', { a: 'nosuchrule' }, { a: 'x' });
  return (!!c1 && c1.code === 'no-such-argument' && c1.argument === 'b' && !!c2 && c2.code === 'bad-request' && c3 === null && !!c4 && c4.code === 'bad-request' && !!c5 && c5.code === 'bad-request') || false;
}, test.limit.quick);

// ── 5. IN NODE: ITS NODE, ITS BRANCHES, ITS PEERS ────────────────────
// 5. in node: its node is 127.0.0.1 at the port of its run root's environment.json; it binds branches on itself
test.run('the instance of a scratch run root that names a fake node answers what it saw', 0.2, async function () {
  T.node = await fakeNode();
  T.root = scratchRoot(T.node.port);
  T.bare = scratchRoot(0);
  const o = await observe(T.root);
  if (o.threw) return false;
  T.o = o;
  return true;
}, test.limit.slow, { why: 'it runs the spirit object in a child process' });
function O() { return T.o || null; }
test.run('the scratch run root\'s instance is its process\'s one global', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.same || false;
}, test.limit.quick);
// goal/G43.32: in node a branch is bound from the script.js on its own disc, so its node is never asked for it.
test.run('spirit.requireScript of the zzDemo interface binds it once for two callers at once, from its own disc, never asking its node', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  return (!!o.two && o.two[0] === 'hello bert' && o.two[1] === 'hello carl' && !!o.bound && node.asked.filter(function (b) { return (b.call === 'api' || b.call === 'spirit.verb') && b.args && (b.args.branch === 'zzDemo' || b.args.branch === 'spirit.zzDemo'); }).length === 0) || false;
}, test.limit.quick);
// THE TRUNK HOLDS spirit.js's HELPERS, EACH camelCase WITH AN UPPERCASE LETTER (goal/G49.6; Andy: "Make spirit functions
// camelCase, you KNOW that the scheme asks for that!", "helpers are camelCase with at least one UPPERCASE letter!!!!"):
// beside required, the one tree, no all-lowercase name stands on the instance. Since goal/G49.23 there is no spirit.required:
// the tree's places stand on the instance itself, each a folder or a script of spirit/ (spirit.fs, spirit.client, spirit.zzDemo),
// and those alone are names without an uppercase letter.
// The zzDemo branch is this test's own, planted (scratchRoot) and served to its pages (answer), so not in the checkout's tree.
function isPlace(k) { return k === 'zzDemo' || fs.existsSync(path.join(RUN, 'spirit', k)) || fs.existsSync(path.join(RUN, 'spirit', k + '.js')); }
// Q4 (Andy: "verbs are not helpers. only helpers are camelCase"): verbs, and the names spirit.verbs lists, are left out.
function trunkWords(keys, verbs) { return (keys || []).filter(function (k) { return k !== 'verbs' && (verbs || []).indexOf(k) === -1 && !isPlace(k) && !/[A-Z]/.test(k); }); }
test.run('in node, every name on the spirit instance but its places has an uppercase letter', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return o.keys.length > 0 && trunkWords(o.keys, o.verbs).length === 0;
}, test.limit.quick);
// THE NEW NAMES (goal/G49.6; cw's proposal, Andy: "wsl, function names accepted."): each helper on the trunk under the name
// that says what it does. In node the instance holds these at start, as it held their old names.
// processJob is no helper of the spirit object (goal/G49.19, box v13: "spirit.processJob() leaves spirit/script.js and becomes
// spirit/job/processJob/script.js"; "The spirit object keeps no copy and no member of it").
const NODE_HELPERS = ['requireScript', 'checkArgs', 'ruleNames', 'callOutcome', 'branch', 'logError', 'debugLog', 'eventStream', 'nodeFacts'];
const PAGE_HELPERS = ['requireScript', 'readyPromise', 'startPage', 'checkArgs', 'ruleNames', 'callOutcome', 'branch', 'logError', 'debugLog', 'faceLogin'];
test.run('in node, the nine helpers stand under their accepted names', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return NODE_HELPERS.every(function (k) { return o.keys.indexOf(k) >= 0; });
}, test.limit.quick);
// goal/G49.6: G43.32's decided 8 (verbs bound on spirit.<branch> as well) is reversed; the later ruling applies, one place.
test.run('in node, a branch\'s verbs stand at its one place, spirit.zzDemo, the require of its script.js and of its folder answers it, and its client stands at spirit.zzDemo.client', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.onePlace === true;
}, test.limit.quick);
test.run('a bound branch has its own names, a dotted verb in camel case too (line.write as lineWrite), and no FS set', 0.2, function () {
  const o = O(); if (!o) return false;
  return (o.hi === 'hello dave' && o.dotted === 't' && o.fs === true) || false;
}, test.limit.quick);
test.run('an argument the verb does not name is refused before it leaves; a verb the branch lacks is not on it; a branch that is not there: not-found', 0.2, function () {
  const o = O(); if (!o) return false;
  return (o.noArg === 'no-such-argument' && o.noVerb === true && o.noBranch === 'not-found') || false;
}, test.limit.quick);
test.run('the node\'s refusal keeps its code, its words and its status; a plain-text answer keeps its text', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.held && o.held[0] === 'held' && o.held[1] === 'held by bert' && o.held[2] === 409 && !!o.slow && o.slow[0] === 504 && o.slow[1] === 'the app server did not answer') || false;
}, test.limit.quick);
// goal/G49.45, point 2b: spirit.apiTree() becomes spirit.branch(), the spirit branch's verb answered by the node.
test.run('spirit.branch() answers its node\'s branches as they stand', 0.2, function () {
  const o = O(); if (!o) return false;
  return JSON.stringify(o.tree) === JSON.stringify(['noSuchGone', 'spirit.zzDemo']) || false;
}, test.limit.quick);
test.run('spirit.requireScript of spirit/zzDemo/script.js answers the branch at spirit.zzDemo', 0.2, function () {
  const o = O(); if (!o) return false;
  return !!o.viaRequire || false;
}, test.limit.quick);
test.run('callOutcome answers 200 and the body, 400 for a call the check refused, the node\'s own status, and 0 when nothing answered', 0.2, function () {
  const o = O(); if (!o) return false;
  const oc = o.outcome || [];
  return (!!oc[0] && oc[0][0] === 200 && oc[0][1] === 'hello eve' && oc[1][0] === 400 && oc[1][1] === 'no-such-argument' && oc[2][0] === 409 && oc[3][0] === 0) || false;
}, test.limit.quick);
test.run('spirit.nodeFacts holds its port from environment.json, and the name, key and owner the node handed it as --node', 0.2, function () {
  const o = O(); if (!o) return false;
  const f = o.facts || {};
  return (f.port === T.node.port && f.name === 'nodey' && f.key === 'K1' && f.ownerKey === 'O1') || false;
}, test.limit.quick);
// ITS PUBLISH, THROUGH processJob BY ITS PATH (goal/G49.19, box v13: "after the move the spirit object's publish requires
// spirit/job/processJob/script.js for it"): what it publishes goes out by spirit.publish (event.publish before goal/G49.23) with the job's id, over the cap is
// dropped, and the spirit object holds no processJob. processJob's own verbs are judged in its own test.
test.run('spirit.eventStream.publish goes out by spirit.publish with the job\'s id; over the cap is dropped; the spirit object holds no processJob', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  const updates = node.asked.filter(function (b) { return b.call === 'spirit.publish'; }).map(function (b) { return b.args; });
  const dropped = updates.filter(function (u) { return u.app && u.app.dropped; });
  return (o.publish === true && o.tooBig === false && updates.length > 0 && updates.every(function (u) { return u.id === 'spirit.app.zzjob'; }) && updates.some(function (u) { return u.app && u.app.x === 1; })
      && dropped.length === 1 && dropped[0].app.dropped.max > 0 && o.noProcessJob === true && !node.asked.some(function (b) { return b.call === 'job.update'; })) || false;
}, test.limit.quick);
test.run('spirit.eventStream.subscribe hears the node\'s events as a stream: up, then the snapshot, then each update, until unsubscribed', 0.2, function () {
  const o = O(); if (!o) return false;
  return JSON.stringify(o.heard) === JSON.stringify(['up:true', 'snapshot:j1', 'update:j1:done']) || false;
}, test.limit.quick);
// goal/G43.3: a process that followed the stream as a page would take its node's owner's waiting lines.
test.run('in a process, every spirit.subscribe says it is a server, so it takes no packets', 0.2, function () {
  const o = O(); if (!o) return false;
  const subscribes = T.node.asked.filter(function (b) { return b.call === 'spirit.subscribe'; });
  return (subscribes.length > 0 && subscribes.every(function (b) { return b.reader === 'server'; })) || false;
}, test.limit.quick);
test.run('spirit.peerPost makes one post of spirit.peer.post and reads the answer off the node\'s events, through spirit.subscribe as a server', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  const viaStream = node.streams.some(function (st) { return st.reader === 'server'; });
  return (!!o.peerAnswer && o.peerAnswer.said === 'answered by peerKey9' && viaStream && node.asked.some(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerKey9'; })) || false;
}, test.limit.quick);
// goal/G49.28, box v11, the client: "a delivered post is no failure however late its answer comes, so nothing calls it one on a
// timer"; "while a client has a post open to a peer, it never sends a second peerPost to that peer to its own node; the caller
// gets the client's own refusal on the spot, naming the post still open"; "Per peer, not per client".
test.run('spirit.peerPost resolves the answer to a delivered post that comes 2.5 s late, past the waitMs its caller handed', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.late && o.late.said === 'answered by peerLate') || false;
}, test.limit.quick);
test.run('a second spirit.peerPost to a peer whose post is still open is refused within 500 ms, the refusal naming that post\'s hash', 0.2, function () {
  const o = O(); if (!o) return false;
  const open = (T.node.hashes.peerHold || [])[0];
  return (!!open && !!o.holdAgain && o.holdAgain.ok === false && o.holdAgainMs < 500 && JSON.stringify(o.holdAgain).indexOf(open) !== -1) || false;
}, test.limit.quick);
test.run('while a post to a peer is open, its node is asked no second spirit.peer.post to that peer', 0.2, function () {
  const o = O(); if (!o) return false;
  return T.node.asked.filter(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerHold'; }).length === 1 || false;
}, test.limit.quick);
test.run('while a post to one peer is open, a spirit.peerPost to another peer goes and resolves its answer', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.other && o.other.said === 'answered by peerOther') || false;
}, test.limit.quick);
test.run('a post whose answer came, though no end of it was told, holds its peer no more: a second to that peer goes and resolves', 0.2, function () {
  const o = O(); if (!o) return false;
  const second = (T.node.hashes.peerEarly || [])[1];
  return (!!o.early && o.early.said === 'answered by peerEarly' && !!second && !!o.earlyAgain && o.earlyAgain.to === second) || false;
}, test.limit.quick);
test.run('a post whose stream ended before its 202 was read holds its peer no more: a second to that peer goes and resolves', 0.2, function () {
  const o = O(); if (!o) return false;
  const second = (T.node.hashes.peerDrop || [])[1];
  return (!!o.drop && o.drop.ok === false && !!second && !!o.dropAgain && o.dropAgain.to === second) || false;
}, test.limit.quick);
test.run('once a post to a peer is delivered, a second to that peer goes before the first\'s answer has come, and resolves its own', 0.2, function () {
  const o = O(); if (!o) return false;
  const posts = T.node.asked.filter(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerLate'; }).length;
  const second = (T.node.hashes.peerLate || [])[1];
  return (posts === 2 && !!second && !!o.lateAgain && o.lateAgain.said === 'answered by peerLate' && o.lateAgain.to === second) || false;
}, test.limit.quick);
test.run('requireScript with a path, a key and how answers the peer\'s branch through spirit.peerPost, once for two callers, not its own', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.peer && o.peer[0] === true && o.peer[2] === 'hello from peerKey1' && o.peer[3] === true && o.peerHow === 777) || false;
}, test.limit.quick);
// goal/G43.32; Andy: "clients don't run code from afar, they run their own FUCKING copy", "DO IT! WITH CODE FROM THE
// OWN NODE!": the peer's branch is made from this root's own spirit/zzDemo/script.js; what the peer hands back is never run.
// Code from afar run here is a hole: 0.8.
test.run('a peer\'s branch is made without asking the peer for its interface', 0.8, function () {
  const o = O(); if (!o) return false;
  return (!!o.peer && o.peer[1] === 0) || false;
}, test.limit.quick);
test.run('nothing the peer hands back is run: its code never ran here', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerRan === false || false;
}, test.limit.quick);
test.run('the peer\'s branch has the verbs of its own copy, hello, and none the peer named (peerOnly)', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerOwn === true || false;
}, test.limit.quick);
test.run('a peer\'s branch has listener, subscribe and unsubscribe, auto-verbs its script.js does not name, as it has remote', 0.8, function () {
  const o = O(); if (!o) return false;
  const p = o.peerAuto || [];
  return ['listener', 'subscribe', 'unsubscribe', 'remote'].every(function (v) { return p.indexOf(v) !== -1; }) || false;
}, test.limit.quick);
// goal/G49.2 (Andy: "assert the \"branch\"", "yes on the two verbs").
test.run('a bound branch\'s subscribe takes {branch, run?, since?} and sends it as given', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.peerSubscribe === true || false;
}, test.limit.quick);
test.run('a call of the peer branch\'s listener goes to the peer as that branch\'s listener', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerListener === true || false;
}, test.limit.quick);
test.run('with no port in its environment.json, require of an interface and tree refuse no-node; no port is guessed or placed on it', 0.2, async function () {
  if (!T.bare) return false;
  const n = await observe(T.bare, 'none');
  return (n.require === 'no-node' && n.tree === 'no-node' && n.noPort === true) || false;
}, test.limit.slow, { why: 'it runs the spirit object in a child process' });

// ── 6. ON A PAGE: ITS NODE IS THE PAGE'S ORIGIN ──────────────────────
// 6. on a page: its node is the page's own origin, or the link set on it
// NO API CALL AT LOAD (goal/G43.27, Q1; Andy: "shouldn't it work without making a call, since the elements will trigger the
// necessary calls?", "Q1: clear"): start asks no api, whole or of a branch. Any branch named on what spirit.readyPromise answers
// stands there and binds when first called; one that is not there is refused not-found when required.
// The one branch start calls is node, for node.card (goal/G41.28, Q10: "yes."): its api is asked as it is called. Never the
// whole api, and no other branch's. Since goal/G49.23 (box v22 Part 2) that is the spirit branch, for spirit.card.
// goal/G49.6 (Andy: "ASKING FOR THE API BY FUCKING NAME MUST BE FUCKING FORBIDDEN"): what ready answers is the instance itself,
// and a branch is asked by its script.js path, one that is not there refused not-found.
test.run('startPage() asks no api but the spirit branch\'s, readyPromise answers the instance itself, and a branch that is not there refuses not-found', 0.2, async function () {
  const wq = T.wq = page();
  const started = wq.spirit.startPage();
  const again = wq.spirit.startPage();
  const ps = T.ps = await started;
  const askedAtStart = wq.fetched.filter(function (f) {
    const b = f.url === '/spirit' ? JSON.parse(f.body) : null;
    return !!b && (b.call === 'api' || b.call === 'spirit.branch' || b.call === 'spirit.verb') && !(b.args && b.args.branch === 'spirit');
  });
  const goneSaid = await Promise.resolve(wq.spirit.requireScript('spirit/noSuchGone/script.js'))
    .then(function () { return null; }, function (e) { return (e && e.code) || null; });
  return (started === again && wq.spirit.readyPromise === started && !askedAtStart.length && ps === wq.spirit && goneSaid === 'not-found') || false;
}, test.limit.quick);
// THE API IS ALWAYS AT THE SAME PLACE (goal/G49.6; Andy: "the fucking api should ALWAYS be at the same place........"; his
// WSL face at 5b3ecc63: "Cannot read properties of undefined (reading 'preferences')"): an app's branch reached first through
// what readyPromise answers, before the page knows its app list, then required at spirit/app/zzApp/script.js, has its verbs at
// its own place, spirit.app.zzApp (goal/G49.23: on the spirit object itself; goal/G49.38: the old shape's .api went), and nothing of
// it stands at a guessed spirit.zzApp.
test.run('on a page, an app branch called first through readyPromise has its verbs at its own place, spirit.app.zzApp, once required', 0.2, async function () {
  const fq = page();
  const view = await fq.spirit.startPage();
  try { await view.zzApp.hello({ name: 'early' }); } catch (e) { /* the early call is not the question */ }
  try { await fq.spirit.requireScript('spirit/app/zzApp/script.js'); } catch (e) { return false; }
  const r = fq.spirit;
  const placed = r.app && r.app.zzApp;
  return (!!placed && typeof placed.hello === 'function' && !('api' in placed) && !r.zzApp) || false;
}, test.limit.quick);
// NO API BY NAME (goal/G49.6; Andy: "AND ASKING FOR THE API BY FUCKING NAME MUST BE FUCKING FORBIDDEN", "spirit.branchPath()
// must die."): a branch is reached only by requiring its script.js by its path. On a page spirit holds no branchPath, and what
// readyPromise answers holds no branch by a name it was never given.
test.run('on a page, spirit holds no branchPath, and readyPromise answers no branch by name', 0.2, async function () {
  const fq = page();
  const view = await fq.spirit.startPage();
  return (!('branchPath' in fq.spirit) && !!view && view.zzApp === undefined) || false;
}, test.limit.quick);
test.run('in node, spirit holds no branchPath', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return o.keys.length > 0 && o.keys.indexOf('branchPath') === -1;
}, test.limit.quick);
test.run('on a page with no link, calls go to the page\'s own origin, /spirit, as a call with its args', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  // Asked by its path (goal/G49.6: never by a name).
  const zzDemo = await wq.spirit.requireScript('spirit/zzDemo/script.js');
  const pc = await zzDemo.hello({ name: 'hal' });
  const toDoor = wq.fetched.filter(function (f) { return f.url === '/spirit'; });
  return (pc.said === 'hello hal' && toDoor.length > 0 && isCall(JSON.parse(toDoor[toDoor.length - 1].body)) && JSON.parse(toDoor[toDoor.length - 1].body).call === 'spirit.zzDemo.hello') || false;
}, test.limit.quick);
// goal/G49.6, the same one place on a page: once called, the branch's verbs stand at spirit.zzDemo (goal/G49.23: on the spirit
// object itself; goal/G49.38: the old shape's .api went).
test.run('on a page, a branch called has its verbs at its one place, window.spirit.zzDemo, and nothing at a .api under it', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  const placed = wq.spirit.zzDemo;
  return (!!placed && typeof placed.hello === 'function' && !('api' in placed)) || false;
}, test.limit.quick);
test.run('on a page, started and a branch called, every name on window.spirit but its places has an uppercase letter', 0.2, async function () {
  if (!T.ps) return false;
  const keys = Object.keys(T.wq.spirit);
  return keys.length > 0 && trunkWords(keys, Object.keys(T.wq.spirit.verbs || {})).length === 0;
}, test.limit.quick);
test.run('on a page, started, the ten helpers stand under their accepted names', 0.2, async function () {
  if (!T.ps) return false;
  const keys = Object.keys(T.wq.spirit);
  return PAGE_HELPERS.every(function (k) { return keys.indexOf(k) >= 0; });
}, test.limit.quick);
test.run('on a page with window.spirit.transport set, every call goes through that link and nothing is fetched', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  const linked = [];
  wq.spirit.transport = { ask: function (v) { linked.push(v); return { status: 200, body: { said: 'via link' } }; }, file: function (p) { linked.push('file ' + p); return { status: 200, bytes: new Uint8Array(fs.readFileSync(path.join(RUN, p))) }; } };
  const before = T.linkBefore = wq.fetched.length;
  const viaLink = await wq.spirit.zzDemo.hello({ name: 'x' });
  return (viaLink.said === 'via link' && linked[0] === 'spirit.zzDemo.hello' && wq.fetched.length === before) || false;
}, test.limit.quick);
// A face's events come down its link: spirit.eventStream.subscribe hands the handlers to the link's events, fetching nothing.
test.run('on a face, eventStream.subscribe hands its handlers to the link\'s events, its unsubscribe is the link\'s, and nothing is fetched', 0.2, function () {
  if (!T.ps || !T.wq.spirit.transport) return false;
  const wq = T.wq;
  const handed = [];
  wq.spirit.transport.events = function (h) { handed.push(h); return function () { handed.push('off'); }; };
  const mine = { onUpdate: function () {} };
  const offLink = wq.spirit.eventStream.subscribe(mine);
  offLink();
  delete wq.spirit.transport;
  return (handed[0] === mine && handed[1] === 'off' && wq.fetched.length === T.linkBefore) || false;
}, test.limit.quick);
test.run('on a page the one instance is window.spirit, and nothing else is made', 0.2, function () {
  if (!T.wq) return false;
  const wq = T.wq;
  return (wq.spirit === wq.window.spirit && !('call' in wq.spirit)) || false;
}, test.limit.quick);

// ── 6a. LOOPBACK OR NOT ──────────────────────────────────────────────
// 6a. in a browser, loopback or not: its home node, or a face through a relay
test.run('isLoopback() answers true on 127.0.0.1, localhost and [::1], false on any other host, and false in node', 0.2, function () {
  const at = function (host) {
    const w2 = { location: { hostname: host }, TextDecoder: TextDecoder, console: console, Promise: Promise, URL: URL };
    w2.window = w2;
    vm.runInContext(SOURCE, vm.createContext(w2), { filename: 'spirit.js' });
    return w2.spirit.isLoopback();
  };
  const hosts = { '127.0.0.1': true, 'localhost': true, '[::1]': true, 'bert.spirit.example': false, '10.0.0.5': false };
  const wrongHosts = Object.keys(hosts).filter(function (h) { return at(h) !== hosts[h]; });
  return (!wrongHosts.length && s.isLoopback() === false) || false;
}, test.limit.quick);

// ── 6b. ON A FACE, spirit.js LOADS THE FACE ──────────────────────────
// 6b. on a face: face.html holds spirit.js and codeMirror's files, and spirit.js loads the face shell
// goal/G41.19, Andy: "LOAD IT WITH A FUCKING SCRIPT TAG!": nothing pasted in by a server.
// CODEMIRROR'S FILES, FROM face.html (goal/G49.15, box v16: "the page list goes. the vendored codeMirror will be loaded by
// face.html with a script tag. it lives in the repo and won't change very often. tests must not care."): the library, its
// five modes and its four add-ons, each by its own script tag, the library first among them.
// Its three sheets, which face.html links beside them (the box names no place for them; face.html is where they are).
const CM_SHEETS = ['spirit/element/codeMirror/lib/codemirror.css', 'spirit/element/codeMirror/theme/material-darker.css', 'spirit/element/codeMirror/addon/dialog/dialog.css'];
const CM_FILES = ['spirit/element/codeMirror/lib/codemirror.js', 'spirit/element/codeMirror/mode/javascript/javascript.js',
  'spirit/element/codeMirror/mode/css/css.js', 'spirit/element/codeMirror/mode/xml/xml.js', 'spirit/element/codeMirror/mode/markdown/markdown.js',
  'spirit/element/codeMirror/mode/htmlmixed/htmlmixed.js', 'spirit/element/codeMirror/addon/dialog/dialog.js',
  'spirit/element/codeMirror/addon/search/searchcursor.js', 'spirit/element/codeMirror/addon/search/search.js',
  'spirit/element/codeMirror/addon/search/jump-to-line.js'];
const faceScripts = function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8');
  return (faceHtml.replace(/<!--[\s\S]*?-->/g, '').match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || []).map(function (s) { const m = /^<script src="\/([^"]+)"><\/script>$/.exec(s); return m ? m[1] : s; });
};
test.run('face.html says it is a face (data-spirit="face"), and its first script tag loads /spirit/script.js', 0.2, function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8');
  return (/<html[^>]*data-spirit="face"/.test(faceHtml) && faceScripts()[0] === 'spirit/script.js') || false;
}, test.limit.quick);
test.run('face.html loads codeMirror\'s library, its modes and its add-ons, each by a script tag of its own', 0.2, function () {
  const s = faceScripts();
  return CM_FILES.every(function (f) { return s.indexOf(f) !== -1; }) || false;
}, test.limit.quick);
test.run('face.html loads codeMirror\'s library before its modes and add-ons', 0.2, function () {
  const s = faceScripts();
  const lib = s.indexOf(CM_FILES[0]);
  return (lib !== -1 && CM_FILES.slice(1).every(function (f) { return s.indexOf(f) > lib; })) || false;
}, test.limit.quick);
// goal/G49.62 (Andy: "preload that library with the html page same as codeMirror"; box v5 step 2 and 4): markdown-it by a script tag of its own, a file of
// spirit/element/markdownIt/ that is there, and the viewer's sheet, spirit/element/mdViewer/mdViewer.css, linked beside it.
const MD_FOLDER = 'spirit/element/markdownIt/';
test.run('face.html loads markdown-it by a script tag of its own, a file of spirit/element/markdownIt/ that exists', 0.2, function () {
  const mine = faceScripts().filter(function (f) { return f.indexOf(MD_FOLDER) === 0; });
  return (mine.length === 1 && fs.existsSync(path.join(RUN, mine[0])) && fs.existsSync(path.join(RUN, MD_FOLDER, 'LICENSE'))) || false;
}, test.limit.quick);
test.run('face.html links the viewer\'s sheet, spirit/element/mdViewer/mdViewer.css, and it is there', 0.2, function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return (/<link[^>]*href="\/spirit\/element\/mdViewer\/mdViewer\.css"/.test(faceHtml) && fs.existsSync(path.join(RUN, 'spirit', 'element', 'mdViewer', 'mdViewer.css'))) || false;
}, test.limit.quick);
test.run('face.html loads no other script than spirit/script.js, codeMirror\'s files and markdown-it\'s', 0.2, function () {
  const s = faceScripts();
  return (s.length > 0 && s.every(function (f) { return f === 'spirit/script.js' || CM_FILES.indexOf(f) !== -1 || f.indexOf(MD_FOLDER) === 0; })) || false;
}, test.limit.quick);
test.run('the node serves face.html byte for byte as it is on disk', 0.2, async function () {
  const served = await new Promise(function (resolve) {
    const chunks = [];
    const res = { writeHead: function () {}, setHeader: function () {}, end: function (b) { if (b) chunks.push(Buffer.from(b)); resolve(Buffer.concat(chunks)); } };
    // serveCommon's sendFile is the one server's since goal/G49.25 (box v16); required, it starts nothing.
    try { require(path.join(RUN, 'spirit', 'server', 'script.js')).sendFile(res, path.join(RUN, 'spirit', 'shell', 'face.html')); } catch (e) { resolve(Buffer.alloc(0)); }
  });
  return served.equals(fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'))) || false;
}, test.limit.quick);
// goal/G49.25, box v16: serveCommon, the node's and the relay's servers are the one server now; the relay's own code is the relay branch's.
test.run('no server pastes spirit.js into a page, and inlineSpirit is gone from the one server and the relay\'s own code', 0.2, function () {
  const serverSrc = ['spirit/server/script.js', 'spirit/relay/server/script.js', 'spirit/relay/processor/script.js'].map(function (f) { return fs.readFileSync(path.join(RUN, f), 'utf8'); }).join('\n');
  return !/inlineSpirit/.test(serverSrc) || false;
}, test.limit.quick);
test.run('on the home node\'s page spirit.js gets spirit/shell/boot/script.js alone and runs it, spirit.faceBooted answering; the seal waits for a face', 0.2, async function () {
  const injected = T.injected = [];
  const faceWindow = T.faceWindow = {
    fetch: function (url) {
      // The node's addresses, each its own run path (goal/G49.13: no page address map).
      const file = path.join(RUN, String(url).replace(/^\/+/, ''));
      const there = fs.existsSync(file);
      return Promise.resolve({ status: there ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(there ? new Uint8Array(fs.readFileSync(file)).buffer : new ArrayBuffer(0)); } });
    },
    TextDecoder: TextDecoder, console: console, Promise: Promise, URL: URL, setTimeout: setTimeout,
    // The home node's own page, on loopback (goal/G43.18: a face on a relay logs in first, with spirit.faceLogin).
    location: { hostname: '127.0.0.1' },
    document: {
      readyState: 'complete',
      querySelector: function () { return null; },
      documentElement: { getAttribute: function (n) { return n === 'data-spirit' ? 'face' : null; } },
      createElement: function () { return { textContent: '' }; },
      body: { appendChild: function (el) { injected.push(el.textContent); } },
      addEventListener: function () {},
    },
  };
  faceWindow.window = faceWindow;
  vm.runInContext(SOURCE, vm.createContext(faceWindow), { filename: 'spirit.js' });
  let booted = null;
  try { await faceWindow.spirit.faceBooted; booted = true; } catch (e) { booted = false; }
  // goal/G41.3: face/ moved into shell/; goal/G43.18: the files under spirit/shell/, at the addresses they had; the link, which
  // requires the seal, is spirit.js's own (Q22).
  const readRun = function (p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return null; } };
  const seal = readRun('spirit/shell/seal/script.js');
  const shellSrc = readRun('spirit/shell/boot/script.js');
  return (booted === true && !!shellSrc && !!seal && injected.length === 1 && injected[0].indexOf(shellSrc) === 0 && injected[0].indexOf(seal) === -1 && SOURCE.indexOf("requireOne('spirit/shell/seal/script.js')") !== -1) || false;
}, test.limit.quick);

// ── 7. THE ONE LOADER, THE SAME IN NODE AND ON A PAGE ────────────────
// 7. spirit.requireScript(path, key): the one loader, the same in node and on a page
test.run('in node, a component by its run-root path answers its module.exports', 0.2, async function () {
  const inNode = await s.requireScript(COMPONENT);
  return inNode === require(path.join(RUN, COMPONENT)) || false;
}, test.limit.quick);
test.run('in node, a component that is not there refuses', 0.2, async function () {
  const missing = await refusedWith(s.requireScript('spirit/noSuchComponent.js'));
  return (!!missing && missing !== 'answered') || false;
}, test.limit.quick);
// ON A PAGE A FILE RUNS AS A PLAIN SCRIPT (goal/G41.7; Andy: "script IS what codeMirror Is, use the require interfaces
// that exists in spirit.js or boot.js, NOTHING HAND-ROLLED"): no module box, so a file written for both takes its page
// branch and puts itself on the page, as every shell element does; a stylesheet is put on as a style.
// THE SAME PLACE ON BOTH SIDES (goal/G49.4; Andy: "have i NOT fucking specified, that on both, browser and node,
// spirit.requireScript() places the loaded script at the exact same motherfucking location/path in the spirit object", "FUCKING
// FIX THAT!!"; G43.32: "helpers with no create are no fucking elements. they live in require."): on a page a required helper
// stands at its path on the spirit object (goal/G49.23), the real object as in node, and the require answers it.
test.run('on a page, spirit/type/string/label/script.js required stands at spirit.type.string.label, the real one, and the require answers it', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const onPage = await wq.spirit.requireScript(PAGE_COMPONENT);
  const placed = placeOf(wq.spirit, PAGE_COMPONENT);
  return (!!placed && typeof placed.isValid === 'function' && onPage === placed && !wq.scriptError) || false;
}, test.limit.quick);
// EACH LOADED SCRIPT TOLD ITS PATH (goal/G49.20, box v31: "for isBrowser() the loader puts the script's path on its module box
// before it runs, and on its handed-out object after; for isNode(), the module's own file name gives it, and the loader will
// reduce it the the spirit path"): the object the loader hands out carries _spiritPath, its run path.
test.run('in node, the object the loader hands out carries _spiritPath, its run path spirit/relayUrl/script.js', 0.2, async function () {
  const got = await s.requireScript(COMPONENT);
  return (!!got && got._spiritPath === COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, the object the loader hands out carries _spiritPath, its run path spirit/type/string/label/script.js', 0.2, async function () {
  if (!T.wq) return false;
  const got = await T.wq.spirit.requireScript(PAGE_COMPONENT);
  return (!!got && got._spiritPath === PAGE_COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, spirit/client/script.js required stands at spirit.client, the real one, and the require answers it', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  let onPage = null;
  try { onPage = await wq.spirit.requireScript('spirit/client/script.js'); } catch (e) { onPage = null; }
  // goal/G49.23: the store at its path, spirit.client (no spirit.required).
  const placed = wq.spirit.client;
  return (!!placed && typeof placed.makeStore === 'function' && typeof placed.viewAt === 'function' && onPage === placed) || false;
}, test.limit.quick);
test.run('on a page, a stylesheet required is put on the page as a style', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const sheet = await wq.spirit.requireScript('spirit/element/codeMirror/lib/codemirror.css');
  return (!!sheet && wq.styles.length === 1 && /\.CodeMirror/.test(wq.styles[0])) || false;
}, test.limit.quick);
test.run('on a page, a component that is not there refuses not-found', 0.2, async function () {
  if (!T.wq) return false;
  return (await refusedWith(T.wq.spirit.requireScript('spirit/noSuchComponent.js'))) === 'not-found' || false;
}, test.limit.quick);
test.run('on a page, an interface answers its member on window.spirit', 0.2, async function () {
  if (!T.wq) return false;
  const pf = await T.wq.spirit.requireScript('spirit/zzDemo/script.js');
  return pf === T.wq.spirit.zzDemo || false;
}, test.limit.quick);
test.run('on a page, a require with a key answers the peer\'s branch through the home node\'s spirit.peer.post, not its own node\'s', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const pp = await wq.spirit.requireScript('spirit/zzDemo/script.js', 'peerKey2');
  const ppa = await pp.hello({ name: 'x' });
  return (wq.fetched.some(function (f) { return f.url === '/spirit' && JSON.parse(f.body).call === 'spirit.peer.post'; }) && ppa.said === 'hello page peer' && pp !== wq.spirit.zzDemo) || false;
}, test.limit.quick);
// goal/G49.28: the contact list's card read (spirit/element/search/contact/list/script.js, askCard) asks spirit.peerPost on a page
// with how.answer for a card, and reads its card: the node's check of it, which since this item rides the post's delivered
// event (cw, Q3), the page following the post's hash on its stream.
test.run('on a page, a card ask\'s spirit.peerPost with how.answer resolves ok and the node\'s check of the card, off its delivered event', 0.2, async function () {
  if (!T.wq) return false;
  const got = await Promise.race([T.wq.spirit.peerPost('peerKey3', '', { card: true }, { answer: true }), new Promise(function (r) { setTimeout(function () { r(null); }, 3000); })]);
  return (!!got && got.ok === true && !!got.card && got.card.ok === true && got.card.name === 'zed' && got.card.description === 'hi') || false;
}, test.limit.slow, { why: 'it waits up to 3 s for the page to follow the post to its end' });

// ── 7a. spirit.requireScript DE-DUPES, AS NODE'S require DOES (goal/G41.3) ──
// Andy: "spirit.js require() require implementation MUST, like a node.js require, de-dupe the require, it a script was
// already loaded". A path required twice is fetched and run once, every caller getting the same answer; a script the
// boot already loaded counts as required.
// 7a. spirit.requireScript de-dupes: a path is fetched and run once, a script the boot loaded counts as required
test.run('on a page, spirit/type/string/label/script.js required three times, two at once, is fetched once, and every caller gets the same answer', 0.2, async function () {
  const fetchesOf = function (w, p) { return w.fetched.filter(function (f) { return String(f.url).replace(/^\/+/, '') === p; }).length; };
  const dq = page();
  const twice = await Promise.all([dq.spirit.requireScript(PAGE_COMPONENT), dq.spirit.requireScript(PAGE_COMPONENT)]);
  const third = await dq.spirit.requireScript(PAGE_COMPONENT);
  return (fetchesOf(dq, PAGE_COMPONENT) === 1 && twice[0] === twice[1] && twice[1] === third && !!twice[0]) || false;
}, test.limit.quick);
test.run('on a face, requiring spirit/shell/boot/script.js after the boot loaded it runs nothing again, and answers', 0.2, async function () {
  if (!T.faceWindow) return false;
  let bootAgain = null;
  const beforeBoot = T.injected.length;
  try { bootAgain = await T.faceWindow.spirit.requireScript('spirit/shell/boot/script.js'); } catch (e) { bootAgain = e; }
  const refusedAgain = !bootAgain || bootAgain instanceof Error || (typeof bootAgain === 'object' && (bootAgain.code || bootAgain.ok === false));
  return (T.injected.length === beforeBoot && !refusedAgain) || false;
}, test.limit.quick);

// ── 7c. spirit.required, AND THE NODE ANSWERS AT ONCE (goal/G43.32) ──
// Andy: "spirit.requireScript() both on the node, AND on the browser should simply install every script required, at the
// following point: spirit.required.<path.of.fucking.script>. - no name collisions - easily checkable if script is
// already loaded.", and "box that spirit.requireScript() on the node is just a path-translating wrapper": on the node it
// answers the module at once, as require does; an interface is still bound by asking a node.
// 7c. spirit.<path>, and on the node spirit.requireScript answers the module at once
// A folder's script.js stands at its folder's own name (goal/G49.9, box v5), so its last key is dropped; since goal/G49.23
// on the spirit object itself, its first key spirit the object (no spirit.required).
function placeOf(sp, p) { const keys = String(p).replace(/\.js$/, '').split('/'); if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop(); return keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, sp); }
const real = require(path.join(RUN, COMPONENT));
test.run('on the node, spirit.requireScript of spirit/relayUrl/script.js answers its module.exports at once, not a promise', 0.2, function () {
  const atOnce = s.requireScript(COMPONENT);
  return atOnce === real || false;
}, test.limit.quick);
test.run('on the node, spirit/relayUrl/script.js asked again answers the same module at once', 0.2, function () {
  return s.requireScript(COMPONENT) === real || false;
}, test.limit.quick);
test.run('on the node, spirit/relayUrl/script.js stands at spirit.relayUrl', 0.2, function () {
  return placeOf(s, COMPONENT) === real || false;
}, test.limit.quick);
// A FOLDER'S SCRIPT.JS AND THE FOLDER ARE ONE PLACE (goal/G49.9, box v5: "a folder's script.js stands at its folder's own
// name ... and what the folder holds stands under it"): since goal/G49.20 the app manager is spirit/app/manager/script.js, so
// it stands at its own folder's name, spirit.app.manager (goal/G49.23: on the spirit object itself).
test.run('on the node, spirit/app/manager/script.js stands at spirit.app.manager', 0.2, function () {
  const manager = s.requireScript('spirit/app/manager/script.js');
  return (!!manager && !!s.app && s.app.manager === manager) || false;
}, test.limit.quick);
test.run('on the node, an interface is still bound by asking a node, as a promise', 0.2, function () {
  const iface = s.requireScript('spirit/zzDemo/script.js');
  if (iface && typeof iface.then === 'function') { iface.then(null, function () {}); return true; }
  return false;
}, test.limit.quick);
test.run('on a page, once spirit/type/string/label/script.js is required it stands at spirit.type.string.label', 0.2, async function () {
  const rq = T.rq = page();
  await rq.spirit.requireScript(PAGE_COMPONENT);
  return !!placeOf(rq.spirit, PAGE_COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, a script never required has no place on the spirit object', 0.2, function () {
  if (!T.rq) return false;
  const rq = T.rq;
  // goal/G49.23: the places stand on the spirit object itself; the one required stands, the one never required does not.
  return (!!placeOf(rq.spirit, PAGE_COMPONENT) && !placeOf(rq.spirit, 'spirit/noSuchComponent.js')) || false;
}, test.limit.quick);

// ── 7b. spirit.js LOADS THE CACHE ITSELF (goal/G41.3, Q2) ──────────────
// Andy: spirit.js "on start of this client functionality ... AUTOMATICALLY caches ALL streamed datasets", "yes." The
// cache is spirit/client/script.js (spirit.client since goal/G49.23); spirit.js loads it when its client part starts, page and process alike.
// 7b. spirit.js loads the cache itself, on a page and in a process
function isCache(d) { return !!d && typeof d.getPath === 'function' && typeof d.setPath === 'function' && typeof d.addTranslator === 'function'; }
test.run('on a page, once spirit.js has started, spirit.client is the cache, with nothing else loading it', 0.2, async function () {
  const cq = T.cq = page();
  try { await cq.spirit.startPage(); } catch (e) { /* the cache is the question here */ }
  return isCache(cq.spirit.client) || false;
}, test.limit.quick);
// ON THE SPIRIT OBJECT ITSELF (goal/G49.23, box v21, Part 1: "spirit.requireScript() places it's return objects in the spirit
// object, and no longer on spirit.required.spirit"): a script required stands at its path on the instance.
test.run('in node, a required script stands on the spirit object at its path, and not under spirit.required.spirit', 0.2, async function () {
  const got = await s.requireScript('spirit/listLimiter/script.js');
  const under = s.required && s.required.spirit && s.required.spirit.listLimiter;
  return (!!got && s.listLimiter === got && !under) || false;
}, test.limit.quick);
test.run('on a page, the store it loads at start stands on the spirit object at its path, and not under spirit.required.spirit', 0.2, function () {
  const sp = T.cq && T.cq.spirit;
  const under = sp && sp.required && sp.required.spirit && sp.required.spirit.client;
  return (!!sp && isCache(sp.client) && !under) || false;
}, test.limit.quick);
// EACH BRANCH'S ROWS AND READS AT <branch path>.client (goal/G49.23, box v21: "they stand at <branch path>.client, where the
// loader puts the branch's client/script.js by its path (spirit/fs/client/script.js at spirit.fs.client)"; "the client puts
// out its reads as it runs (fs: file, files, ready, watch ...)").
test.run('in node, the fs branch the require hands back has its reads at its client: file, files, ready and watch', 0.2, async function () {
  const fsb = await s.requireScript('spirit/fs/script.js');
  const c = fsb && fsb.client;
  return (!!c && c === s.fs.client && ['file', 'files', 'ready', 'watch'].every(function (k) { return typeof c[k] === 'function'; })) || false;
}, test.limit.quick);
// NO spirit.dataStore (goal/G49.23, box v21; Andy: "no spirit.dataStore"): each branch's rows stand on the branch, at
// <branch path>.client; the spirit object keeps no store of them, in node or on a page.
test.run('in node, the spirit object has no dataStore', 0.2, function () {
  return !('dataStore' in s) || false;
}, test.limit.quick);
test.run('on a page, once spirit.js has started, the spirit object has no dataStore', 0.2, function () {
  return (!!T.cq && !('dataStore' in T.cq.spirit)) || false;
}, test.limit.quick);
// THE RELAY FLAG (goal/G49.25, box v10: "new global, boolean value spirit.IS_RELAY is set to false inside spirit/script.js";
// only the relay sets it true). A process that is no relay, and a page, read false.
test.run('in node, once spirit/script.js is loaded, spirit.IS_RELAY is false', 0.2, function () {
  const inProcess = spawnSync(process.execPath, ['-e', "const s = require(process.argv[1]); process.stdout.write(String(s.IS_RELAY === false));", path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8', timeout: 20000 });
  return (inProcess.stdout === 'true' && s.IS_RELAY === false) || false;
}, test.limit.quick);
test.run('on a page, once spirit.js has started, spirit.IS_RELAY is false', 0.2, function () {
  return (!!T.cq && T.cq.spirit.IS_RELAY === false) || false;
}, test.limit.quick);
// goal/G41.16, Andy: "get rid of thos FUCKING data.js scripts": the file tree's meaning is the files row element's, which
// loads with a files element (rule/26); spirit.js loads the cache and no data script.
test.run('on a page spirit.js loads no data script with the cache, and so no spirit/element/search/file/data.js', 0.2, function () {
  if (!T.cq) return false;
  const cq = T.cq;
  return !/data\.js/.test(JSON.stringify(cq.fetched).replace(/data\.js/g, '')) || false;
}, test.limit.quick);
// goal/G41.19, Andy: no preloading elements: the cache alone; an element comes with whoever draws with it.
test.run('on a page spirit.js loads the cache and no element, and so no files row element with it', 0.2, function () {
  if (!T.cq) return false;
  const preloaded = T.cq.fetched.map(function (f) { return String(f.url) + ' ' + String(f.body || ''); }).filter(function (u) { return !/data\.js/.test(u) && /shell\//.test(u); });
  return !preloaded.length || false;
}, test.limit.quick);
test.run('in a process, requiring spirit.js gives spirit.client, the cache', 0.2, function () {
  const inProcess = spawnSync(process.execPath, ['-e', "const s = require(process.argv[1]); const d = s.client; process.stdout.write(String(!!d && typeof d.getPath === 'function' && typeof d.setPath === 'function' && typeof d.addTranslator === 'function'));", path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8', timeout: 20000 });
  return inProcess.stdout === 'true' || false;
}, test.limit.quick);

// ── 8. A MODULE THAT DOES NOT LOAD spirit.js FIRST GOES RED ──────────
// The module rules are in the old general rules module (split into the rule modules with goal/G49.27) since goal/G47.1, box v94, 2; their own test,
// a module whose first require is not spirit.js goes red, is that rule module's.

// ── 9. NO API UP FRONT, ON A REAL PAGE (goal/G43.27) ──────────
// Andy: "MAKE SURE spirit.js doesn't load every fucking api upfront!!!!!!!!!!!!!!", and (G41.3) "lazy-load, is a
// tree....". A real page (headless Chrome) of a scratch node, the home page loaded as a user opens it, every call to the
// node's door counted. Never a live node.
// 9. no api up front, on a real page
const H = require(path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js'));
const L = {};
// Every call to the node's door, as the page sends it: { call, args }.
function calls() {
  return L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && m.params.request.postData; })
    .map(function (m) { try { return JSON.parse(m.params.request.postData); } catch (e) { return null; } }).filter(Boolean);
}
// AN OLD-SHAPE BRANCH OF ITS OWN (goal/G49.35: with icons moved, no branch of the tree the page leaves untouched is of the old shape,
// so one is planted in this scratch node's tree before the node starts, as spirit/fs/dataset/test/script.js does): its api.js, naming
// one verb and requiring its companion data.js, and that data.js; neither script.js nor a <name>.json.
const PLANTED_OLD = 'spirit/zzoldshape';
function plantOldShape(run) {
  const d = path.join(run, 'spirit', 'zzoldshape');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'api.js'), "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zzoldshape/data.js'); else window.spirit.requireScript('spirit/zzoldshape/data.js');\nmodule.exports = { verbs: { zzping: {} } };\n");
  fs.writeFileSync(path.join(d, 'data.js'), "'use strict';\nif (typeof module !== 'undefined' && module) module.exports = {};\n");
}
test.run('a scratch node comes up with a headless page on it', 0.2, async function () {
  L.node = await H.scratchNode({ before: plantOldShape });
  L.page = L.node.up ? await H.chromePage(H.findChrome()) : null;
  if (!L.node.up || !L.page || L.page.error) { L.page = null; return false; }
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
// THE SPIRIT BRANCH, PART 2 (goal/G49.23, box v22 Part 2; Andy: "GO ON PART TWO"): "the node and event branches verbs move into
// the spirit branch"; "on the wire they are spirit.card, spirit.debug, spirit.setName, spirit.setDescription, spirit.rotateCipher,
// spirit.publish, spirit.subscribe; node.* and event.* are gone".
// goal/G49.52: the table is what the verb files say, not a copy of them kept here: debug, publish and subscribe say their arguments by
// types now (the open payload is publish's and subscribe's alone).
const SPIRIT_VERB_NAMES = ['card', 'debug', 'setName', 'setDescription', 'rotateCipher', 'publish', 'subscribe'];
const requestFile = function (name) { try { return JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', name + '.json'), 'utf8')).request; } catch (e) { return undefined; } };
test.run('spirit/script.js puts out the spirit branch\'s seven verbs, card, debug, setName, setDescription, rotateCipher, publish and subscribe, each argument said as its verb file says it', 0.2, function () {
  const v = s.verbs;
  if (!v || typeof v !== 'object') return false;
  return JSON.stringify(Object.keys(v).filter(function (k) { return k !== 'branch' && k !== 'verb'; }).sort()) === JSON.stringify(SPIRIT_VERB_NAMES.slice().sort()) &&
    SPIRIT_VERB_NAMES.every(function (k) { const f = requestFile(k); return f !== undefined && JSON.stringify(v[k] || null) === JSON.stringify(f); }) || false;
}, test.limit.quick);
// THE ASKS THAT SAY WHAT A CALLER MAY REACH (goal/G49.45, box v11, point 2b): "Both are the spirit branch's verbs, spirit.branch
// and spirit.verb, with spirit/branch.json and spirit/verb.json holding request and reply." The shapes agreed in the box's
// review: spirit.branch {} → {branches}, spirit.verb {branch, which} → {verbs}.
function verbFile(name) { try { return JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', name + '.json'), 'utf8')); } catch (e) { return null; } }
test.run('spirit/script.js puts out spirit.branch with no argument, and spirit.verb taking branch and which', 0.2, function () {
  const v = s.verbs || {};
  return (!!v.branch && Object.keys(v.branch).length === 0 && !!v.verb && JSON.stringify(Object.keys(v.verb).sort()) === JSON.stringify(['branch', 'which'])) || false;
}, test.limit.quick);
test.run('spirit/branch.json holds an empty request and a reply naming branches', 0.2, function () {
  const j = verbFile('branch');
  return (!!j && !!j.request && Object.keys(j.request).length === 0 && !!j.reply && Object.keys(j.reply).indexOf('branches') !== -1) || false;
}, test.limit.quick);
test.run('spirit/verb.json holds a request naming branch and which, and a reply naming verbs', 0.2, function () {
  const j = verbFile('verb');
  return (!!j && !!j.request && JSON.stringify(Object.keys(j.request).sort()) === JSON.stringify(['branch', 'which']) && !!j.reply && Object.keys(j.reply).indexOf('verbs') !== -1) || false;
}, test.limit.quick);
// One call on the node's door, as a page sends it: its status, and its body read as JSON when it is one; a stream is let go
// once its head has come.
async function door(call, args) {
  if (!L.node || !L.node.up) return null;
  const ac = new AbortController();
  try {
    const r = await fetch(L.node.base + '/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }), signal: ac.signal });
    const type = String(r.headers.get('content-type') || '');
    if (/event-stream/.test(type)) { ac.abort(); return { status: r.status, stream: true }; }
    let body = null; try { body = await r.json(); } catch (e) { body = null; }
    return { status: r.status, body: body };
  } catch (e) { return { status: 0, error: String(e && e.message || e) }; }
}
test.run('on the node, spirit.card answers the node\'s card, and node.card is refused', 0.2, async function () {
  const yes = await door('spirit.card', {});
  const no = await door('node.card', {});
  return (!!yes && yes.status === 200 && !!yes.body && typeof yes.body.publicKey === 'string' && !!no && no.status !== 200) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP twice' });
test.run('on the node, spirit.subscribe opens the stream, and event.subscribe is refused', 0.2, async function () {
  const yes = await door('spirit.subscribe', {});
  const no = await door('event.subscribe', {});
  return (!!yes && yes.status === 200 && yes.stream === true && !!no && no.status !== 200 && !no.stream) || false;
}, test.limit.slow, { why: 'it opens the node stream over HTTP twice' });
// A BRANCH WHOSE NAME IS LONGER THAN A WORD (goal/G49.58, step 5; box v32, Andy 2026-12-08 14:29: "i agree to the types, go!"): the app
// spirit.app.cognitive.job.identifyDocStaleness is 46 bytes, over the 32 of spirit.type.string.word, and spirit.branch answered bad-reply for the
// whole node once it was on. A scratch node of its own, with an app of a 37-byte name planted and on.
const LONG = 'zzLongBranchNameForTheDoor';
const LONGID = 'spirit.app.' + LONG;
const D = { node: null };
test.run('spirit.branch and spirit.verb declare their branch as a path, not a word', 0.2, function () {
  const b = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'branch.json'), 'utf8'));
  const v = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'verb.json'), 'utf8'));
  return (JSON.stringify(b.reply.branches) === '["spirit/type/string/path/script.js"]' && v.request.branch === 'spirit/type/string/path/script.js') || false;
}, test.limit.quick);
test.run('a scratch node comes up with an app named over 32 bytes planted and on', 0.2, async function () {
  D.node = await H.scratchNode({ before: function (run) {
    const dir = path.join(run, 'spirit', 'app', LONG);
    fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🎲', label: 'Long', intrinsic: false }));
    fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Does nothing.', request: {}, reply: {} }));
    fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
    fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), "'use strict';\nrequire('../../../script.js');\nspirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: {}, handler: function () { return {}; } } }, {});\n");
    const state = path.join(run, 'spirit', 'state', 'app', LONG);
    fs.mkdirSync(state, { recursive: true });
    fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  } });
  return (!!D.node && D.node.up && LONG.length + 'spirit.app.'.length > 32) || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
const doorOf = async function (call, args) {
  if (!D.node || !D.node.up) return null;
  try {
    const r = await fetch(D.node.base + '/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: await r.json().catch(function () { return null; }) };
  } catch (e) { return null; }
};
test.run('on the node, spirit.branch answers with the app of the long name among the branches, and no bad-reply', 0.2, async function () {
  const r = await doorOf('spirit.branch', {});
  return (!!r && r.status === 200 && !!r.body && Array.isArray(r.body.branches) && r.body.branches.indexOf(LONGID) !== -1) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP' });
test.run('on the node, spirit.verb answers the verbs of the app of the long name', 0.2, async function () {
  const r = await doorOf('spirit.verb', { branch: LONGID, which: '' });
  return (!!r && r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.indexOf('run') !== -1) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP' });
test.after(async function () { try { if (D.node) await D.node.release(); } catch (e) { /* freed as this process ends */ } });
test.run('spirit/node/ and spirit/event/ are gone, and each of the seven verbs has its spirit/<verb>.json', 0.2, function () {
  const RUNP = path.resolve(__dirname, '..', '..');
  const gone = !fs.existsSync(path.join(RUNP, 'spirit', 'node')) && !fs.existsSync(path.join(RUNP, 'spirit', 'event'));
  return (gone && SPIRIT_VERB_NAMES.every(function (k) { return fs.existsSync(path.join(RUNP, 'spirit', k + '.json')); })) || false;
}, test.limit.quick);
// "spirit/event/event.js, the stream's engine on the node, becomes spirit/eventEngine/script.js"
test.run('spirit/eventEngine/script.js is the stream\'s engine: it puts out createEvents', 0.2, async function () {
  let e = null; try { e = await s.requireScript('spirit/eventEngine/script.js'); } catch (x) { e = null; }
  return (!!e && typeof e.createEvents === 'function') || false;
}, test.limit.quick);
test.run('the page called verbs as it loaded', 0.2, async function () {
  if (!L.page) return false;
  // The home page as a user opens it, then a while for it to settle.
  await L.page.send('Page.navigate', { url: L.node.base + '/' });
  await H.until(function () { return L.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000);
  await H.sleep(6000);
  L.atLoad = calls();
  // goal/G49.45: a branch's verb names are asked with spirit.verb {branch, which}, the branches with spirit.branch; 'api' is gone.
  const isAsk = function (c) { return c.call === 'api' || c.call === 'spirit.verb' || c.call === 'spirit.branch'; };
  L.verbCalls = L.atLoad.filter(function (c) { return !isAsk(c); });
  L.asked = L.atLoad.filter(function (c) { return isAsk(c) && c.args && c.args.branch; }).map(function (c) { return String(c.args.branch); });
  return L.verbCalls.length > 0 || false;
}, test.limit.slow, { why: 'it opens the home page and waits 6 s' });
test.run('on a real page, the page never asks for every branch, spirit.branch or an ask with no branch', 0.2, function () {
  if (!L.atLoad) return false;
  const whole = L.atLoad.filter(function (c) { return (c.call === 'api' || c.call === 'spirit.branch' || c.call === 'spirit.verb') && !(c.args && c.args.branch); });
  return !whole.length || false;
}, test.limit.quick);
test.run('on a real page, no branch\'s api is asked that the page neither calls nor reads the data of', 0.2, function () {
  if (!L.atLoad) return false;
  // A BRANCH WHOSE CLIENT THE PAGE LOADED IS USED (goal/G47.1; since goal/G49.38 a branch's data is its client/script.js, loaded
  // with its script.js): a branch whose client the page fetched was asked for it.
  const fetched = L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && m.params.request.method === 'GET'; })
    .map(function (m) { return m.params.request.url.replace(L.node.base, '').replace(/^\//, '').replace(/[?#].*$/, ''); });
  const readData = function (f) { return fetched.indexOf(String(f).split('.').join('/') + '/client/script.js') !== -1; };
  const calledOn = function (f) { return L.verbCalls.some(function (c) { return String(c.call).indexOf(f + '.') === 0; }); };
  const unused = Array.from(new Set(L.asked)).filter(function (f) { return !calledOn(f) && !readData(f); });
  return !unused.length || false;
}, test.limit.quick);
// NO FILE IT DOES NOT NEED YET (Andy: "all, spirit.js still seems to be loading all sorts of shit that it doesn't need
// yet.", and "wsl, why didn't you make sure of this?"). Every file the page fetched as it loaded, with what asked for it.
test.run('the page fetched more than two scripts as it loaded', 0.2, function () {
  if (!L.atLoad) return false;
  L.gets = L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && m.params.request.method === 'GET'; }).map(function (m) {
    const frames = (m.params.initiator && m.params.initiator.stack && m.params.initiator.stack.callFrames) || [];
    return { file: m.params.request.url.replace(L.node.base, '').replace(/^\//, '').replace(/[?#].*$/, ''), by: frames.length ? frames[0].url.replace(L.node.base, '').replace(/^\//, '') : '' };
  });
  L.scripts = L.gets.filter(function (g) { return /\.js$/.test(g.file); });
  return L.scripts.length > 2 || false;
}, test.limit.quick);
test.run('on a real page, no file is fetched twice as the page loads', 0.2, function () {
  if (!L.gets) return false;
  const counted = {};
  L.gets.forEach(function (g) { counted[g.file] = (counted[g.file] || 0) + 1; });
  const again = Object.keys(counted).filter(function (f) { return counted[f] > 1; });
  return !again.length || false;
}, test.limit.quick);
// A script comes when something requires it: spirit.requireScript (spirit.js) loads it, never a list fetched up front.
// face.html asks for spirit.js and codeMirror's files by its own tags (goal/G49.15, box v16), spirit.js for the shell's boot.js;
// every other script is spirit.requireScript's.
test.run('on a real page, every script is loaded by spirit.requireScript when something requires it, and none from a list up front', 0.2, function () {
  if (!L.scripts) return false;
  const listed = L.scripts.filter(function (g) { return g.file !== 'spirit/script.js' && g.file !== 'spirit/shell/boot/script.js' && CM_FILES.indexOf(g.file) === -1 && g.file.indexOf(MD_FOLDER) !== 0 && g.by !== 'spirit/script.js'; });
  return !listed.length || false;
}, test.limit.quick);
// A dialog's parts come when it opens: the home page opens no app's detail, so none of its files is fetched.
test.run('on a real page, no detail is open, and none of an app detail\'s files is fetched', 0.2, function () {
  if (!L.gets) return false;
  const detail = L.gets.filter(function (g) { return /^spirit\/element\/search\/app\/detail\/script\.js$|^spirit\/element\/appInstaller\/script\.js$|^spirit\/element\/search\/app\/(serverDEBUG|changeAppIcon|changeAppLabel|rowFormSetShell)\.js$/.test(g.file); });
  return !detail.length || false;
}, test.limit.quick);
test.run('on a real page, no branch\'s api is asked twice', 0.2, function () {
  if (!L.atLoad) return false;
  const twice = Array.from(new Set(L.asked)).filter(function (f) { return L.asked.filter(function (x) { return x === f; }).length > 1; });
  return !twice.length || false;
}, test.limit.quick);
// AN OLD-SHAPE BRANCH IS NO BRANCH (goal/G49.38; Andy: "I'm talking about removing ALL legacy app AND branch support"): the folder
// planted before the node started (plantOldShape, above), api.js and data.js and no script.js, is asked for its verbs as any
// branch is, and the node answers none: it reads no api.js as a branch's interface. The node answers api as a list of branch names,
// and {api: {branch}} as that branch's verb names, [] for none (goal/G49.41, Q9).
test.run('a planted folder of the old branch shape, api.js and data.js and no script.js, is no branch: the node names it in no list and answers no verb for it', 0.2, async function () {
  if (!L.atLoad) return false;
  // goal/G49.45: the list is spirit.branch {} → {branches}, a branch's verbs spirit.verb {branch, which} → {verbs}.
  const list = await door('spirit.branch', {});
  const a = await door('spirit.verb', { branch: 'spirit.zzoldshape', which: '' });
  const names = list && list.body && list.body.branches;
  return (!!list && list.status === 200 && Array.isArray(names) && names.length > 0 && names.indexOf('spirit.zzoldshape') === -1 && names.indexOf('zzoldshape') === -1
    && !!a && a.status === 200 && !!a.body && Array.isArray(a.body.verbs) && a.body.verbs.length === 0) || false;
}, test.limit.quick);

// AN APP SWITCHED ON AFTER THE PAGE LOADED WORKS, NO RELOAD (Andy, Q1: "shouldn't it work without making a call, since
// the elements will trigger the necessary calls?", and "wsl, make sure your reds assert that as well!"). desk, off when
// the page loaded, is switched on from the page; once its server answers, the Desk element is opened on that same page:
// it asks desk itself and draws its list, never "the desk server did not answer".
test.run('desk, off at load, is switched on from the page with app.active', 0.2, async function () {
  if (!L.atLoad) return false;
  // desk by its id, spirit.app.desk, and its verbs under it (goal/G49.19: desk.items.search is no verb).
  L.on = await L.page.evaluate("window.spirit.readyPromise.then(function (s) { return Promise.resolve(s.requireScript('spirit/app/script.js')).then(function (app) { return app.activeApp({ key: 'spirit.app.desk', active: true }); }); }).then(function (r) { return !!(r && r.ok); }, function () { return false; })");
  return L.on === true || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('the desk server answers the page once switched on', 0.2, async function () {
  let up = '';
  if (L.on === true) {
    await H.until(async function () {
      up = await L.page.evaluate("fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.desk.items.search', args: { text: '', currentGoalOnly: false, goalsOnly: false, includeClosed: false } }) }).then(function (r) { return String(r.status); })");
      return up === '200';
    }, 40000);
  }
  L.up = up;
  return up === '200' || false;
}, test.limit.long, { why: 'it switches desk on and waits for its server' });
test.run('on a real page, the Desk element opens on the page that loaded before desk was on', 0.2, async function () {
  if (L.up !== '200') return false;
  const mark = L.page.heard.length;
  const drawn = await L.page.evaluate("(function () { var d = document.createElement('div'); document.body.appendChild(d);" +
    " return Promise.resolve(window.spirit.requireScript('spirit/app/desk/element/script.js')).then(function (el) { el.create(d, {});" +
    " return new Promise(function (r) { var t0 = Date.now(); (function look() { var n = d.querySelectorAll('*').length; if ((n > 0 && d.innerText.trim()) || Date.now() - t0 > 8000) r(JSON.stringify({ text: d.innerText, nodes: n })); else setTimeout(look, 200); })(); }); }," +
    " function () { return JSON.stringify({ refused: true }); }); })()");
  let got = {};
  try { got = JSON.parse(drawn); } catch (e) { got = { refused: String(drawn) !== '' }; }
  L.got = got;
  // Its ask may follow its first draw: heard for up to 8 s more (goal/G49.41), no longer.
  const deskAsk = function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && /"call":"spirit\.app\.desk\.items\.search"/.test(m.params.request.postData || ''); };
  await H.until(function () { return Promise.resolve(L.page.heard.slice(mark).some(deskAsk)); }, 8000);
  L.deskAsked = L.page.heard.slice(mark).filter(function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && /"call":"spirit\.app\.desk\.items\.search"/.test(m.params.request.postData || ''); });
  return (!got.refused && got.nodes > 0) || false;
}, test.limit.long, { why: 'it draws the Desk element and waits up to 8 s for it to draw' });
test.run('on a real page, the Desk element asks desk itself with spirit.app.desk.items.search, and no reload', 0.2, function () {
  if (!L.got) return false;
  return L.deskAsked.length > 0 || false;
}, test.limit.quick);
test.run('on a real page, the Desk list draws and never says "the desk server did not answer"', 0.2, function () {
  if (!L.got) return false;
  return (!L.got.refused && !/did not answer/.test(String(L.got.text))) || false;
}, test.limit.quick);

// The sections below, each folded in from a file of its own, run in order after the checks above.

// ── spirit.js ASKS FS.path NOWHERE (goal/G43.27, requirement 6) ──
// spirit.js read as it is, comments stripped.
function codeOf(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }
// Line ends aside: a Windows checkout (autocrlf) holds CRLF where git holds LF.
function read(rel) { const f = path.join(RUN, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; }
const C = {};
test.run('spirit.js asks FS.path nowhere', 0.2, function () {
  C.sj = codeOf(read('spirit/script.js'));
  return (C.sj.length > 1000 && !/\.FS\.path\s*\(|FS\.path\b/.test(C.sj)) || false;
}, test.limit.quick);

// ── THE PAGE'S STREAM COMES BACK AFTER ITS NODE RESTARTS (goal/G47.1, cleaning; Andy: "AND OF COURSE THE FUCKING SHELL NEVER
// EVER FUCKING RECONNECTS AFTER A FUCKING RESTART OF THE NODE..."). A face page on a lab node, a subscriber of spirit.eventStream
// counting what the page's one stream hands it; the node restarted on the same port. The stream must come back by itself.
// On the file's own lab node and page (L, part 9 above): a test file holds lab nodes for its whole run, so asking another
// would wait for one of its own; the restart is the last thing done to L.node.
const RC = { before: 0 };
test.run('a face page opens, its stream handing a subscriber the node\'s snapshot', 0.2, async function () {
  if (!L.page || !L.node || !L.node.up) return false;
  await L.page.send('Page.navigate', { url: L.node.base + '/' });
  await H.until(function () { return L.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000);
  await L.page.evaluate('window.spirit.readyPromise.then(function () { window.zzHeard = 0; window.spirit.eventStream.subscribe({ onSnapshot: function () { window.zzHeard += 1; }, onUpdate: function () { window.zzHeard += 1; } }); return true; })');
  const ok = await H.until(function () { return L.page.evaluate('(window.zzHeard || 0) > 0'); }, 20000);
  RC.before = await L.page.evaluate('window.zzHeard || 0');
  return !!ok || false;
}, test.limit.slow, { why: 'it opens a face page and waits for its stream' });
test.run('after its node restarts on the same port, the page\'s stream comes back by itself: the node is heard again within 60 s', 0.8, async function () {
  if (!RC.before) return false;
  await L.node.restart();
  const back = await H.until(function () { return L.page.evaluate('(window.zzHeard || 0) > ' + RC.before); }, 60000);
  return !!back || false;
}, test.limit.slow, { why: 'it restarts the node and waits for the stream' });

// The element move's checks (goal/G43.5) judge the tree, not spirit.js: they are the general tests' now, the old general rules module (split into the rule modules with goal/G49.27)
// (no file names the old shell folder of the elements, none reaches an element through spirit.elements, none through spirit.element for one spirit/element/
// does not define) and spirit/testicle/test/browser/pageRules/script.js (every element module loads on a page, its factory at its path on the spirit object, goal/G49.23).
// Andy, goal/G47.1: "1, 2 and 3 Belong in spirit/test/script.js", "the rest belong in motherfucking script-sibling-general/browser/node respectively".
const { execSync } = require('child_process');
const REPO = path.resolve(RUN, '../..');

// ── THE FACE LOGIN PART ──
// THE RELAY LOGIN (goal/G43.18, box v29, "The relay login"; spec: ./script.md, its section). Andy's box: "The relay serves a logged-out
// face one plain page, the one-field form, with spirit.js and seal.js only, which make the sealed link home. boot.js,
// shell.css, face.css and every other part of the shell come from the home node over that link.", and "The login is
// spirit.faceLogin, in spirit.js, no app. It holds the relay's own calls, state, login and logout on /face/api, and draws the one
// [/face/api is gone since goal/G49.25: the calls spirit.relay.faceState, faceLogin and faceLogout at the relay's one door, /spirit]
// field when logged out. shell/login/ and its login.json go." A real scratch node, a real relay, a real face and its login,
// and a real Chrome on the face at <name>.localhost, a secure context as a face over https is. A step that could not run is
// red, never skipped.
const { scratchFaceRelay } = H;
const DOMAIN = 'localhost';
const NAME = 'login';
const MAIL = 'bert@example.org';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

async function homeCall(base, verb, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
  const text = await r.text();
  return { status: r.status, text: text, body: parsed(text) };
}
// A request as the face's page sends it, at the face's own host.
function atFace(relay, method, p, body, sid) {
  return new Promise(function (resolve) {
    const b = body === undefined ? '' : JSON.stringify(body);
    const host = NAME + '.' + DOMAIN + ':' + relay.port;
    const headers = { Host: host, Origin: 'http://' + host };
    if (b) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(b); }
    if (sid) headers.Cookie = 'spirit_face=' + sid;
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: method, headers: headers }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, type: String(r.headers['content-type'] || ''), text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(b || undefined);
  });
}
// A real join, the star pressed at home (box v29: a face only on a starred relay), a real face, a real login.
async function faceOf(N, R) {
  // The relay verbs are contact's, the relay named by its row's key (goal/G49.11, box v9); add alone takes the url, and answers the key.
  // Their names are spirit.contact.<verb> since goal/G49.22 (were contact.<verb>).
  const added = await homeCall(N.base, 'spirit.contact.add', { url: R.base, label: 'scratch' });
  const key = String((added.body && added.body.relayKey) || R.relayKey || '');
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL });
  await until(function () { return R.mailed.length > 0; }, 5000);
  const code = R.mailed[0] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(R.mailed[0].text)) || [])[1];
  if (!code) return {};
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL, code: code });
  const star = await homeCall(N.base, 'spirit.contact.faceable', { key: R.relayKey, faceable: true });
  if (star.status !== 200) return {};
  let f = null;
  for (let i = 0; i < 10; i++) { f = await homeCall(N.base, 'spirit.contact.face', { key: key, name: NAME }); if (f.status === 200) break; await sleep(2000); }
  if (!f || f.status !== 200) return {};
  // goal/G49.25: the relay's one door, /spirit (was /face/api, call state and login).
  await until(function () { return atFace(R, 'POST', '/spirit', { call: 'spirit.relay.faceState', args: {} }).then(function (s) { return s.status === 200; }); }, 15000);
  const from = R.mailed.length;
  await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.faceLogin', args: { text: MAIL } });
  await until(function () { return R.mailed.length > from; }, 5000);
  const token = R.mailed[from] && String(R.mailed[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.faceLogin', args: { text: token } });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
// What the page shows: its visible fields, the scripts it loaded, by path, and whether a shell is drawn (Contacts, intrinsic,
// is on every shell's list).
const SEEN = '(function () { var f = Array.prototype.slice.call(document.querySelectorAll("input, textarea, select")).filter(function (e) { return e.offsetParent !== null && e.type !== "hidden"; }); ' +
  'var loaded = performance.getEntriesByType("resource").map(function (e) { return e.name.replace(/^https?:\\/\\/[^/]+/, ""); }); ' +
  'var L = window.spirit && window.spirit.faceLogin; ' +
  'return JSON.stringify({ fields: f.length, loaded: loaded, login: !!L && ["state", "login", "logout"].every(function (k) { return typeof L[k] === "function"; }), shell: /\\bContacts\\b/.test(document.body.innerText) }); }())';

const until = H.until;
const sleep = H.sleep;
// faceLogin: the relay login, a plain page, and the shell from the home node (goal/G43.18)
// "shell/login/ and its login.json go": gone since; a check of a fixed path gone from the tree is a migration's, dropped (goal/G47.1).
const FL = {};
test.run('a real node has a real face on a starred relay, logged in', 0.2, async function () {
  // The page of section 9 and its node are let go first.
  if (L.page && L.page.kid) L.page.kid.kill();
  if (L.node && L.node.child) L.node.child.kill();
  FL.N = await H.scratchNode();
  FL.R = await scratchFaceRelay({ members: [], faceDomain: DOMAIN });
  if (!FL.N.up || !FL.R.up) return false;
  const F = FL.F = await faceOf(FL.N, FL.R);
  return !!F.sid || false;
}, test.limit.long, { why: 'it starts a scratch node and a scratch relay' });
function faceUp() { return !!FL.F && !!FL.F.sid; }
// the box: "The relay serves a logged-out face one plain page ... with spirit.js and seal.js only"
test.run('the relay serves the face its page', 0.2, async function () {
  if (!faceUp()) return false;
  const pageGot = await atFace(FL.R, 'GET', '/');
  return (pageGot.status === 200 && /text\/html/.test(pageGot.type)) || false;
}, test.limit.quick);
async function relayServes(p) {
  if (!faceUp()) return false;
  const g = await atFace(FL.R, 'GET', p);
  return (g.status === 200 && g.text.length > 0) || false;
}
test.run('the relay serves /spirit/script.js', 0.2, function () { return relayServes('/spirit/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/seal/script.js', 0.2, function () { return relayServes('/spirit/shell/seal/script.js'); }, test.limit.quick);
// WHAT THE RELAY SERVES (goal/G49.15, box v16: "the relay list goes. tests must not care."; "the static file serving logic
// should be the exact same on the relay as it is on the node"): judged in the relay's own test,
// spirit/relay/server/test/script.js, against a node (goal/G49.25).

// the box: "The login is spirit.login, in spirit.js, no app ... and draws the one field when logged out"
function faceUrl() { return 'http://' + NAME + '.' + DOMAIN + ':' + FL.R.port + '/'; }
test.run('spirit.faceLogin holds state, login and logout', 0.2, async function () {
  if (!faceUp()) return false;
  const where = H.findChrome();
  if (!where) return false;
  const chrome = FL.chrome = await H.chromePage(where);
  if (chrome.error) { FL.chrome = null; return false; }
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  // THE LOGIN DRAWN, NOT A FIXED 3 s (goal/G49.41): asked until the page shows its login, up to 8 s.
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { return (parsed(t) || {}).login === true; }); }, 8000);
  FL.out = parsed(await chrome.evaluate(SEEN)) || {};
  return FL.out.login === true || false;
}, test.limit.slow, { why: 'it opens the face page in Chrome and waits for its login' });
test.run('logged out, the page shows one field', 0.2, async function () {
  if (!FL.out) return false;
  return FL.out.fields === 1 || false;
}, test.limit.quick);
test.run('logged out, it loads nothing but spirit/script.js, the seal, spirit/shell/seal/script.js, and face.html\'s codeMirror files', 0.2, function () {
  if (!FL.out) return false;
  const others = (FL.out.loaded || []).filter(function (n) {
    const p = String(n).replace(/^\//, '').replace(/[?#].*$/, '');
    return !/^(spirit\/script\.js|spirit\/shell\/seal\/script\.js|favicon\.ico|spirit\/shell\/favicon\.svg)$/.test(p) && CM_FILES.indexOf(p) === -1 && p.indexOf(MD_FOLDER) !== 0 && CM_SHEETS.indexOf(p) === -1 && p !== 'spirit/element/mdViewer/mdViewer.css' && !/^spirit$/.test(p);  // the login's calls at the relay's door (goal/G49.25: was face/api)
  });
  return (Array.isArray(FL.out.loaded) && !others.length) || false;
}, test.limit.quick);

// logged in: the shell comes from the home node, over the link
test.run('the browser holds the login', 0.2, async function () {
  if (!FL.out) return false;
  const set = await FL.chrome.send('Network.setCookie', { name: 'spirit_face', value: FL.F.sid, url: faceUrl(), path: '/' });
  FL.cookie = !!(set.result && set.result.success);
  return FL.cookie || false;
}, test.limit.quick);
test.run('logged in, the face draws the home node\'s shell', 0.2, async function () {
  if (!FL.out) return false;
  const chrome = FL.chrome;
  await chrome.send('Page.navigate', { url: faceUrl() });
  FL.drew = await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.shell === true; }); }, 30000);
  FL.inn = parsed(await chrome.evaluate(SEEN)) || {};
  return !!FL.drew || false;
}, test.limit.long, { why: 'it opens the face page and waits for the shell' });
test.run('logged in, none of boot.js, shell.css or face.css came as the relay\'s own file', 0.2, function () {
  if (!FL.inn) return false;
  const plainGets = (FL.inn.loaded || []).filter(function (n) { return /^\/shell\/(boot\.js|face\.css)|^\/shell\.css/.test(n); });
  return (!!FL.drew && !plainGets.length) || false;
}, test.limit.quick);

// the box: spirit.faceLogin "holds ... logout"
test.run('logged out by spirit.faceLogin.logout, the page shows the one field again', 0.2, async function () {
  if (!FL.out) return false;
  const chrome = FL.chrome;
  await chrome.evaluate('Promise.resolve(window.spirit.faceLogin.logout()).then(function () { return true; }, function () { return false; })');
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  // The one field drawn again, asked up to 8 s (goal/G49.41), not a fixed 3 s.
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.fields === 1 && v.shell === false; }); }, 8000);
  const after = parsed(await chrome.evaluate(SEEN)) || {};
  FL.loggedOut = true;
  return (after.fields === 1 && after.shell === false) || false;
}, test.limit.slow, { why: 'it logs out, reloads the page and waits 3 s' });
test.run('after the logout the relay holds the login no more', 0.8, async function () {
  if (!FL.loggedOut) return false;
  const st = await atFace(FL.R, 'POST', '/spirit', { call: 'spirit.relay.faceState', args: {} }, FL.F.sid);  // goal/G49.25: was /face/api
  return (st.status === 200 && !/"loggedIn":\s*true/.test(st.text)) || false;
}, test.limit.quick);

// The worlds above, freed once: by the last world before it takes a node of its own (the lab holds five, and these hold
// them all), or at the end, whatever ran.
// A node is freed by its release (it stops the node and hands its lab node back); killing its child alone keeps the lab
// node held.
let earlierFreed = false;
async function freeEarlierWorlds() {
  if (earlierFreed) return;
  earlierFreed = true;
  for (const x of [L, C]) { if (x.page && x.page.kid) { try { x.page.kid.kill(); } catch (e) { /* gone */ } } }
  try { if (FL.chrome && FL.chrome.kid) FL.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (FL.R) FL.R.stop(); } catch (e) { /* gone */ }
  for (const n of [L.node, C.node, FL.N]) {
    if (!n) continue;
    try { if (typeof n.release === 'function') await n.release(); else if (n.child) n.child.kill(); } catch (e) { /* freed as this process ends */ }
  }
}
test.after(async function () {
  if (T.node) T.node.close();
  for (const r of [T.root, T.bare]) { if (r) { try { fs.rmSync(r, { recursive: true, force: true }); } catch (e) { /* scratch */ } } }
  await freeEarlierWorlds();
});


// ── A STREAM GONE SILENT IS RESET (goal/G47.1, box v148: "5 seconds without a spirit event, the stream resets: the page's
// stream reader stamps the time of every byte that comes in, beats included, and checks each second; after 5 s of nothing
// it cancels that stream first, so the dead one holds no connection, says the stream is down, and opens a new one at once.") ──
// A page on a scratch node, reached through a go-between of this test: once it goes quiet, it stops reading what the node
// sends, so the page's socket stays open and nothing comes, as on Andy's frozen tab (cw: "the node is sending and the
// socket is open, but your page stopped taking what arrives"). Within the 5 s and a second's grace, the page sends a new
// spirit.subscribe of its own; then the go-between passes bytes on again. A go-between, not a paused node, so the check
// judges on Windows as on Linux (Andy, goal/G47.1: "so you both FIX the red in spirit.js"; it judged nothing on Windows).
const SIL = {};
// A go-between: every request to it is sent on to the node, named as the node's own (a personal node answers only a host,
// origin and referer of its own address); quiet(true) stops reading what the node answers, on every answer open and to
// come, so the page's socket stays open and nothing arrives; quiet(false) reads again.
function goBetween(port) {
  const answers = [];
  const own = '127.0.0.1:' + port;
  let still = false;
  const server = http.createServer(function (req, res) {
    const headers = Object.assign({}, req.headers, { host: own });
    if (headers.origin) headers.origin = 'http://' + own;
    if (headers.referer) headers.referer = String(headers.referer).replace(/^http:\/\/[^/]+/, 'http://' + own);
    const out = http.request({ host: '127.0.0.1', port: port, method: req.method, path: req.url, headers: headers }, function (answer) {
      answers.push(answer);
      res.writeHead(answer.statusCode, answer.headers);
      if (still) answer.pause();
      answer.on('data', function (b) { res.write(b); });
      answer.on('end', function () { res.end(); });
      answer.on('error', function () { res.destroy(); });
    });
    out.on('error', function () { res.destroy(); });
    res.on('close', function () { if (!res.writableEnded) out.destroy(); });
    req.pipe(out);
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () {
      resolve({
        base: 'http://127.0.0.1:' + server.address().port,
        quiet: function (on) { still = !!on; answers.forEach(function (a) { if (still) a.pause(); else a.resume(); }); },
        stop: function () { answers.forEach(function (a) { a.destroy(); }); server.closeAllConnections(); server.close(); },
      });
    });
  });
}
test.run('a page on a scratch node has its stream open', 0.2, async function () {
  await freeEarlierWorlds();
  SIL.node = await H.scratchNode();
  if (!SIL.node.up) return false;
  SIL.gate = await goBetween(Number(new URL(SIL.node.base).port));
  SIL.page = await H.chromePage(H.findChrome());
  if (!SIL.page || SIL.page.error) return false;
  await SIL.page.send('Page.navigate', { url: SIL.gate.base + '/' });
  if (!(await H.until(function () { return SIL.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000))) return false;
  await SIL.page.evaluate('window.zzConn = []; window.spirit.eventStream.subscribe({ onConnection: function (u) { window.zzConn.push(u); } }); true');
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.after(async function () {
  try { if (SIL.gate) SIL.gate.stop(); } catch (e) { /* gone */ }
  try { if (SIL.page && SIL.page.kid) SIL.page.kid.kill(); } catch (e) { /* gone */ }
  try { if (SIL.node && SIL.node.release) await SIL.node.release(); } catch (e) { /* gone */ }
});
// spirit.subscribe, event.subscribe before goal/G49.23 (box v22 Part 2).
const subscribeIds = function () { return SIL.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && /spirit\.subscribe/.test(String(m.params.request.postData || '')); }).map(function (m) { return m.params.requestId; }); };
const subscribes = function () { return subscribeIds().length; };
// When a request of the page ended, by its id: finished or failed (a cancelled read fails it), in the order Chrome said them.
const endedAt = function (id) { let at = -1; SIL.page.heard.forEach(function (m, i) { if ((m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') && m.params.requestId === id && at < 0) at = i; }); return at; };
const sentAt = function (id) { let at = -1; SIL.page.heard.forEach(function (m, i) { if (m.method === 'Network.requestWillBeSent' && m.params.requestId === id && at < 0) at = i; }); return at; };
test.run('a stream with no event for 5 s is reset, and the page opens a new one by itself', 0.8, async function () {
  if (!SIL.page || !SIL.gate) return false;
  await H.sleep(1500);
  const before = subscribes();
  if (!before) return false;
  SIL.old = subscribeIds()[before - 1];
  SIL.conn = Number(await SIL.page.evaluate('window.zzConn.length'));
  SIL.gate.quiet(true);
  const reset = await H.until(function () { return Promise.resolve(subscribes() > before); }, 6500);
  SIL.fresh = subscribeIds()[before];
  SIL.saidDown = (await SIL.page.evaluate('window.zzConn.slice(' + SIL.conn + ')')) || [];
  SIL.gate.quiet(false);
  return !!reset || false;
}, test.limit.slow, { why: 'it silences the stream and waits for a new one' });
test.run('the page cancels the silent stream first, so the old one ended before the new one was sent', 0.8, function () {
  if (!SIL.old || !SIL.fresh) return false;
  const ended = endedAt(SIL.old), sent = sentAt(SIL.fresh);
  return (ended >= 0 && ended < sent) || false;
}, test.limit.quick);
test.run('the page says the stream is down, onConnection false, before the new one', 0.8, function () {
  if (!SIL.saidDown) return false;
  return SIL.saidDown.indexOf(false) !== -1 || false;
}, test.limit.quick);


// ── THE LOADER HANDS BACK, ON BOTH SIDES ALIKE (goal/G49.9, box v5: "in node a script hands back what it offers by
// module.exports; on a page the loader already fetches the script's text and runs it (spirit.js, inject), so it hands each of
// spirit's own scripts a module box there too, and the script ends with module.exports = what it offers, the same line on both
// sides"; "the loader places that module.exports at the script's own place and answers spirit.requireScript with it"; "a
// folder's script.js stands at its folder's own name"; "what a script exposes becomes its place itself, never copied in as
// members"; "the folder's other scripts stand under it either way"; "a script.js exposes an object or a function, nothing
// else ... so the loader refuses it"; since goal/G49.16, Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING
// OBJECT. PERIOD!", a function is refused as a bare string is; the page list, and with it "vendored scripts get no module box", went with goal/G49.15). Planted in a scratch node's tree: an object, its
// folder's other script, a function and a bare string. Node side in a process of
// the scratch tree's own, page side on a page of that node.
const LD = {};
const LD_PLANT = {
  'spirit/zzLoader/obj/script.js': "'use strict';\nmodule.exports = { a: 1 };\n",
  'spirit/zzLoader/obj/other.js': "'use strict';\nmodule.exports = { b: 2 };\n",
  'spirit/zzLoader/fn/script.js': "'use strict';\nmodule.exports = function () { return 7; };\n",
  'spirit/zzLoader/str/script.js': "'use strict';\nmodule.exports = 'text';\n",
  'spirit/zzLoader/stand/script.js': "'use strict';\nmodule.exports = { real: true };\n",
};
// What both sides answer, as one JSON object; run on the page as written, in node with spirit.js required first.
const LD_ASK = "(async function () {\n" +
  "  var S = globalThis.spirit; var out = {};\n" +
  "  var obj = await Promise.resolve(S.requireScript('spirit/zzLoader/obj/script.js'));\n" +
  "  out.objA = obj && obj.a; out.objAt = S.zzLoader.obj === obj;\n" +
  "  var other = await Promise.resolve(S.requireScript('spirit/zzLoader/obj/other.js'));\n" +
  "  out.otherB = other && other.b; out.otherUnder = !!(S.zzLoader.obj && S.zzLoader.obj.other === other);\n" +
  "  out.objStill = S.zzLoader.obj === obj;\n" +
  "  try { var fn = await Promise.resolve(S.requireScript('spirit/zzLoader/fn/script.js')); out.fnRefused = false; out.fnGot = typeof fn; } catch (e) { out.fnRefused = true; }\n" +
  "  out.fnPlaced = !!(S.zzLoader && typeof S.zzLoader.fn === 'function');\n" +
  "  try { var str = await Promise.resolve(S.requireScript('spirit/zzLoader/str/script.js')); out.strRefused = false; out.strGot = typeof str; } catch (e) { out.strRefused = true; }\n" +
  "  return JSON.stringify(out);\n" +
  "})()";
test.run('a scratch node with the loader\'s planted scripts comes up, with a page on it', 0.2, async function () {
  await freeEarlierWorlds();
  try { if (SIL.page && SIL.page.kid) SIL.page.kid.kill(); if (SIL.node && SIL.node.release) await SIL.node.release(); SIL.node = null; } catch (e) { /* gone */ }
  LD.node = await H.scratchNode({ before: function (run) {
    Object.keys(LD_PLANT).forEach(function (rel) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.writeFileSync(path.join(run, rel), LD_PLANT[rel]); });
  } });
  if (!LD.node.up) return false;
  LD.page = await H.chromePage(H.findChrome());
  if (!LD.page || LD.page.error) return false;
  await LD.page.send('Page.navigate', { url: LD.node.base + '/' });
  return !!(await H.until(function () { return LD.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000)) || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.after(async function () {
  try { if (LD.page && LD.page.kid) LD.page.kid.kill(); } catch (e) { /* gone */ }
  try { if (LD.node && LD.node.release) await LD.node.release(); } catch (e) { /* gone */ }
});
function ldNode() {
  if (LD.inNode !== undefined) return LD.inNode;
  LD.inNode = null;
  if (!LD.node || !LD.node.run) return null;
  const r = spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); " + LD_ASK + ".then(function (s) { process.stdout.write(s); }, function (e) { process.stdout.write('{}'); })"], { cwd: LD.node.run, encoding: 'utf8', timeout: 20000 });
  try { LD.inNode = JSON.parse(r.stdout || 'null'); } catch (e) { LD.inNode = null; }
  return LD.inNode;
}
async function ldPage() {
  if (LD.onPage !== undefined) return LD.onPage;
  LD.onPage = null;
  if (!LD.page) return null;
  try { LD.onPage = JSON.parse(await LD.page.evaluate(LD_ASK)); } catch (e) { LD.onPage = null; }
  return LD.onPage;
}
// in node
test.run('in node, requireScript answers what a script.js sets as module.exports', 0.4, function () { const o = ldNode(); return !!o && o.objA === 1 || false; }, test.limit.slow, { why: 'it runs the loader in a child process' });
test.run('in node, a folder\'s script.js stands at its folder\'s own name, and is that answer itself', 0.4, function () { const o = ldNode(); return !!o && o.objAt === true || false; }, test.limit.quick);
test.run('in node, the folder\'s other script stands under its script.js, which stays where it was', 0.4, function () { const o = ldNode(); return !!o && o.otherB === 2 && o.otherUnder === true && o.objStill === true || false; }, test.limit.quick);
test.run('in node, a script.js exposing a function is refused, and nothing is placed at its folder\'s name', 0.4, function () { const o = ldNode(); return !!o && o.fnRefused === true && o.fnPlaced === false || false; }, test.limit.quick);
test.run('in node, a script.js exposing a bare string is refused', 0.4, function () { const o = ldNode(); return !!o && o.strRefused === true || false; }, test.limit.quick);
// on a page
test.run('on a page, requireScript answers what a script.js sets as module.exports', 0.4, async function () { const o = await ldPage(); return !!o && o.objA === 1 || false; }, test.limit.slow, { why: 'it runs the loader on the Chrome page' });
test.run('on a page, a folder\'s script.js stands at its folder\'s own name, and is that answer itself', 0.4, async function () { const o = await ldPage(); return !!o && o.objAt === true || false; }, test.limit.quick);
test.run('on a page, the folder\'s other script stands under its script.js, which stays where it was', 0.4, async function () { const o = await ldPage(); return !!o && o.otherB === 2 && o.otherUnder === true && o.objStill === true || false; }, test.limit.quick);
test.run('on a page, a script.js exposing a function is refused, and nothing is placed at its folder\'s name', 0.4, async function () { const o = await ldPage(); return !!o && o.fnRefused === true && o.fnPlaced === false || false; }, test.limit.quick);
test.run('on a page, a script.js exposing a bare string is refused', 0.4, async function () { const o = await ldPage(); return !!o && o.strRefused === true || false; }, test.limit.quick);
// THE PAGE LIST GOES (goal/G49.15, box v16: "the page list goes."): the spirit object names no vendored folder; codeMirror
// comes from face.html's own script tags.
test.run('the spirit object holds no list of vendored folders: no VENDORED_ON_PAGE, and it names no spirit/element/codeMirror/', 0.4, function () {
  return (!/VENDORED_ON_PAGE/.test(code) && code.indexOf('spirit/element/codeMirror/') === -1) || false;
}, test.limit.quick);
// A NODE TEST'S STAND-IN (box v5: "a node test hands its stand-in as requireScript's answer too: put into node's module cache
// for that file before the subject loads"): a stand-in put in for a planted script is what requireScript answers, and where it stands.
test.run('in node, a stand-in put into the module cache for a script is what requireScript answers, at that script\'s place', 0.4, function () {
  if (!LD.node || !LD.node.run) return false;
  const ask = "const path = require('path'); require('./spirit/script.js'); const file = path.join(process.cwd(), 'spirit/zzLoader/stand/script.js'); " +
    "const stand = { stand: true }; require.cache[file] = { id: file, filename: file, loaded: true, exports: stand }; " +
    "Promise.resolve(globalThis.spirit.requireScript('spirit/zzLoader/stand/script.js')).then(function (a) { process.stdout.write(JSON.stringify({ answer: a === stand, at: globalThis.spirit.zzLoader.stand === stand })); }, function () { process.stdout.write('{}'); });";
  const r = spawnSync(process.execPath, ['-e', ask], { cwd: LD.node.run, encoding: 'utf8', timeout: 20000 });
  let o = null;
  try { o = JSON.parse(r.stdout || 'null'); } catch (e) { o = null; }
  return !!o && o.answer === true && o.at === true || false;
}, test.limit.slow, { why: 'it runs the loader in a child process' });


// ── THE FLAG DAY'S MOVES (goal/G49.12, box v17, "Flag-Day-Moves") ──
// Every old path below is written in pieces, J(...), so the move tool, which rewrites every path it moves wherever it is named
// in one piece, leaves these checks as they were written.
const FD = { root: path.join(RUN, '..', '..') };
const J = function () { return Array.prototype.join.call(arguments, ''); };
const isFile = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
// box v17: "spirit/spirit.js --> spirit/script.js"
test.run('the spirit object is spirit/script.js, and spirit/spirit.js is gone', 0.4, function () {
  return (isFile('spirit/script.js') && !isFile(J('spirit/', 'spirit', '.js'))) || false;
}, test.limit.quick);
// box v17, "Server Group": server.js, server/app.js, server/node.js, server/relay.js, server/serveCommon.js each to <name>/script.js;
// goal/G49.25, box v16: "There is only ONE server": server/node, server/relay and server/serveCommon go into server/script.js.
test.run('the server group stands at server/script.js and server/app/script.js, the old files gone, and server/node, server/relay and server/serveCommon gone into server/script.js', 0.4, function () {
  const moved = [[J('spirit/', 'server', '.js'), 'spirit/server/script.js'], [J('spirit/server/', 'app', '.js'), 'spirit/server/app/script.js']];
  const gone = ['node', 'relay', 'serveCommon'].map(function (n) { return [J('spirit/server/', n, '.js'), J('spirit/server/', n, '/script.js')]; });
  return (moved.every(function (m) { return !isFile(m[0]) && isFile(m[1]); }) && gone.every(function (g) { return !isFile(g[0]) && !isFile(g[1]); })) || false;
}, test.limit.quick);
// box v17, "Shell group": boot.js and seal.js to shell/boot/script.js and shell/seal/script.js
test.run('the shell\'s boot and seal stand at shell/boot/script.js and shell/seal/script.js, and the old files are gone', 0.4, function () {
  return (isFile('spirit/shell/boot/script.js') && isFile('spirit/shell/seal/script.js') && !isFile(J('spirit/shell/', 'boot', '.js')) && !isFile(J('spirit/shell/', 'seal', '.js'))) || false;
}, test.limit.quick);
// box v17, "special cases": relay.js to relay/processor/script.js, peerPost.js to peer/post/script.js, verbTable.js deleted
test.run('relay.js stands at spirit/relay/processor/script.js and peerPost.js at spirit/peer/post/script.js, the old files gone', 0.4, function () {
  return (isFile('spirit/relay/processor/script.js') && isFile('spirit/peer/post/script.js') && !isFile(J('spirit/', 'relay', '.js')) && !isFile(J('spirit/', 'peerPost', '.js'))) || false;
}, test.limit.quick);
test.run('verbTable.js is deleted, moved nowhere', 0.4, function () {
  const files = execList();
  return (files.length > 100 && !files.some(function (f) { return /(^|\/)verbTable(\/script)?\.js$/.test(f); })) || false;
}, test.limit.quick);
function execList() { try { return require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { return []; } }
// box v17: "spirit/<name>.js --> spirit/<name>/script.js (folder created, if it doesn't exist)"
test.run('no script stands at spirit/<name>.js any more: every one is spirit/<name>/script.js', 0.4, function () {
  let names = [];
  try { names = fs.readdirSync(path.join(RUN, 'spirit')).filter(function (n) { return /\.js$/.test(n) && fs.statSync(path.join(RUN, 'spirit', n)).isFile(); }); } catch (e) { return false; }
  return (isFile('spirit/script.js') && names.length === 1 && names[0] === 'script.js') || false;
}, test.limit.quick);
// box v17, "fallout": "general tests spirit-sibling-* will become script-sibling-*"; goal/G49.27, step 3 (the box: "one runner
// per resource"): those went, and the runners of spirit/testicle/run/ judge every script.
test.run('the runners spirit/testicle/run/none, node and browser are there, and no general test stands beside the spirit object', 0.4, function () {
  return (['none', 'node', 'browser'].every(function (k) { return isFile('spirit/testicle/run/' + k + '/script.js'); }) && !['general', 'node', 'browser'].some(function (k) { return isFile(J('spirit/test/', 'spirit', '-sibling-', k, '.js')) || isFile(J('spirit/test/', 'script', '-sibling-', k, '.js')); })) || false;
}, test.limit.quick);
// box v17, "fallout": "spirit/job.js (new spirit/job/engine/script.js) will have to be fixed to ... start server processes fully knowing that
// the server is at ./spirit/server/script.js, relative to the current directory of all spirit processes"
test.run('the job branch starts each app server with spirit/server/script.js named in one string, no path joined from pieces', 0.4, function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8'); } catch (e) { return false; }
  return (src.indexOf("'spirit/server/script.js'") !== -1 && !/'spirit',\s*'server'/.test(src) && !/'server\.js'/.test(src)) || false;
}, test.limit.quick);
// box v17, "fallout": "npm start will have to be updated, README.md", "the start command of every node and relay", "repo://bash/ will need fixes"
test.run('package.json\'s start, README.md and the bash/ scripts name no spirit/server.js and no spirit/spirit.js', 0.4, function () {
  const old = [J('spirit/', 'server', '.js'), J('spirit/', 'spirit', '.js')];
  const read = function (f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } };
  const files = [path.join(FD.root, 'package.json'), path.join(FD.root, 'README.md')];
  try { fs.readdirSync(path.join(FD.root, 'bash')).forEach(function (n) { const f = path.join(FD.root, 'bash', n); if (fs.statSync(f).isFile()) files.push(f); }); } catch (e) { /* no bash folder */ }
  const texts = files.map(read).filter(function (t) { return t !== null; });
  if (texts.length < 3) return false;
  return !texts.some(function (t) { return old.some(function (o) { return t.indexOf(o) !== -1; }); }) || false;
}, test.limit.quick);

// ── THE TEST SYSTEM'S TOOLS INTO spirit/testicle/ (goal/G49.27, box v4; Andy's Go) ── "spirit/test/ is the trunk's own test folder,
// by the rule <module>/test/script.js, and holds nothing else"; "each tool is spirit/testicle/<name>/script.js, its test beside it in
// spirit/testicle/<name>/test/script.js"; "spirit/test/test/ goes"; "the move goes in one step by moveScript, every caller rewritten".
// The tools are the box's four by name: headLessChrome, testModule, testReport, scriptClassify.
const TOOLS = ['headLessChrome', 'testModule', 'testReport', 'scriptClassify'];
function trackedNaming(text) {
  const REPO_ = path.resolve(RUN, '..', '..');
  let out = '';
  try { out = require('child_process').execFileSync('git', ['grep', '-l', '-F', text, '--', 'spirit/run'], { cwd: REPO_, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { out = ''; }
  return out.split('\n').filter(Boolean);
}
// One plain title each (titleRules: "every title is one plain string, nothing built into it").
function toolMoved(n) {
  return (fs.existsSync(path.join(RUN, 'spirit', 'testicle', n, 'script.js')) && !fs.existsSync(path.join(RUN, 'spirit', 'test', n + '.js')) && trackedNaming('spirit/test/' + n + '.js').length === 0) || false;
}
test.run('the tool headLessChrome stands at spirit/testicle/headLessChrome/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('headLessChrome'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool testModule stands at spirit/testicle/testModule/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('testModule'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool testReport stands at spirit/testicle/testReport/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('testReport'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool scriptClassify stands at spirit/testicle/scriptClassify/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('scriptClassify'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('spirit/test/test/ is gone, and each tool that had a test there has it at spirit/testicle/<name>/test/script.js', 0.4, function () {
  return (!fs.existsSync(path.join(RUN, 'spirit', 'test', 'test')) && ['headLessChrome', 'testModule', 'testReport'].every(function (n) { return fs.existsSync(path.join(RUN, 'spirit', 'testicle', n, 'test', 'script.js')); })) || false;
}, test.limit.quick);

// ── A BRANCH'S AND AN APP'S MARK IN THE SPIRIT OBJECT (goal/G49.27; Andy: "why not tow fucking functions in spirit that anybody
// can reach ... spirit.isFuckingBranchPath(path) and spirit.isFuckingAppPath(path) and all exeptions are kept to one sincle
// script?????") ── asked of the spirit object with the tree as the fs cache's writer holds it: has(path) true for each path listed, read(path) the text given.
function marksTree(files, texts) {
  return {
    has: function (p) { return files.indexOf(p) !== -1 || Object.prototype.hasOwnProperty.call(texts || {}, p); },
    read: function (p) { return Object.prototype.hasOwnProperty.call(texts || {}, p) ? texts[p] : null; }
  };
}
function branchMark(dir, files) { try { return s.isBranchPath(dir, marksTree(files).has); } catch (e) { return 'threw'; } }
function appMark(dir, files, texts) { const t = marksTree(files, texts); try { return s.isAppPath(dir, t.has, t.read); } catch (e) { return 'threw'; } }
test.run('the spirit object holds isBranchPath and isAppPath', 0.2, function () {
  return (typeof s.isBranchPath === 'function' && typeof s.isAppPath === 'function') || false;
}, test.limit.quick);
test.run('a folder holding script.js and client/script.js is a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/script.js', 'spirit/zz/client/script.js']) === true || false; }, test.limit.quick);
test.run('a folder holding script.js alone is not a branch, as contact, fs and job are today', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/script.js']) === false || false; }, test.limit.quick);
test.run('a folder holding client/script.js alone is not a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/client/script.js']) === false || false; }, test.limit.quick);
test.run('a folder holding api.js and data.js, the old shape, is not a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/api.js', 'spirit/zz/data.js']) === false || false; }, test.limit.quick);
// NO OLD FORMAT (goal/G49.38; Andy: "eliminate ALL support and documentation for legacy app support", "removing ALL legacy app AND
// branch support"): a folder of the old format, <name>.json beside <name>.js, api.js, data.js and element.js, is no app.
const OLD_APP = ['zz.json', 'zz.js', 'api.js', 'data.js', 'element.js'].map(function (p) { return 'spirit/app/zz/' + p; });
test.run('a folder of the old format, <name>.json beside <name>.js, api.js, data.js and element.js, is no app', 0.2, function () { return appMark('spirit/app/zz', OLD_APP, { 'spirit/app/zz/zz.json': JSON.stringify({ identity: { icon: 'z', label: 'Zz', intrinsic: true }, shell: { mount: true }, node: { mount: true } }) }) === false || false; }, test.limit.quick);
test.run('a folder holding a json of another name is not an app', 0.2, function () { return appMark('spirit/app/zz', ['spirit/app/zz/other.json']) === false || false; }, test.limit.quick);
test.run('a folder holding no json is not an app', 0.2, function () { return appMark('spirit/app/zz', ['spirit/app/zz/zz.js']) === false || false; }, test.limit.quick);
// A NEW APP IS JUDGED BY ITS FOLDERS (goal/G49.29, box v15: "spirit.isAppPath judges a new app by its folders as this box says:
// element/script.js a face; server/script.js with client/script.js and script.js an app server; cgi/script.js with script.js and
// client/script.js and no server/script.js a cgi app (goal/G49.31: the one-shot kind went). "; the old app went with goal/G49.38). Its manifest
// is the manifest type's own default (spirit/type/object/manifest/script.js), the manifest valid as it is, with no shell or node.
const MANIFEST_OK = (function () { try { return s.requireScript('spirit/type/object/manifest/script.js').defaultValue(); } catch (e) { return null; } })();
const Z = 'spirit/app/zz';
function newApp(parts) { return appMark(Z, parts.map(function (p) { return Z + '/' + p; }), { [Z + '/manifest.json']: JSON.stringify(MANIFEST_OK) }); }
test.run('a new app with a valid manifest.json and element/script.js, a face, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js']) === true) || false;
}, test.limit.quick);
test.run('a new app with a valid manifest.json and server/script.js, client/script.js and script.js, an app server, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true) || false;
}, test.limit.quick);
// A NEW CGI APP (goal/G49.31, box v9: "we abandon the one-shot app type. it becomes a normal cgi type app"; "its folders:
// <app>/cgi/script.js, with <app>/script.js and <app>/client/script.js, and no <app>/server/script.js"; "the one-shot kind of G49.29,
// <app>/run/script.js started by Run, goes: no app is judged, listed or started as one").
test.run('a new app with a valid manifest.json and cgi/script.js, script.js and client/script.js, a cgi app, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true) || false;
}, test.limit.quick);
test.run('a folder with run/script.js, script.js and client/script.js alone, the one-shot kind that went, is no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['run/script.js', 'script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('a new app with a face and an app server both is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js', 'server/script.js', 'client/script.js', 'script.js']) === true) || false;
}, test.limit.quick);
test.run('server/script.js without client/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true && newApp(['server/script.js', 'script.js']) === false) || false;
}, test.limit.quick);
test.run('server/script.js without script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true && newApp(['server/script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js without client/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js without script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js beside server/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'script.js', 'client/script.js', 'server/script.js']) === false) || false;
}, test.limit.quick);
test.run('a manifest.json that is no valid manifest makes no app, its folders whole', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js']) === true && appMark(Z, [Z + '/element/script.js'], { [Z + '/manifest.json']: '{"not":"a manifest"}' }) === false) || false;
}, test.limit.quick);
test.run('a <name>.json beside an invalid manifest.json makes no app: the manifest and the folders alone decide', 0.2, function () {
  return (appMark(Z, [Z + '/zz.json', Z + '/element/script.js'], { [Z + '/manifest.json']: '{}' }) === false) || false;
}, test.limit.quick);

// ── A BRANCH ASKED BY ITS FOLDER (goal/G49.27; Andy: "i agree that spirit.requireScript() when requiring a branch, should load
// also what makes it a branch <branch-path>/script.js and <branch-path>/client/script.js") ── in node, a branch's folder answers
// its script.js's answer, its client/script.js loaded with it; a folder that is no branch refuses not-found.
test.run('in node, spirit.requireScript of a branch\'s folder answers its script.js, and loads its client/script.js too', 0.4, async function () {
  const byFolder = await Promise.resolve(s.requireScript('spirit/net'));
  const byFile = await Promise.resolve(s.requireScript('spirit/net/script.js'));
  const client = require.cache[require.resolve(path.join(RUN, 'spirit', 'net', 'client', 'script.js'))];
  return (!!byFolder && byFolder === byFile && !!client) || false;
}, test.limit.quick);
test.run('in node, spirit.requireScript of a folder that is no branch refuses not-found', 0.4, async function () {
  let code = '';
  try { await Promise.resolve(s.requireScript('spirit/element')); code = 'answered'; } catch (e) { code = (e && (e.code || (e.body && e.body.code))) || String(e); }
  return code === 'not-found' || false;
}, test.limit.quick);

// ── THE WORD 'api' GOES (goal/G49.45, box v11, point 4; Andy: "i want api unused and belonging to 3rd party providers") ──
// "The word 'api' goes everywhere: the ask, the 'api' post, spirit.relay.api, spirit.apiTree, every reader and every doc." Where it
// named a branch it is 'branch' (the lists' option), where it named a verb's path 'call' (the console's wait rows); a relay answers
// branch and verb in place of spirit.relay.api; the old search api folder folds into spirit/element/search/branch/.
// Judged: every tracked script outside a test folder (each test is its own suite's), and every tracked doc. Not judged: andy/,
// a root (draft).md, ANDYS_RULES_FOR_AGENTS.md (it quotes Andy), and spirit/word/script.js, whose word list keeps the word free.
const API_TRACKED = (function () {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: REPO, encoding: 'utf8' });
  if (r.status !== 0 || !r.stdout) return [];
  return r.stdout.split('\0').filter(function (f) {
    return !!f && !/^andy\//.test(f) && !/\(draft\)\.md$/.test(f) && f !== 'ANDYS_RULES_FOR_AGENTS.md' && f !== 'spirit/run/spirit/word/script.js' && !/(^|\/)node_modules\//.test(f);
  });
}());
function apiHits(files, re) {
  const hits = [];
  files.forEach(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return; }
    t.split('\n').forEach(function (l, i) { if (re.test(l)) hits.push(f + ':' + (i + 1)); });
  });
  return hits;
}
const API_SCRIPTS = API_TRACKED.filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f); });
const API_DOCS = API_TRACKED.filter(function (f) { return /\.md$/.test(f); });
test.run('the tree scanned holds more than a hundred scripts and docs', 0.2, function () {
  return (API_SCRIPTS.length > 100 && API_DOCS.length > 10) || false;
}, test.limit.quick);
// The word is the third-party providers' (Andy: "i want api unused and belonging to 3rd party providers"), and a provider
// pairing names its api in a field of that name (goal/G49.47): a column, a selector or the pairing table's list naming that field
// is no ask.
const API_QUOTED = /^(?!.*(\b(name|field): ?'api'|keyedTable\(db, 'offer')).*('api'|"api")/;
test.run('no script outside a test folder quotes the word \'api\'', 0.2, function () {
  return (API_SCRIPTS.length > 100 && apiHits(API_SCRIPTS, API_QUOTED).length === 0) || false;
}, test.limit.quick);
test.run('no script or doc names spirit.apiTree, spirit.relay.api, or an ask { api: { branch } }', 0.2, function () {
  const all = API_SCRIPTS.concat(API_DOCS);
  return (all.length > 110 && apiHits(all, /apiTree|relay\.api\b|\{ ?api: ?\{/).length === 0) || false;
}, test.limit.quick);
test.run('no doc quotes the word \'api\' as an ask or a post', 0.2, function () {
  return (API_DOCS.length > 10 && apiHits(API_DOCS, /'api'|"api"/).length === 0) || false;
}, test.limit.quick);
test.run('no element list takes the option api: <script path>; a list names its branch', 0.2, function () {
  return (API_SCRIPTS.length > 100 && apiHits(API_SCRIPTS, /^\s*api: ?'spirit\//).length === 0) || false;
}, test.limit.quick);
test.run('spirit/element/search/api/ is gone, and spirit/element/search/branch/ holds its list, row, detail and verb', 0.2, function () {
  const at = path.join(RUN, 'spirit', 'element', 'search');
  return (!fs.existsSync(path.join(at, 'api')) && ['list', 'row', 'detail', 'verb'].every(function (k) { return fs.existsSync(path.join(at, 'branch', k, 'script.js')); })) || false;
}, test.limit.quick);
test.run('the relay has no verb api: no spirit/relay/api.json, and api is not in its verbs', 0.2, function () {
  let verbs = null;
  try { const at = path.join(RUN, 'spirit', 'relay', 'script.js'); delete require.cache[require.resolve(at)]; verbs = require(at).verbs; } catch (e) { verbs = null; }
  const names = Array.isArray(verbs) ? verbs : Object.keys(verbs || {});
  return (names.length > 0 && names.indexOf('api') === -1 && !fs.existsSync(path.join(RUN, 'spirit', 'relay', 'api.json'))) || false;
}, test.limit.quick);
test.run('DESK.md has the agents set their wait rows as call=<branch>.<verb>, and names no api=', 0.2, function () {
  let t = ''; try { t = fs.readFileSync(path.join(REPO, 'DESK.md'), 'utf8'); } catch (e) { return false; }
  return (/wait add call=spirit\.app\.desk\.listener/.test(t) && !/\bapi=/.test(t)) || false;
}, test.limit.quick);

// ── A CHECKED FIELD ASKS THE DISK ONCE (goal/G49.45; Andy: "how is it even possible that code would be loaded more than once into
// VM, when spirit.requireScript() should prevent that???", "ALL, FIX THAT SHIT.") ── The type file is loaded once and kept; but
// nodeBranchName asked the disk about it before looking, on every check of every field, through the file gate, which resolves the
// whole real path: a relay post's check cost 1.5 ms of processor time (cw). A repeated check of the same type reads nothing.
const REPEAT_PROBE = 'const path = require("path"); const fs = require("fs");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const spec = { v: "spirit/type/string/label/script.js" };' +
  ' const first = S.checkArgs("t", spec, { v: "a label" });' +
  ' let seen = 0; ["statSync", "lstatSync", "realpathSync", "existsSync", "accessSync", "openSync", "readFileSync", "readlinkSync"].forEach(function (n) {' +
  ' const o = fs[n]; fs[n] = function () { seen++; return o.apply(this, arguments); }; if (o.native) fs[n].native = function () { seen++; return o.native.apply(this, arguments); }; });' +
  ' const again = S.checkArgs("t", spec, { v: "another label" }); const calls = seen;' +
  ' const bad = S.checkArgs("t", spec, { v: 7 });' +
  ' process.stdout.write("@@" + JSON.stringify({ first: !first, again: !again, calls: calls, bad: !!bad }));';
const REPEAT = (function () {
  const r = spawnSync(process.execPath, ['-e', REPEAT_PROBE, RUN], { cwd: RUN, encoding: 'utf8', timeout: 20000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
});
test.run('a field checked once against a type is checked again with no file system call, and a bad value is still refused', 0.8, function () {
  const o = REPEAT();
  return (!!o && o.first === true && o.again === true && o.bad === true && o.calls === 0) || false;
}, test.limit.slow, { why: 'it loads the spirit object in a process of its own' });

// ── A TYPE'S RULE WORKED OUT ONCE (goal/G49.46, point 3: "A type's rule is worked out once, the first time its path is met, and
// kept; no later field of that type goes back to the loader.") ── Every field of every verb passes the type's rule; today each one
// sends its type's path through the loader again. Seen from outside by the loader's own two readings of a path it is asked, the
// slash strip and the branch's name, counted on the type's path while a second check runs.
const RULE_PROBE = 'const path = require("path");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const TYPE = "spirit/type/string/label/script.js";' +
  ' const first = S.checkArgs("t", { v: TYPE }, { v: "a label" });' +
  ' let asked = 0; const rep = String.prototype.replace; const exe = RegExp.prototype.exec;' +
  ' String.prototype.replace = function (a) { if (String(this) === TYPE && a && a.source === "^\\\\/+") asked++; return rep.apply(this, arguments); };' +
  ' RegExp.prototype.exec = function (s) { if (s === TYPE && this.source.indexOf("(spirit") === 1) asked++; return exe.apply(this, arguments); };' +
  ' S.requireScript(TYPE); const seen = asked; asked = 0;' +
  ' const again = S.checkArgs("u", { w: TYPE, x: TYPE + "?" }, { w: "another label", x: "a third" }); const calls = asked;' +
  ' const bad = S.checkArgs("t", { v: TYPE }, { v: 7 });' +
  ' String.prototype.replace = rep; RegExp.prototype.exec = exe;' +
  ' process.stdout.write("@@" + JSON.stringify({ first: !first, seen: seen, again: !again, calls: calls, bad: !!bad }));';
const RULE_KEPT = (function () {
  const r = spawnSync(process.execPath, ['-e', RULE_PROBE, RUN], { cwd: RUN, encoding: 'utf8', timeout: 20000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
});
test.run("a type's rule is kept: a later field of that type does not go back to the loader, and a bad value is still refused", 0.8, function () {
  const o = RULE_KEPT();
  return (!!o && o.seen > 0 && o.first === true && o.again === true && o.bad === true && o.calls === 0) || false;
}, test.limit.slow, { why: 'it loads the spirit object in a process of its own' });

// ── AN OBJECT TYPE'S MEMBERS, CHECKED BY RECURSION (goal/G49.52, box v16, decided 1 to 3; Andy: "an object has members, and members
// have a type which can be another object", "depth limit 4, for now, try and place that value in one place only") ── A type script
// under spirit/type/object/ holds its members under the one name `members`, written as a verb file writes a request; a member naming
// another object type by its path is read through that type's own members, and spirit.checkArgs follows them down to
// spirit.checkArgs.MAX_DEPTH. The types are planted in a scratch copy of the run root (nothing is written into the checkout) and the
// checks run in a process of it.
const NEST_TYPES = 6;
const NEST_PATH = function (n) { return 'spirit/type/object/zzNest' + n + '/script.js'; };
const NEST_WORD = 'spirit/type/string/word/script.js';
const NEST_PROBE = 'const path = require("path");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const T = (p, v) => { const f = S.checkArgs("t", { v: p }, { v: v }); return f ? { code: f.code, message: String(f.message), argument: f.argument } : null; };' +
  ' const chain = (n, leaf) => { let v = leaf; for (let i = n; i >= 1; i--) v = { next: v }; return v; };' +
  ' const top = "spirit/type/object/zzNest1/script.js";' +
  ' const mixed = "spirit/type/object/zzMixA/script.js";' +
  ' const out = { max: S.checkArgs.MAX_DEPTH };' +
  ' out.fourOk = T(top, { next: { next: { next: { word: "x" } } } });' +
  ' out.fiveBad = T(top, { next: { next: { next: { next: { word: "x" } } } } });' +
  ' out.badLeaf = T(top, { next: { next: { word: 7 } } });' +
  ' out.mixedOk = T(mixed, { rows: [{ inner: { word: "ok" } }, { inner: { word: "fine" } }] });' +
  ' out.mixedBad = T(mixed, { rows: [{ inner: { word: "ok" } }, { inner: { word: 7 } }] });' +
  ' out.extra = T(mixed, { rows: [], more: 1 });' +
  ' out.missing = T(mixed, { rows: [{ inner: {} }] });' +
  ' process.stdout.write("@@" + JSON.stringify(out));';
const NEST_RUN = (function () {
  const root = scratchRoot(0);
  const put = function (name, members) {
    const dir = path.join(root, 'spirit', 'type', 'object', name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { members: " + JSON.stringify(members) + ", defaultValue: function () { return {}; }, ruleDescription: function () { return 'a nest'; } };\n");
  };
  for (let n = 1; n <= NEST_TYPES; n++) put('zzNest' + n, n < NEST_TYPES ? { next: NEST_PATH(n + 1) + '?', word: NEST_WORD + '?' } : { word: NEST_WORD + '?' });
  put('zzMixLeaf', { word: NEST_WORD });
  put('zzMixMid', { inner: 'spirit/type/object/zzMixLeaf/script.js' });
  put('zzMixA', { rows: ['spirit/type/object/zzMixMid/script.js'] });
  const r = spawnSync(process.execPath, ['-e', NEST_PROBE, root], { cwd: root, encoding: 'utf8', timeout: 30000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
}());
test.run('spirit.checkArgs.MAX_DEPTH is 4, the one place the limit stands', 0.2, function () { return (!!NEST_RUN && NEST_RUN.max === 4) || false; }, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('an object type with an object member inside an object member inside a list takes a right value and refuses a wrong one at the bottom, naming its place whole', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && o.mixedOk === null && !!o.mixedBad && o.mixedBad.code === 'bad-request' && o.mixedBad.argument === 'v.rows[1].inner.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a value of an object type with a member it does not hold is refused no-such-argument, naming it; a member it needs and lacks is refused', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.extra && o.extra.code === 'no-such-argument' && o.extra.argument === 'v.more' && !!o.missing && o.missing.code === 'bad-request' && o.missing.argument === 'v.rows[0].inner.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('four objects nested are taken', 0.2, function () { return (!!NEST_RUN && NEST_RUN.fourOk === null) || false; }, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a value one level past the limit is refused, saying it is too deep and naming its place', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.fiveBad && o.fiveBad.code === 'bad-request' && /too deep/.test(String(o.fiveBad.message)) && /v\.next\.next\.next\.next/.test(String(o.fiveBad.message))) || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a wrong value at the bottom of three nested objects is refused by the bottom member, naming its place whole', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.badLeaf && o.badLeaf.code === 'bad-request' && o.badLeaf.argument === 'v.next.next.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });

// ── THE SWEEP (goal/G49.52, box v16, decided 4; Andy: "NO FUCKING GAPS", "only spirit.publish and spirit.subscribe may carry an
// undefined shape") ── Every verb file of the tree says its request and its reply by types alone: no field of the open payload type
// outside publish and subscribe, and the verbs that stream or answer something do not say an empty reply.
const OPEN_TYPE = 'spirit/type/object/payload/script.js';
function verbFilesOf(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (['test', 'state', 'testicle'].indexOf(e.name) === -1 && !spirit.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS.holds(p)) verbFilesOf(p, out); return; }
    if (!/\.json$/.test(e.name)) return;
    let j = null;
    try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (err) { return; }
    if (j && typeof j === 'object' && typeof j.description === 'string' && ('request' in j || 'reply' in j)) out.push({ file: path.relative(path.join(RUN, 'spirit'), p).split(path.sep).join('/'), j: j });
  });
  return out;
}
const VERB_FILES = verbFilesOf(path.join(RUN, 'spirit'), []);
const holdsOpen = function (d) { return d === OPEN_TYPE || d === OPEN_TYPE + '?' || (Array.isArray(d) ? d.some(holdsOpen) : (d && typeof d === 'object' ? Object.keys(d).some(function (k) { return holdsOpen(d[k]); }) : false)); };
test.run('the sweep finds the tree\'s verb files, over a hundred', 0.2, function () { return VERB_FILES.length > 100 || false; }, test.limit.quick);
test.run('every verb file says both its request and its reply, none left unsaid (contact get, net fetch and relay faceCall say no reply today)', 0.2, function () {
  const unsaid = VERB_FILES.filter(function (v) { return !('request' in v.j) || !('reply' in v.j); }).map(function (v) { return v.file; });
  return !unsaid.length || false;
}, test.limit.quick);
test.run('no verb file outside publish and subscribe says a field of the open payload type', 0.2, function () {
  const open = VERB_FILES.filter(function (v) { return v.file !== 'publish.json' && v.file !== 'subscribe.json' && (holdsOpen(v.j.request) || holdsOpen(v.j.reply)); }).map(function (v) { return v.file; });
  return !open.length || false;
}, test.limit.quick);
test.run('publish says its envelope: id, status, data, logMessage and app, its data and its app the open ones (Andy: only publish and subscribe stay open)', 0.2, function () {
  const p = VERB_FILES.filter(function (v) { return v.file === 'publish.json'; })[0];
  if (!p) return false;
  const rq = p.j.request;
  return (JSON.stringify(Object.keys(rq).sort()) === JSON.stringify(['app', 'data', 'id', 'logMessage', 'status']) && holdsOpen(rq.data) && holdsOpen(rq.app) && !holdsOpen(rq.id)) || false;
}, test.limit.quick);
const STREAMS = ['subscribe.json', 'relay/stream.json', 'relay/faceEvents.json', 'relay/faceFeed.json', 'relay/faceAnswer.json'];
test.run('the verbs that stream or answer something say a reply that is not empty: subscribe, relay stream, faceEvents, faceFeed and faceAnswer', 0.2, function () {
  const empty = STREAMS.filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return !v || !v.j.reply || Object.keys(v.j.reply).length === 0; });
  return !empty.length || false;
}, test.limit.quick);
test.run('fs delete, fs save and job delete say they answer nothing, an empty reply', 0.2, function () {
  const nothing = ['fs/delete.json', 'fs/save.json', 'job/delete.json'].filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return v && v.j.reply && Object.keys(v.j.reply).length === 0; });
  return nothing.length === 3 || false;
}, test.limit.quick);
test.run('the open fields found today are shaped: no verb file says the payload type, so none but publish and subscribe holds it', 0.2, function () {
  const names = ['api/openaiChat/complete.json', 'app/agent/job.run.json', 'app/chat/line.receive.json', 'app/chat/line.write.json', 'debug.json', 'job/cancel.json', 'job/create.json', 'job/get.json', 'net/fetch.json', 'provider/add.json', 'provider/offer/add.json', 'provider/offer/get.json', 'provider/offer/set.json', 'provider/set.json', 'relay/faceCall.json'];
  const still = names.filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return !v || holdsOpen(v.j.request) || holdsOpen(v.j.reply); });
  return !still.length || false;
}, test.limit.quick);

const sweepFile = function (f) { return VERB_FILES.filter(function (v) { return v.file === f; })[0] || null; };

// ── SUBSCRIBE SAYS ITS EVENT BY A KIND (goal/G49.52, box v19, SUBSCRIBE): no branches argument, no stream id, no subscribe.add.
test.run('subscribe.json says its event: a kind, by a type', 0.2, function () {
  const v = sweepFile('subscribe.json');
  return (!!v && !!v.j.reply && typeof v.j.reply.kind === 'string' && /^spirit\/.*\/script\.js$/.test(v.j.reply.kind)) || false;
}, test.limit.quick);
test.run('subscribe.json has no branches argument, and there is no subscribe.add.json', 0.2, function () {
  const v = sweepFile('subscribe.json');
  return (!!v && !(v.j.request && 'branches' in v.j.request) && !sweepFile('subscribe.add.json')) || false;
}, test.limit.quick);

// ── THE OPEN FIELDS FOUND TODAY, EACH BECOMING WHAT THE BOX SAYS (goal/G49.52, box v17, WHAT EACH OPEN FIELD BECOMES) ── the sweep above
// says none holds the open type; these say what each holds instead, where the box names it.
const fieldOf = function (f, side, name) { const v = sweepFile(f); return v && v.j[side] ? v.j[side][name] : undefined; };
const TEXTMAP = 'spirit/type/object/textMap/script.js';
test.run('net fetch\'s headers are a textMap, optional', 0.2, function () { return /^spirit\/type\/object\/textMap\/script\.js\??$/.test(String(fieldOf('net/fetch.json', 'request', 'headers'))) || false; }, test.limit.quick);
test.run('provider add\'s and set\'s secrets are a textMap, optional', 0.2, function () {
  return ['provider/add.json', 'provider/set.json'].every(function (f) { return /^spirit\/type\/object\/textMap\/script\.js\??$/.test(String(fieldOf(f, 'request', 'secrets'))); }) || false;
}, test.limit.quick);
test.run('job.run\'s values are a textMap and its callback.call a verbName, in the verb file', 0.2, function () {
  const rq = (sweepFile('app/agent/job.run.json') || { j: {} }).j.request || {};
  return (rq.values === TEXTMAP && !!rq.callback && rq.callback.call === 'spirit/type/string/verbName/script.js') || false;
}, test.limit.quick);
test.run('chat line.receive\'s and line.write\'s re are a type, optional, whose members are writer and seq', 0.2, function () {
  return ['app/chat/line.receive.json', 'app/chat/line.write.json'].every(function (f) {
    const re = fieldOf(f, 'request', 're');
    if (typeof re !== 'string' || !/^spirit\/(?:[A-Za-z0-9]+\/)*type\/object\/[A-Za-z0-9]+\/script\.js\?$/.test(re)) return false;
    let T = null;
    try { T = s.requireScript(re.slice(0, -1)); } catch (e) { return false; }
    return !!T && !!T.members && JSON.stringify(Object.keys(T.members).sort()) === '["seq","writer"]';
  }) || false;
}, test.limit.quick);
test.run('debug\'s request says its switch: debug is {on}, with no open type', 0.2, function () {
  const d = fieldOf('debug.json', 'request', 'debug');
  return (!!d && typeof d === 'object' && JSON.stringify(Object.keys(d)) === '["on"]') || false;
}, test.limit.quick);
test.run('relay faceCall\'s request is the string type sealed, the sealed bytes the relay does not read', 0.2, function () {
  const r = fieldOf('relay/faceCall.json', 'request', 'request');
  return r === 'spirit/type/string/sealed/script.js' || false;
}, test.limit.quick);
test.run('openaiChat complete\'s body says the OpenAI chat request: the optional model, messages (a list of role and content), and the optional max_tokens, temperature, stream and thinking (goal/G49.54)', 0.2, function () {
  const b = fieldOf('api/openaiChat/complete.json', 'request', 'body');
  return (!!b && typeof b === 'object' && !Array.isArray(b) && JSON.stringify(Object.keys(b).sort()) === '["max_tokens","messages","model","stream","temperature","thinking"]' && Array.isArray(b.messages) && b.messages.length === 1 && typeof b.messages[0] === 'object' && JSON.stringify(Object.keys(b.messages[0]).sort()) === '["content","role"]' && /\?$/.test(String(b.max_tokens)) && /\?$/.test(String(b.temperature)) && /\?$/.test(String(b.model)) && /\?$/.test(String(b.thinking))) || false;
}, test.limit.quick);
// goal/G49.52, cw and wsl, ruled by Andy ("only publish and subscribe stay unchecked"): a job's app is the last object its process
// published, whatever shape that process gave it, so job create, get and cancel stop handing it back, and its data with it; whoever
// wants them hears them on the stream, where publish carries them.
const keysDeep = function (v, out) { out = out || []; if (Array.isArray(v)) v.forEach(function (x) { keysDeep(x, out); }); else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { out.push(k); keysDeep(v[k], out); }); return out; };
test.run('job create, get and cancel give no app and no data back in their reply, so no open field is left in them', 0.2, function () {
  return ['job/create.json', 'job/get.json', 'job/cancel.json'].every(function (f) {
    const v = VERB_FILES.filter(function (x) { return x.file === f; })[0];
    if (!v) return false;
    const ks = keysDeep(v.j.reply);
    return ks.indexOf('app') === -1 && ks.indexOf('data') === -1 && !holdsOpen(v.j.reply);
  }) || false;
}, test.limit.quick);
