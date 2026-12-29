'use strict';


const fs = require('fs');
const net = require('net');
const path = require('path');
const jobRun = spirit.requireScript('spirit/job/run/script.js');

const AT_REST_MS = 30000;
const CALLS = 100;
const CRYPTO_ROUNDS = 1000;
const UP_MS = 60000;
const TRAFFIC_MS = 10000;
const PEER_END_MS = 256000;

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function median(a) { if (!a.length) return 0; const s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
function max(a) { return a.length ? Math.max.apply(null, a) : 0; }
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }
function until(fn, ms) { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').until(fn, ms); }
function stop(child) { if (!child) return Promise.resolve(); child.kill(); return child.done.then(function () {}); }

async function call(base, verb, args) {
  const r = await spirit.requireScript('spirit/testicle/headLessChrome/script.js').labCall(new URL(base).port, verb, args);
  if (r.status === 0) throw new Error('no node answers on ' + base);
  return { status: r.status, body: r.body };
}

function rssOf(pid) {
  if (process.platform === 'win32') {
    const out = jobRun.runSync({ command: 'tasklist', args: ['/FI', 'PID eq ' + pid, '/FO', 'CSV', '/NH'] }).stdout;
    const m = /"([^"]+) K"\s*$/.exec(out.trim());
    return m ? Number(m[1].replace(/[^\d]/g, '')) * 1024 : 0;
  }
  try { const m = /VmRSS:\s+(\d+) kB/.exec(fs.readFileSync('/proc/' + pid + '/status', 'utf8')); return m ? Number(m[1]) * 1024 : 0; } catch (e) { return 0; }
}

function cpuOf(pid) {
  if (!pid) return 0;
  if (process.platform === 'win32') {
    const out = jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-NonInteractive', '-Command', '(Get-Process -Id ' + Number(pid) + ').TotalProcessorTime.TotalMilliseconds'] }).stdout;
    return Number(String(out).trim().replace(',', '.')) || 0;
  }
  try { const f = fs.readFileSync('/proc/' + pid + '/stat', 'utf8').split(') ')[1].split(' '); return (Number(f[11]) + Number(f[12])) * 10; } catch (e) { return 0; }
}

let WAIT_SAY = function () {};
async function handOutSaying(lab, kind) {
  let said = false;
  const timer = setTimeout(function () { said = true; WAIT_SAY('waiting for a free lab ' + kind + ': a test holds them'); }, 3000);
  try { return await lab.handOut(kind); } finally { clearTimeout(timer); if (said) WAIT_SAY('got a lab ' + kind); }
}
async function labNode(lab) {
  const got = await handOutSaying(lab, 'node');
  const port = await freePort();
  const cfgFile = path.join(got.run, 'spirit', 'state', 'config.json');
  fs.mkdirSync(path.dirname(cfgFile), { recursive: true });
  fs.writeFileSync(cfgFile, JSON.stringify({ spiritHome: path.join(got.root, '.spiritHome') }));
  const child = jobRun.run({ command: process.execPath, args: ['spirit/server/script.js', '--port', String(port)], cwd: got.run });
  got.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return call(base, 'spirit.branch', {}).then(function (r) { return r.status === 200; }); }, UP_MS);
  if (!up) { await stop(child); got.release(); throw new Error('a lab node did not come up'); }
  const card = (await call(base, 'spirit.card', {})).body || {};
  return { lab: got, child: child, base: base, key: String(card.publicKey || ''),
    release: async function () { await stop(child); got.release(); } };
}

async function labRelay(lab, ownerKey) {
  const got = await handOutSaying(lab, 'relay');
  const auth = spirit.requireScript('spirit/relayAuth/script.js');
  auth.writeOwner(got.run, ownerKey);
  const port = await freePort();
  const child = jobRun.run({ command: process.execPath, args: ['spirit/server/script.js', '--relay', '--port', String(port)], cwd: got.run });
  got.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return fetch(base + '/').then(function (r) { return r.status > 0; }); }, UP_MS);
  if (!up) { await stop(child); got.release(); throw new Error('the lab relay did not come up'); }
  return { child: child, base: base, key: auth.loadIdentity(got.run).publicKey,
    release: async function () { await stop(child); got.release(); } };
}

async function peerAsk(node, to, app, body, packet) {
  const made = packet.encode(app, body);
  const ctrl = new AbortController();
  const stream = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctrl.signal });
  const reader = stream.body.getReader();
  const dec = new TextDecoder();
  const ends = {};
  const tries = {};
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
    } catch (e) {  }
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
  const tried = (hash && tries[hash]) || 1;
  if (!end || end.status !== 'delivered') return { ok: false, body: null, card: null, tries: tried, error: (end && (end.why || end.status)) || (r.body && r.body.error) || ('the node answered ' + r.status) };
  const back = typeof end.text === 'string' && end.text ? packet.decode(end.text) : null;
  return { ok: true, body: back ? back.body : null, card: end.card || null, tries: tried, error: '' };
}

