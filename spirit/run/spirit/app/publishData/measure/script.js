'use strict';

// spirit/run/spirit/app/publishData/measure/script.js
// THE THREE MEASUREMENTS OF THE PLATFORM'S SUMMARY (goal/G47.1, box v170, "#### publishData"), each on lab nodes and a lab
// relay only (the box: "Every value is machine generated, on lab nodes and a lab relay only"), never the node publishData
// was started by, never a live relay:
//   "A SpiritOS node at rest uses <MB> MB of RAM." (a lab node publishData starts, its memory read from the operating
//     system 30 s after start)
//   "A call to a node on its own machine answers in <ms> ms, the slowest in <ms> ms." (100 plain card asks on 127.0.0.1,
//     nothing sealed, nothing relayed; the median and the worst)
//   "A card request through a relay takes <ms> ms, the slowest <ms> ms; sealing and signing take <ms> ms of it." (two lab
//     nodes on a lab relay, 100 card asks; the median and the worst; the seal and signature timed apart, 1000 times, on a
//     packet of the same size)
// And the relay's own memory at rest, which the members figure takes (agentReadme.summaryOf, the relay's own rule).
// No raw numbers leave here: the medians and the worst only (the box: "no iteration of a measurement is published").
// The lab is spirit/testicle/labNodes/script.js's (goal/G47.3; in the tree since goal/G49.27); no production module loads a test file.
//
// What an idle member costs a relay, on a lab relay of its own (memberCost, goal/G49.40). And the 120/720 measurement (goal/G49.40, box
// v16): six lab nodes on one relay, one to three pairs at once, then three to six nodes each to all the others, 720/divisor requests a
// sender a round; each round's slowest, fastest and average request, its refused ones counted.
//
//   measure(say, { divisor }?) -> { nodeAtRestMB, relayAtRestRss, loop: {median, max}, relayed: {median, max, crypto},
//                     rounds: { divisor, pairs: { 1, 2, 3 }, mesh: { 3, 4, 5, 6 } }, each { nodes, senders, perSender, perPeer, posts,
//                               slowest, fastest, average, refused, runtime, wait, flight },
//                     member: { atRest, perStream, n, steps } }
//   plan(divisor?) -> the rounds a divisor makes, their counts without figures; the default divisor when none
//   memberCost(lab, ownerKey, say) -> that member part alone
//   rssOf(pid)   -> that process's resident memory in bytes, 0 when there is no such process
// Its contract and its test: ./test/measure.md and ./test/measure.js.

// The spirit object first, as the global spirit (goal/G40.1).
require('../../../script.js');
const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const AT_REST_MS = 30000;
const CALLS = 100;
const CRYPTO_ROUNDS = 1000;
const UP_MS = 60000;
// How long a post is followed to its end: its life, the node's 256 s default (goal/G49.28).
const PEER_END_MS = 256000;

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function median(a) { if (!a.length) return 0; const s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
function max(a) { return a.length ? Math.max.apply(null, a) : 0; }
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }
async function until(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) { /* not yet */ } await sleep(250); } return false; }
function stop(child) { return new Promise(function (r) { if (!child || child.exitCode !== null) return r(); child.once('exit', function () { r(); }); try { child.kill(); } catch (e) { r(); } setTimeout(r, 6000); }); }

// One call at a node's door, as its own pages make it.
async function call(base, verb, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
  let body = null;
  try { body = await r.json(); } catch (e) { body = null; }
  return { status: r.status, body: body };
}

// A PROCESS'S MEMORY, AS THE OPERATING SYSTEM HOLDS IT: its resident set, in bytes. /proc on Linux, the process list on Windows.
function rssOf(pid) {
  if (process.platform === 'win32') {
    const out = spawnSync('tasklist', ['/FI', 'PID eq ' + pid, '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).stdout || '';
    // The last column, its digits grouped as the locale groups them (61'668 K on a Swiss Windows).
    const m = /"([^"]+) K"\s*$/.exec(out.trim());
    return m ? Number(m[1].replace(/[^\d]/g, '')) * 1024 : 0;
  }
  try { const m = /VmRSS:\s+(\d+) kB/.exec(fs.readFileSync('/proc/' + pid + '/status', 'utf8')); return m ? Number(m[1]) * 1024 : 0; } catch (e) { return 0; }
}

