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
// PLANTS (cw, goal/G49.61), kept in this file: a folder of its own under any/ is read as a rule module.
// WHAT THE RUN RULE NEEDS ON ITS SCRATCH NODE (goal/G49.61, box v10; wsl-claude: "it needs those apps switched on and a row planted in the scratch node. Who plants them,
// you or me?" cw: "I do"): the apps to switch on, the arguments a search needs besides its words, and one row planted for each search that has none, so that the run rule
// (../script.js) judges every search the tree declares and is never green on nothing (Andy, G41.28).
//
//   servers          the apps to switch on in the scratch node, as scratchNode({ servers }) takes them
//   before(run)      what is written into the scratch tree before the node starts: testicle in debug mode (its scope is spirit/app/testicle/, so its table is small)
//   plant(call)      call(verb, args) -> { status, body }; adds one row to each table that has none, answers { planted: [...], failed: [...] } naming what it did
//   args(verb)       the arguments a search verb takes besides its words, once plant has run ({} for a search that takes only its words)
//   noWords(verb)    the words a search is asked with when it has none: '' for a search whose request makes the words required, none (the key left out) otherwise
const PLANTS = (function () {
const servers = ['spirit.app.agent', 'spirit.app.chat', 'spirit.app.desk', 'spirit.app.icons', 'spirit.app.testicle'];

function before(run) {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(run, 'spirit', 'state', 'app', 'testicle', 'data');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'preferences.json'), JSON.stringify({ debug: true }));
}

// A key that is well formed and nobody here has seen (spirit.type.string.IDNew's default): a peer, a grant.
const PEER = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const state = { item: '', peer: PEER };

async function plant(call) {
  const planted = [];
  const failed = [];
  const did = async function (name, verb, args) {
    const r = await call(verb, args);
    if (r && r.status === 200) { planted.push(name); return r.body || {}; }
    failed.push(name + ' (' + (r ? r.status : 0) + ')');
    return null;
  };
  // The agent's tables: a provider, its offer, a model on it, a persona on the model.
  const provider = await did('provider', 'spirit.provider.add', { icon: '🦙', label: 'zz plant', url: 'http://127.0.0.1:1/v1', refuseMultipleRequests: false });
  const offer = provider && await did('provider offer', 'spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: provider.id, icon: '🅰', label: 'zz plant', default: true });
  const model = offer && await did('agent model', 'spirit.app.agent.model.add', { label: 'zz plant', offer: offer.id, useProbability: 1 });
  if (model) await did('agent persona', 'spirit.app.agent.persona.add', { icon: '🧙', label: 'zz plant', persona: 'zz', model: model.id });
  await did('grant', 'spirit.grant.add', { key: PEER, path: 'spirit.app.testicle' });
  // testicle's own test table: one test row of one of its own scripts.
  await did('testicle row', 'spirit.app.testicle.testicle.result', { script: 'spirit/app/testicle/script.js', suite: 'spirit/app/testicle/test/script.js', test: 'zz plant', verified: false, severity: 0.5 });
  // The chat with a peer: one line written to it.
  await did('chat line', 'spirit.app.chat.line.write', { to: state.peer, text: 'zz plant' });
  // The desk: a goal, an item of it and a line on the item.
  const goal = await did('desk goal', 'spirit.app.desk.goal.add', { title: 'zz plant' });
  const item = goal && await did('desk item', 'spirit.app.desk.item.add', { goal: goal.id, title: 'zz plant' });
  if (item) { state.item = item.id; await did('desk chat line', 'spirit.app.desk.chat.add', { id: item.id, text: 'zz plant' }); }
  return { planted: planted, failed: failed };
}

function args(verb) {
  if (verb === 'spirit.app.chat.chat.search') return { peer: state.peer };
  // The desk's searches take every argument of their request, none optional: all of them empty, everything counted.
  if (verb === 'spirit.app.desk.chat.search') return { id: state.item, by: '', since: 0, before: Date.now() + 86400000, scope: '' };
  if (verb === 'spirit.app.desk.items.search') return { currentGoalOnly: false, goalsOnly: false, includeClosed: true };
  return {};
}

// The words a search is asked with when it has none: the key left out, but '' where the request makes them required (the desk's two searches).
function noWords(verb) {
  return /^spirit\.app\.desk\.(chat|items)\.search$/.test(verb) ? '' : undefined;
}

return { servers: servers, before: before, plant: plant, args: args, noWords: noWords };
}());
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
