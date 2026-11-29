'use strict';

// spirit/run/spirit/peer/client/test/script.js
// The tests of spirit/peer/client/script.js, and of no other module (spec: ./data.md). Its own test, owed since the rule "every
// production script has its own test" (goal/G47.1, box v72).
// What a client knows of the peer family (goal/G41.28): nothing, the row an acquire files being the contact family's.
// It runs as it does: in a window of its own beside the real spirit.client (spirit/client/script.js), which it writes into, the
// stream's events handed in as spirit.client hands them (takeJob, takeRename), each from the node that served it. In node
// it is loaded by its api.js (spirit/peer/script.js), the one script that requires it. The reads alone are read, never a
// branch.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/peer/client/script.js';
const FILE = path.join(RUN, SUBJECT);
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
// The nodes a family keeps rows for (goal/G49.23: the store hands no family, and so no cache, out by name): read off every
// branch it holds, <node>/<family>/<branch>.
const nodesOf = function (D, fam) { const out = []; D.allBranches().forEach(function (p) { const s = p.split('/'); if (s[1] === fam && out.indexOf(s[0]) < 0) out.push(s[0]); }); return out; };
// Two nodes' public keys, base64 with a + and a / in them, as a node's key is.
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
const OTHER = 'Zy+x/WvU9876543210zyxwvutsrqponmlkjihgfedcb=';

// The store at its place since goal/G49.23, spirit.client (no spirit.required).
// A window of its own: the real spirit.client, then the file, as a page loads them. Each translator the file adds is kept,
// so an event spirit.client hands no suite (a job gone) can be handed as spirit.client hands it.
// clock, when handed, is the window's Date (its now the client's clock); timers, when handed, its setTimeout and clearTimeout.
function world(clock, timers) {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: clock || Date, unescape: unescape, encodeURIComponent: encodeURIComponent, Promise: Promise,
    setTimeout: (timers && timers.setTimeout) || setTimeout, clearTimeout: (timers && timers.clearTimeout) || clearTimeout };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  const D = win.spirit.client;
  const translators = [];
  const add = D.addTranslator;
  D.addTranslator = function (t) { translators.push(t); return add(t); };
  win.spirit.requireScript(SUBJECT);
  // goal/G49.23: the store hands no family out by name; the reads stand at the branch's path, spirit.peer.client, and its rows
  // are the store's under the family spirit.peer.
  const X = win.spirit.peer && win.spirit.peer.client;
  return { win: win, D: D, X: X, translators: translators,
    job: function (job, from) { D.takeJob(job, from || SENDER); },
    nodes: function () { return nodesOf(D, 'spirit.peer'); } };
}

// The same on a page: spirit.isBrowser() true and the page's node known (spirit.nodeFacts.key, as node.card answered it), so
// a row another node served is filed under the node that served it while the reads stay the page's own node's.
function pageWorld() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = { isBrowser: function () { return true; }, nodeFacts: { key: SENDER } };
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.requireScript(SUBJECT);
  const D = win.spirit.client;
  // goal/G49.23: the reads at the branch's path, the rows under the family spirit.peer.
  const X = win.spirit.peer && win.spirit.peer.client;
  return { D: D, X: X, job: function (job, from) { D.takeJob(job, from || SENDER); }, nodes: function () { return nodesOf(D, 'spirit.peer'); } };
}

// What the tests make, each in order, read by the tests after it.
let w = null;

test.run('in node, loaded by requiring its api.js, spirit/peer/script.js, it stands at spirit.peer.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  let threw = null;
  // By its path, as a client loads it (goal/G49.6): bound from the api.js on this disc, its companion data.js with it.
  try { await S.requireScript('spirit/peer/script.js'); } catch (e) { threw = e; }
  // goal/G49.23, box v22 Part 1: a new-shape client stands at <branch path>.client, spirit.peer.client; goal/G49.26 made peer new-shape.
  const X = S.peer && S.peer.client;
  return (!threw && !!X && typeof X === 'object') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its branch there', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X === 'object') || false;
}, test.limit.quick);

