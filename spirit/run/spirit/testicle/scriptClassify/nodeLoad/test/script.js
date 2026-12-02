'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/testicle/scriptClassify/nodeLoad/test/script.js
// The test of spirit/testicle/scriptClassify/nodeLoad/script.js, and of no other module (spec: ./script.md): started as a
// worker, as the classifier starts it, it tells what one script's load did; loaded any other way, it does nothing. The
// classes the classifier makes of what it tells are the classifier's.

const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/testicle/scriptClassify/nodeLoad/script.js';
// A script that throws as it loads, planted in a tree of its own in the temp folder, never in the checkout (goal/G49.41; Andy:
// "shit going into my checkout is NOT acceptable, just because some other code cleans it up later, doesn't make it better"): a copy
// of the module beside it and a stand-in spirit object, its loader alone, through which the copy loads it.
const THROWS = 'spirit/zzNodeLoadThrows.js';
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/scriptClassify/nodeLoad/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plantedTree() {
  const run = path.join(tempFolder(ROUTE), 'tree', 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), "'use strict';\nmodule.exports = { requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\n");
  fs.writeFileSync(path.join(run, THROWS), "'use strict';\nthrow new Error('zz thrown on load');\n");
  return copy;
}

const listening = process.listenerCount('uncaughtException');
const NODE_LOAD = SPIRIT.requireScript(SUBJECT);

// What a worker of it told for rel, or null when it told nothing within ms.
// main: the module file the worker starts, the checkout's by default.
function inWorker(rel, ms, main) {
  return new Promise(function (resolve) {
    let w = null;
    try { w = new Worker(main || path.join(RUN, SUBJECT), { workerData: { rel: rel }, stdout: true, stderr: true }); } catch (e) { return resolve(null); }
    w.stdout.resume(); w.stderr.resume();
    let told = null;
    const t = setTimeout(function () { w.terminate(); }, ms || 10000);
    w.on('message', function (m) { if (!told) told = m; w.terminate(); });
    w.on('error', function () { w.terminate(); });
    w.on('exit', function () { clearTimeout(t); resolve(told); });
  });
}

test.run('loaded any other way than as a worker\'s main script, it loads nothing and hands out load', 0.4, function () {
  return (typeof NODE_LOAD.load === 'function' && process.listenerCount('uncaughtException') === listening) || false;
}, test.limit.quick);
test.run('as a worker, a script that loads is told with no error and what its load pulled in', 0.4, async function () {
  const r = await inWorker('spirit/nodeCard/script.js');
  return (!!r && r.err === '' && Array.isArray(r.requires) && r.requires.indexOf('spirit/type/string/label/script.js') !== -1 &&
    r.requires.indexOf('spirit/nodeCard/script.js') === -1) || false;
}, test.limit.slow, { why: 'a worker of its own loads the spirit object and the script' });
test.run('as a worker, a script that throws as it loads is told with its error', 0.4, async function () {
  let main = '';
  try { main = plantedTree(); } catch (e) { return false; }
  const r = await inWorker(THROWS, 10000, main);
  return (!!r && /zz thrown on load/.test(String(r.err))) || false;
}, test.limit.slow, { why: 'a worker of its own loads the spirit object and the script' });
test.run('load answers what it told, to the hearer handed', 0.4, function () {
  const heard = [];
  const r = NODE_LOAD.load('spirit/fs/filter/live/script.js', function (o) { heard.push(o); });
  return (heard.length === 1 && heard[0] === r && r.err === '' && Array.isArray(r.requires)) || false;
}, test.limit.quick);
