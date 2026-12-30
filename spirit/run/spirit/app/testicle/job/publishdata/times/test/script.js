'use strict';

const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const REL = 'spirit/app/testicle/job/publishdata/times/script.js';
const STATE = path.join('spirit', 'state', 'app', 'testicle', 'job', 'publishdata', 'data', 'times.json');
const W = {};

const there = function () { try { return fs.statSync(path.join(RUN, REL)).isFile(); } catch (e) { return false; } };
const stateFile = function () { return path.join(W.root, STATE); };
const clear = function () { try { fs.rmSync(stateFile(), { force: true }); } catch (e) {  } };
const saved = function (o) { clear(); W.T.write(o, W.root); };
const nothing = function (v) { return v === null || v === undefined || v === false; };

test.after(function () { try { if (W.root) fs.rmSync(W.root, { recursive: true, force: true }); } catch (e) {  } });

test.run('spirit/app/testicle/job/publishdata/times/script.js is there and loads in node, with write and read', 0.4, function () {
  if (!there()) return false;
  let m = null;
  try { m = SPIRIT.requireScript(REL); } catch (e) { m = null; }
  W.T = m;
  return (!!m && typeof m.write === 'function' && typeof m.read === 'function') || false;
});
test.run('a temp folder stands in for the run folder of another tree', 0.2, function () {
  if (!W.T) return false;
  W.root = tempFolder('spirit/app/testicle/job/publishdata/times/test');
  return fs.existsSync(W.root) || false;
});
test.run('write puts the saved times in spirit/state/app/testicle/job/publishdata/data/times.json, as {ms, steps}', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 12345, steps: [100, 2000, 30000, 400] });
  let f = null;
  try { f = JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch (e) { f = null; }
  return (!!f && f.ms === 12345 && JSON.stringify(f.steps) === JSON.stringify([100, 2000, 30000, 400])) || false;
});
test.run('a second write replaces the file: nothing of the first stays', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 1, steps: [1, 2, 3, 4] });
  W.T.write({ ms: 9, steps: [5, 6] }, W.root);
  let f = null;
  try { f = JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch (e) { f = null; }
  return (!!f && f.ms === 9 && JSON.stringify(f.steps) === JSON.stringify([5, 6])) || false;
});
test.run('read(4, 1, 5) answers the saved times of the steps after the first one done, less the 5 ms already spent: 85', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  return W.T.read(4, 1, 5, W.root) === 85 || false;
});
test.run('read(4, 0, 0) answers the whole run, 100, and read(4, 4, 0) answers 0', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  return (W.T.read(4, 0, 0, W.root) === 100 && W.T.read(4, 4, 0, W.root) === 0) || false;
});
test.run('read never answers below zero: 999 ms spent in a step with 40 ms left answers 0', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 100, steps: [10, 20, 30, 40] });
  return W.T.read(4, 3, 999, W.root) === 0 || false;
});
test.run('with no file read answers nothing', 0.8, function () {
  if (!W.root) return false;
  clear();
  return nothing(W.T.read(4, 0, 0, W.root)) || false;
});
test.run('with a steps list of another length than the count read answers nothing', 0.8, function () {
  if (!W.root) return false;
  saved({ ms: 60, steps: [10, 20, 30] });
  return nothing(W.T.read(4, 0, 0, W.root)) || false;
});
