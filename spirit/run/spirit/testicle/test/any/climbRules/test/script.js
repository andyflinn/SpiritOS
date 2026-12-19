'use strict';
const fs = require('fs');
const path = require('path');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const RULE = spirit.requireScript('spirit/testicle/test/any/climbRules/script.js');
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/climbRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const REQ = 'requ' + 'ire';
const UP = '..' + '/';
const DIR = '__dir' + 'name';
const LOADS = 'no script but spirit/server/script.js and spirit/console/script.js loads spirit/script.js itself';
const CLIMBS = 'no script but spirit/script.js climbs from its own folder to the run folder';

function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function plant(side, rel, text) { const at = path.join(runOf(side), rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); } };
  RULE.checks(scriptPath, { test: T, run: runOf(side) });
  const one = kept.filter(function (k) { return k.title === title; })[0];
  if (!one) return null;
  const list = typeof one.files === 'function' ? one.files() : one.files;
  if (!Array.isArray(list) || !list.length) return null;
  return list.every(function (f) { return one.judge(f) === true; });
}

const PLAIN = plant('one', 'spirit/zzPlain/script.js', "'use strict';\nconst t = spirit.requireScript('spirit/time/script.js');\nmodule.exports = { t: t };\n");
const BY_CLIMB = plant('one', 'spirit/zzByClimb/script.js', "'use strict';\n" + REQ + "('" + UP + "script.js');\nmodule.exports = {};\n");
const BY_JOIN = plant('one', 'spirit/zzByJoin/deep/script.js', "'use strict';\nconst p = " + REQ + "('path');\n" + REQ + "(p.join(process.cwd(), 'spirit', 'script.js'));\nmodule.exports = {};\n");
const BY_GLUE = plant('one', 'spirit/zzByGlue/script.js', "'use strict';\n" + REQ + "(process.argv[1] + '/spirit/script.js');\nmodule.exports = {};\n");
const STARTER = plant('one', 'spirit/server/script.js', "'use strict';\n" + REQ + "('" + UP + "script.js');\n");
const CLIMBER = plant('one', 'spirit/zzClimber/script.js', "'use strict';\nconst p = " + REQ + "('path');\nconst RUN = p.join(" + DIR + ", '..', '..');\nmodule.exports = { RUN: RUN };\n");
const STRUNG = plant('one', 'spirit/zzStrung/script.js', "'use strict';\nconst planted = \"" + REQ + "('" + UP + "" + UP + "script.js'); const r = p.join(" + DIR + ", '..');\";\nmodule.exports = { planted: planted };\n");
const UP_REQUIRE = plant('one', 'spirit/zzUpRequire/script.js', "'use strict';\nconst o = " + REQ + "('" + UP + "zzPlain/script.js');\nmodule.exports = { o: o };\n");
const CORE = plant('one', 'spirit/script.js', "'use strict';\nconst p = " + REQ + "('path');\nconst RUN_ROOT = p.join(" + DIR + ", '..');\nmodule.exports = { RUN_ROOT: RUN_ROOT };\n");
const STARTER_UP = plant('two', 'spirit/console/script.js', "'use strict';\n" + REQ + "('" + UP + "script.js');\nconst o = " + REQ + "('" + UP + "zzPlain/script.js');\nmodule.exports = { o: o };\n");
plant('clean', 'spirit/zzPlain/script.js', "'use strict';\nmodule.exports = {};\n");
plant('dirty', 'spirit/zzPlain/script.js', "'use strict';\nmodule.exports = {};\n");
plant('dirty', 'spirit/zzByClimb/script.js', "'use strict';\n" + REQ + "('" + UP + "script.js');\n");

test.run('it hands out appliesTo, its resource none, own false, its forbids, checks, loadsCore and climbs', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.loadsCore === 'function' && typeof RULE.climbs === 'function') || false;
}, test.limit.quick);
test.run('it applies to a script and not to a page', 0.4, function () {
  return (RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/zz/face.html') === false) || false;
}, test.limit.quick);
test.run('loadsCore finds a load of spirit/script.js by a climb, a joined path or a glued string, and no load of another script', 0.4, function () {
  const read = function (rel) { return fs.readFileSync(path.join(runOf('one'), rel), 'utf8'); };
  return (RULE.loadsCore(BY_CLIMB, read(BY_CLIMB)) && RULE.loadsCore(BY_JOIN, read(BY_JOIN)) && RULE.loadsCore(BY_GLUE, read(BY_GLUE)) &&
    !RULE.loadsCore(PLAIN, read(PLAIN)) && !RULE.loadsCore(UP_REQUIRE, read(UP_REQUIRE))) || false;
}, test.limit.quick);
test.run('a climb and a load of spirit/script.js written inside a string the script plants are no climb and no load', 0.4, function () {
  const text = fs.readFileSync(path.join(runOf('one'), STRUNG), 'utf8');
  return !RULE.climbs(text) && !RULE.loadsCore(STRUNG, text);
}, test.limit.quick);
test.run('climbs finds a path climbed from the own folder and a require climbing up, and nothing in a plain script', 0.4, function () {
  const read = function (rel) { return fs.readFileSync(path.join(runOf('one'), rel), 'utf8'); };
  return (RULE.climbs(read(CLIMBER)) && RULE.climbs(read(UP_REQUIRE)) && !RULE.climbs(read(PLAIN))) || false;
}, test.limit.quick);
test.run('a planted script that loads only through spirit.requireScript keeps both checks', 0.6, async function () {
  return ((await verdict('one', PLAIN, LOADS)) === true && (await verdict('one', PLAIN, CLIMBS)) === true) || false;
}, test.limit.quick);
test.run('a planted script loading spirit/script.js itself is red, whether by a climb, a joined path or a glued string', 0.6, async function () {
  return ((await verdict('one', BY_CLIMB, LOADS)) === false && (await verdict('one', BY_JOIN, LOADS)) === false && (await verdict('one', BY_GLUE, LOADS)) === false) || false;
}, test.limit.quick);
test.run('the starter loading spirit/script.js keeps the load check', 0.6, async function () {
  return (await verdict('one', STARTER, LOADS)) === true;
}, test.limit.quick);
test.run('a starter climbing to spirit/script.js keeps the climb check; a starter climbing anywhere else, and any other script climbing to spirit/script.js, is red on it', 0.6, async function () {
  return ((await verdict('one', STARTER, CLIMBS)) === true && (await verdict('two', STARTER_UP, CLIMBS)) === false && (await verdict('one', BY_CLIMB, CLIMBS)) === false) || false;
}, test.limit.quick);
test.run('a planted script climbing from its own folder, by a path or by a require, is red on the climb check', 0.6, async function () {
  return ((await verdict('one', CLIMBER, CLIMBS)) === false && (await verdict('one', UP_REQUIRE, CLIMBS)) === false) || false;
}, test.limit.quick);
test.run('spirit/script.js climbing to the run folder keeps the climb check', 0.6, async function () {
  return (await verdict('one', CORE, CLIMBS)) === true;
}, test.limit.quick);
test.run('handed no script, it judges the whole tree: green on a clean tree, red on a tree holding one loader', 0.6, async function () {
  return ((await verdict('clean', '', LOADS)) === true && (await verdict('dirty', '', LOADS)) === false) || false;
}, test.limit.quick);
test.run('a script that is not on disc is not judged', 0.4, async function () {
  return (await verdict('one', 'spirit/zzNotThere/script.js', LOADS)) === null;
}, test.limit.quick);
