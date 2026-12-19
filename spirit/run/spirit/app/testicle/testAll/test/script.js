'use strict';


const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const REPO = path.resolve(RUN, '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const LABH = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { planter } = S.requireScript('spirit/testicle/planter/script.js');

const TESTALL = 'spirit/app/testicle/testAll/script.js';
const GREEN = 'spirit/zzAll/green.js', GREENS = 'spirit/zzAll/test/green.js';
const RED = 'spirit/zzAll/red.js', REDS = 'spirit/zzAll/test/red.js';
const SUITE_HEAD = "'use strict';\nconst path = require('path');\nconst test = require(path.join(__dirname, '..', '..', 'testicle', 'testReport', 'script.js'));\n";
const T = { run: '', both: null, alone: null };

test.run('npm test runs spirit/app/testicle/testAll/script.js', 0.4, function () {
  let pkg = null;
  try { pkg = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8')); } catch (e) { return false; }
  const cmd = String((pkg && pkg.scripts && pkg.scripts.test) || '');
  return /(^|[\s/])spirit\/run\/spirit\/app\/testicle\/testAll\/script\.js(\s|$)/.test(cmd) || false;
}, test.limit.quick);
test.run('spirit/app/testicle/testAll/script.js is there', 0.2, function () {
  return fs.existsSync(path.join(RUN, TESTALL)) || false;
}, test.limit.quick);
test.run('the provided tree is planted with a script whose own suite holds and one whose own suite fails', 0.2, async function () {
  const n = await LABH.providedNode({});
  if (!n.up || !n.run) return false;
  const P = planter(n.run, test);
  P.plant(GREEN, "'use strict';\n// green\n");
  P.plant(RED, "'use strict';\n// red\n");
  P.plant(GREENS, SUITE_HEAD + "test.run('green holds', 0.2, function () { return true; }, test.limit.quick);\n");
  P.plant(REDS, SUITE_HEAD + "test.run('red fails', 0.2, function () { return false; }, test.limit.quick);\n");
  T.run = n.run;
  return fs.existsSync(path.join(n.run, REDS)) || false;
}, test.limit.quick);
test.run('a suite that requires the lab tool gets a world, a suite that does not gets none: the planted two need none, the slider\'s suite needs one', 0.4, function () {
  let M = null;
  try { M = require(path.join(RUN, TESTALL)); } catch (e) { M = null; }
  if (!M || typeof M.needsWorld !== 'function' || !T.run) return false;
  const planted = [GREENS, REDS].map(function (s) { return M.needsWorld({ suite: s }, T.run); });
  return (planted.every(function (x) { return x === false; }) && M.needsWorld({ suite: 'spirit/element/slider/test/script.js' }) === true) || false;
}, test.limit.quick);
test.run('testAll given both runs them and fails: it exits other than 0, since one is red', 0.8, function () {
  if (!T.run || !fs.existsSync(path.join(T.run, TESTALL))) return false;
  T.both = spawnSync(process.execPath, S.requireScript('spirit/path/script.js').startArgs(TESTALL, [GREEN, RED]), { cwd: T.run, encoding: 'utf8', timeout: 280000 });
  return (T.both.status !== null && T.both.status !== 0) || false;
}, test.limit.long, { why: 'it runs testAll on two suites as a process' });
test.run('testAll given the holding one alone exits 0', 0.8, function () {
  if (!T.both) return false;
  T.alone = spawnSync(process.execPath, S.requireScript('spirit/path/script.js').startArgs(TESTALL, [GREEN]), { cwd: T.run, encoding: 'utf8', timeout: 280000 });
  return T.alone.status === 0 || false;
}, test.limit.long, { why: 'it runs testAll on one suite as a process' });
