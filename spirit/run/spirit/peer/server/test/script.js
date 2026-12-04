'use strict';

// spirit/run/spirit/peer/server/test/script.js
// The tests of spirit/peer/server/script.js, the peer branch's node work, and of no other module (spec: ./script.md). Its own
// test, owed since the rule "every production script has its own test" (goal/G47.1, box v72); the file is goal/G49.25's (Q5,
// Andy: "WHY THE FUCK WOULD IT NOT???" to "Does a branch's node work live at spirit/<branch>/server/script.js").
// verbs(node) -> { <verb>: { request, reply, handler } }: an answer for each verb the old-shape branch's api.js declares, none on
// a relay. What it hands is judged in this process against spirit/peer/script.js's verbs, read from it; what each answer does, on
// a scratch node at its one door, against that verb's own description, spirit/peer/<verb>.json. The peers are keys made here;
// the relays the scratch node's own list, read from its contact search.

// spirit.js, the loader, first and alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6), and its branch, by its old word.
const SUBJECT = 'spirit/peer/server/script.js';
const BRANCH = 'spirit/peer/script.js';
const NAME = 'spirit.peer'; // the branch's path since goal/G49.26 made peer new-shape

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
// What the node server hands every branch's node work (spirit/server/script.js, branchNode): here anything asked of it a
// function that makes a handler, its reply shapes objects.
const HAND = new Proxy({}, { get: function (t, k) { return k === 'LIST' || k === 'JOB' ? { shape: true } : function () { return function () {}; }; } });
let M = null;
try { M = LOADER.requireScript(SUBJECT); } catch (e) { M = null; }
function handed(relay) {
  const S = globalThis.spirit;
  const was = S.IS_RELAY;
  try { S.IS_RELAY = relay; return M.verbs(HAND); } catch (e) { return null; } finally { S.IS_RELAY = was; }
}
async function ask(call, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
const auth = LOADER.requireScript('spirit/relayAuth/script.js');
// A peer nobody here knows, found and added; one no relay can reach, posted to.
const FOUND = auth.generateIdentity('zzFound').publicKey;
const AWAY = auth.generateIdentity('zzAway').publicKey;

const W = { declared: [], node: null, own: '', relays: [] };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });

// ── WHAT IT HANDS ──
test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/peer/script.js declares, and for no other', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  W.declared = Object.keys((branch && branch.verbs) || {}).sort();
  const got = handed(false);
  return (!!got && W.declared.length > 0 && same(Object.keys(got).sort(), W.declared)) || false;
}, test.limit.quick);
// A HANDLER ALONE (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION. ASSERTED. NOW!"):
// a verb's request and reply are its <verb>.json's, which the node sets; the answer handed holds none of its own. Was: each answer
// held its reply (and request) beside its handler.
test.run('each answer it hands holds its handler, a function, and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('request' in got[v]) && !('reply' in got[v]); })) || false;
}, test.limit.quick);
// A RELAY IS A NODE (goal/G49.37; Andy: "THE RELAY IS A FUCKING NODE, WITH ONE BRANCH THAT'S ONLY ACTIVATED FOR spirit.IS_RELAY"):
// on a relay this branch hands the very answers it hands on a node.
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

