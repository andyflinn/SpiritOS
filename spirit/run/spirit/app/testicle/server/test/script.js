'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/app/testicle/server/test/script.js
// The tests of spirit/app/testicle/server/script.js, testicle's server, and of no other module (spec: ./script.md). What the
// server holds since goal/G49.36 (box v11): the verbs ../../script.js declares, each handed to the engine, ../../engine/script.js,
// whose own suite judges what the engine does. Judged here is what the server adds: which verbs it serves, and how one verb per
// table dispatches its op (Andy: "i'm wondering if this app can't be organized like agent where each table gets its folder"):
// script, suite and testicle, each op get, set or search; an op its table has not is refused; red is a search, result red; a set
// on the testicle table is a result, a title change or a hold, told apart by what is given.
//
// A real node on a scratch copy of the tracked files, testicle switched on there in debug mode (its tables kept to
// spirit/app/testicle/), interactive, so its runner runs nothing by itself. Neither Andy's node nor an agent's is touched.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { freePort, until } = LABH;

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
async function call(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null || c.signalCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }
const codeOf = function (r) { return (r && r.body && r.body.code) || ''; };
const itemsOf = function (r) { return ((r && r.body && r.body.items) || []).map(function (i) { return { key: i.key, row: parsed(i.label) || {} }; }); };

// The script and the suite the table checks use: one of testicle's own, tracked, so the scratch copy holds both.
const SCRIPT = 'spirit/app/testicle/job/analyze/script.js';
const SUITE = 'spirit/app/testicle/job/analyze/test/script.js';
const TITLE = 'zz a result the server test sets';
const SERVED = ['script', 'suite', 'testicle', 'run', 'busy', 'preferences', 'subscribe', 'unsubscribe'];
// The verbs one verb per table replaced (box v11: "red is no verb", and the table verbs' ops in place of the rest).
const GONE = ['script.get', 'script.classify', 'suite.search', 'suite.success', 'testicle.search', 'testicle.set', 'testicle.title', 'red', 'hold'];

const W = { s: null, child: null, base: '', up: false, none: null };
const table = function (verb, op, args) { return call(W.base, 'spirit.app.testicle.' + verb, Object.assign({ op: op }, args || {})); };
test.after(async function () {
  await stop(W.child);
  try { if (W.s) LABH.freeTree(W.s); } catch (e) { /* scratch */ }
});

test.run('a scratch node comes up with testicle switched on, its server answering', 0.2, async function () {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  W.s = { root: root, run: run };
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle');
  fs.mkdirSync(path.join(on, 'data'), { recursive: true });
  fs.writeFileSync(path.join(on, 'node.json'), JSON.stringify({ active: true }));
  fs.writeFileSync(path.join(on, 'data', 'preferences.json'), JSON.stringify({ debug: true }));
  const port = await freePort();
  W.child = LABH.startNodeOn(run, port, { stdio: ['ignore', 'ignore', 'ignore'] });
  W.base = 'http://127.0.0.1:' + port;
  W.up = !!(await until(function () { return call(W.base, 'spirit.app.testicle.preferences', {}).then(function (r) { return r.status === 200; }); }, 90000));
  return W.up || false;
}, test.limit.long, { why: 'it starts a scratch node and waits for testicle to answer' });
test.run('a verb testicle has not is refused, and that refusal is known', 0.2, async function () {
  if (!W.up) return false;
  W.none = await call(W.base, 'spirit.app.testicle.zzNoSuchVerb', {});
  return (W.none.status >= 400 && W.none.status !== 0) || false;
}, test.limit.quick);
const asNone = function (r) { return !!W.none && r.status === W.none.status && codeOf(r) === codeOf(W.none); };
test.run('it serves script, suite, testicle, run, busy, preferences, subscribe and unsubscribe: none is refused as a verb it has not', 0.2, async function () {
  if (!W.up || !W.none) return false;
  const asked = await Promise.all(SERVED.map(function (v) { return call(W.base, 'spirit.app.testicle.' + v, {}); }));
  return asked.every(function (r) { return r.status !== 0 && !asNone(r); }) || false;
}, test.limit.quick);
test.run('the nine old verbs are gone: each is refused as a verb it has not', 0.2, async function () {
  if (!W.up || !W.none) return false;
  const asked = await Promise.all(GONE.map(function (v) { return call(W.base, 'spirit.app.testicle.' + v, {}); }));
  return asked.every(asNone) || false;
}, test.limit.quick);

