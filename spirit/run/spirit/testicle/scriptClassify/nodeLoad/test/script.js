'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/testicle/scriptClassify/nodeLoad/script.js';
const THROWS = 'spirit/zzNodeLoadThrows.js';
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/scriptClassify/nodeLoad/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plantedTree() {
  const run = path.join(tempFolder(ROUTE), 'tree', 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), "'use strict';\nmodule.exports = { requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\n");
  fs.writeFileSync(path.join(run, THROWS), "'use strict';\nthrow new Error('zz thrown on load');\n");
  fs.mkdirSync(path.join(run, 'spirit', 'path'), { recursive: true });
  fs.copyFileSync(path.join(RUN, 'spirit', 'path', 'script.js'), path.join(run, 'spirit', 'path', 'script.js'));
  fs.mkdirSync(path.join(run, 'spirit', 'server'), { recursive: true });
  fs.writeFileSync(path.join(run, 'spirit', 'server', 'script.js'), "'use strict';\nconst at = " + JSON.stringify(run) + ";\nglobal.spirit = { requireScript: function (p) { return require(require('path').join(at, p)); } };\nprocess.argv.splice(1, 2);\nglobal.spirit.requireScript(process.argv[1]);\n");
  return run;
}

const listening = process.listenerCount('uncaughtException');
const NODE_LOAD = SPIRIT.requireScript(SUBJECT);

function inWorker(rel, ms, root) {
  return new Promise(function (resolve) {
    let w = null;
    const started = SPIRIT.requireScript('spirit/path/script.js').startArgs(SUBJECT);
    try { w = new Worker(path.join(root || RUN, started[0]), { workerData: { rel: rel }, argv: started.slice(1), stdout: true, stderr: true }); } catch (e) { return resolve(null); }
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
test.run('as a worker, a script that loads is told with no error and its exposed names, and no requires: a script\'s requires come from what its code names, not from its load', 0.4, async function () {
  const r = await inWorker('spirit/nodeCard/script.js');
  return (!!r && r.err === '' && Array.isArray(r.exposed) && r.requires === undefined) || false;
}, test.limit.slow, { why: 'a worker of its own loads the spirit object and the script' });
test.run('as a worker, a script that throws as it loads is told with its error', 0.4, async function () {
  let root = '';
  try { root = plantedTree(); } catch (e) { return false; }
  const r = await inWorker(THROWS, 10000, root);
  return (!!r && /zz thrown on load/.test(String(r.err))) || false;
}, test.limit.slow, { why: 'a worker of its own loads the spirit object and the script' });
test.run('load answers what it told, to the hearer handed', 0.4, function () {
  const heard = [];
  const r = NODE_LOAD.load('spirit/fs/filter/live/script.js', function (o) { heard.push(o); });
  return (heard.length === 1 && heard[0] === r && r.err === '' && Array.isArray(r.exposed)) || false;
}, test.limit.quick);
test.run('for spirit/script.js it files the spirit object\'s own members beside its verbs, the spirit branch\'s client, and the names the core puts on itself on a face page, and no script placed on it: requireScript, runRoot, checkArgs, client, faceLink and faceState among them, no path module, no app branch, and no name that is no spirit helper (_spiritPath)', 0.4, async function () {
  const N = spirit.requireScript('spirit/testicle/scriptClassify/nodeLoad/script.js');
  spirit.requireScript('spirit/path/script.js');
  const r = await Promise.resolve(N.load('spirit/script.js', function () {}));
  const e = (r && r.exposed) || [];
  return (['requireScript', 'runRoot', 'checkArgs', 'callOutcome', 'client', 'faceLink', 'faceState'].every(function (n) { return e.indexOf(n) !== -1; }) && e.indexOf('path') === -1 && e.indexOf('app') === -1 && e.every(function (n) { return /^[A-Za-z]/.test(n); })) || false;
}, test.limit.quick);
