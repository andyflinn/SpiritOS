'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const SUBJECT = 'spirit/app/testicle/job/run/script.js';
const APP = path.resolve(spirit.runRoot, 'spirit/app/testicle/job/run');
const ROUTE = 'spirit/app/testicle/job/run/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { return until(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } return Promise.resolve(!fs.existsSync(tempFolder.path(ROUTE))); }, 10000); });

let J = null;
const alive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const suite = function (name, body) { fs.mkdirSync(path.dirname(path.join(ROOT, name)), { recursive: true }); fs.writeFileSync(path.join(ROOT, name), body); return name; };
const start = function (name, extra) { return J.start(Object.assign({ suite: name, cwd: ROOT }, extra || {})); };

suite(LOADER.requireScript('spirit/path/script.js').STARTERS[0], "'use strict';\nprocess.argv.splice(1, 2);\nrequire(require('path').join(" + JSON.stringify(ROOT) + ", process.argv[1]));\n");
suite('green.js', "console.log('one'); console.log('two'); process.exit(0);\n");
suite('red.js', "console.log('before'); process.exit(3);\n");
suite('hang.js', "console.log('up'); setInterval(function () {}, 1000);\n");
suite('tree.js', "const c = require(" + JSON.stringify(path.join(spirit.runRoot, 'spirit', 'job', 'run', 'script.js')) + ").run({ command: process.execPath, args: ['-e', 'setInterval(function () {}, 1000)'] }); console.log('child ' + c.pid); setInterval(function () {}, 1000);\n");

test.run('spirit/app/testicle/job/run/script.js exists and loads, handing out start', 0.2, function () {
  try { J = LOADER.requireScript(SUBJECT); } catch (e) { J = null; }
  return (!!J && typeof J.start === 'function') || false;
}, test.limit.quick);
test.run('the job is intrinsic and internal: its manifest says intrinsic, and it serves no node verb', 0.4, function () {
  let m = null; try { m = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  const verbFiles = fs.readdirSync(APP).filter(function (f) { return /\.json$/.test(f) && f !== 'manifest.json'; });
  return (m.intrinsic === true && !verbFiles.length && !!J && !('verbs' in J)) || false;
}, test.limit.quick);
test.run('start answers a handle at once, and done ends with the suite process exit code 0, ended exit, its output lines through onLine', 0.6, async function () {
  if (!J) return false;
  const h = start('green.js');
  const seen = []; h.onLine(function (l) { seen.push(l); });
  const d = await h.done;
  return (typeof h.pid === 'number' && d.exitCode === 0 && d.ended === 'exit' && seen.join() === 'one,two' && typeof d.ms === 'number') || false;
}, test.limit.quick);
test.run('a suite that exits with 3 ends with exitCode 3 and ended exit', 0.6, async function () {
  if (!J) return false;
  const d = await start('red.js').done;
  return (d.exitCode === 3 && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('limitMs ends a suite that hangs: ended limit, the process gone', 0.6, async function () {
  if (!J) return false;
  const h = start('hang.js', { limitMs: 400 });
  const d = await h.done;
  const gone = await until(function () { return !alive(h.pid); }, 800);
  return (d.ended === 'limit' && gone) || false;
}, test.limit.quick);
test.run('kill ends a suite that hangs: ended cancelled, and the processes it started are gone', 0.6, async function () {
  if (!J) return false;
  const h = start('tree.js');
  let child = 0; h.onLine(function (l) { const m = /^child (\d+)/.exec(l); if (m) child = Number(m[1]); });
  for (let i = 0; i < 40 && !child; i++) await sleep(50);
  h.kill();
  const d = await h.done;
  const gone = await until(function () { return !alive(h.pid) && !alive(child); }, 800);
  return (!!child && d.ended === 'cancelled' && gone) || false;
}, test.limit.quick);
test.run('a suite that does not exist ends at once with a non-zero exit code, and never hangs the job', 0.6, async function () {
  if (!J) return false;
  const d = await start('nowhere.js').done;
  return (d.exitCode !== 0 && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('a suite whose starter dies (testicle switched off, its node gone) does not run on alone: it ends within five seconds', 0.9, async function () {
  if (!J) return false;
  const holder = "const J = require(" + JSON.stringify(path.join(spirit.runRoot, 'spirit', 'script.js')) + ").requireScript('" + SUBJECT + "'); const h = J.start({ suite: 'hang.js', cwd: " + JSON.stringify(ROOT) + " }); console.log('suite ' + h.pid); setInterval(function () {}, 1000);";
  const starter = spirit.requireScript('spirit/job/run/script.js').run({ command: process.execPath, args: ['-e', holder], cwd: ROOT });
  let pid = 0;
  starter.onLine(function (l) { const m = /suite (\d+)/.exec(l); if (m) pid = Number(m[1]); });
  await until(function () { return pid !== 0; }, 8000);
  if (!pid || !alive(pid)) { try { starter.kill(); } catch (e) { } return false; }
  try { process.kill(starter.pid, 'SIGKILL'); } catch (e) { }
  await until(function () { return !alive(pid); }, 5000);
  const left = alive(pid);
  if (left) { try { process.kill(pid, 'SIGKILL'); } catch (e) { } }
  return !left || false;
}, test.limit.slow, { why: 'it starts a starter that starts a suite, kills the starter and waits five seconds for the suite to end' });
