'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/commentRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/commentRules/script.js'); } catch (e) { return null; } }

const CLEAN = "'use strict';\nmodule.exports = 1;\n";
const TRICKY = "'use strict';\nconst url = 'http://example.org/a';\nconst re = /\\/\\//;\nconst t = `// not a comment ${1} /* nor this */`;\nconst d = \"// still a string\";\nmodule.exports = { url: url, re: re, t: t, d: d };\n";
function make(name, scriptText, testText) {
  const rel = 'spirit/zz/' + name + '/script.js';
  plant(rel, scriptText);
  plant('spirit/zz/' + name + '/test/script.js', testText);
  plant('spirit/zz/' + name + '/test/script.md', '# it\n');
  return rel;
}
const BOTH_CLEAN = make('bothClean', CLEAN, CLEAN);
const TRICKY_OK = make('tricky', TRICKY, TRICKY);
const LINE_IN_SCRIPT = make('lineScript', "'use strict';\n// a line comment\nmodule.exports = 1;\n", CLEAN);
const BLOCK_IN_SCRIPT = make('blockScript', "'use strict';\n/* a block comment */\nmodule.exports = 1;\n", CLEAN);
const TAIL_IN_SCRIPT = make('tailScript', "'use strict';\nmodule.exports = 1; // a trailing comment\n", CLEAN);
const PATH_LINE = make('pathLine', "'use strict';\n// spirit/run/spirit/zz/pathLine/script.js\nmodule.exports = 1;\n", CLEAN);
const LINE_IN_TEST = make('lineTest', CLEAN, "'use strict';\n// a comment of the test\nmodule.exports = 1;\n");
const BLOCK_IN_TEST = make('blockTest', CLEAN, "'use strict';\n/* a block comment of the test */\n");
const NO_TEST = 'spirit/zz/noTest/script.js';
plant(NO_TEST, CLEAN);

async function said(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, over: files, judge: judge }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const out = [];
  for (const k of kept) {
    let ok = null;
    try {
      if (k.judge) { const files = typeof k.over === 'function' ? k.over() : k.over; ok = !!files && files.every(function (f) { return k.judge(f) === true; }); }
      else ok = (await k.body()) === true;
    } catch (e) { ok = null; }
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
test.run('a script and its test with no comment at all are green, and the rule says something about them', 0.5, async function () { return allGreen(await said(BOTH_CLEAN)); }, test.limit.quick);
test.run('// and /* inside strings, a template, a regex and a URL are no comment: green', 0.5, async function () { return allGreen(await said(TRICKY_OK)); }, test.limit.quick);
test.run('a line comment in the script is red', 0.5, async function () { return someRed(await said(LINE_IN_SCRIPT)); }, test.limit.quick);
test.run('a block comment in the script is red', 0.5, async function () { return someRed(await said(BLOCK_IN_SCRIPT)); }, test.limit.quick);
test.run('a trailing comment after code in the script is red', 0.5, async function () { return someRed(await said(TAIL_IN_SCRIPT)); }, test.limit.quick);
test.run('the line that spells the file\'s own path is a comment too: red, no exception', 0.5, async function () { return someRed(await said(PATH_LINE)); }, test.limit.quick);
test.run('a line comment in the script\'s test/script.js is red, billed to the production script handed', 0.5, async function () { return someRed(await said(LINE_IN_TEST)); }, test.limit.quick);
test.run('a block comment in the script\'s test/script.js is red, billed to the production script handed', 0.5, async function () { return someRed(await said(BLOCK_IN_TEST)); }, test.limit.quick);
test.run('a script with no test/script.js is judged on its own text: green when clean', 0.5, async function () { return allGreen(await said(NO_TEST)); }, test.limit.quick);
test.run('a vendored file is not judged: appliesTo says no', 0.5, function () {
  const RULE = module_();
  const v = SPIRIT.requireScript('spirit/fs/fileSystem/script.js');
  const vendored = (v.VENDORED_FOLDERS || [])[0];
  return (!!RULE && !!vendored && RULE.appliesTo(vendored + '/lib.js') === false && RULE.appliesTo('spirit/zz/bothClean/script.js') === true) || false;
}, test.limit.quick);
