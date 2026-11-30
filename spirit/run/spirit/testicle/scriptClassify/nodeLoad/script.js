'use strict';
// spirit/run/spirit/testicle/scriptClassify/nodeLoad/script.js
// THE CLASSIFIER'S NODE SIDE, A WORKER OF ITS OWN (goal/G47.1, box v94; goal/G49.8: a worker per script). The classifier
// (../script.js) starts this file, the scratch tree's own copy, as a worker thread, handed the run path of one script in
// workerData.rel: it loads that script through that tree's spirit object, inside a try, and tells the classifier what it
// caught and what the load pulled in. Once code written into a string the classifier evaluated (goal/G49.27: a tool of the
// test system loads another tree's modules only in a process or worker of that tree, through its own spirit object).
// Its own test: ./test/script.js.
//
//   load(rel, tell) -> what it told: { err: '' , requires: [run paths] } when the script loaded, { err: <why> } when it threw.
//                      tell(o) hears it (the worker's parentPort by default).
// Started as a worker's main script, it loads workerData.rel at once; loaded any other way (the classifier loads every
// script), it does nothing.
const SPIRIT = require('../../../script.js');
const path = require('path');
const { isMainThread, parentPort, workerData } = require('worker_threads');

const RUN = path.resolve(__dirname, '..', '..', '..', '..');

function load(rel, tell) {
  const say = typeof tell === 'function' ? tell : function (o) { try { parentPort.postMessage(o); } catch (e) { /* gone */ } };
  // WHAT ITS LOAD PULLED IN (goal/G47.6, box point 3: "the classifier loads each script alone in its own process and records
  // everything that load pulled in, the whole chain"): the module cache's new entries, run paths of production scripts, the
  // script itself and test folders left out; sent with its class (the script verb's requires, op set).
  const before = new Set(Object.keys(require.cache));
  const pulled = function () {
    return Object.keys(require.cache).filter(function (k) { return !before.has(k); }).map(function (k) { return path.relative(RUN, k).split(path.sep).join('/'); })
      .filter(function (r) { return /\.js$/.test(r) && r.indexOf('..') !== 0 && !path.isAbsolute(r) && !/(^|\/)test\//.test(r) && r !== rel; });
  };
  let told = null;
  try { SPIRIT.requireScript(rel); told = { err: '', requires: pulled() }; } catch (e) { told = { err: String(e && e.message || e) }; }
  say(told);
  return told;
}

// Handed out before it runs, so a load of this file itself finds what it hands out.
module.exports = { load: load };

if (!isMainThread && require.main === module && workerData && typeof workerData.rel === 'string') {
  // A throw after the load (a timer the script left) is told too, and ends the worker.
  process.on('uncaughtException', function (e) { try { parentPort.postMessage({ err: String(e && e.message || e) }); } catch (r) { /* gone */ } process.exit(0); });
  load(workerData.rel);
}