// ── ONE VERB PER TABLE, ITS OP DISPATCHED ──
test.run('script op search is refused not-applicable-op, 400: the script table has get and set', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('script', 'search', { script: SCRIPT });
  return (r.status === 400 && codeOf(r) === 'not-applicable-op') || false;
}, test.limit.quick);
test.run('suite op get is refused not-applicable-op, 400: the suite table has search and set', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('suite', 'get', {});
  return (r.status === 400 && codeOf(r) === 'not-applicable-op') || false;
}, test.limit.quick);
test.run('testicle op get is refused not-applicable-op, 400: the testicle table has search and set', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('testicle', 'get', {});
  return (r.status === 400 && codeOf(r) === 'not-applicable-op') || false;
}, test.limit.quick);
test.run('an op testicleOp does not take, add, is refused at the door before any handler', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('script', 'add', { script: SCRIPT });
  return (r.status === 400 && codeOf(r) !== 'not-applicable-op') || false;
}, test.limit.quick);
test.run('script op get answers the row of the script it names', 0.2, async function () {
  if (!W.up) return false;
  let r = null;
  await until(function () { return table('script', 'get', { script: SCRIPT }).then(function (a) { r = a; return a.status === 200; }); }, 60000);
  return (!!r && r.status === 200 && !!r.body && r.body.name === SCRIPT) || false;
}, test.limit.slow, { why: 'it waits for testicle to have read its tree at start' });
test.run('suite op set with success false, then suite op search result red, lists that suite; result green does not', 0.4, async function () {
  if (!W.up) return false;
  await until(function () { return table('suite', 'search', { script: SCRIPT, text: '' }).then(function (a) { return itemsOf(a).some(function (i) { return i.row.suite === SUITE; }); }); }, 60000);
  const set = await table('suite', 'set', { script: SCRIPT, suite: SUITE, success: false });
  const red = itemsOf(await table('suite', 'search', { script: SCRIPT, text: '', result: 'red' }));
  const green = itemsOf(await table('suite', 'search', { script: SCRIPT, text: '', result: 'green' }));
  const has = function (list) { return list.some(function (i) { return i.row.suite === SUITE; }); };
  return (set.status === 200 && has(red) && !has(green) && red.every(function (i) { return i.row.outcome === 'red'; })) || false;
}, test.limit.slow, { why: 'it waits for the suite rows testicle writes at start' });
test.run('testicle op set with verified false sets a result: the red search, result red alone, then lists it', 0.4, async function () {
  if (!W.up) return false;
  const set = await table('testicle', 'set', { script: SCRIPT, suite: SUITE, test: TITLE, verified: false, severity: 0.5 });
  const red = itemsOf(await table('testicle', 'search', { result: 'red' }));
  return (set.status === 200 && red.some(function (i) { return i.row.script === SCRIPT && i.row.suite === SUITE && i.row.test === TITLE; })) || false;
}, test.limit.quick);
test.run('testicle op set with oldTitle is a title change: a title no row has is refused no-such-test', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('testicle', 'set', { script: SCRIPT, suite: SUITE, oldTitle: 'zz a title no row has', title: 'zz another title' });
  return (r.status === 404 && codeOf(r) === 'no-such-test') || false;
}, test.limit.quick);
test.run('testicle op set with neither verified nor oldTitle is a hold: without a test it is refused key-missing', 0.2, async function () {
  if (!W.up) return false;
  const r = await table('testicle', 'set', { script: SCRIPT, suite: SUITE });
  return (r.status === 400 && codeOf(r) === 'key-missing') || false;
}, test.limit.quick);
test.run('a hold of the red result just set, asked without holder, answers it unheld', 0.4, async function () {
  if (!W.up) return false;
  const r = await table('testicle', 'set', { script: SCRIPT, suite: SUITE, test: TITLE });
  return (r.status === 200 && (r.body === '' || (r.body && r.body.holder === ''))) || false;
}, test.limit.quick);

// ── THE APP'S OWN VERBS ──
test.run('busy answers a boolean', 0.2, async function () {
  if (!W.up) return false;
  const r = await call(W.base, 'spirit.app.testicle.busy', {});
  return (r.status === 200 && (typeof r.body === 'boolean' || (!!r.body && typeof r.body.busy === 'boolean'))) || false;
}, test.limit.quick);
test.run('preferences asked with nothing answers interactive, true by default', 0.2, async function () {
  if (!W.up) return false;
  const r = await call(W.base, 'spirit.app.testicle.preferences', {});
  return (r.status === 200 && !!r.body && r.body.interactive === true) || false;
}, test.limit.quick);
