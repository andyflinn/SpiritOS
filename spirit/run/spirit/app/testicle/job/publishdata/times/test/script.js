'use strict';

const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const REL = 'spirit/app/testicle/job/publishdata/times/script.js';
const STATE = path.join('spirit', 'state', 'app', 'testicle', 'job', 'publishdata', 'data', 'times.json');
const W = {};

const there = function () { try { return fs.statSync(path.join(RUN, REL)).isFile(); } catch (e) { return false; } };
const stateFile = function () { return path.join(W.tree.run, STATE); };
const clear = function () { try { fs.rmSync(stateFile(), { force: true }); } catch (e) {  } };
const call = function (code) {
  const r = childNode.run({ args: ['-e', 'require(' + JSON.stringify(path.join(W.tree.run, 'spirit', 'script.js')) + '); const T = spirit.requireScript(' + JSON.stringify(REL) + '); Promise.resolve((function () { ' + code + ' }())).then(function (v) { process.stdout.write(JSON.stringify({ v: v === undefined ? null : v })); });'], cwd: W.tree.run, limitMs: 20000 });
  try { return JSON.parse(r.stdout); } catch (e) { return null; }
};
const saved = function (o) { clear(); return call('return T.write(' + JSON.stringify(o) + ');'); };
const nothing = function (r) { return !!r && (r.v === null || r.v === undefined || r.v === false); };

test.after(function () { try { if (W.tree) fs.rmSync(W.tree.root, { recursive: true, force: true }); } catch (e) {  } });

test.run('spirit/app/testicle/job/publishdata/times/script.js is there and loads in node, with write and read', 0.4, function () {
  if (!there()) return false;
  let m = null;
  try { m = require(path.join(RUN, REL)); } catch (e) { m = null; }
  return (!!m && typeof m.write === 'function' && typeof m.read === 'function') || false;
});
test.run('a scratch tree holds a copy of it', 0.2, async function () {
  if (!there()) return false;
  const root = tempFolder('spirit/app/testicle/job/publishdata/times/test');
  W.tree = { root: root, run: root };
  SPIRIT.requireScript('spirit/testicle/planter/script.js').loadedBy(['spirit/script.js', REL]).forEach(function (rel) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.copyFileSync(path.join(RUN, rel), path.join(root, rel));
  });
  return fs.existsSync(path.join(root, REL)) || false;
}, { why: 'it copies what the script loads into a temp folder' });
test.run('write puts the saved times in spirit/state/app/testicle/job/publishdata/data/times.json, as {ms, steps}', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 12345, steps: [100, 2000, 30000, 400] });
  let f = null;
  try { f = JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch (e) { f = null; }
  return (!!f && f.ms === 12345 && JSON.stringify(f.steps) === JSON.stringify([100, 2000, 30000, 400])) || false;
});
test.run('a second write replaces the file: nothing of the first stays', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 1, steps: [1, 2, 3, 4] });
  call('return T.write({ ms: 9, steps: [5, 6] });');
  let f = null;
  try { f = JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch (e) { f = null; }
  return (!!f && f.ms === 9 && JSON.stringify(f.steps) === JSON.stringify([5, 6])) || false;
});
test.run('read(4, 1, 5) answers the saved times of the steps after the first one done, less the 5 ms already spent: 85', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  const r = call('return T.read(4, 1, 5);');
  return (!!r && r.v === 85) || false;
});
test.run('read(4, 0, 0) answers the whole run, 100, and read(4, 4, 0) answers 0', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  const a = call('return T.read(4, 0, 0);'), b = call('return T.read(4, 4, 0);');
  return (!!a && !!b && a.v === 100 && b.v === 0) || false;
});
test.run('read never answers below zero: 999 ms spent in a step with 40 ms left answers 0', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  const r = call('return T.read(4, 3, 999);');
  return (!!r && r.v === 0) || false;
});
test.run('with no file read answers nothing', 0.8, function () {
  if (!W.tree) return false;
  clear();
  return nothing(call('return T.read(4, 0, 0);')) || false;
});
test.run('with a steps list of another length than the count read answers nothing', 0.8, function () {
  if (!W.tree) return false;
  saved({ ms: 60, steps: [10, 20, 30] });
  return nothing(call('return T.read(4, 0, 0);')) || false;
});
