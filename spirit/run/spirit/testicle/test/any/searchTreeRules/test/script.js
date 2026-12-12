'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/searchTreeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/searchTreeRules/test/script';
const ROOT = tempFolder(ROUTE);
const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..', '..');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const git = function (side, args) { return require('child_process').execFileSync('git', args, { cwd: path.join(ROOT, side), encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }); };
const gitOk = function (side, args) { try { git(side, args); return true; } catch (e) { return false; } };
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function gitTree(side) { return gitOk(side, ['init', '-q']) && gitOk(side, ['add', '-A']); }
async function verdict(side, title, rel) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { return true; } }); } };
  RULE.checks(rel || '', { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const EL = 'spirit/run/spirit/element/search/';
const MOD = "'use strict';\nmodule.exports = { create: function () {} };\n";
const NAMES8 = ['job', 'contact', 'grant', 'icon', 'suite', 'peer', 'chat', 'desk'];
function searches(side, names) { names.forEach(function (n) { plant(side, EL + n + '/script.js', MOD); plant(side, EL + n + '/list/script.js', MOD); plant(side, EL + n + '/row/script.js', MOD); }); }
searches('eight', NAMES8);
searches('seven', NAMES8.slice(0, 7));
searches('nojob', NAMES8.slice(1).concat(['extra']));
searches('across', NAMES8);
plant('across', EL + 'job/list/script.js', "'use strict';\nmodule.exports = { create: function () { return document.getElementById('x'); } };\n");
searches('commented', NAMES8);
plant('commented', EL + 'job/list/script.js', "'use strict';\n// document.getElementById('x') is what we do not do\nmodule.exports = { create: function () {} };\n");
searches('contact', NAMES8);
plant('contact', EL + 'contact/row/script.js', "'use strict';\nmodule.exports = { create: function () { return 'spirit/element/search/contact/detail/script.js'; } };\n");
searches('contactRelay', NAMES8);
plant('contactRelay', EL + 'contact/row/script.js', "'use strict';\nmodule.exports = { create: function () { return ['spirit/element/search/contact/relayPanel/script.js', 'spirit/element/search/contact/detail/script.js']; } };\n");
const MADE = {}; ['eight', 'seven', 'nojob', 'across', 'commented', 'contact', 'contactRelay'].forEach(function (k) { MADE[k] = gitTree(k); });

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to the searches branch and a script under it, and to nothing else', 0.4, function () {
  return (RULE.appliesTo('spirit/element/search/script.js') === true && RULE.appliesTo('spirit/element/search/job/list/script.js') === true && RULE.appliesTo('spirit/element/searchable/script.js') === false &&
    RULE.appliesTo('spirit/element/job/script.js') === false && RULE.appliesTo('') === false) || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return Object.keys(MADE).every(function (k) { return MADE[k]; }) || false;
}, test.limit.quick);
test.run('it judges the tree it is handed, not the tree it stands in: eight planted searches keep "eight or more" and seven are red', 0.8, async function () {
  const t = 'there are eight or more searches, the values search not counted';
  return ((await verdict('eight', t)) === true && (await verdict('seven', t)) === false) || false;
}, test.limit.quick);
test.run('a planted tree with the job search keeps "the job branch has its search", and one without it is red', 0.8, async function () {
  const t = 'the job branch has its search, spirit/element/search/job/script.js';
  return ((await verdict('eight', t)) === true && (await verdict('nojob', t)) === false) || false;
}, test.limit.quick);
test.run('a module of a search that finds a part by document.getElementById is red on "no module looks across the page", a comment that says it is not, and a clean tree is green', 0.8, async function () {
  const t = 'an element finds its parts inside its own container, never by id across the page: no module looks across the page';
  return ((await verdict('across', t)) === false && (await verdict('commented', t)) === true && (await verdict('eight', t)) === true) || false;
}, test.limit.quick);
test.run('given one script, it judges that script alone: the module asked is judged, and a script outside the searches is refused', 0.8, async function () {
  const t = 'the module asked is search.js or a module below it';
  return ((await verdict('eight', t, 'spirit/element/search/job/list/script.js')) === true && (await verdict('eight', t, 'spirit/element/job/script.js')) === false) || false;
}, test.limit.quick);
test.run('a contact row that opens the contact detail alone keeps its title, and one that names the relay panel is red', 0.8, async function () {
  const t = 'a contact row opens the contact detail alone, whatever the contact is';
  return ((await verdict('contact', t)) === true && (await verdict('contactRelay', t)) === false) || false;
}, test.limit.quick);