// A PROCESS'S PROCESSOR TIME, AS THE OPERATING SYSTEM HOLDS IT: user and system, in milliseconds (goal/G49.40; Andy, to the relay's
// processor time per request and the ceiling it gives: "do it. i wonder."). /proc on Linux (its clock ticks, 100 a second), the
// process's own count on Windows. Read from outside, as its memory is; 0 when it cannot be read.
function cpuOf(pid) {
  if (!pid) return 0;
  if (process.platform === 'win32') {
    const out = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', '(Get-Process -Id ' + Number(pid) + ').TotalProcessorTime.TotalMilliseconds'], { encoding: 'utf8', windowsHide: true }).stdout || '';
    return Number(String(out).trim().replace(',', '.')) || 0;
  }
  try { const f = fs.readFileSync('/proc/' + pid + '/stat', 'utf8').split(') ')[1].split(' '); return (Number(f[11]) + Number(f[12])) * 10; } catch (e) { return 0; }
}

// A LAB NODE, its tree reset to the files under test, its node started on a free port until it answers.
// A LAB NODE OR RELAY HELD BY ANOTHER (a testicle suite, a world) MAKES THE MEASURING WAIT, SAID ONCE (Andy: "publishData is telling me
// nothing"): after three seconds without one, the say it was handed hears it.
let WAIT_SAY = function () {};
async function handOutSaying(lab, kind) {
  let said = false;
  const timer = setTimeout(function () { said = true; WAIT_SAY('waiting for a free lab ' + kind + ': a test holds them'); }, 3000);
  try { return await lab.handOut(kind); } finally { clearTimeout(timer); if (said) WAIT_SAY('got a lab ' + kind); }
}
async function labNode(lab) {
  const got = await handOutSaying(lab, 'node');
  const port = await freePort();
  // Its backups stay in its own tree (spirit/state/config.json's spiritHome), as every lab node's do.
  const cfgFile = path.join(got.run, 'spirit', 'state', 'config.json');
  fs.mkdirSync(path.dirname(cfgFile), { recursive: true });
  fs.writeFileSync(cfgFile, JSON.stringify({ spiritHome: path.join(got.root, '.spiritHome') }));
  const child = spawn(process.execPath, ['spirit/server/script.js', '--port', String(port)], { cwd: got.run, stdio: 'ignore', windowsHide: true });
  got.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return call(base, 'spirit.branch', {}).then(function (r) { return r.status === 200; }); }, UP_MS);
  if (!up) { await stop(child); got.release(); throw new Error('a lab node did not come up'); }
  const card = (await call(base, 'spirit.card', {})).body || {};
  return { lab: got, child: child, base: base, key: String(card.publicKey || ''),
    release: async function () { await stop(child); got.release(); } };
}

// A LAB RELAY, its owner the node named, the one server started as a relay (goal/G49.25: spirit/server/script.js --relay) on a
// free port until it answers.
async function labRelay(lab, ownerKey) {
  const got = await handOutSaying(lab, 'relay');
  const auth = spirit.requireScript('spirit/relayAuth/script.js');
  auth.writeOwner(got.run, ownerKey);
  const port = await freePort();
  const child = spawn(process.execPath, ['spirit/server/script.js', '--relay', '--port', String(port)], { cwd: got.run, stdio: 'ignore', windowsHide: true });
  got.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return fetch(base + '/').then(function (r) { return r.status > 0; }); }, UP_MS);
  if (!up) { await stop(child); got.release(); throw new Error('the lab relay did not come up'); }
  return { child: child, base: base, key: auth.loadIdentity(got.run).publicKey,
    release: async function () { await stop(child); got.release(); } };
}

