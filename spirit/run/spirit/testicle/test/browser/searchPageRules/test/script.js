'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/searchPageRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/browser/searchPageRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const git = function (side, args) { return require('child_process').execFileSync('git', args, { cwd: path.join(ROOT, side), encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }); };
const gitOk = function (side, args) { try { git(side, args); return true; } catch (e) { return false; } };
function plant(side, rel, text) { const at = path.join(ROOT, side, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function gitTree(side) { return gitOk(side, ['init', '-q']) && gitOk(side, ['add', '-A']); }

const CLEAN = "'use strict';\nmodule.exports = {};\n";
plant('searches', 'spirit/run/spirit/element/search/script.js', CLEAN);
plant('searches', 'spirit/run/spirit/element/search/job/script.js', CLEAN);
plant('searches', 'spirit/run/spirit/element/panel/script.js', CLEAN);
plant('none', 'spirit/run/spirit/element/panel/script.js', CLEAN);
const MADE = { searches: gitTree('searches'), none: gitTree('none') };

function collect(side, script, node) {
  const kept = [];
  const T = { limit: test.limit, run: function (title, severity, body) { kept.push({ title: title, severity: severity, body: body }); } };
  RULE.checks(script, { test: T, run: runOf(side), spirit: SPIRIT, node: node, forbids: {} });
  return kept;
}
async function verdicts(kept) {
  const out = [];
  for (const k of kept) { let v = null; try { v = await k.body(); } catch (e) { v = null; } out.push(v); }
  return out;
}

test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return Object.keys(MADE).every(function (k) { return MADE[k]; }) || false;
}, test.limit.quick);
test.run('it applies to the first search and to each search below it, and to nothing else', 0.8, function () {
  const yes = ['spirit/element/search/script.js', 'spirit/element/search/job/script.js'];
  const no = ['spirit/element/search/test/script.js', 'spirit/element/search/job/test/script.js', 'spirit/element/panel/script.js', 'spirit/element/searchBox/script.js', 'spirit/app/testicle/script.js', 'x/spirit/element/search/script.js', ''];
  return (yes.every(function (f) { return RULE.appliesTo(f) === true; }) && no.every(function (f) { return RULE.appliesTo(f) === false; })) || false;
}, test.limit.quick);
test.run('the first search holds the two world tests and the nine checks, eleven titles in all, each one once', 0.8, function () {
  const titles = collect('searches', 'spirit/element/search/script.js', { node: null }).map(function (k) { return k.title; });
  return (titles.length === 11 && new Set(titles).size === 11 && titles.every(function (t) { return typeof t === 'string' && t.length > 10; })) || false;
}, test.limit.quick);
test.run('a search below the first holds the same eleven titles as the selector, and no other', 0.8, function () {
  const first = collect('searches', 'spirit/element/search/script.js', { node: null }).map(function (k) { return k.title; });
  const job = collect('searches', 'spirit/element/search/job/script.js', { node: null }).map(function (k) { return k.title; });
  return (job.length === 11 && job.every(function (t) { return first.indexOf(t) !== -1; })) || false;
}, test.limit.quick);
test.run('a part of a search, a script under it that is not its selector, holds one title: its search keeps the search rules', 0.8, function () {
  plant('searches', 'spirit/run/spirit/element/search/job/detail/script.js', CLEAN);
  const part = collect('searches', 'spirit/element/search/job/detail/script.js', { node: null }).map(function (k) { return k.title; });
  return (part.length === 1 && part[0] === 'its search keeps the search rules') || false;
}, test.limit.quick);
test.run('a script that is no search of the tree holds no title', 0.8, function () {
  return (collect('none', 'spirit/element/search/script.js', { node: null }).length === 0 && collect('searches', 'spirit/element/search/zzNone/script.js', { node: null }).length === 0) || false;
}, test.limit.quick);
test.run('with no scratch node every test is red: nothing judged is never green', 0.8, async function () {
  const v = await verdicts(collect('searches', 'spirit/element/search/script.js', { node: null }));
  return (v.length === 11 && v.every(function (x) { return x === false; })) || false;
}, test.limit.slow, { why: 'it runs the eleven tests, each asking for a node that is not there' });
test.run('with a scratch node that has no base, every test is red as well', 0.8, async function () {
  const v = await verdicts(collect('searches', 'spirit/element/search/script.js', { node: { node: {} } }));
  return (v.length === 11 && v.every(function (x) { return x === false; })) || false;
}, test.limit.slow, { why: 'it runs the eleven tests, each asking for a node with no address' });
test.run('a part of a search with no scratch node is red', 0.8, async function () {
  plant('searches', 'spirit/run/spirit/element/search/job/detail/script.js', CLEAN);
  const v = await verdicts(collect('searches', 'spirit/element/search/job/detail/script.js', { node: null }));
  return (v.length === 1 && v[0] === false) || false;
}, test.limit.slow, { why: 'it runs the one test of a part, asking for a node that is not there' });
