'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/cacheRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/cacheRules/script.js'); } catch (e) { return null; } }

const HEAD = "'use strict';\n(function () {\n";
const TAIL = "  module.exports = { create: create };\n}());\n";
function make(name, body) { return plant('spirit/zz/' + name + '/script.js', HEAD + body + TAIL); }

const ASKS_AT_USE = make('asksAtUse',
  "  window.spirit.requireScript('spirit/element/icon/script.js');\n" +
  "  function create(box) { var I = window.spirit.requireScript('spirit/element/icon/script.js'); if (I && typeof I.create === 'function') I.create(box, {}); }\n");
const KEEP_ANSWER = make('keepAnswer',
  "  var ANSWER = {};\n" +
  "  function keepAnswer(p) {\n    var a = window.spirit.requireScript(p);\n    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {}); else ANSWER[p] = a;\n    return a;\n  }\n" +
  "  keepAnswer('spirit/element/icon/script.js');\n  function create(box) { ANSWER['spirit/element/icon/script.js'].create(box, {}); }\n");
const RENAMED = make('renamed',
  "  var held = Object.create(null);\n" +
  "  function grab(where) { var got = window.spirit.requireScript(where); held[where] = got; return got; }\n" +
  "  function create(box) { grab('spirit/element/icon/script.js'); }\n");
const IN_THEN = make('inThen',
  "  var BRANCHES = {};\n" +
  "  ['spirit/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { BRANCHES[p] = b; }); });\n" +
  "  function create(box) { return BRANCHES['spirit/job/script.js']; }\n");
const DIRECT = make('direct',
  "  var kept = {};\n" +
  "  function create(box) { kept['spirit/element/icon/script.js'] = window.spirit.requireScript('spirit/element/icon/script.js'); }\n");
const ROWS_BY_PATH = make('rowsByPath',
  "  var rows = {};\n" +
  "  function create(box, p) { rows[p] = { at: Date.now() }; return window.spirit.requireScript('spirit/element/icon/script.js'); }\n");

async function said(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); } };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const out = [];
  for (const k of kept) {
    let ok = null;
    try { ok = (await k.body()) === true; } catch (e) { ok = null; }
    out.push({ title: k.title, ok: ok });
  }
  return out;
}
const allGreen = function (r) { return r !== null && r.length > 0 && r.every(function (x) { return x.ok === true; }); };
const someRed = function (r) { return r !== null && r.some(function (x) { return x.ok === false; }); };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a script that asks requireScript at each use and keeps nothing is green, and the rule says something about it', 0.5, async function () { return allGreen(await said(ASKS_AT_USE)); }, test.limit.quick);
test.run('the old keepAnswer, an ANSWER object filled from requireScript by path, is red', 0.6, async function () { return someRed(await said(KEEP_ANSWER)); }, test.limit.quick);
test.run('the same keeping under other names, a held object and a grab function, is red', 0.6, async function () { return someRed(await said(RENAMED)); }, test.limit.quick);
test.run('keeping a branch by its path inside the .then of its requireScript is red', 0.6, async function () { return someRed(await said(IN_THEN)); }, test.limit.quick);
test.run('storing a requireScript answer under its own literal path is red', 0.6, async function () { return someRed(await said(DIRECT)); }, test.limit.quick);
test.run('an object keyed by path that holds no loaded script, rows of its own, is green', 0.5, async function () { return allGreen(await said(ROWS_BY_PATH)); }, test.limit.quick);
test.run('the spirit object, spirit/script.js, the one place a loaded script is kept, is not judged; nor is a test file', 0.5, function () {
  const RULE = module_();
  return (!!RULE && RULE.appliesTo('spirit/script.js') === false && RULE.appliesTo('spirit/zz/keepAnswer/test/script.js') === false && RULE.appliesTo('spirit/zz/keepAnswer/script.js') === true) || false;
}, test.limit.quick);
test.run('a vendored file is not judged: appliesTo says no', 0.5, function () {
  const RULE = module_();
  const v = SPIRIT.requireScript('spirit/path/script.js');
  const vendored = (v.VENDORED_FOLDERS || [])[0];
  return (!!RULE && !!vendored && RULE.appliesTo(vendored + '/lib.js') === false) || false;
}, test.limit.quick);
