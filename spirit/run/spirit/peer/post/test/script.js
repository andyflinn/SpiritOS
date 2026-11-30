'use strict';
require('../../../script.js');

// spirit/run/spirit/peer/post/test/script.js
// PEERPOST.JS MARKS NO ADMITTED (goal/G43.23, item 6, after goal/G43.17; spec: ./script.md). Andy, G43.17: "Didn't i say remove ALL
// code referencing "admit" and "hold". it was a hair-brained scheme, and it HAS TO GO."
// Moved here from spirit/test/nodeStore-noAdmitHold.js (goal/G43.28; Andy: "you WILL FUCKING PLACE TESTS WHERE THEY FUCKING
// BELONG"): beside the file whose code it reads. Each file's code is read with its comments left out. No node, no port.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/peerPost/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/peerPost'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

// A file's code, comments blanked (line numbers kept); null when the file is not there.
function code(file) {
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}
// The lines of a file's code matching re, by their numbers.
function hits(file, re) {
  const c = code(file);
  if (c === null) return null;
  const out = [];
  c.split('\n').forEach(function (l, i) { if (re.test(l)) out.push(i + 1); });
  return out;
}

// the traffic log's admitted mark: peerPost
const f = path.join(RUN, 'spirit', 'peer', 'post', 'script.js');
// The world: the file is there and its code, comments left out, still holds a line that is surely code.
test.run('peerPost.js is read, and its code, comments left out, still holds a line of code', 0.2, function () {
  const c = code(f);
  return (c !== null && /module\.exports/.test(c)) || false;
}, test.limit.quick);
test.run('peerPost.js\'s code names no admitted mark', 0.2, function () {
  const h = hits(f, /admit/i);
  if (h === null) return false;
  return !h.length || false;
}, test.limit.quick);

// THE ROUTE CACHING GOES (goal/G47.1, box v69; Andy: "the \"routes\" aren't read by anybody in the fucking system, node
// saves then, and passes routes to the relay?"): "A post carries no hints: the node sends none, the hint signature goes".
// A peerPost on a scratch identity, its request a hand that keeps the body it is given (no relay, no port), sealing off
// so the post goes as handed (opts.sealsPosts false); post() handed hints as a caller of before would hand them.
let posted = null;
test.run('a post is handed hints, and the body that leaves for the relay is kept', 0.2, async function () {
  const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const home = ownTemp('spirit-peerpost-hints-');
  try {
    fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
    auth.saveIdentity(home, auth.generateIdentity('sender'));
    const bodies = [];
    const pp = SPIRIT.requireScript('spirit/peer/post/script.js').createPeerPost({ rootDir: home, waitMs: 500, sealsPosts: false,
      request: function (url, method, route, body) { bodies.push(body); return Promise.resolve({ status: 200, body: { ok: true } }); } });
    await Promise.race([Promise.resolve(pp.post('https://relay.example', auth.generateIdentity('peer').publicKey, 'hello', ['https://heard.example'])),
      new Promise(function (r) { setTimeout(r, 3000); })]);
    // goal/G49.25, the relay's one door: the post leaves as { call: 'spirit.relay.post', args: <the body> }.
    posted = bodies.filter(function (b) { return b && b.call === 'spirit.relay.post' && b.args && b.args.text === 'hello'; })
      .map(function (b) { return b.args; })[0] || null;
  } catch (e) { return false; } finally { try { fs.rmSync(home, { recursive: true, force: true }); } catch (e) { /* scratch */ } }
  return !!posted || false;
}, test.limit.slow, { why: 'it posts through a peer post with a 500 ms wait' });
test.run('a post carries no hints', 0.2, function () {
  if (!posted) return false;
  return posted.hints === undefined || false;
}, test.limit.quick);
test.run('a post carries no hint signature', 0.2, function () {
  if (!posted) return false;
  return posted.hintSig === undefined || false;
}, test.limit.quick);

