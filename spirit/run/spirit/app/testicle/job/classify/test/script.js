'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const SUBJECT = 'spirit/app/testicle/job/classify/script.js';
const APP = path.resolve(spirit.runRoot, 'spirit/app/testicle/job/classify');
const ROUTE = 'spirit/app/testicle/job/classify/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });

let J = null;
const alive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const suite = function (name, body) { fs.mkdirSync(path.dirname(path.join(ROOT, name)), { recursive: true }); fs.writeFileSync(path.join(ROOT, name), body); return name; };
const start = function (name, extra) { return J.start(Object.assign({ classifier: name, scripts: [], cwd: ROOT }, extra || {})); };

suite(LOADER.requireScript('spirit/path/script.js').STARTERS[0], "'use strict';\nprocess.argv.splice(1, 2);\nrequire(require('path').join(" + JSON.stringify(ROOT) + ", process.argv[1]));\n");
suite('green.js', "console.log('one'); console.log('two'); process.exit(0);\n");
suite('args.js', "console.log('args ' + process.argv.slice(2).join(' ')); process.exit(0);\n");
suite('red.js', "console.log('before'); process.exit(3);\n");
suite('hang.js', "console.log('up'); setInterval(function () {}, 1000);\n");
suite('tree.js', "const c = require(" + JSON.stringify(path.join(spirit.runRoot, 'spirit', 'job', 'run', 'script.js')) + ").run({ command: process.execPath, args: ['-e', 'setInterval(function () {}, 1000)'] }); console.log('child ' + c.pid); setInterval(function () {}, 1000);\n");

test.run('spirit/app/testicle/job/classify/script.js exists and loads, handing out start', 0.2, function () {
  try { J = LOADER.requireScript(SUBJECT); } catch (e) { J = null; }
  return (!!J && typeof J.start === 'function') || false;
}, test.limit.quick);
test.run('the job is intrinsic and internal: its manifest says intrinsic, and it serves no node verb', 0.4, function () {
  let m = null; try { m = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  const verbFiles = fs.readdirSync(APP).filter(function (f) { return /\.json$/.test(f) && f !== 'manifest.json'; });
  return (m.intrinsic === true && !verbFiles.length && !!J && !('verbs' in J)) || false;
}, test.limit.quick);
test.run('start answers a handle at once, and done ends with the classifier process exit code 0, ended exit, its output lines through onLine', 0.6, async function () {
  if (!J) return false;
  const h = start('green.js');
  const seen = []; h.onLine(function (l) { seen.push(l); });
  const d = await h.done;
  return (typeof h.pid === 'number' && d.exitCode === 0 && d.ended === 'exit' && seen.join() === 'one,two' && typeof d.ms === 'number') || false;
}, test.limit.quick);
test.run('a classifier that exits with 3 ends with exitCode 3 and ended exit', 0.6, async function () {
  if (!J) return false;
  const d = await start('red.js').done;
  return (d.exitCode === 3 && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('limitMs ends a classifier that hangs: ended limit, the process gone', 0.6, async function () {
  if (!J) return false;
  const h = start('hang.js', { limitMs: 400 });
  const d = await h.done;
  const gone = await until(function () { return !alive(h.pid); }, 800);
  return (d.ended === 'limit' && gone) || false;
}, test.limit.quick);
test.run('kill ends a classifier that hangs: ended cancelled, and the processes it started are gone', 0.6, async function () {
  if (!J) return false;
  const h = start('tree.js');
  let child = 0; h.onLine(function (l) { const m = /^child (\d+)/.exec(l); if (m) child = Number(m[1]); });
  for (let i = 0; i < 40 && !child; i++) await sleep(50);
  h.kill();
  const d = await h.done;
  const gone = await until(function () { return !alive(h.pid) && !alive(child); }, 800);
  return (!!child && d.ended === 'cancelled' && gone) || false;
}, test.limit.quick);
test.run('a classifier that does not exist ends at once with a non-zero exit code, and never hangs the job', 0.6, async function () {
  if (!J) return false;
  const d = await start('nowhere.js').done;
  return (d.exitCode !== 0 && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('start hands the scripts to classify to the classifier as its arguments, as the classifier takes them on its command line', 0.6, async function () {
  if (!J) return false;
  const h = start('args.js', { scripts: ['spirit/a/script.js', 'spirit/b/script.js'] });
  const seen = []; h.onLine(function (l) { seen.push(l); });
  const d = await h.done;
  return (d.exitCode === 0 && seen.join() === 'args spirit/a/script.js spirit/b/script.js') || false;
}, test.limit.quick);
