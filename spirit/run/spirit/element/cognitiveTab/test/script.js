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
  await new Promise(function (r) { setTimeout(r, 100); });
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
