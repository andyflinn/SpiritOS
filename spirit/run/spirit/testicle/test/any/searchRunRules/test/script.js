'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/searchRunRules/test/script.js
// THE SEARCH RUN RULES MODULE ON A TREE OF ITS OWN (goal/G49.61, box v10; spec: ./script.md). The box: "Each module has its own
// test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." Two
// scripts are planted in a scratch run, one that hands its search the row and one that hands it fields picked by hand;
// ../script.js judges each, its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/searchRunRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/searchRunRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

// Three planted search verbs, each a verb file of the planted run; the node is a stand-in: a global fetch that answers by the verb called.
const verb = function (name) { return plant('spirit/zz/' + name + '.search.json', JSON.stringify({ description: 'planted', request: { text: 'spirit/type/string/descriptionSelect/script.js?' }, reply: { items: [], more: 'spirit/type/boolean/script.js' } })); };
verb('keeps'); verb('drops'); verb('empty');
const ROWS = [{ key: 'a', label: '{}' }, { key: 'b', label: '{}' }, { key: 'c', label: '{}' }];
function stub(which, plain) {
  return function (url, opts) {
    const body = JSON.parse(opts.body);
    const name = String(body.call).split('.').slice(-2)[0];
    const words = !!(body.args && body.args.text);
    let items = ROWS;
    if (which.indexOf(name) === -1) return Promise.resolve({ status: 404, text: function () { return Promise.resolve('{}'); } });
    if (!plain && name === 'drops' && words) items = [];
    if (!plain && name === 'empty') items = [];
    return Promise.resolve({ status: 200, text: function () { return Promise.resolve(JSON.stringify({ items: items, more: false })); } });
  };
}
const RULE_DROPPED = 'every search answers as many rows for words that fit nothing as for no words: the words only rank';
const RULE_JUDGED = 'every search was judged: none refused, none without a row on the scratch node';
// What checks says on the planted run with the stand-in node answering only the verbs named, the verdict of one title.
async function verdict(which, title, plain) {
  const real = global.fetch;
  global.fetch = stub(which, plain);
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function () {}, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const write = process.stderr.write;
  process.stderr.write = function () { return true; };
  try {
    RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT, node: { node: { up: true, planted: true, base: 'http://stub' } } });
    for (const t of kept) {
      let v = null;
      try { v = (await t.body()) === true; } catch (e) { v = null; }
      if (t.title === title) return v;
    }
    return null;
  } finally { global.fetch = real; process.stderr.write = write; }
}
test.run('it hands out appliesTo, its resource node, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('searches that answer the same count with and without words keep the first rule', 0.4, async function () {
  return (await verdict(['keeps'], RULE_DROPPED)) === true;
}, test.limit.quick);
test.run('a search that answers fewer rows with words is red on the first rule', 0.4, async function () {
  return (await verdict(['keeps', 'drops'], RULE_DROPPED)) === false;
}, test.limit.quick);
test.run('a search the node refuses is red on the second rule: never green on nothing', 0.4, async function () {
  return (await verdict(['keeps', 'drops'], RULE_JUDGED)) === false;
}, test.limit.quick);
test.run('a search with no row on the node is red on the second rule', 0.4, async function () {
  return (await verdict(['keeps', 'drops', 'empty'], RULE_JUDGED)) === false;
}, test.limit.quick);
test.run('every search answering the same rows with and without words keeps both rules', 0.4, async function () {
  return (await verdict(['keeps', 'drops', 'empty'], RULE_JUDGED, true)) === true && (await verdict(['keeps', 'drops', 'empty'], RULE_DROPPED, true)) === true;
}, test.limit.quick);