// A post through the node's peer.post, its receipt read off the node's stream (goal/G49.28: peer.post answers 202 { hash } at
// once, and the post's end comes as its spirit.peer event, delivered carrying the receipt's text and a card ask's checked card).
// The stream opens before the post, so an end quicker than the post's own answer is kept. Its body, decoded.
async function peerAsk(node, to, app, body, packet) {
  const made = packet.encode(app, body);
  const ctrl = new AbortController();
  const stream = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctrl.signal });
  const reader = stream.body.getReader();
  const dec = new TextDecoder();
  const ends = {};
  const tries = {};
  // ITS END HEARD AT ONCE, NOT POLLED (goal/G49.40; Andy, of the rounds: every request at least 273 ms on one machine): the wait below
  // polled every 250 ms (until), so no request measured under that; the stream's end now resolves it the moment it lands.
  let wanted = null;
  let heard = null;
  let buf = '';
  const reading = (async function () {
    try {
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) return;
        buf += dec.decode(chunk.value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) !== -1) {
          const block = buf.slice(0, i); buf = buf.slice(i + 2);
          const ev = /event: (.*)/.exec(block); const da = /data: (.*)/.exec(block);
          if (!ev || ev[1] !== 'spirit.peer' || !da) continue;
          let d = null; try { d = JSON.parse(da[1]); } catch (e) { d = null; }
          if (d && d.hash && d.status === 'try') tries[d.hash] = Math.max(tries[d.hash] || 0, Number(d.try) || 0);
          if (d && d.hash && ['delivered', 'failed', 'expired'].indexOf(d.status) !== -1) { ends[d.hash] = d; if (heard && d.hash === wanted) heard(d); }
        }
      }
    } catch (e) { /* aborted */ }
  }());
  const r = await call(node.base, 'spirit.peer.post', { to: to, text: made.text });
  const hash = r.status === 202 && r.body && r.body.hash;
  let end = null;
  if (hash) {
    let timer = null;
    end = ends[hash] || await new Promise(function (resolve) {
      wanted = hash;
      heard = resolve;
      timer = setTimeout(function () { resolve(ends[hash] || null); }, PEER_END_MS);
    });
    if (timer) clearTimeout(timer);
  }
  ctrl.abort();
  await reading;
  // Its tries, as the node's queue told them ('try', goal/G4.32): more than one is a refusal the node sent again.
  const tried = (hash && tries[hash]) || 1;
  if (!end || end.status !== 'delivered') return { ok: false, body: null, card: null, tries: tried, error: (end && (end.why || end.status)) || (r.body && r.body.error) || ('the node answered ' + r.status) };
  const back = typeof end.text === 'string' && end.text ? packet.decode(end.text) : null;
  return { ok: true, body: back ? back.body : null, card: end.card || null, tries: tried, error: '' };
}

// A SEAT ON THE LAB RELAY for a node a invites: a mints the invite (the relay's own verb, through a's peer.post), the node
// adds the relay and claims its seat with it.
async function seatInvited(a, r, node, name, packet) {
  let invite = null;
  await until(function () { return peerAsk(a, r.key, 'relay', { invite: { label: name, days: 1 } }, packet).then(function (x) { invite = x; return !!(x.body && x.body.invite && x.body.invite.token); }); }, 20000);
  const token = invite && invite.body && invite.body.invite && invite.body.invite.token;
  if (!token) throw new Error('the lab relay minted no invite: ' + ((invite && invite.error) || JSON.stringify(invite && invite.body)).slice(0, 200));
  const add = await call(node.base, 'spirit.contact.add', { url: r.base, label: 'lab' });
  const claim = await call(node.base, 'spirit.contact.claim', { key: (add.body && add.body.relayKey) || '', name: name, invite: token, inviteLabel: name });
  if (claim.status < 200 || claim.status >= 300) throw new Error('lab node ' + name + ' could not take its seat: ' + JSON.stringify(claim.body).slice(0, 200));
}

