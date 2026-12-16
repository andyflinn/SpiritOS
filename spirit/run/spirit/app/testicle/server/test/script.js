'use strict';
const SPIRIT = require('../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { providedNode, until } = LABH;

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
async function call(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const filesIn = function (dir) {
  const out = [];
  (function walk(d) {
    let l = [];
    try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    l.forEach(function (e) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); });
  }(dir));
  return out;
};
const codeOf = function (r) { return (r && r.body && r.body.code) || ''; };
const itemsOf = function (r) {
  return ((r && r.body && r.body.items) || []).map(function (i) {
    const row = parsed(i.label) || {};
    const p = String(i.key || '').split('|');
    if (p.length === 4 && row.script === undefined) Object.assign(row, { script: p[0], suite: p[1], test: p[2], id: Number(p[3]) });
    return { key: i.key, row: row };
  });
};

const SCRIPT = 'spirit/app/testicle/job/analyze/script.js';
const SUITE = 'spirit/app/testicle/job/analyze/test/script.js';
const TITLE = 'zz a result the server test sets';
const SERVED = ['script.get', 'script.search', 'script.set', 'suite.search', 'suite.set', 'testicle.search', 'testicle.result', 'testicle.rename', 'testicle.hold', 'testicle.time.limit', 'run.limit.get', 'run.limit.set', 'red', 'run', 'busy', 'preferences', 'subscribe', 'unsubscribe'];
const GONE = ['script', 'suite', 'testicle', 'script.classify', 'suite.success', 'testicle.set', 'testicle.title', 'hold'];
const W = { node: null, on: '', P: null, base: '', up: false, none: null };
const ask = function (verb, args) { return call(W.base, 'spirit.app.testicle.' + verb, args || {}); };
test.after(async function () {
  if (!W.P) return;
  await W.node.stop();
  W.P.restore();
  await W.node.start();
});

test.run('the provided node comes up again with testicle switched on over its own state, its server answering', 0.2, async function () {
  W.node = await providedNode({});
  if (!W.node.up || !W.node.run) return false;
  W.on = path.join(W.node.run, 'spirit', 'state', 'app', 'testicle');
  if (!(await W.node.stop())) return false;
  W.P = planter(W.node.run, test);
  filesIn(W.on).forEach(function (f) { W.P.remove(path.relative(W.node.run, f)); });
  W.P.plant('spirit/state/app/testicle/node.json', JSON.stringify({ active: true }));
  W.P.plant('spirit/state/app/testicle/data/preferences.json', JSON.stringify({ debug: true }));
  if (!(await W.node.start())) return false;
  W.base = W.node.base;
  W.up = !!(await until(function () { return call(W.base, 'spirit.app.testicle.preferences', {}).then(function (r) { return r.status === 200; }); }, 90000));
  return W.up || false;
}, test.limit.long, { why: 'it restarts the provided node over a state of its own and waits for testicle to answer' });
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

test.run('busy answers a boolean', 0.2, async function () {
  if (!W.up) return false;
  const r = await call(W.base, 'spirit.app.testicle.busy', {});
  return (r.status === 200 && (typeof r.body === 'boolean' || (!!r.body && typeof r.body.busy === 'boolean'))) || false;
}, test.limit.quick);
test.run('preferences asked with nothing answers one object, preferences: interactive true and scriptJson false by default', 0.2, async function () {
  if (!W.up) return false;
  const r = await call(W.base, 'spirit.app.testicle.preferences', {});
  const p = r.body && r.body.preferences;
  return (r.status === 200 && !!p && p.interactive === true && p.scriptJson === false) || false;
}, test.limit.quick);
