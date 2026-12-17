'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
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
const PLANTS = (function () {
const servers = ['spirit.app.agent', 'spirit.app.chat', 'spirit.app.desk', 'spirit.app.icons', 'spirit.app.testicle'];

function before(run) {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(run, 'spirit', 'state', 'app', 'testicle', 'data');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'preferences.json'), JSON.stringify({ debug: true }));
}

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
  const provider = await did('provider', 'spirit.provider.add', { icon: '🦙', label: 'zz plant', url: 'http://127.0.0.1:1/v1', refuseMultipleRequests: false });
  const offer = provider && await did('provider offer', 'spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: provider.id, icon: '🅰', label: 'zz plant', default: true });
  const model = offer && await did('agent model', 'spirit.app.agent.model.add', { label: 'zz plant', offer: offer.id, useProbability: 1 });
  if (model) await did('agent persona', 'spirit.app.agent.persona.add', { icon: '🧙', label: 'zz plant', persona: 'zz', model: model.id });
  await did('grant', 'spirit.grant.add', { key: PEER, path: 'spirit.app.testicle' });
  await did('testicle row', 'spirit.app.testicle.testicle.result', { script: 'spirit/app/testicle/script.js', suite: 'spirit/app/testicle/test/script.js', test: 'zz plant', verified: false, severity: 0.5 });
  await did('chat line', 'spirit.app.chat.line.write', { to: state.peer, text: 'zz plant' });
  const goal = await did('desk goal', 'spirit.app.desk.goal.add', { title: 'zz plant' });
  const item = goal && await did('desk item', 'spirit.app.desk.item.add', { goal: goal.id, title: 'zz plant' });
  if (item) { state.item = item.id; await did('desk chat line', 'spirit.app.desk.chat.add', { id: item.id, text: 'zz plant' }); }
  return { planted: planted, failed: failed };
}

function args(verb) {
  if (verb === 'spirit.app.chat.chat.search') return { peer: state.peer };
  if (verb === 'spirit.app.desk.chat.search') return { id: state.item, by: '', since: 0, before: Date.now() + 86400000, scope: '' };
  if (verb === 'spirit.app.desk.items.search') return { currentGoalOnly: false, goalsOnly: false, includeClosed: true };
  return {};
}

function noWords(verb) {
  return /^spirit\.app\.desk\.(chat|items)\.search$/.test(verb) ? '' : undefined;
}

return { servers: servers, before: before, plant: plant, args: args, noWords: noWords };
}());
const SKIP_FOLDERS = /^(node_modules|state|\.git|vendor)$/;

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
      const SHAPE = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
      const reply = j && typeof j === 'object' ? SHAPE.fieldsOf(j.reply) : null; const request = j && typeof j === 'object' ? SHAPE.fieldsOf(j.request) : null;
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

test.run('the node its runner hands it is up, its search apps on and its rows planted', 0.2, async function () {
  if (!N.node) N.node = (tools.node && tools.node.node) || null;
  if (!N.node || !N.node.up) return false;
  if (N.node.planted) return true;
  const run = N.node.run || (N.node.root ? path.join(N.node.root, 'spirit', 'run') : '');
  if (run) PLANTS.before(run);
  for (const name of PLANTS.servers) {
    await raw('spirit.app.active', { key: name, active: true });
    await H.until(function () { return raw('spirit.verb', { branch: name, which: '' }).then(function (r) { return !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, ASK_MS);
  }
  const served = async function (call, args) {
    let last = null;
    await H.until(function () { return raw(call, args).then(function (r) { last = r; return r.status !== 503; }); }, ASK_MS);
    return last;
  };
  N.planted = await PLANTS.plant(served);
  if (N.planted.failed.length) process.stderr.write('searchRunRules, not planted: ' + N.planted.failed.join('; ') + '\n');
  N.node.planted = !N.planted.failed.length;
  return N.node.planted || false;
}, test.limit.slow, { why: 'it turns on the search apps on the node it is handed and plants a row for each search' });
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
test.run('every search was judged: none refused, none without a row on the node', 0.4, async function () {
  if (!N.node || !N.node.up) return false;
  const all = await askAll();
  if (!all.length) return false;
  const bad = all.filter(function (a) { return !a.none || !a.words || !a.none.length; })
    .map(function (a) { return a.call + (a.none && a.words ? ': no row' : ': refused'); });
  if (bad.length) process.stderr.write('searchRunRules, judged nothing: ' + bad.join('; ') + '\n');
  return !bad.length || false;
}, test.limit.slow, { why: 'it asks every search verb twice' });
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