// ── A TRY WITH NO RECEIPT WITHIN THE RELAY'S GRANT, AND A RECEIPT THE RELAY REFUSES (goal/G49.29; Andy, to cw's proposal: "ok, do
// it, and promise me a diagnosable error when it's reply-post to the relay end in an error") ──
// cw's change, as Andy said yes to it: a post the relay took, granting grantedMs, ends once that grant has passed with no
// receipt, as failed, why "no-answer", and the line to that peer is free again. And the answering node writes down a receipt
// whose post to the relay was refused or failed: a traffic row, dir out, kind reply, outcome refused, the relay's code and
// status, and the post's hash. Each on a scratch identity, its request a stand-in, no relay and no port.
function scratchPost(request, extra) {
  const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const home = ownTemp('spirit-peerpost-grant-');
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(home, auth.generateIdentity('node'));
  const notes = [];
  const events = [];
  const pp = SPIRIT.requireScript('spirit/peer/post/script.js').createPeerPost(Object.assign({ rootDir: home, sealsPosts: false, request: request,
    traffic: { note: function (e) { notes.push(e); } }, onStatus: function (ev) { events.push(Object.assign({ at: Date.now() }, ev)); } }, extra || {}));
  return { pp: pp, notes: notes, events: events, me: auth.loadIdentity(home), auth: auth, home: home };
}
const pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const G = {};
test.run('a post the relay took granting 60 ms, no receipt coming, ends failed, why no-answer, within a second', 0.2, async function () {
  G.sent = [];
  const peer = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('peer').publicKey;
  G.peer = peer;
  G.w = scratchPost(function (url, method, route, body) {
    if (body && body.call === 'spirit.relay.post') G.sent.push(body.args);
    return Promise.resolve({ status: 202, text: JSON.stringify({ ok: true, grantedMs: 60 }) });
  });
  const t0 = Date.now();
  Promise.resolve(G.w.pp.post('https://relay.example', peer, 'hello one')).catch(function () {});
  const until = Date.now() + 3000;
  let end = null;
  while (Date.now() < until && !end) { await pause(20); end = G.w.events.filter(function (e) { return e.status === 'failed' || e.status === 'expired' || e.status === 'delivered'; })[0] || null; }
  G.end = end;
  return (!!end && end.status === 'failed' && end.why === 'no-answer' && end.at - t0 < 1000) || false;
}, test.limit.slow, { why: 'it waits up to 3 s for the post to end' });
test.run('once that post ended no-answer, a second post to the same peer goes out to the relay', 0.2, async function () {
  if (!G.end) return false;
  Promise.resolve(G.w.pp.post('https://relay.example', G.peer, 'hello two')).catch(function () {});
  const until = Date.now() + 2000;
  while (Date.now() < until && G.sent.length < 2) await pause(20);
  return (G.sent.length === 2 && G.sent[1].text === 'hello two') || false;
}, test.limit.slow, { why: 'it waits up to 2 s for the second post to leave' });
// A card ask, the one post that travels plain (nodeCard.asks), from a sender of its own, answered through a relay that refuses the
// receipt, or whose door fails outright.
function cardAskTo(w) {
  const from = w.auth.generateIdentity('asker');
  const text = JSON.stringify({ v: 1, body: { card: true } });
  const message = w.auth.postMessage(from.publicKey, w.me.publicKey, text);
  return { body: { from: from.publicKey, to: w.me.publicKey, text: text, sig: w.auth.sign(from.privateKey, message) }, hash: w.auth.requestHash(message) };
}
// A CARD ASK THAT BROUGHT NO CARD DOES NOT HOLD OFF THE NEXT (goal/G49.37; Andy: "ok. do it."): a node sealing its posts holds no cipher
// key for a peer, and no card ask it sends brings a card back (the relay takes it, granting 60 ms, and no answer comes, as during a
// relay's restart). Its second post, right after
// the first, asks for the card again; before the fix the first ask started a minute (ASK_AGAIN_MS) in which no ask went out, and
// every post to that peer was refused 428 no cipher key.
test.run('a card ask that brought no card does not hold off the next: a second post asks for the card again', 0.4, async function () {
  const asks = [];
  const w = scratchPost(function (url, method, route, body) {
    const args = (body && body.args) || {};
    if (body && body.call === 'spirit.relay.post' && /"card":true/.test(String(args.text || ''))) { asks.push(Date.now()); return Promise.resolve({ status: 202, text: JSON.stringify({ ok: true, grantedMs: 60 }) }); }
    return Promise.resolve({ status: 202, text: JSON.stringify({ ok: true, grantedMs: 60 }) });
  }, { sealsPosts: true, sealKeyFor: function () { return ''; } });
  const peer = w.auth.generateIdentity('sealed-peer').publicKey;
  const one = await Promise.resolve(w.pp.post('https://relay.example', peer, 'hello one')).catch(function (e) { return { ok: false, error: String(e) }; });
  const two = await Promise.resolve(w.pp.post('https://relay.example', peer, 'hello two')).catch(function (e) { return { ok: false, error: String(e) }; });
  return (!!one && one.status === 428 && !!two && asks.length === 2) || false;
}, test.limit.slow, { why: 'each post waits for its card ask to end with no answer' });
test.run('a receipt the relay refuses is written down: dir out, kind reply, outcome refused, the relay\'s code and status, its hash', 0.2, async function () {
  const w = scratchPost(function (url, method, route, body) {
    if (body && body.call === 'spirit.relay.reply') return Promise.resolve({ status: 410, text: JSON.stringify({ ok: false, code: 'no-way-back', error: 'the way back is gone' }) });
    return Promise.resolve({ status: 200, text: '{}' });
  });
  const ask = cardAskTo(w);
  await Promise.resolve(w.pp.onRequest('https://relay.example', ask.body));
  await pause(50);
  return w.notes.some(function (n) { return n.dir === 'out' && n.kind === 'reply' && n.outcome === 'refused' && n.code === 'no-way-back' && n.status === 410 && n.hash === ask.hash; }) || false;
}, test.limit.quick);
test.run('a receipt whose post to the relay fails outright is written down: dir out, kind reply, outcome refused, status 0, its hash', 0.2, async function () {
  const w = scratchPost(function (url, method, route, body) {
    if (body && body.call === 'spirit.relay.reply') return Promise.reject(new Error('socket hang up'));
    return Promise.resolve({ status: 200, text: '{}' });
  });
  const ask = cardAskTo(w);
  await Promise.resolve(w.pp.onRequest('https://relay.example', ask.body));
  await pause(50);
  return w.notes.some(function (n) { return n.dir === 'out' && n.kind === 'reply' && n.outcome === 'refused' && n.status === 0 && n.hash === ask.hash; }) || false;
}, test.limit.quick);

