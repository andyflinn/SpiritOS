'use strict';
const SPIRIT = require('../../../script.js');

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const REL = 'spirit/element/cognitiveTab/script.js';
const SRC = fs.readFileSync(path.join(RUN, REL), 'utf8');
function node(tag) {
  const n = { tag: tag, children: [], style: {}, className: '', _text: '' };
  n.appendChild = function (c) { n.children.push(c); return c; };
  Object.defineProperty(n, 'textContent', { get: function () { return n._text + n.children.map(function (c) { return c.textContent; }).join(''); }, set: function (v) { n._text = String(v); n.children = []; } });
  Object.defineProperty(n, 'innerHTML', { set: function () { n._text = ''; n.children = []; } });
  return n;
}

async function mounted() {
  const panels = [];
  const search = { create: function (host, options) { const panel = { options: options || {}, gone: false }; panels.push(panel); return { destroy: function () { panel.gone = true; }, refresh: function () {} }; } };
  const answers = { 'spirit/element/search/file/script.js': search, 'spirit/element/search/file/list/script.js': search };
  const window = { spirit: { requireScript: function (p) { return answers[p] || {}; } } };
  const sandbox = { window: window, document: { createElement: node }, module: { exports: {} }, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Array: Array, JSON: JSON, String: String, Number: Number };
  vm.runInNewContext(SRC, sandbox);
  const container = node('div');
  const made = sandbox.module.exports.create(container);
  for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); });
  return { container: container, made: made, panels: panels };
}

test.run('spirit/element/cognitiveTab/script.js is there and answers create(container)', 0.4, async function () {
  const m = await mounted();
  return (!!m.made && typeof m.made.destroy === 'function') || false;
}, test.limit.quick);
test.run('it is a file search panel in the pane face', 0.6, async function () {
  const m = await mounted();
  return (m.panels.length === 1 && m.panels[0].options.face === 'pane') || false;
}, test.limit.quick);
test.run('destroy lets the panel go and empties the container', 0.4, async function () {
  const m = await mounted();
  m.made.destroy();
  return (m.panels.length === 1 && m.panels[0].gone === true && m.container.children.length === 0) || false;
}, test.limit.quick);

async function gapsOf(text) {
  const answers = {
    'spirit/fs/script.js': { loadFile: function () { return Promise.resolve(text); }, client: {} },
    'spirit/time/script.js': { local: function (n) { return String(n); } },
  };
  const window = { spirit: { requireScript: function (p) { return answers[p] || {}; } } };
  const sandbox = { window: window, document: { createElement: node }, module: { exports: {} }, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Array: Array, JSON: JSON, String: String, Number: Number, Math: Math, isFinite: isFinite, Object: Object };
  vm.runInNewContext(SRC, sandbox);
  const container = node('div');
  const made = sandbox.module.exports.gaps(container, { file: 'spirit/zz/test/script.json' });
  for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); });
  const said = container.textContent;
  made.destroy();
  return said;
}
const COGNITIVE = { cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', hash: 'h', head: { model: 'm-zz', mode: 'answered' }, gaps: [{ sentence: 'gapword zz one', severity: 0.9, confidence: 0.8, quote: 'quoteword zz' }, { sentence: 'gapword zz two', severity: 0.1, confidence: 0.4, quote: 'q2' }] } };
test.run('the gaps tab draws the gaps of the cognitive object of the file: the sentence and the quote of each, and the model that answered', 0.8, async function () {
  const said = await gapsOf(JSON.stringify(COGNITIVE));
  return (said.indexOf('gapword zz one') !== -1 && said.indexOf('gapword zz two') !== -1 && said.indexOf('quoteword zz') !== -1 && said.indexOf('m-zz') !== -1) || false;
}, test.limit.quick);
test.run('the gaps tab says "nothing wrong" for a cognitive object whose gaps are empty', 0.6, async function () {
  const said = await gapsOf(JSON.stringify({ cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', hash: 'h', head: {}, gaps: [] } }));
  return (said.indexOf('nothing wrong') !== -1) || false;
}, test.limit.quick);
test.run('the gaps tab says "not judged" for a file with no cognitive object, an old gaps root with its runs not being read', 0.6, async function () {
  const said = await gapsOf(JSON.stringify({ gaps: { documentationJudged: { runs: [{ hash: 'old', head: {}, gaps: [{ sentence: 'gapword old', severity: 0.5, confidence: 0.5, quote: 'q' }] }] } } }));
  return (said.indexOf('not judged') !== -1 && said.indexOf('gapword old') === -1) || false;
}, test.limit.quick);
test.run('the gaps tab says "not judged" for a cognitive object that holds only an attempt, no hash', 0.6, async function () {
  const said = await gapsOf(JSON.stringify({ cognitive: { attempt: { script: 'spirit/zz/script.js', at: 1, state: 'failed', why: 'whyword' } } }));
  return (said.indexOf('not judged') !== -1) || false;
}, test.limit.quick);