async function seatInvited(a, r, node, name, packet) {
  let invite = null;
  await until(function () { return peerAsk(a, r.key, 'relay', { invite: { label: name, days: 1 } }, packet).then(function (x) { invite = x; return !!(x.body && x.body.invite && x.body.invite.token); }); }, 20000);
  const token = invite && invite.body && invite.body.invite && invite.body.invite.token;
  if (!token) throw new Error('the lab relay minted no invite: ' + ((invite && invite.error) || JSON.stringify(invite && invite.body)).slice(0, 200));
  const add = await call(node.base, 'spirit.contact.add', { url: r.base, label: 'lab' });
  const claim = await call(node.base, 'spirit.contact.claim', { key: (add.body && add.body.relayKey) || '', name: name, invite: token, inviteLabel: name });
  if (claim.status < 200 || claim.status >= 300) throw new Error('lab node ' + name + ' could not take its seat: ' + JSON.stringify(claim.body).slice(0, 200));
}

const REQUESTS = 720;
const DIVISOR = 4;
function countsOf(nodes, senders, peers, perSender) { const perPeer = Math.floor(perSender / peers); return { nodes: nodes, senders: senders, perSender: perSender, perPeer: perPeer, posts: perPeer * peers * senders }; }
function plan(divisor) {
  const d = Number(divisor) > 0 ? Number(divisor) : DIVISOR;
  const per = Math.max(1, Math.round(REQUESTS / d));
  const pairs = {}; const mesh = {};
  for (let k = 1; k <= 3; k++) pairs[k] = countsOf(2 * k, k, 1, per);
  for (let n = 3; n <= 6; n++) mesh[n] = countsOf(n, n, n - 1, per);
  return { divisor: d, pairs: pairs, mesh: mesh };
}
function trafficOf(node, since) {
  let db = null;
  try {
    db = spirit.requireScript('spirit/nodeStore/script.js').read(node.lab.run);
    if (!db) return [];
    return db.traffic.since(since).filter(function (r) { return r.dir === 'in' && r.kind === 'reply'; }).map(function (r) {
      return { ms: Number(r.ms) || 0, wait: Number(r.waitMs) || 0 };
    }).filter(function (r) { return r.ms > 0; });
  } catch (e) { return []; } finally { if (db) db.close(); }
}
async function round(senders, perPeer, packet, relayPid) {
  const since = Date.now();
  let refused = 0;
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
  const replies = function () { return [].concat.apply([], senders.map(function (p) { return trafficOf(p.from, since); })); };
  await until(function () { return replies().length >= asked - refused; }, TRAFFIC_MS);
  const rows = replies();
  const mean = function (x) { return x.length ? x.reduce(function (u, v) { return u + v; }, 0) / x.length : 0; };
  const times = rows.map(function (r) { return r.ms; });
  return { slowest: times.length ? Math.max.apply(null, times) : 0, fastest: times.length ? Math.min.apply(null, times) : 0, average: mean(times),
    refused: refused, runtime: runtime, relay: asked ? cpuUsed / asked : 0,
    wait: mean(rows.map(function (r) { return r.wait; })), flight: mean(rows.map(function (r) { return Math.max(0, r.ms - r.wait); })) };
}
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

const MEMBERS_STEP = 100;
const MEMBERS_STEPS = 4;
const SETTLE_MS = 3000;
function slope(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce(function (a, b) { return a + b; }, 0) / n;
  const my = ys.reduce(function (a, b) { return a + b; }, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
  return den ? num / den : 0;
}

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
      return { rss: m.rss, held: m.heapUsed + m.external };
    },
    close: function () { try { ws.close(); } catch (e) {  } },
  };
}

async function memberStream(base, relayKey, id, auth) {
  const ctrl = new AbortController();
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal,
    body: JSON.stringify({ call: 'spirit.relay.stream', args: { key: id.publicKey, sig: auth.sign(id.privateKey, auth.streamMessage(id.publicKey, relayKey)) } }) });
  if (r.status !== 200) { ctrl.abort(); throw new Error('a member stream was refused: ' + r.status); }
  const reader = r.body.getReader();
  (async function () { try { for (;;) { const c = await reader.read(); if (c.done) return; } } catch (e) {  } }());
  return { close: function () { ctrl.abort(); } };
}