// THE 120/720 MEASUREMENT (goal/G49.40, box v16, Andy's: "every sender sends 720 requests in every round", "all the above test-durations
// could be scaled by dividing the number of requests by 2,3,4,6 or 12"; Q5: "configurable", and box v17: the default divisor is 4). One relay throughout, every
// sender at once in a round, each sending its share one request after the other (a node has one post in flight per relay, decision
// 0016), its peers taken in turn. Each request timed apart; a round answers its slowest, fastest and average request (box v16:
// "data each measurement outlined here: slowest, fastest, average"), and how many failed or were tried more than once.
const REQUESTS = 720;
const DIVISOR = 4;
// A round's counts, as a run with that share makes them (wsl's shape: { nodes, senders, perSender, perPeer, posts }).
function countsOf(nodes, senders, peers, perSender) { const perPeer = Math.floor(perSender / peers); return { nodes: nodes, senders: senders, perSender: perSender, perPeer: perPeer, posts: perPeer * peers * senders }; }
// THE ROUNDS A DIVISOR MAKES, WITHOUT FIGURES: group 1 keyed by its pairs, group 2 (mesh) by its nodes, no list (the answer holds none).
function plan(divisor) {
  const d = Number(divisor) > 0 ? Number(divisor) : DIVISOR;
  const per = Math.max(1, Math.round(REQUESTS / d));
  const pairs = {}; const mesh = {};
  for (let k = 1; k <= 3; k++) pairs[k] = countsOf(2 * k, k, 1, per);
  for (let n = 3; n <= 6; n++) mesh[n] = countsOf(n, n, n - 1, per);
  return { divisor: d, pairs: pairs, mesh: mesh };
}
// One round: every sender at once, each its perPeer requests to each of its peers in turn, one after the other; each request timed.
// WHERE A REQUEST'S TIME SITS, FROM THE SENDERS' OWN RECORD (goal/G49.40; Andy: "yes, lets extract high-quality info."): each node logs
// every post's queue wait and its time from the queue to its end (goal/G4.32, traffic rows, extra.waitMs, ms); a round reads its
// senders' rows written since it began, the replies that closed a post, and answers the average wait and the average flight (its ms
// less its wait). Read only, from the node's own node.db.
function trafficOf(node, sinceIso) {
  const file = path.join(node.lab.run, 'spirit', 'state', 'node.db');
  if (!fs.existsSync(file)) return [];
  const { DatabaseSync } = require('node:sqlite');
  let db = null;
  try {
    db = new DatabaseSync(file, { readOnly: true });
    return db.prepare("SELECT ms, extra FROM traffic WHERE at >= ? AND dir = 'in' AND kind = 'reply'").all(sinceIso).map(function (r) {
      let x = {}; try { x = r.extra ? JSON.parse(r.extra) : {}; } catch (e) { x = {}; }
      return { ms: Number(r.ms) || 0, wait: Number(x.waitMs) || 0 };
    }).filter(function (r) { return r.ms > 0; });
  } catch (e) { return []; } finally { try { if (db) db.close(); } catch (e) { /* closed */ } }
}
async function round(senders, perPeer, packet, relayPid) {
  const sinceIso = new Date().toISOString();
  let refused = 0;
  // ITS RUNTIME, the round whole, first request out to last answer in, the one figure the outside clock gives (Andy: "the two missing
  // columns in the table, total requests and total runtime").
  // The relay's processor time read before and after, outside the timed requests.
  const cpuBefore = cpuOf(relayPid);
  const began = process.hrtime.bigint();
  await Promise.all(senders.map(async function (p) {
    for (let i = 0; i < perPeer; i++) {
      for (const to of p.to) {
        const got = await peerAsk(p.from, to.key, '', { card: true }, packet);
        if (!got.ok || got.tries > 1) refused++;
      }
    }
  }));
  const runtime = Number(process.hrtime.bigint() - began) / 1e6;
  const cpuUsed = Math.max(0, cpuOf(relayPid) - cpuBefore);
  const asked = senders.reduce(function (a, p) { return a + perPeer * p.to.length; }, 0);
  // The senders' record a moment after the last answer, so its closing rows are written.
  await sleep(500);
  // EVERY REQUEST'S TIME FROM THE NODE'S OWN RECORD (Andy: "getting the timing numbers from the log seems to be the accurate thing", then
  // "go"): a post timed by the node from entering its queue to its end, nothing of the measuring around it; slowest, fastest and
  // average of those, and the same split into queue wait and flight.
  const rows = [].concat.apply([], senders.map(function (p) { return trafficOf(p.from, sinceIso); }));
  const mean = function (x) { return x.length ? x.reduce(function (u, v) { return u + v; }, 0) / x.length : 0; };
  const times = rows.map(function (r) { return r.ms; });
  return { slowest: times.length ? Math.max.apply(null, times) : 0, fastest: times.length ? Math.min.apply(null, times) : 0, average: mean(times),
    refused: refused, runtime: runtime, relay: asked ? cpuUsed / asked : 0,
    wait: mean(rows.map(function (r) { return r.wait; })), flight: mean(rows.map(function (r) { return Math.max(0, r.ms - r.wait); })) };
}
// EACH ROUND ON THE NODES IT NEEDS, ADDED AS IT NEEDS THEM (goal/G49.41; Andy: "the status messages for publishData go from \"two lab
// node on one relay\" to \"six lab node on one relay\" HOW THE FUCK CAN YOU CODE SO FUCKING INCONSISTENTLY", and "not modular for the
// first 3 180-runs"): grow(n) seats lab nodes on the relay until n stand there, saying so, so 1 pair runs on two, 2 pairs on four,
// 3 pairs and the mesh rounds on six.
async function rounds(grow, divisor, packet, tell, relayPid) {
  const p = plan(divisor);
  for (let k = 1; k <= 3; k++) {
    const nodes = await grow(2 * k);
    tell('round ' + k + ' of 7: ' + k + ' pair' + (k > 1 ? 's' : '') + ' at once, ' + p.pairs[k].perSender + ' requests a sender, ' + p.pairs[k].posts + ' in all');
    const senders = [];
    for (let i = 0; i < k; i++) senders.push({ from: nodes[2 * i], to: [nodes[2 * i + 1]] });
    Object.assign(p.pairs[k], await round(senders, p.pairs[k].perPeer, packet, relayPid));
  }
  for (let n = 3; n <= 6; n++) {
    const nodes = await grow(n);
    tell('round ' + (n + 1) + ' of 7: ' + n + ' nodes each to all the others, ' + p.mesh[n].perSender + ' requests a sender, ' + p.mesh[n].posts + ' in all');
    const some = nodes.slice(0, n);
    Object.assign(p.mesh[n], await round(some.map(function (x) { return { from: x, to: some.filter(function (y) { return y !== x; }) }; }), p.mesh[n].perPeer, packet, relayPid));
  }
  return p;
}

