'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/codeReadRules/test/script.js
// THE CODE-READ RULES MODULE ON A TREE OF ITS OWN (goal/G49.58, box v41, "AGREED, NOT BUILT"; Andy, 2026-12-08 20:30 to 20:35: "ALL, NO
// FUCKING PRODUCTION CODE READS FUCKING PRODUCTION CODE!", "ALL, A PRODUCTION SCRIPT READING A FUCKING PRODUCTION SCRIPT HAS FUCKING BEEN
// FORBIDDEN FOREVER FUCKING ASSERT IT!!!!! INCLUDING FIXING ANYTHING THAT DOES IT.", "ALL, EXCEPTION moveScript"). The box: "no production
// code reads production code (never opens a production .js file as text to search or parse it; loading and serving stay). Forbidden
// forever: the test asserts it, whatever does it is fixed. Exception: spirit/devtool/moveScript." The module ../script.js hands out the
// usual { appliesTo, resource, own, forbids, checks } and says one test, 'no production code reads production code', judging the script
// handed (none handed: every production script the repository tracks, one row under each that reads). Tests are not production
// (they may read code, the box), and spirit/devtool/moveScript is the one exception. Loading (require, requireScript) and serving a
// file are not reading it as text. Planted in a scratch run, a git repository.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/codeReadRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/codeReadRules/script.js'); } catch (e) { return null; } }

const HEAD = "'use strict';\nconst fs = require('fs');\nconst path = require('path');\n";
// The shapes of reading a production .js as text: by the literal path, by a name made of its parts, from a variable, as a stream, and
// through the page's loadFile (spirit/element/monitor/task/script.js, line 84 on master: loadFile(p.cgi) to learn whether an app has one).
const LITERAL = plant('spirit/zz/literal/script.js', HEAD + "module.exports = { code: function () { return fs.readFileSync(path.join(__dirname, '..', 'other', 'script.js'), 'utf8'); } };\n");
const PARTS = plant('spirit/zz/parts/script.js', HEAD + "module.exports = { code: function (app) { return fs.readFileSync(path.join(app, 'cgi', 'script.js'), 'utf8'); } };\n");
const VARIABLE = plant('spirit/zz/variable/script.js', HEAD + "module.exports = { code: function () { const f = 'spirit/app/x/script.js'; return fs.readFileSync(f, 'utf8'); } };\n");
const ASYNC_READ = plant('spirit/zz/asyncRead/script.js', HEAD + "module.exports = { code: function () { return fs.promises.readFile('spirit/app/x/element/script.js', 'utf8'); } };\n");
const STREAM = plant('spirit/zz/stream/script.js', HEAD + "module.exports = { code: function () { return fs.createReadStream('spirit/app/x/script.js'); } };\n");
const LOADFILE = plant('spirit/zz/loadFile/script.js', "'use strict';\nmodule.exports = { has: function (s, p) { return s.loadFile(p.cgi).then(function (code) { return !!code; }); } };\n");
// What stays: loading, serving, reading what is no production code, and a comment that names a read.
const LOADING = plant('spirit/zz/loading/script.js', HEAD + "module.exports = { code: function () { return require('../other/script.js'); }, again: function (S) { return S.requireScript('spirit/zz/other/script.js'); } };\n");
const SERVING = plant('spirit/zz/serving/script.js', HEAD + "module.exports = { serve: function (res) { res.sendFile(path.join(__dirname, '..', 'other', 'script.js')); } };\n");
const DATA = plant('spirit/zz/data/script.js', HEAD + "module.exports = { rows: function () { return fs.readFileSync(path.join(__dirname, 'rows.json'), 'utf8') + fs.readFileSync(path.join(__dirname, 'script.md'), 'utf8'); } };\n");
const COMMENT = plant('spirit/zz/comment/script.js', HEAD + "// it once did fs.readFileSync('spirit/zz/other/script.js', 'utf8'); it does not now\nmodule.exports = {};\n");
const OTHER = plant('spirit/zz/other/script.js', "'use strict';\nmodule.exports = {};\n");
// A test reads code (the box), and the exception reads it.
const A_TEST = plant('spirit/zz/literal/test/script.js', HEAD + "module.exports = { code: function () { return fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8'); } };\n");
const MOVE = plant('spirit/devtool/moveScript/script.js', HEAD + "module.exports = { move: function (from) { return fs.readFileSync(from + '/script.js', 'utf8'); } };\n");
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
test.run('a script whose comment names a read, and nothing else does, is green', 0.4, async function () { return (await verdict(COMMENT)) === true; }, test.limit.quick);
test.run('a test script that reads code is green: tests are not production', 0.4, async function () { return (await verdict(A_TEST)) === true; }, test.limit.quick);
test.run('spirit/devtool/moveScript is the one exception: green though it reads a script', 0.4, async function () { return (await verdict(MOVE)) === true; }, test.limit.quick);
test.run('a script that reads nothing is green, the one it might read too', 0.4, async function () { return (await verdict(OTHER)) === true; }, test.limit.quick);
test.run('handed no script it judges every production script the repository tracks: red while one reads, a row for each', 0.4, async function () {
  if (!GIT.made) return false;
  return (await verdict('')) === false;
}, test.limit.quick);
