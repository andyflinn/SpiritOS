'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/app/testicle/server/test/script.js
// The tests of spirit/app/testicle/server/script.js, testicle's server, and of no other module (spec: ./script.md). What the
// server holds since goal/G49.36 (box v11): the verbs ../../script.js declares, each handed to the engine, ../../engine/script.js,
// whose own suite judges what the engine does. Judged here is what the server adds: which verbs it serves, one per action
// (goal/G49.50, box v2; Andy: "ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO ... FIX THEM ALL"), none taking an op.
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
// A ROW IS LEAN, ONLY ITS KEY AND THE FIELDS THE LISTS DRAW (goal/G49.55, Andy: "all UI searches get only the keys ... and the fields they
// draw"): a test row's script, suite, test and id are read off its key, script|suite|test|id.
const itemsOf = function (r) {
  return ((r && r.body && r.body.items) || []).map(function (i) {
    const row = parsed(i.label) || {};
    const p = String(i.key || '').split('|');
    if (p.length === 4 && row.script === undefined) Object.assign(row, { script: p[0], suite: p[1], test: p[2], id: Number(p[3]) });
    return { key: i.key, row: row };
  });
};

// The script and the suite the table checks use: one of testicle's own, tracked, so the scratch copy holds both.
const SCRIPT = 'spirit/app/testicle/job/analyze/script.js';
const SUITE = 'spirit/app/testicle/job/analyze/test/script.js';
const TITLE = 'zz a result the server test sets';
// The verbs the box has added beside the table verbs (goal/G49.55: testicle.timeLimit, runLimit.get and set, red).
const SERVED = ['script.get', 'script.search', 'script.set', 'suite.search', 'suite.set', 'testicle.search', 'testicle.result', 'testicle.rename', 'testicle.hold', 'testicle.timeLimit', 'runLimit.get', 'runLimit.set', 'red', 'run', 'busy', 'preferences', 'subscribe', 'unsubscribe'];
// The verbs that go: the three op verbs, with no alias (goal/G49.50, point 3), and what went before them (goal/G49.36).
const GONE = ['script', 'suite', 'testicle', 'script.classify', 'suite.success', 'testicle.set', 'testicle.title', 'hold'];
const W = { s: null, child: null, base: '', up: false, none: null };
const ask = function (verb, args) { return call(W.base, 'spirit.app.testicle.' + verb, args || {}); };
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
test.run('it serves the eight table verbs, run, busy, preferences, subscribe and unsubscribe: none is refused as a verb it has not', 0.2, async function () {
  if (!W.up || !W.none) return false;
  const asked = await Promise.all(SERVED.map(function (v) { return call(W.base, 'spirit.app.testicle.' + v, {}); }));
  return asked.every(function (r) { return r.status !== 0 && !asNone(r); }) || false;
}, test.limit.quick);
test.run('the nine old verbs are gone: each is refused as a verb it has not', 0.2, async function () {
  if (!W.up || !W.none) return false;
  const asked = await Promise.all(GONE.map(function (v) { return call(W.base, 'spirit.app.testicle.' + v, {}); }));
  return asked.every(asNone) || false;
}, test.limit.quick);