// WHAT A MEMBER COSTS A RELAY, IDLE (goal/G49.40, box v6, "the measurement"; Andy chose B: "the seats are written into the lab
// relay's members table before it starts, each opens its node stream, and the measured cost of one stream counts for all
// three"). Its own lab relay, so the throughput relay's history weighs nothing here, started with the inspector open: through
// it a garbage collection is forced before every read, and the read is the relay's own process.memoryUsage(). N members
// seated on disk before the start (generated keys, no invite, no claim, a lab relay only), then MEMBERS_STEP of them open
// their node stream, then MEMBERS_STEP more, MEMBERS_STEPS times: the cost of one stream is the slope fitted through the reads, whatever the relay
// held before. Every stream is read and its bytes dropped, as a node does, so no event waits in a buffer and the reads
// weigh only what an idle member holds.
const MEMBERS_STEP = 100;
const MEMBERS_STEPS = 4;
const SETTLE_MS = 3000;
// The least-squares slope of ys over xs.
function slope(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce(function (a, b) { return a + b; }, 0) / n;
  const my = ys.reduce(function (a, b) { return a + b; }, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
  return den ? num / den : 0;
}

// One inspector session on a process: gc() forces a collection, memory() answers its process.memoryUsage().
async function inspectorOf(port) {
  let list = null;
  await until(function () { return fetch('http://127.0.0.1:' + port + '/json/list').then(function (r) { return r.json(); }).then(function (j) { list = j; return Array.isArray(j) && j.length > 0; }); }, UP_MS);
  if (!list || !list[0]) throw new Error('the lab relay\'s inspector did not answer');
  const ws = new WebSocket(list[0].webSocketDebuggerUrl);
  await new Promise(function (resolve, reject) { ws.onopen = resolve; ws.onerror = function () { reject(new Error('the lab relay\'s inspector refused')); }; });
  let seq = 0;
  const waiting = {};
  ws.onmessage = function (m) { let d = null; try { d = JSON.parse(m.data); } catch (e) { d = null; } if (d && d.id && waiting[d.id]) { waiting[d.id](d); delete waiting[d.id]; } };
  function send(method, params) { return new Promise(function (resolve) { const id = ++seq; waiting[id] = resolve; ws.send(JSON.stringify({ id: id, method: method, params: params || {} })); }); }
  return {
    memory: async function () {
      await send('HeapProfiler.collectGarbage');
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(process.memoryUsage())', returnByValue: true });
      const m = JSON.parse(r.result.result.value);
      // The resident set, and what V8 and Node hold: the heap in use and the memory outside it (buffers, sockets' data).
      return { rss: m.rss, held: m.heapUsed + m.external };
    },
    close: function () { try { ws.close(); } catch (e) { /* gone */ } },
  };
}

// A member's node stream, opened as nodePresence opens it (spirit.relay.stream, its key and a signature over this relay's key and
// the minute), read and dropped until it is closed.
async function memberStream(base, relayKey, id, auth) {
  const ctrl = new AbortController();
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal,
    body: JSON.stringify({ call: 'spirit.relay.stream', args: { key: id.publicKey, sig: auth.sign(id.privateKey, auth.streamMessage(id.publicKey, relayKey)) } }) });
  if (r.status !== 200) { ctrl.abort(); throw new Error('a member stream was refused: ' + r.status); }
  const reader = r.body.getReader();
  (async function () { try { for (;;) { const c = await reader.read(); if (c.done) return; } } catch (e) { /* closed */ } }());
  return { close: function () { ctrl.abort(); } };
}

