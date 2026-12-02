'use strict';
// spirit/run/spirit/app/testicle/test/script-sibling-node.js [<script> ...]
// TESTICLE'S OWN -node GENERAL TEST (goal/G47.1, box v143: "its general tests there: spirit/app/testicle/test/
// script-sibling-general.js, script-sibling-node.js and script-sibling-browser.js, each with a dumb test or two; in debug
// mode these are the only general tests testicle sees"). A -sibling- general test beside spirit/app/testicle/testicle.js: it
// judges spirit/app/testicle/ and below (spirit/testicle/testModule/script.js). Its spec: ./script-sibling-node.md. A node check, one test a script.
// No argument, every script it judges; each argument, that one, its result reported for it.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const SCOPE = 'spirit/app/testicle/';
// A path as given, absolute or not, scoped to run://.
function runRel(a) { const abs = path.isAbsolute(String(a)) ? String(a) : path.resolve(String(a)); const r = path.relative(RUN, abs).split(path.sep).join('/'); return (r && r.indexOf('..') !== 0 && fs.existsSync(abs)) ? r : String(a).split(path.sep).join('/').replace(/^spirit\/run\//, ''); }
const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; }).map(runRel);
// Every product script under spirit/app/testicle/ (no test/ folder, no temp/), when none is given.
function mine() {
  const out = [];
  (function walk(rel) { fs.readdirSync(path.join(RUN, rel), { withFileTypes: true }).forEach(function (d) { const r = rel + d.name; if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'temp') walk(r + '/'); } else if (/\.js$/.test(d.name)) out.push(r); }); }(SCOPE));
  return out;
}
function one(rel) { test.run("node reads it as a script: node --check passes", 0.2, function () { try { return (function () { try { execFileSync(process.execPath, ['--check', path.join(RUN, rel)], { stdio: 'ignore' }); return true; } catch (e) { return false; } }()); } catch (e) { return false; } }, test.limit.quick); }
// A SECOND DUMB CHECK, ONE A BROKEN SCRIPT FAILS (goal/G47.1; box v143: "each with a dumb test or two"; ./testicle.js: "handed
// both, names both"): read as text, never loaded. The spirit object is spirit/script.js since goal/G49.12 (spirit.js moved there), so
// a relative first require is judged by where it lands (goal/G49.41, cw's trace: red on six of testicle's scripts on Andy's node).
function two(rel) { test.run("its first plain require is the spirit object, spirit/script.js", 0.2, function () { try { const m = /(^|[^.\w])require(?:Script)?\(\s*['"]([^'"]+)['"]/m.exec(fs.readFileSync(path.join(RUN, rel), 'utf8')); return !m || path.resolve(path.dirname(path.join(RUN, rel)), m[2]) === path.join(RUN, 'spirit', 'script.js') || m[2] === 'spirit/script.js' || false; } catch (e) { return false; } }, test.limit.quick); }
if (!GIVEN.length) mine().forEach(function (rel) { test.forScript(rel, function () { one(rel); two(rel); }); });
else GIVEN.forEach(function (rel) { test.forScript(rel, function () { one(rel); two(rel); }); });