// ── WHAT EACH ANSWER DOES, ON A SCRATCH NODE ──
test.run('a scratch node comes up, its own key read from its card and its relays from its contact search', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.own = String(((await ask('spirit.card', {})).body || {}).publicKey || '');
  const r = await ask('spirit.contact.search', { relay: true });
  W.relays = ((r.body && r.body.items) || []).map(function (i) { return (parsed(i.label) || {}).url; }).filter(Boolean);
  return (!!W.own && W.relays.length > 0) || false;
}, test.limit.long, { why: 'it starts a scratch node and asks its contacts' });
// acquire.json: "Add a key to your contacts (publicKey), with the label it came with (publicLabel) or none, recording where it
// was found (url, or else this node's first listed relay); the relay is asked nothing. Answers 201 {publicKey, publicLabel,
// keep}. Refused 400 without a publicKey, for a publicLabel that breaks the name rule, or for this node's own key".
test.run('acquire adds a key to the contacts with its label, answering 201 {publicKey, publicLabel, keep: true}', 0.2, async function () {
  const r = await ask(NAME + '.acquire', { publicKey: FOUND, publicLabel: 'Zz Found' });
  return (r.status === 201 && same(r.body, { publicKey: FOUND, publicLabel: 'Zz Found', keep: true })) || false;
}, test.limit.quick);
test.run('a key acquired is then a contact: contact.get shows it kept, under the label it came with', 0.2, async function () {
  const g = await ask('spirit.contact.get', { key: FOUND });
  return (g.status === 200 && !!g.body.person && g.body.person.keep === true && g.body.person.publicLabel === 'Zz Found') || false;
}, test.limit.quick);
test.run('acquire without a publicKey is refused 400', 0.2, async function () {
  return ((await ask(NAME + '.acquire', {})).status === 400) || false;
}, test.limit.quick);
test.run('acquire with a publicLabel that breaks the name rule is refused 400', 0.2, async function () {
  return ((await ask(NAME + '.acquire', { publicKey: auth.generateIdentity('zzBad').publicKey, publicLabel: 'zz\u0000bad' })).status === 400) || false;
}, test.limit.quick);
test.run('acquire of this node\'s own key is refused 400', 0.8, async function () {
  if (!W.own) return false;
  return ((await ask(NAME + '.acquire', { publicKey: W.own, publicLabel: 'Zz Me' })).status === 400) || false;
}, test.limit.quick);
// ── THE POST AND ITS LIFE CYCLE, BETWEEN TWO SCRATCH NODES SEATED ON ONE SCRATCH RELAY (goal/G49.28, box v11) ──
// The box: "spirit.peer.post answers at once with the wire hash of the post's first try"; "the post queue streams the status
// of each hash: accepted, each try by number, and the end: delivered (the peer node's signed receipt ...), failed with why, or
// expired"; "every streamed event names the queue handling the post (the relay it goes out through) and carries ... the number
// of posts in that queue"; "the delivered row carries the receipt's text when it has one: a node asked for its card answers
// inside the receipt itself"; "via leaves spirit.peer.post's arguments"; "where the node makes no post ... it refuses, and there
// is no hash"; "the peer branch answers only its own node's faces and loopback clients; a peer calling it is refused, even with
// a grant"; "the stream goes to the node's own faces and loopback clients only". The wire names (the answer 202 {hash}, the
// event spirit.peer {hash, status, try, queue, count}, why on failed, text on delivered) are wsl's and cw's in the chat, Q1.
// A is the relay's owner, B a member by A's invite; A's stream is read on spirit.subscribe, as a face of A's reads it.
const { scratchRelay } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const T = { a: null, b: null, relay: null, ka: '', kb: '', rk: '', streamA: null, streamB: null, plain: null, card: null };
test.after(async function () {
  for (const s of [T.streamA, T.streamB]) { try { if (s) s.close(); } catch (e) { /* gone */ } }
  for (const n of [T.a, T.b, T.relay]) { try { if (n) await n.release(); } catch (e) { /* gone */ } }
});
const pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function askAt(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  try {
    const r = await fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
// A node's spirit.subscribe, open: every event as { kind, data, at }, at the moment it was read.
function listen(n) {
  const out = { events: [], close: function () {} };
  const ctl = new AbortController();
  out.close = function () { ctl.abort(); };
  fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal })
    .then(async function (r) {
      const dec = new TextDecoder();
      let buf = '';
      for await (const chunk of r.body) {
        buf += dec.decode(chunk, { stream: true });
        let cut = buf.indexOf('\n\n');
        while (cut !== -1) {
          const block = buf.slice(0, cut);
          buf = buf.slice(cut + 2);
          const kind = (block.match(/^event: (.*)$/m) || [])[1];
          const data = (block.match(/^data: (.*)$/m) || [])[1];
          if (kind) out.events.push({ kind: kind, data: parsed(data), at: Date.now() });
          cut = buf.indexOf('\n\n');
        }
      }
    }).catch(function () { /* closed */ });
  return out;
}
// The spirit.peer events A's stream heard for one hash, in order.
function lifeOf(hash) {
  return ((T.streamA && T.streamA.events) || []).filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash; });
}
const ENDS = ['delivered', 'failed', 'expired'];
async function ended(hash, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (lifeOf(hash).some(function (e) { return ENDS.indexOf(e.data.status) !== -1; })) return true;
    await pause(50);
  }
  return false;
}
// A posts, and what it answered, when, and the hash's life once it ended (or ms passed).
async function postFromA(args, ms) {
  const at = Date.now();
  const r = await askAt(T.a, NAME + '.post', args);
  const answeredAt = Date.now();
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (hash) await ended(hash, ms);
  return { r: r, at: at, answeredAt: answeredAt, hash: hash, life: hash ? lifeOf(hash) : [] };
}
test.run('two scratch nodes come up seated on one scratch relay, A its owner and B a member by A\'s invite', 0.2, async function () {
  T.a = await scratchNode();
  T.b = await scratchNode();
  if (!T.a || !T.a.up || !T.b || !T.b.up) return false;
  T.ka = auth.loadIdentity(T.a.run).publicKey;
  T.kb = auth.loadIdentity(T.b.run).publicKey;
  T.relay = await scratchRelay({ owner: auth.loadIdentity(T.a.run) });
  if (!T.relay || !T.relay.up) return false;
  T.rk = auth.loadIdentity(T.relay.run).publicKey;
  for (const n of [T.a, T.b]) if ((await askAt(n, 'spirit.contact.add', { url: T.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  // A node holds the streams of the relays on its list from its start.
  await T.a.restart();
  await T.b.restart();
  T.streamA = listen(T.a);
  T.streamB = listen(T.b);
  await pause(3000);
  if ((await askAt(T.a, 'spirit.contact.claim', { key: T.rk, name: 'zzay' })).status !== 201) return false;
  await pause(1500);
  // A's invite, asked of its relay by the relay's verb; the relay answers inside its receipt, which carries the token: on the
  // answer before goal/G49.28, on the delivered event's text after it (the box: "the delivered row carries the receipt's text
  // when it has one"). Either way the world is made, so the checks below judge the post and not the seating.
  const inv = await postFromA({ to: T.rk, text: JSON.stringify({ app: 'relay', body: { invite: { label: 'zzbee', days: 1 } } }) }, 15000);
  const delivered = inv.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  const receipt = (inv.r.body && typeof inv.r.body.text === 'string' && inv.r.body.text) || (delivered && delivered.data.text) || '';
  const said = parsed(receipt) || {};
  const token = (said.body && said.body.invite && said.body.invite.token) || '';
  if (!token) return false;
  if ((await askAt(T.b, 'spirit.contact.claim', { key: T.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' })).status !== 201) return false;
  await pause(1500);
  if ((await askAt(T.a, NAME + '.acquire', { publicKey: T.kb, publicLabel: 'Zz Bee' })).status !== 201) return false;
  if ((await askAt(T.b, NAME + '.acquire', { publicKey: T.ka, publicLabel: 'Zz Ay' })).status !== 201) return false;
  return true;
}, test.limit.long, { why: 'it starts a scratch relay and two scratch nodes, restarts both and seats them' });
test.run('A\'s spirit.subscribe and B\'s are open, as a face of each opens it, each having heard its snapshot', 0.2, function () {
  return [T.streamA, T.streamB].every(function (s) { return !!s && s.events.some(function (e) { return e.kind === 'snapshot'; }); }) || false;
}, test.limit.quick);

// A card asked of B: the one post answered inside its receipt.
test.run('a card asked of B answers 202 with the post\'s hash, a string', 0.2, async function () {
  if (!T.kb || !T.streamA) return false;
  T.card = await postFromA({ to: T.kb, text: JSON.stringify({ v: 1, body: { card: true } }) }, 15000);
  return (T.card.r.status === 202 && typeof T.card.r.body.hash === 'string' && T.card.r.body.hash.length > 0) || false;
}, test.limit.long, { why: 'it waits up to 15 s for the card post to end' });
test.run('the card post\'s life on A\'s stream is accepted, try 1, delivered, in that order', 0.2, function () {
  if (!T.card || !T.card.hash) return false;
  const st = T.card.life.map(function (e) { return e.data.status; });
  const tryOne = T.card.life.filter(function (e) { return e.data.status === 'try'; });
  return (same(st, ['accepted', 'try', 'delivered']) && tryOne.length === 1 && tryOne[0].data.try === 1) || false;
}, test.limit.quick);
test.run('the card post\'s delivered event carries B\'s card, signed by B, as its text', 0.2, function () {
  if (!T.card || !T.card.hash) return false;
  const end = T.card.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  const fields = end && typeof end.data.text === 'string' ? nodeCard.verify(end.data.text) : null;
  return (!!fields && fields.publicKey === T.kb) || false;
}, test.limit.quick);

// A plain post to B: delivered by B's empty receipt.
test.run('a post to B answers 202 with its hash before its delivered event is on A\'s stream', 0.2, async function () {
  if (!T.kb || !T.streamA) return false;
  T.plain = await postFromA({ to: T.kb, text: JSON.stringify({ zz: 1 }) }, 15000);
  const end = T.plain.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  return (T.plain.r.status === 202 && !!T.plain.hash && !!end && end.at >= T.plain.answeredAt) || false;
}, test.limit.long, { why: 'it waits up to 15 s for the post to end' });
test.run('the post\'s life on A\'s stream is accepted, try 1, delivered, in that order', 0.2, function () {
  if (!T.plain || !T.plain.hash) return false;
  const st = T.plain.life.map(function (e) { return e.data.status; });
  const tryOne = T.plain.life.filter(function (e) { return e.data.status === 'try'; });
  return (same(st, ['accepted', 'try', 'delivered']) && tryOne.length === 1 && tryOne[0].data.try === 1) || false;
}, test.limit.quick);
test.run('every event of the post names its queue, the scratch relay\'s url, and carries its queue\'s count of posts, a number', 0.2, function () {
  if (!T.plain || !T.plain.life.length) return false;
  return T.plain.life.every(function (e) {
    return e.data.queue === T.relay.base && typeof e.data.count === 'number' && Number.isInteger(e.data.count) && e.data.count >= 0;
  }) || false;
}, test.limit.quick);
test.run('the post\'s delivered event carries no text, B\'s receipt being empty', 0.2, function () {
  if (!T.plain || !T.plain.hash) return false;
  const end = T.plain.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  return (!!end && !end.data.text) || false;
}, test.limit.quick);

// No route on the call, and no hash where no post is made.
test.run('post with via is refused 400 no-such-argument, naming via', 0.2, async function () {
  if (!T.kb) return false;
  const r = await askAt(T.a, NAME + '.post', { to: T.kb, text: JSON.stringify({ zz: 1 }), via: T.relay.base });
  return (r.status === 400 && !!r.body && r.body.code === 'no-such-argument' && r.body.argument === 'via') || false;
}, test.limit.quick);
test.run('spirit/peer/script.js\'s post declares no via, nor does post.json\'s request', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  let file = null;
  try { file = JSON.parse(require('fs').readFileSync(require('path').resolve(__dirname, '..', '..', 'post.json'), 'utf8')); } catch (e) { file = null; }
  const post = branch && branch.verbs && branch.verbs.post;
  return (!!post && !!file && !!file.request && !('via' in post) && !('via' in file.request) && 'to' in post && 'to' in file.request) || false;
}, test.limit.quick);
test.run('a post to a key A cannot seal to is refused, and its answer holds no hash', 0.2, async function () {
  const stranger = auth.generateIdentity('zzStranger').publicKey;
  if ((await askAt(T.a, NAME + '.acquire', { publicKey: stranger, publicLabel: 'Zz Stranger' })).status !== 201) return false;
  const r = await askAt(T.a, NAME + '.post', { to: stranger, text: JSON.stringify({ zz: 1 }) });
  return (r.status >= 400 && !!r.body && !('hash' in r.body)) || false;
}, test.limit.long, { why: 'the node asks the stranger for its card before it refuses' });

// A peer is refused the verb, even granted it; and the stream is no peer's.
// B asks A over the peer door, its ask a packet of kind 'call' holding { call, args } (goal/G49.45); A's answer arrives on B's
// stream as a packet of kind 'call' from A carrying re.
async function askOfA(ask) {
  if (!T.streamB) return null;
  const from = T.streamB.events.length;
  const r = await askAt(T.b, NAME + '.post', { to: T.ka, text: JSON.stringify({ v: 1, app: 'call', body: ask }) });
  if (!r.status || r.status >= 400) return null;
  const until = Date.now() + 15000;
  while (Date.now() < until) {
    const got = T.streamB.events.slice(from).filter(function (e) { return e.kind === 'packet' && e.data && e.data.fromKey === T.ka; })
      .map(function (e) { return parsed(e.data.text); }).filter(function (p) { return p && p.app === 'call' && p.re; })[0];
    if (got) return got.body;
    await pause(50);
  }
  return null;
}
test.run('B, granted spirit.peer by A, asking A for spirit.peer.post is refused', 0.2, async function () {
  if (!T.streamB || !T.kb) return false;
  const g = await askAt(T.a, 'spirit.grant.add', { key: T.kb, path: 'spirit.peer' });
  if (g.status !== 200 && g.status !== 201) return false;
  const said = await askOfA({ call: 'spirit.peer.post', args: { to: T.rk, text: JSON.stringify({ app: 'relay', body: { card: true } }) } });
  return (!!said && said.ok === false) || false;
}, test.limit.long, { why: 'B posts its ask to A through the scratch relay and waits up to 15 s for A\'s answer' });
test.run('B, granted spirit by A, asking A for spirit.subscribe is refused', 0.2, async function () {
  if (!T.streamB || !T.kb) return false;
  const g = await askAt(T.a, 'spirit.grant.add', { key: T.kb, path: 'spirit' });
  if (g.status !== 200 && g.status !== 201) return false;
  const said = await askOfA({ call: 'spirit.subscribe', args: {} });
  return (!!said && said.ok === false) || false;
}, test.limit.long, { why: 'B posts its ask to A through the scratch relay and waits up to 15 s for A\'s answer' });

// B gone: a post with patienceMs 3000 ends expired at its life's end, never delivered.
test.run('with B stopped, a post to B with patienceMs 3000 answers 202 and ends expired, 3 to 6 s after it was accepted', 0.2, async function () {
  if (!T.b || !T.kb || !T.streamA) return false;
  try { if (T.streamB) T.streamB.close(); } catch (e) { /* gone */ }
  T.streamB = null;
  await T.b.stop();
  const p = await postFromA({ to: T.kb, text: JSON.stringify({ zz: 2 }), patienceMs: 3000 }, 9000);
  const acc = p.life.filter(function (e) { return e.data.status === 'accepted'; })[0];
  const end = p.life.filter(function (e) { return ENDS.indexOf(e.data.status) !== -1; })[0];
  return (p.r.status === 202 && !!acc && !!end && end.data.status === 'expired' && end.at - acc.at >= 3000 && end.at - acc.at <= 6000) || false;
}, test.limit.long, { why: 'it waits up to 9 s for the post to expire' });