async function memberCost(lab, ownerKey, tell) {
  const auth = spirit.requireScript('spirit/relayAuth/script.js');
  const got = await handOutSaying(lab, 'relay');
  auth.writeOwner(got.run, ownerKey);
  // The seats, written before the relay opens its store.
  const ids = [];
  for (let i = 0; i < MEMBERS_STEPS * MEMBERS_STEP; i++) ids.push(auth.generateIdentity('m' + i));
  lab.seatMembers(got.run, ids.map(function (id, i) { return { publicKey: id.publicKey, publicLabel: 'm' + i }; }));
  const port = await freePort();
  const inspect = await freePort();
  const child = spawn(process.execPath, ['--inspect=127.0.0.1:' + inspect, 'spirit/server/script.js', '--relay', '--port', String(port)], { cwd: got.run, stdio: 'ignore', windowsHide: true });
  got.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const streams = [];
  let insp = null;
  try {
    const up = await until(function () { return fetch(base + '/').then(function (r) { return r.status > 0; }); }, UP_MS);
    if (!up) throw new Error('the memory lab relay did not come up');
    const relayKey = auth.loadIdentity(got.run).publicKey;
    insp = await inspectorOf(inspect);
    tell('what a member costs: a lab relay of its own, ' + MEMBERS_STEP + ' members more at a time, up to ' + MEMBERS_STEPS * MEMBERS_STEP);
    await sleep(SETTLE_MS);
    const atRest = await insp.memory();
    const reads = [];
    for (let step = 0; step < MEMBERS_STEPS; step++) {
      for (let i = step * MEMBERS_STEP; i < (step + 1) * MEMBERS_STEP; i++) streams.push(await memberStream(base, relayKey, ids[i], auth));
      await sleep(SETTLE_MS);
      reads.push(await insp.memory());
    }
    // The cost of one stream: the slope fitted through every read (least squares), the larger of the resident set's and what
    // the process holds. The resident set grows by whole pages, so two reads alone leave it noisy (17 KB, then 25 KB, on one
    // machine); four steps of MEMBERS_STEP steady it.
    const xs = reads.map(function (r, i) { return (i + 1) * MEMBERS_STEP; });
    const perStream = Math.max(slope(xs, reads.map(function (r) { return r.rss; })), slope(xs, reads.map(function (r) { return r.held; })));
    return { atRest: atRest, perStream: Math.max(0, Math.round(perStream)), n: MEMBERS_STEP, steps: MEMBERS_STEPS };
  } finally {
    streams.forEach(function (s) { s.close(); });
    if (insp) insp.close();
    await stop(child);
    got.release();
  }
}

// SEALING AND SIGNING, TIMED APART: what a card request's two hops seal and sign (the ask and the answer), each the same
// seal and the same signature as the wire's, on packets of the same size, CRYPTO_ROUNDS times; ms per request.
function cryptoShare(askText, answerText) {
  const seal = spirit.requireScript('spirit/seal/script.js');
  const auth = spirit.requireScript('spirit/relayAuth/script.js');
  const a = auth.generateIdentity('a');
  const b = auth.generateIdentity('b');
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < CRYPTO_ROUNDS; i++) {
    seal.seal(b.sealPublicKey, a.publicKey, b.publicKey, askText);
    auth.sign(a.privateKey, auth.receiptMessage('h' + i, askText));
    seal.seal(a.sealPublicKey, b.publicKey, a.publicKey, answerText);
    auth.sign(b.privateKey, auth.receiptMessage('h' + i, answerText));
  }
  return Number(process.hrtime.bigint() - t0) / 1e6 / CRYPTO_ROUNDS;
}

