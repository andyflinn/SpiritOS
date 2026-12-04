'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/fullPathRules/test/script.js
// THE FULL PATH RULES MODULE ON A TREE OF ITS OWN (goal/G49.27; spec: ./script.md). The box: "Each module has its own test ... planting a
// tiny script breaking a rule and one keeping it, so a module that passes everything is red." ../script.js judges what
// is planted, its tests kept here and not reported, and the verdict of the rule's title is read. Its checks came from the
// one general rules module, the old general rules module (split into the rule modules with goal/G49.27), with the checks of its own test that judge them.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/fullPathRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/fullPathRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

// A planted repository each side, <root>/<side>/, its run <root>/<side>/spirit/run: plant(side, rel, text) writes rel under
// that run, plantRepo(side, rel, text) under the repository.
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

plant('keeps', 'spirit/shell/face.html', '<!doctype html>\n<script src="/spirit/script.js"></script>\n');
plant('breaks', 'spirit/shell/face.html', '<!doctype html>\n<script src="/spirit.js"></script>\n');

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
const RULE_TITLE = 'the face page loads the spirit object by its own path, /spirit/script.js';
test.run('a planted face page that loads /spirit/script.js keeps the rule', 0.4, async function () {
  return (await verdict('keeps', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted face page that loads /spirit.js is red', 0.4, async function () {
  return (await verdict('breaks', '', RULE_TITLE)) === false;
}, test.limit.quick);

// ONE PLANTED FILE, JUDGED BY ONE WHOLE-TREE CHECK (goal/G49.27): the judge a test.over of that title is handed, asked of that
// file alone, so no planted tree of a hundred files and no git is needed. True, false, or null when no such check was said.
async function judged(side, title, rel) {
  let judge = null;
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, j) { if (t === title) judge = j; }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  if (!judge) return null;
  try { return (await judge(rel)) === true; } catch (e) { return null; }
}
// Each case a file of its own, spirit/zzN/script.js on the side 'glue', its one line after the spirit object's require.
let planted = 0;
function plantLine(line) {
  planted += 1;
  const rel = 'spirit/zz' + planted + '/script.js';
  plant('glue', rel, "'use strict';\nconst spirit = require('../script.js');\nconst path = require('path');\nfunction f(word, name, a, b, p, o, parts, dir, x, root, id) { return " + line + "; }\nmodule.exports = { f: f };\n");
  return rel;
}
// cases: [title, [lines that keep it], [lines that break it]]: every keeping line green, every breaking one red.
function judgesAll(title, keeps, breaks) {
  const k = keeps.map(plantLine);
  const b = breaks.map(plantLine);
  return async function () {
    for (const rel of k) { if ((await judged('glue', title, rel)) !== true) return false; }
    for (const rel of b) { if ((await judged('glue', title, rel)) !== false) return false; }
    return true;
  };
}
// HOLE 1 (goal/G49.27; Andy accepted slashedPath, dottedPath, statePath and requireScript as the one place a name becomes a path,
// "NOW EXPLAIN HOW YOU STILL WILL CHEAT!"): a glued argument handed to one of them is the cheat; each takes a name or path held whole.
const FN_TITLE = 'every call of spirit.slashedPath, dottedPath and statePath in product code takes one name or path held whole, never joined from pieces';
test.run('a planted call of slashedPath, dottedPath or statePath handed a whole name or path keeps the rule; one handed pieces joined is red', 0.4, judgesAll(FN_TITLE,
  ['[spirit.slashedPath(word), spirit.statePath(p), spirit.dottedPath(o.dir), spirit.slashedPath(String(id)), spirit.statePath(\'spirit/app/desk\')]'],
  ["spirit.slashedPath('spirit.' + word)", "spirit.statePath('spirit/app/' + name)", "spirit.dottedPath(a + '/' + b)", 'spirit.dottedPath(a + b)',
    "spirit.dottedPath(parts.join('/'))", 'spirit.statePath(`spirit/${x}`)', "spirit.statePath('spirit/'.concat(x))", "spirit.slashedPath(path.join(a, b))"]), test.limit.quick);
// THE CHEAT ONE STEP AWAY (goal/G49.27; Andy: "your tests make bloody well sure that paths are passed in whole into those
// functions (and your cheat by assembling the path in another function)"): a name handed in is followed through its file.
function plantFile(body) {
  planted += 1;
  const rel = 'spirit/zz' + planted + '/script.js';
  plant('glue', rel, "'use strict';\nconst spirit = require('../script.js');\nconst path = require('path');\n" + body + '\nmodule.exports = { f: f };\n');
  return rel;
}
function judgesFiles(titles, keeps, breaks) {
  const k = keeps.map(plantFile);
  const b = breaks.map(plantFile);
  return async function () {
    for (const title of titles) {
      for (const rel of k) { if ((await judged('glue', title, rel)) !== true) return false; }
      for (const rel of b) { if ((await judged('glue', title, rel)) !== false) return false; }
    }
    return true;
  };
}
const RS_TITLE = 'every spirit.requireScript argument in product code is one path written out whole, never joined from pieces';
// Each body once with the call named CALL, for each function judged: requireScript by its title, the three by theirs.
function bodies(list, fn) { return list.map(function (b) { return b.split('CALL').join(fn); }); }
const KEEP_AWAY = [
  "function where(o) { return o.path; }\nfunction f(o) { return CALL(where(o)); }",
  "function f(row) { const p = row._spiritPath; return CALL(p); }",
  "function load(p) { return CALL(p); }\nfunction f() { return load('spirit/zzA/script.js'); }",
  "function f(name) { const p = spirit.slashedPath(name); return CALL(p); }",
];
const BREAK_AWAY = [
  "function where(dir) { return dir + '/script.js'; }\nfunction f(dir) { return CALL(where(dir)); }",
  "function f(dir) {\n  const p = [dir, 'x'].join('/');\n\n  return CALL(p);\n}",
  "function f(dir) {\n  let p = dir;\n  p = `${dir}/x`;\n  return CALL(p);\n}",
  "function f(dir) { let p = dir; p += '/x'; return CALL(p); }",
  "function load(p) { return CALL(p); }\nfunction f(word) { return load('spirit/' + word); }",
  "function load(p) { return CALL(p); }\nfunction f(a, b) { return load(path.resolve(a, b)); }",
];
test.run('a planted requireScript handed a name glued elsewhere in its file, by a helper, a variable or at its caller, is red; one held whole is green', 0.4,
  judgesFiles([RS_TITLE], bodies(KEEP_AWAY, 'spirit.requireScript'), bodies(BREAK_AWAY, 'spirit.requireScript')), test.limit.quick);
test.run('a planted slashedPath, dottedPath or statePath handed a name glued elsewhere in its file, by a helper, a variable or at its caller, is red; one held whole is green', 0.4,
  judgesFiles([FN_TITLE], [].concat(bodies(KEEP_AWAY, 'spirit.slashedPath'), bodies(KEEP_AWAY, 'spirit.dottedPath'), bodies(KEEP_AWAY, 'spirit.statePath')),
    [].concat(bodies(BREAK_AWAY, 'spirit.slashedPath'), bodies(BREAK_AWAY, 'spirit.dottedPath'), bodies(BREAK_AWAY, 'spirit.statePath'))), test.limit.quick);
// HOLE 4 (goal/G49.27, cw's find, agreed): the path rules read every spelling of the glue, not only '+': an array of pieces joined
// with '/', path.resolve of pieces, String.concat, a template literal with ${...} after the prefix or before script.js.
test.run('a planted branch path made from a word by join, concat, a template or path.resolve is red, as by +', 0.4, judgesAll(
  'no product script makes a branch path from a single word: nothing joins spirit/ or spirit/app/ with a name',
  ["'spirit/app/desk'", "['spirit', 'app', 'desk'].join('/')"],
  ["'spirit/' + word", "['spirit', word].join('/')", "['spirit/app', name].join('/')", "'spirit/'.concat(word)", '`spirit/${word}`', '`spirit/app/${name}`', "path.resolve(root, 'spirit', word)"]), test.limit.quick);
test.run('a planted state path made from a name by join, concat, a template or path.resolve is red, as by +', 0.4, judgesAll(
  'no product script but the spirit object makes a state path from a name: each asks spirit.statePath',
  ["spirit.statePath(p)", "path.join(root, 'spirit', 'state', 'identity.json')"],
  ["'spirit/state/' + name", "['spirit', 'state', name].join('/')", "'spirit/state/'.concat(name)", '`spirit/state/${name}`', "path.resolve(root, 'spirit', 'state', name)"]), test.limit.quick);
test.run('a planted app path made from a name by join, concat, a template or path.resolve is red, as by +', 0.4, judgesAll(
  'no product script builds an app\'s path from a name: no \'spirit/app/\' + a name, no path.join of \'app\' with one',
  ["'spirit/app/desk'"],
  ["'spirit/app/' + name", "['spirit', 'app', name].join('/')", "'spirit/app/'.concat(name)", '`spirit/app/${name}`', "path.resolve(root, 'spirit', 'app', name)"]), test.limit.quick);
test.run('a planted type path or script.js path made from pieces by join, concat, a template or path.resolve is red, as by +', 0.4, judgesAll(
  'no product script builds a path to a type file or a script.js from pieces: no spirit/type/ joined with a name, no \'script.js\' appended or joined on',
  ["'spirit/type/string/label/script.js'"],
  ["dir + '/script.js'", "['spirit', 'type', x].join('/')", "'spirit/type/'.concat(x)", "path.resolve(root, 'spirit', 'type', x)",
    "[dir, 'script.js'].join('/')", "dir.concat('/script.js')", "path.resolve(dir, 'script.js')", '`${dir}script.js`', '`${dir}/script.js?v=1`']), test.limit.quick);
test.run('a planted requireScript handed pieces joined by join, concat, a template or path.join/resolve is red, as by +', 0.4, judgesAll(
  'every spirit.requireScript argument in product code is one path written out whole, never joined from pieces',
  // A planted path is a zz<Name>, so the rule that every written path names a file knows it is planted (moduleRules).
  ["spirit.requireScript('spirit/zzA/script.js')", 'spirit.requireScript(p)'],
  ["spirit.requireScript(dir + '/script.js')", "spirit.requireScript([dir, 'script.js'].join('/'))", "spirit.requireScript('spirit/'.concat(x))",
    "spirit.requireScript(path.resolve(dir, 'script.js'))", 'spirit.requireScript(`${dir}/script.js`)']), test.limit.quick);

// A REQUIRE WRITTEN INSIDE A STRING IS NO CALL (goal/G49.41): a script that writes another file whose own require of spirit stands in
// its text keeps the rule; one that requires a module of the tree itself by node's require is red.
const PLAIN_TITLE = 'spirit.requireScript is the only way a product script requires a module of the tree: its one plain require is the spirit object, the rest are node\'s own';
plant('plain', 'spirit/zzWrites/script.js', '\'use strict\';\nrequire(\'../script.js\');\nconst fs = require(\'fs\');\n' +
  // As headLessChrome's standIn writes it: the // in one string, the require in the next, on lines of their own.
  'fs.writeFileSync(\'x\', "\'use strict\';\\n// a written stand-in\\n" +\n  "require(\'../../../script.js\');\\n");\n');
plant('plain', 'spirit/zzReaches/script.js', '\'use strict\';\nrequire(\'../script.js\');\nconst other = require(\'../zzOther/script.js\');\n');
test.run('a require of spirit written inside a string, with a // in it, keeps the plain-require rule; a plain require of a tree module is red', 0.6, async function () {
  return ((await judged('plain', PLAIN_TITLE, 'spirit/zzWrites/script.js')) === true && (await judged('plain', PLAIN_TITLE, 'spirit/zzReaches/script.js')) === false) || false;
}, test.limit.quick);
