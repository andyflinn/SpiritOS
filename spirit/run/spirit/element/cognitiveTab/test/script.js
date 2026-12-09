'use strict';
const SPIRIT = require('../../../script.js');

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const REL = 'spirit/element/cognitiveTab/script.js';
const SRC = fs.readFileSync(path.join(RUN, REL), 'utf8');
const COGNITIVE = 'spirit/testicle/test/any/cognitiveRules/script.js';
const judged = function (script, files) {
  const h = function (t) { return crypto.createHash('sha256').update(t).digest('hex'); };
  const dir = script.slice(0, script.lastIndexOf('/'));
  return h([script, dir + '/test/script.js', dir + '/test/script.md'].map(function (f) { return h(files[f] === undefined ? '' : files[f]); }).join(''));
};

function node(tag) {
  const n = { tag: tag, children: [], style: {}, className: '', _text: '' };
  n.appendChild = function (c) { n.children.push(c); return c; };
  Object.defineProperty(n, 'textContent', { get: function () { return n._text + n.children.map(function (c) { return c.textContent; }).join(''); }, set: function (v) { n._text = String(v); n.children = []; } });
  Object.defineProperty(n, 'innerHTML', { set: function () { n._text = ''; n.children = []; } });
  return n;
}
function lines(n) { return n.children.map(function (c) { return c.children.length ? [c.children[0].textContent].concat(c.children.slice(1).map(function (d) { return d.textContent; })) : [c.textContent]; }); }

async function mounted(files, rows) {
  const searched = [];
  const watchers = [];
  const answers = {
    'spirit/app/testicle/script.js': { 'testicle.search': function (args) { searched.push(args); return Promise.resolve({ items: rows.map(function (s) { return { key: s + '|' + COGNITIVE + '|cognitive: x|1', label: '{}' }; }) }); }, client: { monitor: { watch: function (f) { watchers.push(f); return function () {}; } } } },
    'spirit/fs/script.js': { loadFile: function (f) { return files[f] === undefined ? Promise.reject(new Error('no such file')) : Promise.resolve(files[f]); } },
  };
  const window = { crypto: crypto.webcrypto, spirit: { requireScript: function (p) { return answers[p]; } } };
  const sandbox = { window: window, document: { createElement: node }, module: { exports: {} }, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Uint8Array: Uint8Array, Array: Array, JSON: JSON, String: String, Number: Number };
  vm.runInNewContext(SRC, sandbox);
  const container = node('div');
  const made = sandbox.module.exports.create(container);
  await new Promise(function (r) { setTimeout(r, 400); });
  return { container: container, made: made, searched: searched, watchers: watchers, root: container.children[0] };
}

const S1 = 'spirit/zz/judged/script.js';
const D1 = 'spirit/zz/judged/test/';
const TEXTS = {};
TEXTS[S1] = 'script text'; TEXTS[D1 + 'script.js'] = 'test text'; TEXTS[D1 + 'script.md'] = '# spec';
const HASH = judged(S1, TEXTS);
const FIELD = 'documentationJudged';
const withJson = function (field) { return Object.assign({}, TEXTS, { [D1 + 'script.json']: JSON.stringify({ other: 1, [FIELD]: field }) }); };

test.run('spirit/element/cognitiveTab/script.js is there and answers create(container)', 0.4, function () {
  const box = { module: { exports: {} }, window: { spirit: { requireScript: function () { return {}; } } }, document: { createElement: node }, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Uint8Array: Uint8Array };
  try { vm.runInNewContext(SRC, box); } catch (e) { return false; }
  return (typeof box.module.exports.create === 'function') || false;
}, test.limit.quick);
test.run('it asks testicle.search for the rows of the cognitive suite and no other list', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [] }), [S1]);
  const ok = m.searched.length > 0 && m.searched.every(function (a) { return a.suite === COGNITIVE; });
  m.made.destroy();
  return ok || false;
}, test.limit.slow, { why: 'it waits for the redraw timer' });
test.run('a script judged with gaps shows its name, its hash\'s first 8 characters, "current", and its gaps, the worst severity first', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [{ sentence: 'the low one', severity: 0.1 }, { sentence: 'the high one', severity: 0.9 }, { sentence: 'the middle one', severity: 0.5 }] }), [S1]);
  const l = lines(m.root);
  m.made.destroy();
  return (l.length === 1 && l[0][0] === S1 && l[0][1] === HASH.slice(0, 8) + ' current' && /the high one/.test(l[0][2]) && /the middle one/.test(l[0][3]) && /the low one/.test(l[0][4])) || false;
}, test.limit.quick);
test.run('a script judged with no gap says "nothing wrong"', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [] }), [S1]);
  const l = lines(m.root);
  m.made.destroy();
  return (l.length === 1 && l[0][1] === HASH.slice(0, 8) + ' current' && l[0][2] === 'nothing wrong') || false;
}, test.limit.quick);
test.run('a script whose text changed since it was judged says "to be re-judged" and lists no gap as current', 0.4, async function () {
  const files = withJson({ hash: HASH, gaps: [{ sentence: 'an old gap', severity: 0.5 }] });
  files[S1] = 'script text, changed';
  const m = await mounted(files, [S1]);
  const l = lines(m.root);
  m.made.destroy();
  return (l.length === 1 && l[0][1] === HASH.slice(0, 8) + ' to be re-judged') || false;
}, test.limit.quick);
test.run('a script with a changed spec is to be re-judged too: the hash is of the script, its test and its spec', 0.4, async function () {
  const files = withJson({ hash: HASH, gaps: [] });
  files[D1 + 'script.md'] = '# spec, changed';
  const m = await mounted(files, [S1]);
  const l = lines(m.root);
  m.made.destroy();
  return (l.length === 1 && /to be re-judged$/.test(l[0][1])) || false;
}, test.limit.quick);
test.run('a script whose test/script.json holds no documentationJudged is not judged yet', 0.4, async function () {
  const files = Object.assign({}, TEXTS, { [D1 + 'script.json']: JSON.stringify({ staleDocumentation: 'an old text' }) });
  const m = await mounted(files, [S1]);
  const l = lines(m.root);
  m.made.destroy();
  return (l.length === 1 && l[0][0] === S1 && l[0][1] === 'not judged') || false;
}, test.limit.quick);
test.run('no row of the cognitive suite shows a tab that says no script is judged yet', 0.4, async function () {
  const m = await mounted(TEXTS, []);
  const t = m.root.textContent;
  m.made.destroy();
  return (t === 'no script judged yet') || false;
}, test.limit.quick);
test.run('a script is shown once, however many rows the cognitive suite has for it', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [] }), [S1, S1, S1]);
  const l = lines(m.root);
  m.made.destroy();
  return l.length === 1 || false;
}, test.limit.quick);
test.run('it redraws when testicle\'s data moves: it watches the monitor', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [] }), [S1]);
  const before = m.searched.length;
  m.watchers.forEach(function (f) { f(); });
  await new Promise(function (r) { setTimeout(r, 900); });
  const ok = m.watchers.length > 0 && m.searched.length > before;
  m.made.destroy();
  return ok || false;
}, test.limit.quick);
test.run('destroy empties the container', 0.4, async function () {
  const m = await mounted(withJson({ hash: HASH, gaps: [] }), [S1]);
  m.made.destroy();
  return m.container.children.length === 0 || false;
}, test.limit.quick);
