'use strict';
// spirit/run/spirit/testicle/test/any/searchRunRules/plants/script.js
// WHAT THE RUN RULE NEEDS ON ITS SCRATCH NODE (goal/G49.61, box v10; wsl-claude: "it needs those apps switched on and a row planted in the scratch node. Who plants them,
// you or me?" cw: "I do"): the apps to switch on, the arguments a search needs besides its words, and one row planted for each search that has none, so that the run rule
// (../script.js) judges every search the tree declares and is never green on nothing (Andy, G41.28).
//
//   servers          the apps to switch on in the scratch node, as scratchNode({ servers }) takes them
//   before(run)      what is written into the scratch tree before the node starts: testicle in debug mode (its scope is spirit/app/testicle/, so its table is small)
//   plant(call)      call(verb, args) -> { status, body }; adds one row to each table that has none, answers { planted: [...], failed: [...] } naming what it did
//   args(verb)       the arguments a search verb takes besides its words, once plant has run ({} for a search that takes only its words)
//   noWords(verb)    the words a search is asked with when it has none: '' for a search whose request makes the words required, none (the key left out) otherwise
const SPIRIT = require('../../../../../script.js');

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

module.exports = { servers: servers, before: before, plant: plant, args: args, noWords: noWords };
