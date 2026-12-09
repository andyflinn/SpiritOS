'use strict';
// spirit/run/spirit/testicle/test/any/searchRunRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.61, box v10; Andy, 2026-12-09 03:40: "every fucking search must return the fullest bucket
// possible, VERY SIMPLE"): the RUN half of the bucket rule, beside the code half (../bucketRules/script.js). Every search verb the tree
// declares, its reply { items, more } and its request taking words (text or q), is asked on the run's scratch node with no words and with
// words that fit nothing; the words only RANK ("everything is a match, even 0.0 is a match, just the lousiest one"), so the words answer
// at least as many rows as no words (both full, cut by bytes, is a pass: cw). A search it could judge nothing of, a refusal or no
// row on the scratch node, is RED and named, never green on nothing (Andy, G41.28). Its runner is spirit/testicle/run/node/script.js.
// Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks } (the shape ../searchRules/script.js says).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // A general rule over the whole tree: handed a script, it judges nothing.
  return !scriptPath;
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const RUN = tools.run;
const ASK_MS = 15000;
const WORDS = '#####';
const PLANTS = require('./plants/script.js');
const SKIP_FOLDERS = /^(node_modules|state|\.git|vendor)$/;

// Every verb file under spirit/ whose reply holds items and more and whose request takes words, as { call, key }: the call is the
// verb's id, the path of its file without .json, its slashes dots (spirit/app/testicle/script.search.json is
// spirit.app.testicle.script.search), key the argument that takes the words.
function searchVerbs() {
  const out = [];
  (function walk(dir) {
    let names = [];
    try { names = fs.readdirSync(path.join(RUN, dir), { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const rel = dir + '/' + d.name;
      if (d.isDirectory()) { if (!SKIP_FOLDERS.test(d.name) && d.name !== 'test') walk(rel); return; }
      if (!/\.json$/.test(d.name) || /^(manifest|run|package)\.json$/.test(d.name)) return;
      let j = null;
      try { j = JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return; }
      const reply = j && j.reply; const request = j && j.request;
      if (!reply || typeof reply !== 'object' || !('items' in reply) || !('more' in reply) || !request || typeof request !== 'object') return;
      const key = 'text' in request ? 'text' : ('q' in request ? 'q' : '');
      if (key) out.push({ call: rel.replace(/\.json$/, '').split('/').join('.'), key: key });
    });
  }('spirit'));
  return out.sort(function (a, b) { return a.call < b.call ? -1 : 1; });
}
const N = { node: null };
function raw(call, args) {
  const c = new AbortController();
  const timer = setTimeout(function () { c.abort(); }, ASK_MS);
  return fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }), signal: c.signal })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) { body = null; } return { status: r.status, body: body }; }); },
      function () { return { status: 0, body: null }; })
    .then(function (r) { clearTimeout(timer); return r; });
}
const itemsOf = function (r) { return r && r.status === 200 && r.body && Array.isArray(r.body.items) ? r.body.items : null; };

test.run('a scratch node comes up for this suite', 0.2, async function () {
  // A node handed with its plants in (tools.node.node.planted, the rule's own test) is used as it is; the runner's node has no apps on, so the rule asks for its own.
  if (!N.node) N.node = tools.node.node && tools.node.node.planted === true ? tools.node.node : await H.scratchNode({ shared: true, servers: PLANTS.servers, before: PLANTS.before });
  if (!N.node.up) return false;
  if (!N.node.planted) {
    N.planted = await PLANTS.plant(raw);
    if (N.planted.failed.length) process.stderr.write('searchRunRules, not planted: ' + N.planted.failed.join('; ') + '\n');
    return !N.planted.failed.length || false;
  }
  return true;
}, test.limit.slow, { why: 'it starts a scratch node' });
// WHAT EACH SEARCH SAYS, ASKED ONCE FOR BOTH CHECKS: { call, none, words } with the rows (null when refused).
let asked = null;
async function askAll() {
  if (asked) return asked;
  asked = [];
  for (const v of searchVerbs()) {
    const base = PLANTS.args(v.call);
    const noneArgs = Object.assign({}, base); const w = PLANTS.noWords(v.call); if (w !== undefined) noneArgs[v.key] = w;
    const wordArgs = Object.assign({}, base); wordArgs[v.key] = WORDS;
    const none = itemsOf(await raw(v.call, noneArgs));
    const words = itemsOf(await raw(v.call, wordArgs));
    asked.push({ call: v.call, none: none, words: words });
  }
  return asked;
}
test.run('every search answers as many rows for words that fit nothing as for no words: the words only rank', 0.4, async function () {
  if (!N.node || !N.node.up) return false;
  const all = await askAll();
  if (!all.length) return false;
  const bad = all.filter(function (a) { return a.none && a.words && a.none.length && a.words.length < a.none.length; })
    .map(function (a) { return a.call + ': ' + a.none.length + ' rows with no words, ' + a.words.length + ' with words'; });
  if (bad.length) process.stderr.write('searchRunRules: ' + bad.join('; ') + '\n');
  return !bad.length || false;
}, test.limit.slow, { why: 'it asks every search verb twice' });
// NEVER GREEN ON NOTHING (Andy, G41.28): a search this run could judge nothing of, refused or without a row on the scratch node, is red and named.
test.run('every search was judged: none refused, none without a row on the scratch node', 0.4, async function () {
  if (!N.node || !N.node.up) return false;
  const all = await askAll();
  if (!all.length) return false;
  const bad = all.filter(function (a) { return !a.none || !a.words || !a.none.length; })
    .map(function (a) { return a.call + (a.none && a.words ? ': no row' : ': refused'); });
  if (bad.length) process.stderr.write('searchRunRules, judged nothing: ' + bad.join('; ') + '\n');
  return !bad.length || false;
}, test.limit.slow, { why: 'it asks every search verb twice' });
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
