'use strict';

// spirit/run/spirit/app/agent/element/providerMark/test/script.js
// The tests of the provider mark (spec: ./script.md; goal/G49.54): the page script run in node on a window of its own, the
// offers and the agent's model search stood in for.

const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const file = path.join(__dirname, '..', 'script.js');

// The mark's load, given offers (id and provider) and what each offer's model search answers (rows holding useProbability).
function loaded(offers, models, failing) {
  const saw = [];
  global.window = { spirit: { requireScript: function (p) {
    if (p === 'spirit/provider/offer/script.js') return Promise.resolve({ search: function () { return { items: offers.map(function (o) { return { key: o.id, label: JSON.stringify({ provider: o.provider }) }; }) }; } });
    return Promise.resolve({ 'model.search': function (a) {
      saw.push(a.offer);
      if (failing && failing === a.offer) return Promise.reject(new Error('down'));
      return { items: (models[a.offer] || []).map(function (u, i) { return { key: 'm' + i, label: JSON.stringify({ useProbability: u }) }; }) };
    } });
  } } };
  delete require.cache[file];
  const el = require(file);
  const m = el.load();
  return m.then(function (mark) { return { mark: mark, saw: saw }; });
}

test.run('load answers a mark that is the green circle for a provider with a model rated above 0 and none for one without', 0.2, async function () {
  const r = await loaded([{ id: 'o1', provider: 'pA' }, { id: 'o2', provider: 'pB' }], { o1: [0, 0.4], o2: [0, 0] });
  return r.mark({ id: 'pA' }) === '🟢' && r.mark({ id: 'pB' }) === '' && r.mark({ id: 'pC' }) === '' ? true : false;
}, test.limit.quick);

test.run('load asks the model search of each offer by the offer argument', 0.2, async function () {
  const r = await loaded([{ id: 'o1', provider: 'pA' }, { id: 'o2', provider: 'pB' }], {});
  return r.saw.slice().sort().join() === 'o1,o2' ? true : false;
}, test.limit.quick);

test.run('a provider with a rated model in any one of its offers carries the mark', 0.2, async function () {
  const r = await loaded([{ id: 'o1', provider: 'pA' }, { id: 'o2', provider: 'pA' }], { o1: [0], o2: [0.7] });
  return r.mark({ id: 'pA' }) === '🟢' ? true : false;
}, test.limit.quick);

test.run('an offer whose models could not be read marks nothing and the others still do', 0.2, async function () {
  const r = await loaded([{ id: 'o1', provider: 'pA' }, { id: 'o2', provider: 'pB' }], { o1: [0.9], o2: [0.9] }, 'o1');
  return r.mark({ id: 'pA' }) === '' && r.mark({ id: 'pB' }) === '🟢' ? true : false;
}, test.limit.quick);

test.run('the mark reads a row by id or key and gives none for no row', 0.2, async function () {
  const r = await loaded([{ id: 'o1', provider: 'pA' }], { o1: [0.5] });
  return r.mark({ key: 'pA' }) === '🟢' && r.mark(null) === '' && r.mark({}) === '' ? true : false;
}, test.limit.quick);
