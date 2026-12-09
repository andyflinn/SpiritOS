'use strict';


const LOADER = require('../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/peer/client/script.js';
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const rowsHeld = function (X) { const d = X && Object.getOwnPropertyDescriptor(X, '_store'); const T = d && d.value ? d.value.tables : null; return T ? Object.keys(T).reduce(function (n, t) { return n + Object.keys(T[t]).length; }, 0) : -1; };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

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
  const X = win.spirit.peer && win.spirit.peer.client;
  return { win: win, D: D, X: X, translators: translators,
    job: function (job, from) { D.takeJob(job, from || SENDER); },
    held: function () { return rowsHeld(X); } };
}

let w = null;

test.run('in node, loaded by requiring its api.js, spirit/peer/script.js, it stands at spirit.peer.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  let threw = null;
  try { await S.requireScript('spirit/peer/script.js'); } catch (e) { threw = e; }
  const X = S.peer && S.peer.client;
  return (!threw && !!X && typeof X === 'object') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its branch there', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X === 'object') || false;
}, test.limit.quick);

test.run('it puts out post, status, close, watch and whenFree, functions, and LIFE_MAX_MS, 10 minutes, and nothing else', 0.2, function () {
  if (!w) return false;
  const fns = ['close', 'post', 'status', 'watch', 'whenFree'];
  return (same(Object.keys(w.X).sort(), ['LIFE_MAX_MS'].concat(fns)) && fns.every(function (f) { return typeof w.X[f] === 'function'; }) && w.X.LIFE_MAX_MS === 600000) || false;
}, test.limit.quick);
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
  return w.held() === 0 || false;
}, test.limit.quick);