// ── ONE VERB PER ACTION ──
test.run('an op among a table verb\'s arguments is refused at the door', 0.2, async function () {
  if (!W.up) return false;
  const r = await ask('script.get', { script: SCRIPT, op: 'get' });
  return r.status === 400 ? true : false;
}, test.limit.quick);
test.run('script.get answers the row of the script it names', 0.2, async function () {
  if (!W.up) return false;
  let r = null;
  await until(function () { return ask('script.get', { script: SCRIPT }).then(function (a) { r = a; return a.status === 200; }); }, 60000);
  return (!!r && r.status === 200 && !!r.body && r.body.name === SCRIPT) || false;
}, test.limit.slow, { why: 'it waits for testicle to have read its tree at start' });
// ── THE SCRIPT SEARCH (goal/G49.58, box v54: the testicle's script table is the one source of scripts) ──
// A script the page's file cache lacks: testicle's own server, named UNSERVABLE by spirit/fs/fileSystem (fileServable false). The scratch node
// runs testicle in debug mode, its table holding testicle's own scripts only, so an unservable one inside that scope stands for the relay processor.
const UNSERVABLE_SCRIPT = 'spirit/app/testicle/server/script.js';
const namesOf = function (r) { return itemsOf(r).map(function (i) { return i.row.name; }); };
test.run('script.search asked with no words answers a payload of rows, with more a boolean', 0.4, async function () {
  if (!W.up) return false;
  let r = null;
  await until(function () { return ask('script.search', { text: '' }).then(function (a) { r = a; return a.status === 200 && !!a.body && (a.body.items || []).length > 0; }); }, 60000);
  const n = ((r && r.body && r.body.items) || []).length;
  return (!!r && r.status === 200 && n > 0 && typeof r.body.more === 'boolean') || false;
}, test.limit.slow, { why: 'it waits for testicle to have read its tree at start' });
test.run('script.search items are keyed by the script path, their label the row without a hash and without a deleted field', 0.4, async function () {
  if (!W.up) return false;
  const items = itemsOf(await ask('script.search', { text: '' }));
  return (items.length > 0 && items.every(function (i) {
    return i.key === i.row.name && /^spirit\/.*\.js$/.test(i.key) && 'changed' in i.row && !('hash' in i.row) && !('deleted' in i.row);
  })) || false;
}, test.limit.quick);
test.run('script.search with the full path of a script the file cache lacks lists it first', 0.4, async function () {
  if (!W.up) return false;
  const names = namesOf(await ask('script.search', { text: UNSERVABLE_SCRIPT }));
  return names[0] === UNSERVABLE_SCRIPT || false;
}, test.limit.quick);
test.run('script.search with the full path of a servable script lists it first', 0.4, async function () {
  if (!W.up) return false;
  const names = namesOf(await ask('script.search', { text: SCRIPT }));
  return names[0] === SCRIPT || false;
}, test.limit.quick);
// Andy, 2026-12-09 02:57: "ouse" matches "house" and "mouse" well and "couch" just not as well; a search does not end with few results.
test.run('script.search with letters that only share the path\'s letters, not its words, still lists that script', 0.4, async function () {
  if (!W.up) return false;
  const names = namesOf(await ask('script.search', { text: 'tstclsrvr' }));
  return names.indexOf(UNSERVABLE_SCRIPT) !== -1 || false;
}, test.limit.quick);
test.run('script.set sets a script\'s class and answers its row', 0.4, async function () {
  if (!W.up) return false;
  const r = await ask('script.set', { script: SCRIPT, browserOnly: false, nodeOnly: true });
  return (r.status === 200 && !!r.body && r.body.name === SCRIPT && r.body.nodeOnly === true && r.body.browserOnly === false) || false;
}, test.limit.quick);
test.run('suite.set with success false, then suite.search with result red, lists that suite; result green does not', 0.4, async function () {
  if (!W.up) return false;
  await until(function () { return ask('suite.search', { script: SCRIPT, text: '' }).then(function (a) { return itemsOf(a).some(function (i) { return i.row.suite === SUITE; }); }); }, 60000);
  const set = await ask('suite.set', { script: SCRIPT, suite: SUITE, success: false });
  const red = itemsOf(await ask('suite.search', { script: SCRIPT, text: '', result: 'red' }));
  const green = itemsOf(await ask('suite.search', { script: SCRIPT, text: '', result: 'green' }));
  const has = function (list) { return list.some(function (i) { return i.row.suite === SUITE; }); };
  return (set.status === 200 && !!set.body && set.body.success === false && has(red) && !has(green) && red.every(function (i) { return i.row.status === 'still red'; })) || false;
}, test.limit.slow, { why: 'it waits for the suite rows testicle writes at start' });
test.run('testicle.result with verified false sets a result: testicle.search with result red alone then lists it', 0.4, async function () {
  if (!W.up) return false;
  const set = await ask('testicle.result', { script: SCRIPT, suite: SUITE, test: TITLE, verified: false, severity: 0.5 });
  const red = itemsOf(await ask('testicle.search', { result: 'red' }));
  return (set.status === 200 && red.some(function (i) { return i.row.script === SCRIPT && i.row.suite === SUITE && i.row.test === TITLE; })) || false;
}, test.limit.quick);
test.run('testicle.rename of a title no row has is refused no-such-test', 0.2, async function () {
  if (!W.up) return false;
  const r = await ask('testicle.rename', { script: SCRIPT, suite: SUITE, oldTitle: 'zz a title no row has', title: 'zz another title' });
  return (r.status === 404 && codeOf(r) === 'no-such-test') || false;
}, test.limit.quick);
test.run('testicle.hold without a test is refused', 0.2, async function () {
  if (!W.up) return false;
  const r = await ask('testicle.hold', { script: SCRIPT, suite: SUITE });
  return r.status === 400 ? true : false;
}, test.limit.quick);
test.run('testicle.hold of the red result just set, asked without holder, answers it unheld', 0.4, async function () {
  if (!W.up) return false;
  const r = await ask('testicle.hold', { script: SCRIPT, suite: SUITE, test: TITLE });
  return (r.status === 200 && !!r.body && r.body.holder === '') || false;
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