async function memberCost(lab, ownerKey, tell) {
  const auth = spirit.requireScript('spirit/relayAuth/script.js');
  const got = await handOutSaying(lab, 'relay');
  auth.writeOwner(got.run, ownerKey);
  const ids = [];
  for (let i = 0; i < MEMBERS_STEPS * MEMBERS_STEP; i++) ids.push(auth.generateIdentity('m' + i));
  lab.seatMembers(got.run, ids.map(function (id, i) { return { publicKey: id.publicKey, publicLabel: 'm' + i }; }));
  const port = await freePort();
  const inspect = await freePort();
  const child = jobRun.run({ command: process.execPath, args: ['--inspect=127.0.0.1:' + inspect, 'spirit/server/script.js', '--relay', '--port', String(port)], cwd: got.run });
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

const NAMES = 'abcdef';
const LAB_SIZE = 6;
async function setup(lab, tell) {
  const say = typeof tell === 'function' ? tell : function () {};
  const packet = spirit.requireScript('spirit/peer/packet/script.js');
  const held = [];
  const release = async function () { const all = held.splice(0); await Promise.all(all.map(function (h) { return Promise.resolve().then(function () { return h.release(); }).then(null, function () {}); })); };
  try {
    const starting = [];
    for (let i = 0; i < LAB_SIZE; i++) starting.push(labNode(lab).then(function (n) { held.push(n); say('lab node ' + NAMES[i] + ' is up'); return n; }));
    const a = await starting[0];
    const relayStarting = labRelay(lab, a.key).then(function (x) { held.push(x); say('the lab relay is up'); return x; });
    const nodes = await Promise.all(starting);
    const r = await relayStarting;
    say('six lab nodes and the lab relay are up');
    const addA = await call(a.base, 'spirit.contact.add', { url: r.base, label: 'lab' });
    const claimA = await call(a.base, 'spirit.contact.claim', { key: (addA.body && addA.body.relayKey) || '', name: 'a' });
    if (claimA.status < 200 || claimA.status >= 300) throw new Error('the lab node could not take its seat: ' + JSON.stringify(claimA.body).slice(0, 200));
    say('lab node a takes its seat, as the relay\'s owner');
    for (let i = 1; i < LAB_SIZE; i++) { await seatInvited(a, r, nodes[i], NAMES[i], packet); say('lab node ' + NAMES[i] + ' takes its seat'); }
    for (let i = 0; i < LAB_SIZE; i++) {
      for (let j = 0; j < LAB_SIZE; j++) {
        if (i === j) continue;
        const ok = await until(function () { return peerAsk(nodes[i], nodes[j].key, '', { card: true }, packet).then(function (z) { return z.ok; }); }, 30000);
        if (!ok) throw new Error('lab node ' + NAMES[i] + ' could not reach lab node ' + NAMES[j] + ' through the lab relay');
      }
      say('lab node ' + NAMES[i] + ' has a card from each of the five others');
    }
    return { nodes: nodes, relay: r, packet: packet, release: release };
  } catch (e) { await release(); throw e; }
}

async function measure(say, options) {
  const divisor = Number(options && options.divisor) > 0 ? Number(options.divisor) : DIVISOR;
  const tell = typeof say === 'function' ? say : function () {};
  WAIT_SAY = tell;
  const lab = spirit.requireScript('spirit/testicle/labNodes/script.js');
  const held = [];
  try {
    const w = await setup(lab, tell); held.push(w);
    const nodes = w.nodes;
    const a = nodes[0];
    const b = nodes[1];
    const r = w.relay;
    const packet = w.packet;
    tell('a lab node at rest, ' + AT_REST_MS / 1000 + ' s');
    await sleep(AT_REST_MS);
    const nodeAtRestMB = Math.round(rssOf(a.child.pid) / 1048576);
    const relayAtRestRss = rssOf(r.child.pid);
    const loopMs = [];
    for (let i = 0; i < CALLS; i++) {
      const t = process.hrtime.bigint();
      await call(a.base, 'spirit.card', {});
      loopMs.push(Number(process.hrtime.bigint() - t) / 1e6);
    }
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
    const grow = async function (n) { return nodes.slice(0, n); };
    const measuredRounds = await rounds(grow, divisor, packet, tell, r.child.pid);
    const member = await memberCost(lab, a.key, tell);
    return {
      member: member,
      nodeAtRestMB: nodeAtRestMB, relayAtRestRss: relayAtRestRss,
      loop: { median: median(loopMs), max: max(loopMs) },
      relayed: { median: median(relayedMs), max: max(relayedMs), crypto: crypto },
      rounds: measuredRounds,
    };
  } finally {
    for (const h of held.reverse()) { try { await h.release(); } catch (e) {  } }
  }
}

module.exports = { measure: measure, setup: setup, rssOf: rssOf, memberCost: memberCost, plan: plan };