// ── A RELAY'S NODE CARD KEPT ON ITS CONTACT ROW (goal/G49.37, box v9: "the node reads a relay's card as it reads a node's, and keeps it on
// the relay's contact row with setCard; sealKeyOf gives its cipher key from there"; Andy: "NO row should enter contacts as full contact, if
// not its card has motherfucking been verified") ── A planted relay answers the card read with a node card built by spirit/nodeCard for its
// own identity, the relay-only facts (services, payloadMax) beside it; its cipher key is then read back from disc by a process of its own.
function relayNodeCard(relay, owner, breakSig) {
  // As the relay answers (cw's b6963d2a1, spirit/relay/processor/script.js relayCard): its node card, as nodeCard builds it, under card,
  // the relay's own facts beside it.
  const nodeCard = SPIRIT.requireScript('spirit/nodeCard/script.js');
  let card = nodeCard.cardFrom(Object.assign({}, relay, { name: 'Zz Planted Relay', owner: owner, cardAt: 1 }));
  if (breakSig) { const p = JSON.parse(card); p.body.name = 'Zz Not What Was Signed'; card = JSON.stringify(p); }
  return JSON.stringify({ v: 1, body: { ok: true, status: 200, card: card, ownerLabel: '', payloadMax: 65536, services: { sendMail: false, face: true } } });
}
function relayCardDoor(auth, relay, text) {
  return function (url, method, route, body) {
    if (!body || body.call !== 'spirit.relay.card') return Promise.resolve({ status: 200, text: '{}' });
    const a = body.args || {};
    const hash = auth.requestHash(auth.postMessage(a.from, a.to || '', a.text));
    return Promise.resolve({ status: 200, text: JSON.stringify({ from: relay.publicKey, text: text, sig: auth.sign(relay.privateKey, auth.receiptMessage(hash, text)) }) });
  };
}
// THE NODE KEEPS WHAT THE READ HANDS IT: the card read hands its verified card to onRelayCard (spirit/server/script.js wires it to the
// contact engine's setCard); here the real setCard is handed in, so the card judged is one the contact engine itself keeps.
function keepingPost(auth, relay, text) {
  let home = null;
  const w = scratchPost(relayCardDoor(auth, relay, text), { onRelayCard: function (url, cardText, key) { try { SPIRIT.requireScript('spirit/contact/engine/script.js').setCard(home, key, cardText); } catch (e) { /* judged by the row */ } } });
  home = w.home;
  return w;
}
function sealKeyOnDisc(home, key) {
  const code = 'const S = require(process.argv[1]); const E = S.requireScript("spirit/contact/engine/script.js"); let k = ""; try { k = E.sealKeyOf(E.byPublicKey(process.argv[2], process.argv[3])) || ""; } catch (e) { k = ""; } process.stdout.write("@@" + k + "@@"); process.exit(0);';
  let out = '';
  try { out = require('child_process').execFileSync(process.execPath, ['-e', code, path.join(RUN, 'spirit', 'script.js'), home, key], { cwd: RUN, encoding: 'utf8', timeout: 20000 }); } catch (e) { out = String((e && e.stdout) || ''); }
  const m = /@@([^@]*)@@/.exec(out);
  return m ? m[1] : '';
}
const RN = {};
test.run('a relay\'s node card read by the node is kept on the relay\'s contact row', 0.4, async function () {
  const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  RN.relay = auth.generateIdentity('zzrelay');
  RN.w = keepingPost(auth, RN.relay, relayNodeCard(RN.relay, ''));
  try { await RN.w.pp.relayKey('https://zzrelay.example'); } catch (e) { /* judged by what was kept */ }
  let card = null;
  try { const E = SPIRIT.requireScript('spirit/contact/engine/script.js'); card = E.cardOf(E.byPublicKey(RN.w.home, RN.relay.publicKey)); } catch (e) { card = null; }
  return (!!card && card.publicKey === RN.relay.publicKey) || false;
}, test.limit.slow, { why: 'the card read waits out the stranger gap before it is sent' });
test.run('the relay\'s cipher key is read back from its row on disc by a process that never read the card', 0.4, function () {
  if (!RN.w) return false;
  return sealKeyOnDisc(RN.w.home, RN.relay.publicKey) === RN.relay.sealPublicKey || false;
}, test.limit.slow, { why: 'it reads the row in a node process of its own' });
test.run('a relay\'s node card whose signature fails is not kept on its row', 0.4, async function () {
  const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const relay = auth.generateIdentity('zzforged');
  const w = keepingPost(auth, relay, relayNodeCard(relay, '', true));
  try { await w.pp.relayKey('https://zzforged.example'); } catch (e) { /* refused, as it should be */ }
  return sealKeyOnDisc(w.home, relay.publicKey) === '' || false;
}, test.limit.slow, { why: 'the card read waits out the stranger gap, then a process of its own reads the row' });
