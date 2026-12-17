'use strict';


const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const verbRequest = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const RUN = require('path').resolve(__dirname, '..', '..', '..', '..');
const { scratchNode, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/peer/server/script.js';
const BRANCH = 'spirit/peer/script.js';
const NAME = 'spirit.peer';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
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
const FOUND = auth.generateIdentity('zzFound').publicKey;
const AWAY = auth.generateIdentity('zzAway').publicKey;

const W = { declared: [], node: null, own: '', relays: [] };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) {  } });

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
test.run('each answer it hands holds its handler, a function, and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('request' in got[v]) && !('reply' in got[v]); })) || false;
}, test.limit.quick);
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

test.run('a scratch node comes up, its own key read from its card and its relays from its contact search', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.own = String(((await ask('spirit.card', {})).body || {}).publicKey || '');
  const r = await ask('spirit.contact.search', { relay: true });
  W.relays = ((r.body && r.body.items) || []).map(function (i) { return (parsed(i.label) || {}).url; }).filter(Boolean);
  return (!!W.own && W.relays.length > 0) || false;
}, test.limit.long, { why: 'it starts a scratch node and asks its contacts' });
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
const { scratchRelay } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const T = { a: null, b: null, relay: null, ka: '', kb: '', rk: '', streamA: null, streamB: null, plain: null, card: null };
test.after(async function () {
  for (const s of [T.streamA, T.streamB]) { try { if (s) s.close(); } catch (e) {  } }
  for (const n of [T.a, T.b, T.relay]) { try { if (n) await n.release(); } catch (e) {  } }
});
const pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function askAt(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  try {
    const r = await fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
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
    }).catch(function () {  });
  return out;
}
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
  const adds = async function (n) { return (await askAt(n, 'spirit.contact.add', { url: T.relay.base, label: 'Zz Relay' })).status === 200; };
  if (!(await adds(T.a))) return false;
  await T.a.restart();
  T.streamA = listen(T.a);
  T.streamB = listen(T.b);
  const made = function (n, call, args) { return until(async function () { return (await askAt(n, call, args)).status === 201; }, 10000); };
  if (!(await made(T.a, 'spirit.contact.claim', { key: T.rk, name: 'zzay' }))) return false;
  const invited = function () { return postFromA({ to: T.rk, text: JSON.stringify({ app: 'relay', body: { invite: { label: 'zzbee', days: 1 } } }) }, 15000); };
  let token = '';
  await until(async function () {
    const inv = await invited();
    const delivered = inv.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
    const receipt = (inv.r.body && typeof inv.r.body.text === 'string' && inv.r.body.text) || (delivered && delivered.data.text) || '';
    const said = parsed(receipt) || {};
    token = (said.body && said.body.invite && said.body.invite.token) || '';
    return token !== '';
  }, 10000);
  if (!token || !(await adds(T.b))) return false;
  if (!(await made(T.b, 'spirit.contact.claim', { key: T.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' }))) return false;
  if (!(await made(T.a, NAME + '.acquire', { publicKey: T.kb, publicLabel: 'Zz Bee' }))) return false;
  if (!(await made(T.b, NAME + '.acquire', { publicKey: T.ka, publicLabel: 'Zz Ay' }))) return false;
  return await until(function () { return T.streamB.events.some(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.status === 'delivered'; }); }, 10000) || false;
}, test.limit.long, { why: 'it starts a scratch relay and two scratch nodes, restarts A and seats both, B once it holds its invite' });
test.run('A\'s spirit.subscribe and B\'s are open, as a face of each opens it, each having heard its snapshot', 0.2, function () {
  return [T.streamA, T.streamB].every(function (s) { return !!s && s.events.some(function (e) { return e.kind === 'snapshot'; }); }) || false;
}, test.limit.quick);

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
  const post = branch && branch.verbs ? verbRequest.fieldsOf(RUN, branch.verbs.post) : null;
  const request = file ? verbRequest.fieldsOf(RUN, file.request) : null;
  return (!!post && !!file && !!request && !('via' in post) && !('via' in request) && 'to' in post && 'to' in request) || false;
}, test.limit.quick);
test.run('a post to a key A cannot seal to is refused, and its answer holds no hash', 0.2, async function () {
  const stranger = auth.generateIdentity('zzStranger').publicKey;
  if ((await askAt(T.a, NAME + '.acquire', { publicKey: stranger, publicLabel: 'Zz Stranger' })).status !== 201) return false;
  const r = await askAt(T.a, NAME + '.post', { to: stranger, text: JSON.stringify({ zz: 1 }) });
  return (r.status >= 400 && !!r.body && !('hash' in r.body)) || false;
}, test.limit.long, { why: 'the node asks the stranger for its card before it refuses' });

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

test.run('with B stopped, a post to B with patienceMs 3000 answers 202 and ends expired, 3 to 6 s after it was accepted', 0.2, async function () {
  if (!T.b || !T.kb || !T.streamA) return false;
  try { if (T.streamB) T.streamB.close(); } catch (e) {  }
  T.streamB = null;
  await T.b.stop();
  const p = await postFromA({ to: T.kb, text: JSON.stringify({ zz: 2 }), patienceMs: 3000 }, 9000);
  const acc = p.life.filter(function (e) { return e.data.status === 'accepted'; })[0];
  const end = p.life.filter(function (e) { return ENDS.indexOf(e.data.status) !== -1; })[0];
  return (p.r.status === 202 && !!acc && !!end && end.data.status === 'expired' && end.at - acc.at >= 3000 && end.at - acc.at <= 6000) || false;
}, test.limit.long, { why: 'it waits up to 9 s for the post to expire' });