// IT KEEPS NO ROWS, ONLY EACH OPEN POST BY PEER (goal/G49.28, box v11): "spirit.peer.client holds all the tracking"; "one open
// post per peer: while a client has a post open to a peer, it never sends a second peerPost to that peer to its own node; the
// caller gets the client's own refusal on the spot, naming the post still open"; "Per peer"; "the client also ends a hash by its
// own clock after the same 10 minutes". post(args, poster) asks the node through poster; status(ev) hears a spirit.peer event.
test.run('it puts out post, status, close, watch and whenFree, functions, and LIFE_MAX_MS, 10 minutes, and nothing else', 0.2, function () {
  if (!w) return false;
  const fns = ['close', 'post', 'status', 'watch', 'whenFree'];
  return (same(Object.keys(w.X).sort(), ['LIFE_MAX_MS'].concat(fns)) && fns.every(function (f) { return typeof w.X[f] === 'function'; }) && w.X.LIFE_MAX_MS === 600000) || false;
}, test.limit.quick);
// watch(to, fn): fn('open') as a post to that peer opens, fn('closed') as it ends; answers its release. whenFree(to): kept once
// no post to that peer is open (5c67ad67d, the app server's one queue per peer waits on them).
test.run('watch hears open as a post to its peer opens and closed as it ends, and nothing once released', 0.2, async function () {
  if (!w || typeof w.X.watch !== 'function') return false;
  const heard = [];
  const off = w.X.watch('peerW', function (s) { heard.push(s); });
  const asks = [];
  const ask = poster(asks);
  const one = await w.X.post({ to: 'peerW', text: '{}' }, ask);
  w.X.status({ hash: one.body.hash, status: 'delivered' });
  off();
  const two = await w.X.post({ to: 'peerW', text: '{}' }, ask);
  w.X.status({ hash: two.body.hash, status: 'delivered' });
  return same(heard, ['open', 'closed']) || false;
}, test.limit.quick);
test.run('whenFree of a peer with no open post is kept at once; of one with a post open, once it ends', 0.2, async function () {
  if (!w || typeof w.X.whenFree !== 'function') return false;
  let free = false;
  await w.X.whenFree('peerNone');
  const asks = [];
  const one = await w.X.post({ to: 'peerF', text: '{}' }, poster(asks));
  const p = w.X.whenFree('peerF').then(function () { free = true; });
  await Promise.resolve();
  const before = free;
  w.X.status({ hash: one.body.hash, status: 'expired' });
  await p;
  return (before === false && free === true) || false;
}, test.limit.quick);
// The box: "the client also ends a hash by its own clock after the same 10 minutes, so a missed end never makes it refuse that peer
// for good". A whenFree asked while the post was young, its end never heard, is kept when the client's clock ends the post.
test.run('whenFree asked of a young post whose end is never heard is kept when the client\'s 10 minutes end it', 0.2, async function () {
  let t = 1e12;
  const Clocked = function () {};
  Clocked.now = function () { return t; };
  const pending = [];
  const timers = {
    setTimeout: function (fn, ms) { const h = { at: t + (Number(ms) || 0), fn: fn }; pending.push(h); return h; },
    clearTimeout: function (h) { const i = pending.indexOf(h); if (i !== -1) pending.splice(i, 1); },
  };
  let cw = null;
  try { cw = world(Clocked, timers); } catch (e) { return false; }
  if (!cw.X || typeof cw.X.whenFree !== 'function') return false;
  await cw.X.post({ to: 'peerL', text: '{}' }, poster([]));
  t += 1000;
  let free = false;
  cw.X.whenFree('peerL').then(function () { free = true; });
  t += 600000;
  pending.filter(function (h) { return h.at <= t; }).forEach(function (h) { timers.clearTimeout(h); h.fn(); });
  for (let i = 0; i < 5; i++) await Promise.resolve();
  return free === true || false;
}, test.limit.quick);
// close(hash): its caller is done with the post (its answer in, or refused), whatever the stream says of it (goal/G49.28, wsl's
// live case: an answer before its delivered event, the stream gone).
test.run('close of an open post\'s hash lets the next post to that peer be asked, no end heard', 0.2, async function () {
  if (!w || typeof w.X.close !== 'function') return false;
  const asks = [];
  const ask = poster(asks);
  const one = await w.X.post({ to: 'peerC', text: '{}' }, ask);
  const held = await w.X.post({ to: 'peerC', text: '{}' }, ask);
  w.X.close(one.body.hash);
  const next = await w.X.post({ to: 'peerC', text: '{}' }, ask);
  return (held.status === 409 && next.status === 202 && asks.length === 2) || false;
}, test.limit.quick);
test.run('close of a hash no post holds leaves an open post as it was', 0.2, async function () {
  if (!w || typeof w.X.close !== 'function') return false;
  const asks = [];
  const ask = poster(asks);
  await w.X.post({ to: 'peerD', text: '{}' }, ask);
  w.X.close('no-such-hash');
  w.X.close('');
  const held = await w.X.post({ to: 'peerD', text: '{}' }, ask);
  return (held.status === 409 && asks.length === 1) || false;
}, test.limit.quick);
// A poster as the node answers spirit.peer.post: 202 { hash }, a hash of its own per post; each ask kept.
function poster(asks) {
  let n = 0;
  return function (args) { asks.push(args); n += 1; return Promise.resolve({ status: 202, body: { hash: 'hc' + n + '-' + args.to } }); };
}
const C = { asks: [], first: null, again: null, other: null };
test.run('post asks the node once through its poster and answers the node\'s 202 { hash }', 0.2, async function () {
  if (!w || typeof w.X.post !== 'function') return false;
  const ask = poster(C.asks);
  C.ask = ask;
  C.first = await w.X.post({ to: 'peerA', text: '{}' }, ask);
  return (C.asks.length === 1 && !!C.first && C.first.status === 202 && C.first.body.hash === 'hc1-peerA') || false;
}, test.limit.quick);
test.run('a second post to a peer whose post is open is refused 409 post-open naming its hash, the node not asked', 0.2, async function () {
  if (!C.first) return false;
  C.again = await w.X.post({ to: 'peerA', text: '{}' }, C.ask);
  return (C.asks.length === 1 && C.again.status === 409 && !!C.again.body && C.again.body.code === 'post-open' && JSON.stringify(C.again.body).indexOf('hc1-peerA') !== -1) || false;
}, test.limit.quick);
test.run('while a post to one peer is open, a post to another is asked', 0.2, async function () {
  if (!C.first) return false;
  C.other = await w.X.post({ to: 'peerB', text: '{}' }, C.ask);
  return (C.asks.length === 2 && C.other.status === 202) || false;
}, test.limit.quick);
test.run('a try heard leaves the post open', 0.2, async function () {
  if (!C.first) return false;
  w.X.status({ hash: 'hc1-peerA', status: 'try', try: 1 });
  const r = await w.X.post({ to: 'peerA', text: '{}' }, C.ask);
  return (r.status === 409 && C.asks.length === 2) || false;
}, test.limit.quick);
// An end heard closes the post: held before it, asked after it.
async function closedBy(end) {
  if (!w || typeof w.X.post !== 'function') return false;
  const asks = [];
  const ask = poster(asks);
  const to = 'peer-' + end;
  const one = await w.X.post({ to: to, text: '{}' }, ask);
  const held = await w.X.post({ to: to, text: '{}' }, ask);
  w.X.status({ hash: one.body.hash, status: end });
  const next = await w.X.post({ to: to, text: '{}' }, ask);
  return (held.status === 409 && next.status === 202 && asks.length === 2) || false;
}
test.run('an end heard, delivered, closes the post: the next to that peer is asked', 0.2, function () { return closedBy('delivered'); }, test.limit.quick);
test.run('an end heard, failed, closes the post: the next to that peer is asked', 0.2, function () { return closedBy('failed'); }, test.limit.quick);
test.run('an end heard, expired, closes the post: the next to that peer is asked', 0.2, function () { return closedBy('expired'); }, test.limit.quick);
test.run('a refusal from the node leaves no post open: the next to that peer is asked', 0.2, async function () {
  if (!w || typeof w.X.post !== 'function') return false;
  const asks = [];
  const no = function (args) { asks.push(args); return Promise.resolve(asks.length === 1 ? { status: 503, body: { error: 'no relay' } } : { status: 202, body: { hash: 'hz' } }); };
  const a = await w.X.post({ to: 'peerZ', text: '{}' }, no);
  const b = await w.X.post({ to: 'peerZ', text: '{}' }, no);
  return (a.status === 503 && b.status === 202 && asks.length === 2) || false;
}, test.limit.quick);
test.run('a post open 10 minutes no longer holds its peer: the next is asked, by the client\'s own clock', 0.2, async function () {
  let t = 1e12;
  const Clocked = function () {};
  Clocked.now = function () { return t; };
  let cw = null;
  try { cw = world(Clocked); } catch (e) { return false; }
  if (!cw.X || typeof cw.X.post !== 'function') return false;
  const asks = [];
  const ask = poster(asks);
  await cw.X.post({ to: 'peerT', text: '{}' }, ask);
  t += 600000 - 1;
  const held = await cw.X.post({ to: 'peerT', text: '{}' }, ask);
  t += 1;
  const next = await cw.X.post({ to: 'peerT', text: '{}' }, ask);
  return (held.status === 409 && next.status === 202 && asks.length === 2) || false;
}, test.limit.quick);
test.run('it translates nothing, so it adds no translator to spirit.client', 0.2, function () {
  if (!w) return false;
  return w.translators.length === 0 || false;
}, test.limit.quick);
test.run('a job of every kind the node streams, and a rename, leave its branch\'s cache empty', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.fs', data: { command: { op: 'createFile', path: 'a.txt' } } });
  w.job({ id: 'spirit.auth', data: { table: 'bundle', row: { id: 1, label: 'b' } } });
  w.job({ id: 'spirit.contact', data: { presence: { k: { present: true } } } });
  w.job({ id: 'spirit', kind: 'permanent', data: { stats: {} } });
  w.job({ id: 'j1', kind: 'transient', status: 'running', app: { rows: [1] }, data: { row: { id: 1, publicKey: 'k' } } });
  w.D.takeRename({ key: 'k', caption: 'Bob' }, SENDER);
  return w.nodes().length === 0 || false;
}, test.limit.quick);
