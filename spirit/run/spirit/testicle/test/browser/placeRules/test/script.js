'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/placeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/browser/placeRules/test/script';
const PLANTS = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plantIn(root, rel, text) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

const KEEPS = 'spirit/zzPlace/keeps/script.js';
const BREAKS = 'spirit/zzPlace/breaks/script.js';
const FILES = {};
FILES[KEEPS] = "'use strict';\nmodule.exports = { kept: true };\n";
FILES[BREAKS] = "'use strict';\nmodule.exports = { kept: false };\nwindow.spirit.zzPlace = window.spirit.zzPlace || {};\nObject.defineProperty(window.spirit.zzPlace, 'breaks', { get: function () { return undefined; }, set: function () {}, configurable: false });\n";
function runOf(rel) {
  const run = path.join(PLANTS, rel.split('/')[1] + '-' + rel.split('/')[2], 'spirit', 'run');
  plantIn(run, rel, FILES[rel]);
  const git = function (args) { jobRun.output({ command: 'git', args: args, cwd: run }); };
  git(['init', '-q']); git(['add', '--', rel]);
  return run;
}

const RULE_TITLE = 'every product script that loads on a page stands on the spirit object under its own path';
const LOADS = 'some of the product scripts load on a page';
const NEEDS = ['the node its runner hands it is there, with the servers it needs on', 'there are product scripts to require, each alone, on the node and on a page', LOADS, RULE_TITLE];
let HANDED = null;
test.after(async function () { if (HANDED) { try { await HANDED.release(); } catch (e) {  } } });
async function verdict(rel) {
  if (!HANDED) HANDED = await SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').providedNode({});
  const kept = [];
  const afters = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function (fn) { afters.push(fn); }, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: runOf(rel), spirit: SPIRIT, runner: '', node: { node: HANDED }, before: function (run) { plantIn(run, rel, FILES[rel]); } });
  const out = {};
  try {
    for (const k of kept.filter(function (x) { return NEEDS.indexOf(x.title) !== -1; })) {
      try { out[k.title] = (await k.body()) === true; } catch (e) { out[k.title] = null; }
    }
  } finally { for (const fn of afters) { try { await fn(); } catch (e) {  } } }
  return out;
}
const V = {};
test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to the tree, given no file, and to no one script handed', 0.4, function () {
  return (RULE.appliesTo('') === true && RULE.appliesTo('spirit/element/busyButton/script.js') === false) || false;
}, test.limit.quick);
test.run('a planted script that stands at its place loads on a page and keeps the rule', 0.4, async function () {
  V.keeps = await verdict(KEEPS);
  return (V.keeps[LOADS] === true && V.keeps[RULE_TITLE] === true) || false;
}, test.limit.long, { why: 'it plants the script on the provided node and loads it in Chrome' });
test.run('a planted script that takes itself off its place loads on a page and is red', 0.4, async function () {
  V.breaks = await verdict(BREAKS);
  return (V.breaks[LOADS] === true && V.breaks[RULE_TITLE] === false) || false;
}, test.limit.long, { why: 'it plants the script on the provided node and loads it in Chrome' });
test.run('given no file, it starts no runner on the page scripts again: their own page rules already judge each one', 0.4, async function () {
  const mark = path.join(tempFolder(ROUTE + '/runner'), 'started.txt');
  const runner = path.join(tempFolder(ROUTE + '/runner'), 'script.js');
  fs.writeFileSync(runner, "require('fs').appendFileSync(" + JSON.stringify(mark) + ", 'x');\n");
  const kept = [];
  const afters = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push(body); }, over: function () {}, after: function (fn) { afters.push(fn); }, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: runOf(KEEPS), spirit: SPIRIT, runner: runner, before: function (run) { plantIn(run, KEEPS, FILES[KEEPS]); } });
  try { for (const body of kept) { try { await body(); } catch (e) {  } } } finally { for (const fn of afters) { try { await fn(); } catch (e) {  } } }
  let started = '';
  try { started = fs.readFileSync(mark, 'utf8'); } catch (e) { started = ''; }
  return (kept.length > 0 && started.length === 0) || false;
}, test.limit.long, { why: 'it plants the script on the provided node and loads it in Chrome' });
test.run('handed a node by its base alone, it turns on the servers it needs on that node', 0.4, async function () {
  const calls = [];
  const server = require('http').createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j) calls.push(j);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    });
  });
  await new Promise(function (r) { server.listen(0, '127.0.0.1', r); });
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function () {}, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {} };
  try {
    RULE.checks('', { test: T, run: runOf(KEEPS), spirit: SPIRIT, runner: '', node: { node: { base: 'http://127.0.0.1:' + server.address().port } } });
    const first = kept.filter(function (k) { return k.title === NEEDS[0]; })[0];
    if (!first || (await first.body()) !== true) return false;
  } finally { server.close(); }
  return calls.some(function (c) { return c.call === 'spirit.app.active' && c.args && c.args.key === 'spirit.app.agent' && c.args.active === true; }) || false;
}, test.limit.slow, { why: 'it waits on a stand-in node answering over http' });