async function measure(say, options) {
  const divisor = Number(options && options.divisor) > 0 ? Number(options.divisor) : DIVISOR;
  const perSender = plan(divisor).pairs[1].perSender;
  const tell = typeof say === 'function' ? say : function () {};
  WAIT_SAY = tell;
  // The lab's tool, by its path (goal/G49.27: once repo://lab/labNodes.js, outside the tree); its data stays in repo://lab/.
  const lab = spirit.requireScript('spirit/testicle/labNodes/script.js');
  const held = [];
  try {
    const a = await labNode(lab); held.push(a);
    const packet = spirit.requireScript('spirit/peer/packet/script.js');
    // 1. A NODE AT REST: its memory 30 s after it started.
    tell('a lab node at rest, ' + AT_REST_MS / 1000 + ' s');
    await sleep(AT_REST_MS);
    const nodeAtRestMB = Math.round(rssOf(a.child.pid) / 1048576);
    // 2. A CALL ON ITS OWN MACHINE: plain card asks at its door.
    const loopMs = [];
    for (let i = 0; i < CALLS; i++) {
      const t = process.hrtime.bigint();
      await call(a.base, 'spirit.card', {});
      loopMs.push(Number(process.hrtime.bigint() - t) / 1e6);
    }
    // 3. A CARD REQUEST THROUGH A RELAY: a second lab node, both seated on a lab relay a owns; a invites b.
    tell('two lab nodes on a lab relay');
    const r = await labRelay(lab, a.key); held.push(r);
    const b = await labNode(lab); held.push(b);
    await sleep(2000);
    const relayAtRestRss = rssOf(r.child.pid);
    const addA = await call(a.base, 'spirit.contact.add', { url: r.base, label: 'lab' });
    const claimA = await call(a.base, 'spirit.contact.claim', { key: (addA.body && addA.body.relayKey) || '', name: 'a' });
    if (claimA.status < 200 || claimA.status >= 300) throw new Error('the lab node could not take its seat: ' + JSON.stringify(claimA.body).slice(0, 200));
    // The seat taken, its stream opens a moment later: the mint is asked until the relay is reached.
    await seatInvited(a, r, b, 'b', packet);
    // Both streams open before the first ask is timed: the first ask, which also fetches b's card, is not counted.
    await until(function () { return peerAsk(a, b.key, '', { card: true }, packet).then(function (x) { return x.ok; }); }, 30000);
    const relayedMs = [];
    let askText = '';
    let answerText = '';
    for (let i = 0; i < CALLS; i++) {
      const t = process.hrtime.bigint();
      const got = await peerAsk(a, b.key, '', { card: true }, packet);
      relayedMs.push(Number(process.hrtime.bigint() - t) / 1e6);
      if (!askText) { askText = packet.encode('', { card: true }).text; answerText = JSON.stringify({ v: 1, body: got.body || {} }); }
    }
    const crypto = cryptoShare(askText, answerText);
    // 4. THE 120/720 MEASUREMENT (goal/G49.40, box v16): a and b, then more lab nodes invited by a as b is, as the rounds need
    // them (rounds, above), up to six on the one relay. Every pair among them asks once first, so each sender holds its peer's
    // card; not counted.
    const nodes = [a, b];
    const asked = new Set();
    const WORDS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six' };
    const grow = async function (n) {
      if (nodes.length < n) {
        tell(WORDS[n] + ' lab nodes on the lab relay, ' + perSender + ' requests a sender a round');
        while (nodes.length < n) { const x = await labNode(lab); held.push(x); await seatInvited(a, r, x, 'abcdef'[nodes.length], packet); nodes.push(x); }
      }
      for (const x of nodes) for (const y of nodes) {
        if (x === y || asked.has(x.key + '>' + y.key)) continue;
        const ok = await until(function () { return peerAsk(x, y.key, '', { card: true }, packet).then(function (z) { return z.ok; }); }, 30000);
        if (!ok) throw new Error('a lab pair could not reach each other through the lab relay');
        asked.add(x.key + '>' + y.key);
      }
      return nodes;
    };
    const measuredRounds = await rounds(grow, divisor, packet, tell, r.child.pid);
    // 5. WHAT A MEMBER COSTS A RELAY, IDLE (goal/G49.40): its own lab relay.
    const member = await memberCost(lab, a.key, tell);
    return {
      member: member,
      nodeAtRestMB: nodeAtRestMB, relayAtRestRss: relayAtRestRss,
      loop: { median: median(loopMs), max: max(loopMs) },
      relayed: { median: median(relayedMs), max: max(relayedMs), crypto: crypto },
      rounds: measuredRounds,
    };
  } finally {
    for (const h of held.reverse()) { try { await h.release(); } catch (e) { /* lab frees it when this process ends */ } }
  }
}

module.exports = { measure: measure, rssOf: rssOf, memberCost: memberCost, plan: plan };
