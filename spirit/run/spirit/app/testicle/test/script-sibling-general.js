'use strict';
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const SCOPE = 'spirit/app/testicle/';
function runRel(a) { const abs = path.isAbsolute(String(a)) ? String(a) : path.resolve(String(a)); const r = path.relative(RUN, abs).split(path.sep).join('/'); return (r && r.indexOf('..') !== 0 && fs.existsSync(abs)) ? r : String(a).split(path.sep).join('/').replace(/^spirit\/run\//, ''); }
const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; }).map(runRel);
function mine() {
  const out = [];
  (function walk(rel) { fs.readdirSync(path.join(RUN, rel), { withFileTypes: true }).forEach(function (d) { const r = rel + d.name; if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'temp') walk(r + '/'); } else if (/\.js$/.test(d.name)) out.push(r); }); }(SCOPE));
  return out;
}
function one(rel) { test.run("it is a script on disc", 0.2, function () { try { return fs.statSync(path.join(RUN, rel)).isFile() || false; } catch (e) { return false; } }, test.limit.quick); }
function two(rel) { test.run("'use strict' heads it", 0.2, function () { try { const s = fs.readFileSync(path.join(RUN, rel), 'utf8').split(/\r?\n/).filter(function (l) { return l.trim() && !/^\s*\/\//.test(l); })[0] || ''; return /^\s*['"]use strict['"];?\s*$/.test(s) || false; } catch (e) { return false; } }, test.limit.quick); }
if (!GIVEN.length) mine().forEach(function (rel) { test.forScript(rel, function () { one(rel); two(rel); }); });
else GIVEN.forEach(function (rel) { test.forScript(rel, function () { one(rel); two(rel); }); });
