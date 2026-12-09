'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const FILE = path.join(__dirname, '..', 'script.js');
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

let required, specs, indexes = 0, R, a, b;

test.run('the row runs on a bare window, with a stand-in for the shared row element', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  required = [];
  specs = [];
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); }, readyPromise: Promise.resolve({}), element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  const ROW = { index: function () { indexes += 1; return { n: indexes }; }, create: function (spec) { specs.push(spec); return { spec: spec }; } };
  const STANDS = { 'spirit/element/row/script.js': ROW };
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    return Object.prototype.hasOwnProperty.call(STANDS, p) ? Promise.resolve(STANDS[p]) : Promise.reject(new Error('no stand-in for ' + p));
  };
  R = PAGE_LOAD.runAsPage(FILE);
  await settle();
  return true;
}, test.limit.quick);
test.run('it places itself on the spirit object at its path, spirit.element.search.branch.row, with a create', 0.2, function () {
  return R && typeof R.create === 'function' ? true : false;
}, test.limit.quick);
test.run('it loads the shared row element itself', 0.2, function () {
  if (!required) return false;
  return required.indexOf('spirit/element/row/script.js') !== -1 ? true : false;
}, test.limit.quick);

test.run('it makes a row of kind branch, keyed and named by the branch, with no actions', 0.2, function () {
  if (!R || typeof R.create !== 'function') return false;
  R.create({ name: 'fs' });
  R.create({ key: '<x>' });
  a = specs[0]; b = specs[1];
  return a && a.kind === 'branch' && a.key === 'fs' && a.row.name === 'fs' && Array.isArray(a.actions) && !a.actions.length ? true : false;
}, test.limit.quick);
test.run('its one field is the branch\'s name', 0.2, function () {
  if (!a) return false;
  return a.fields.length === 1 && a.fields[0].name === 'name' && a.fields[0].paint(a.row) === 'fs' ? true : false;
}, test.limit.quick);
test.run('a row handed only a key is named by it, and what it paints is escaped', 0.2, function () {
  return b && b.key === '<x>' && b.fields[0].paint(b.row) === '&lt;x>' ? true : false;
}, test.limit.quick);
test.run('its rows share one index', 0.2, function () {
  if (!a || !b) return false;
  return indexes === 1 && a.index === b.index ? true : false;
}, test.limit.quick);
