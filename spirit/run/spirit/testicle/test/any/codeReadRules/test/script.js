'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/codeReadRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/codeReadRules/script.js'); } catch (e) { return null; } }

const HEAD = "'use strict';\nconst fs = require('fs');\nconst path = require('path');\n";
const LITERAL = plant('spirit/zz/literal/script.js', HEAD + "module.exports = { code: function () { return fs.readFileSync(path.join(__dirname, '..', 'other', 'script.js'), 'utf8'); } };\n");
const PARTS = plant('spirit/zz/parts/script.js', HEAD + "module.exports = { code: function (app) { return fs.readFileSync(path.join(app, 'cgi', 'script.js'), 'utf8'); } };\n");
const VARIABLE = plant('spirit/zz/variable/script.js', HEAD + "module.exports = { code: function () { const f = 'spirit/app/x/script.js'; return fs.readFileSync(f, 'utf8'); } };\n");
const ASYNC_READ = plant('spirit/zz/asyncRead/script.js', HEAD + "module.exports = { code: function () { return fs.promises.readFile('spirit/app/x/element/script.js', 'utf8'); } };\n");
const STREAM = plant('spirit/zz/stream/script.js', HEAD + "module.exports = { code: function () { return fs.createReadStream('spirit/app/x/script.js'); } };\n");
const LOADFILE = plant('spirit/zz/loadFile/script.js', "'use strict';\nmodule.exports = { has: function (s, p) { return s.loadFile(p.cgi).then(function (code) { return !!code; }); } };\n");
const LOADING = plant('spirit/zz/loading/script.js', HEAD + "module.exports = { code: function () { return require('../other/script.js'); }, again: function (S) { return S.requireScript(" + "'spirit/zz/other/script.js'" + "); } };\n");
const SERVING = plant('spirit/zz/serving/script.js', HEAD + "module.exports = { serve: function (res) { res.sendFile(path.join(__dirname, '..', 'other', 'script.js')); } };\n");
const DATA = plant('spirit/zz/data/script.js', HEAD + "module.exports = { rows: function () { return fs.readFileSync(path.join(__dirname, 'rows.json'), 'utf8') + fs.readFileSync(path.join(__dirname, 'script.md'), 'utf8'); } };\n");
const NAMED_DATA = plant('spirit/zz/namedData/script.js', HEAD + "module.exports = { spec: function (script) { return fs.readFileSync(path.join(path.dirname(script), 'test', path.posix.basename(script, '.js') + '.md'), 'utf8'); } };\n");
const COMMENT = plant('spirit/zz/comment/script.js', HEAD + "// it once did fs.readFileSync('spirit/zz/other/script.js', 'utf8'); it does not now\nmodule.exports = {};\n");
const OTHER = plant('spirit/zz/other/script.js', "'use strict';\nmodule.exports = {};\n");
const A_TEST = plant('spirit/zz/literal/test/script.js', HEAD + "module.exports = { code: function () { return fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8'); } };\n");
plant('spirit/zz/data/rows.json', '[]');
plant('spirit/zz/data/script.md', '# it\n');
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); execFileSync('git', ['add', '-A'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

const TITLE = 'no production code reads production code';
async function verdict(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === TITLE; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it says one test, under the words of the box: no production code reads production code', 0.4, function () {
  const RULE = module_();
  if (!RULE) return false;
  const titles = [];
  RULE.checks(LITERAL, { test: { limit: test.limit, run: function (t) { titles.push(t); }, over: function (t) { titles.push(t); } }, run: PLANT, spirit: SPIRIT, node: { node: null } });
  return (titles.length === 1 && titles[0] === TITLE) || false;
}, test.limit.quick);

test.run('a script that reads another script by a path of its own, as text, is red', 0.4, async function () { return (await verdict(LITERAL)) === false; }, test.limit.quick);
test.run('a script that reads a script.js named by its parts (join(app, "cgi", "script.js")) is red', 0.4, async function () { return (await verdict(PARTS)) === false; }, test.limit.quick);
test.run('a script that reads a .js from a variable it set to one is red', 0.4, async function () { return (await verdict(VARIABLE)) === false; }, test.limit.quick);
test.run('a script that reads one with the promise read (fs.promises.readFile) is red', 0.4, async function () { return (await verdict(ASYNC_READ)) === false; }, test.limit.quick);
test.run('a script that opens one as a stream (createReadStream) is red', 0.4, async function () { return (await verdict(STREAM)) === false; }, test.limit.quick);
test.run('a script that asks loadFile for an app\'s cgi script (the line 84 of monitor/task) is red', 0.4, async function () { return (await verdict(LOADFILE)) === false; }, test.limit.quick);

test.run('a script that loads another (require, requireScript) is green: loading stays', 0.4, async function () { return (await verdict(LOADING)) === true; }, test.limit.quick);
test.run('a script that serves a script file is green: serving stays', 0.4, async function () { return (await verdict(SERVING)) === true; }, test.limit.quick);
test.run('a script that reads a json or a markdown file is green: what is no code', 0.4, async function () { return (await verdict(DATA)) === true; }, test.limit.quick);
test.run('a script that reads the markdown named after a script (basename(script, ".js") + ".md") is green: the .js it strips is no file it reads', 0.4, async function () { return (await verdict(NAMED_DATA)) === true; }, test.limit.quick);
test.run('a script whose comment names a read, and nothing else does, is green', 0.4, async function () { return (await verdict(COMMENT)) === true; }, test.limit.quick);
test.run('a test script that reads code is green: tests are not production', 0.4, async function () { return (await verdict(A_TEST)) === true; }, test.limit.quick);
test.run('a script that reads nothing is green, the one it might read too', 0.4, async function () { return (await verdict(OTHER)) === true; }, test.limit.quick);
test.run('handed no script it judges every production script the repository tracks: red while one reads, a row for each', 0.4, async function () {
  if (!GIT.made) return false;
  return (await verdict('')) === false;
}, test.limit.quick);
