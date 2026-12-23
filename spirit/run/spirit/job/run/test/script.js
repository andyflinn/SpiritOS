'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const os = require('os');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/job/run/script.js';
const FILE = path.join(spirit.runRoot, 'spirit/job/run/script.js');
const NODE = process.execPath;

let M = null;
const alive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
const gone = async function (pid, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) { if (!alive(pid)) return true; await new Promise(function (r) { setTimeout(r, 50); }); }
  return !alive(pid);
};
const start = function (code, more) { return M.run(Object.assign({ job: 'spirit.job.run.test', command: NODE, args: ['-e', code], limitMs: 10000 }, more || {})); };

test.run('spirit/job/run/script.js exists and loads, and holds the functions run, runSync, runAsync and output', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { M = SPIRIT.requireScript(SUBJECT); } catch (e) { M = null; }
  return (!!M && typeof M.run === 'function' && typeof M.runSync === 'function' && typeof M.runAsync === 'function' && typeof M.output === 'function') || false;
}, test.limit.quick);
const treeStarts = function () {
  return new Promise(function (r) {
    const code = 'const k = require("child_process").spawn(process.execPath, ["-e", "setInterval(function () {}, 1000)"], { detached: true, stdio: "ignore", windowsHide: true }); process.stdout.write(String(k.pid) + "\\n"); setInterval(function () {}, 1000);';
    const h = start(code, { limitMs: 0 });
    h.onLine(function (l) { r({ parent: h.pid, child: Number(l) || 0 }); });
    h.done.then(function () { r({ parent: h.pid, child: 0 }); });
  });
};
test.run('endTree ends a process and a process it started, detached', 0.4, async function () {
  if (!M || typeof M.endTree !== 'function') return false;
  const t = await treeStarts();
  if (!t.child) return false;
  M.endTree(t.parent);
  return ((await gone(t.parent, 10000)) && (await gone(t.child, 10000))) || false;
}, test.limit.slow, { why: 'it starts two processes and waits for both to end' });
test.run('run answers a handle at once: a pid, kill, write, onLine, onStdout, onStderr, onMessage, send, and done, a promise', 0.4, function () {
  if (!M) return false;
  const h = start('setTimeout(function () {}, 300)');
  const out = typeof h.pid === 'number' && ['kill', 'write', 'onLine', 'onStdout', 'onStderr', 'onMessage', 'send'].every(function (k) { return typeof h[k] === 'function'; }) && !!h.done && typeof h.done.then === 'function';
  h.kill();
  return out || false;
}, test.limit.quick);
test.run('done answers the exit code, ended exit and the milliseconds it ran, for a program that ends by itself', 0.4, async function () {
  if (!M) return false;
  const d = await start('process.exit(3)').done;
  const z = await start('0').done;
  return (d.exitCode === 3 && d.ended === 'exit' && typeof d.ms === 'number' && d.ms >= 0 && z.exitCode === 0 && z.ended === 'exit') || false;
}, test.limit.quick);
test.run('onLine is handed each line the program wrote, with no line end', 0.4, async function () {
  if (!M) return false;
  const h = start('console.log("one"); console.log("two"); setTimeout(function () { console.log("three"); }, 150)');
  const seen = [];
  h.onLine(function (l) { seen.push(l); });
  await h.done;
  return (seen.join('|') === 'one|two|three') || false;
}, test.limit.quick);
test.run('onStdout and onStderr are handed what the program wrote on each, as it came, a text with no line end included', 0.4, async function () {
  if (!M) return false;
  const h = start('process.stdout.write("pro"); process.stderr.write("oops"); setTimeout(function () { process.stdout.write("mpt> \u00e9"); }, 150)');
  let out = '';
  let err = '';
  h.onStdout(function (t) { out += t; });
  h.onStderr(function (t) { err += t; });
  await h.done;
  return (out === 'prompt> \u00e9' && err === 'oops') || false;
}, test.limit.quick);
test.run('write puts text on the program\'s input: a program that echoes what it reads gives it back through onLine', 0.4, async function () {
  if (!M) return false;
  const h = start('process.stdin.on("data", function (d) { process.stdout.write("echo:" + d); process.exit(0); })');
  const seen = [];
  h.onLine(function (l) { seen.push(l); });
  h.write('hello\n');
  await h.done;
  return (seen.indexOf('echo:hello') !== -1) || false;
}, test.limit.quick);
test.run('cwd and env reach the program: it reports its folder and a variable it was given', 0.4, async function () {
  if (!M) return false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jobrun-'));
  const h = start('console.log(process.cwd()); console.log(process.env.ZZ_JOB_RUN)', { cwd: dir, env: Object.assign({}, process.env, { ZZ_JOB_RUN: 'given' }) });
  const seen = [];
  h.onLine(function (l) { seen.push(l); });
  await h.done;
  const same = fs.realpathSync(seen[0] || dir) === fs.realpathSync(dir) && seen[0] !== undefined;
  fs.rmSync(dir, { recursive: true, force: true });
  return (same && seen[1] === 'given') || false;
}, test.limit.quick);
test.run('limitMs ends a program that runs longer: ended limit, within a second of the limit, and the program is gone', 0.6, async function () {
  if (!M) return false;
  const h = start('setInterval(function () {}, 1000)', { limitMs: 400 });
  const d = await h.done;
  return (d.ended === 'limit' && d.ms < 2500 && (await gone(h.pid, 2000))) || false;
}, test.limit.quick);
test.run('kill ends the program: ended cancelled, and done answers at once', 0.6, async function () {
  if (!M) return false;
  const h = start('console.log("up"); setInterval(function () {}, 1000)');
  await new Promise(function (r) { h.onLine(r); });
  h.kill();
  const d = await h.done;
  return (d.ended === 'cancelled' && (await gone(h.pid, 2000))) || false;
}, test.limit.quick);
test.run('kill ends the whole tree: a program that started another, and that one, are both gone', 0.8, async function () {
  if (!M) return false;
  const child = 'setInterval(function () {}, 1000)';
  const h = start('var c = require("child_process").spawn(process.execPath, ["-e", ' + JSON.stringify(child) + '], { stdio: "ignore" }); console.log(c.pid); setInterval(function () {}, 1000)');
  let grand = 0;
  h.onLine(function (l) { grand = Number(l); });
  const stop = Date.now() + 5000;
  while (!grand && Date.now() < stop) await new Promise(function (r) { setTimeout(r, 50); });
  h.kill();
  await h.done;
  return (grand > 0 && (await gone(h.pid, 2000)) && (await gone(grand, 3000))) || false;
}, test.limit.quick);
test.run('limitMs ends the whole tree as kill does', 0.8, async function () {
  if (!M) return false;
  const child = 'setInterval(function () {}, 1000)';
  const h = start('var c = require("child_process").spawn(process.execPath, ["-e", ' + JSON.stringify(child) + '], { stdio: "ignore" }); console.log(c.pid); setInterval(function () {}, 1000)', { limitMs: 200 });
  let grand = 0;
  h.onLine(function (l) { grand = Number(l); });
  const d = await h.done;
  return (grand > 0 && d.ended === 'limit' && (await gone(grand, 3000))) || false;
}, test.limit.slow, { why: 'its limit of 200 ms ends the tree, then the grandchild is waited for' });
test.run('a process that ends while a grandchild of its own still holds its output is done when the process ends, not when the grandchild lets go', 0.9, async function () {
  if (!M) return false;
  const began = Date.now();
  let grandchild = 0;
  const h = start("const k = require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 6000)'], { detached: true, stdio: 'inherit' }); k.unref(); process.stdout.write(String(k.pid) + '\\n', function () { process.exit(0); })");
  h.onLine(function (l) { if (!grandchild) grandchild = Number(l) || 0; });
  const d = await h.done;
  const ok = (d.exitCode === 0 && d.ended === 'exit' && Date.now() - began < 3000) || false;
  if (grandchild) M.endTree(grandchild);
  return ok;
}, test.limit.slow, { why: 'a grandchild lives six seconds beyond the process it started' });
const once = function (code, more) { return M.runSync(Object.assign({ command: NODE, args: ['-e', code], limitMs: 10000 }, more || {})); };
test.run('runSync answers the exit code, what the program wrote on its output and on its errors, and ended exit', 0.4, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  const d = once('process.stdout.write("out"); process.stderr.write("err"); process.exit(3)');
  const z = once('0');
  return (d.exitCode === 3 && d.stdout === 'out' && d.stderr === 'err' && d.ended === 'exit' && z.exitCode === 0 && z.stdout === '' && z.ended === 'exit') || false;
}, test.limit.quick);
test.run('runSync hands input to the program, and cwd and env reach it', 0.4, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jobrunsync-'));
  const d = once('let t = ""; process.stdin.on("data", function (c) { t += c; }); process.stdin.on("end", function () { console.log(t); console.log(process.cwd()); console.log(process.env.ZZ_JOB_RUN); })', { input: 'given in', cwd: dir, env: Object.assign({}, process.env, { ZZ_JOB_RUN: 'given' }) });
  const lines = String(d.stdout).split('\n');
  const same = !!lines[1] && fs.realpathSync(lines[1]) === fs.realpathSync(dir);
  fs.rmSync(dir, { recursive: true, force: true });
  return (lines[0] === 'given in' && same && lines[2] === 'given') || false;
}, test.limit.quick);
test.run('runSync with limitMs ends a program that runs longer: ended limit, within a second of the limit, and the program is gone', 0.6, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  const began = Date.now();
  const d = once('console.log(process.pid); setInterval(function () {}, 1000)', { limitMs: 300 });
  return (d.ended === 'limit' && d.exitCode === -1 && Date.now() - began < 1300 && !alive(Number(String(d.stdout).trim()))) || false;
}, test.limit.quick);
test.run('runSync answers the number the program ran under as pid', 0.4, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  const r = once('process.stdout.write(String(process.pid))');
  return (r.exitCode === 0 && r.pid > 0 && String(r.pid) === r.stdout) || false;
}, test.limit.quick);
test.run('runSync of a command that does not exist does not throw: exit code -1, empty output', 0.6, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  let d = null;
  try { d = M.runSync({ command: 'zz-no-such-command-' + process.pid, args: [] }); } catch (e) { return false; }
  return (d.exitCode === -1 && d.stdout === '' && d.stderr === '' && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('runSync with encoding buffer answers Buffers', 0.6, function () {
  if (!M || typeof M.runSync !== 'function') return false;
  const d = once('process.stdout.write(Buffer.from([0, 255]))', { encoding: 'buffer' });
  return (Buffer.isBuffer(d.stdout) && Buffer.isBuffer(d.stderr) && d.stdout.length === 2 && d.stdout[0] === 0 && d.stdout[1] === 255) || false;
}, test.limit.quick);
test.run('run with detached true starts the program detached and hidden, its input and output closed; without it, hidden too', 0.8, function () {
  if (!M) return false;
  const cp = require('child_process');
  const real = cp.spawn;
  const seen = [];
  cp.spawn = function (command, args, opts) { seen.push(opts || {}); return real.apply(cp, arguments); };
  let a = null, b = null;
  try { a = start('setInterval(function () {}, 1000)', { detached: true }); b = start('0'); } finally { cp.spawn = real; }
  a.kill();
  const d = seen[0] || {}, n = seen[1] || {};
  return (seen.length === 2 && d.detached === true && d.windowsHide === true && d.stdio === 'ignore' && n.detached === false && n.windowsHide === true) || false;
}, test.limit.quick);
test.run('kill ends a detached program: ended cancelled, and the program is gone', 0.8, async function () {
  if (!M) return false;
  const h = start('setInterval(function () {}, 1000)', { detached: true });
  const up = alive(h.pid);
  h.kill();
  const d = await h.done;
  return (up && d.ended === 'cancelled' && (await gone(h.pid, 2000))) || false;
}, test.limit.quick);
const later = function (code, more) { return M.runAsync(Object.assign({ command: NODE, args: ['-e', code], limitMs: 10000 }, more || {})); };
test.run('runAsync answers a promise of what runSync answers: the exit code, its output, its errors, ended exit', 0.4, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  const p = later('process.stdout.write("out"); process.stderr.write("err"); process.exit(3)');
  if (!p || typeof p.then !== 'function') return false;
  const d = await p;
  return (d.exitCode === 3 && d.stdout === 'out' && d.stderr === 'err' && d.ended === 'exit' && typeof d.ms === 'number') || false;
}, test.limit.quick);
test.run('runAsync keeps the event loop free: a timer ticks while the program runs', 0.6, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  let ticks = 0;
  const t = setInterval(function () { ticks++; }, 20);
  const d = await later('const until = Date.now() + 400; while (Date.now() < until) {}');
  clearInterval(t);
  return (d.exitCode === 0 && ticks >= 5) || false;
}, test.limit.quick);
test.run('runAsync hands input to the program, and cwd and env reach it', 0.4, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jobrunasync-'));
  const d = await later('let t = ""; process.stdin.on("data", function (c) { t += c; }); process.stdin.on("end", function () { console.log(t); console.log(process.cwd()); console.log(process.env.ZZ_JOB_RUN); })', { input: 'given in', cwd: dir, env: Object.assign({}, process.env, { ZZ_JOB_RUN: 'given' }) });
  const lines = String(d.stdout).split('\n');
  const same = !!lines[1] && fs.realpathSync(lines[1]) === fs.realpathSync(dir);
  fs.rmSync(dir, { recursive: true, force: true });
  return (lines[0] === 'given in' && same && lines[2] === 'given') || false;
}, test.limit.quick);
test.run('runAsync with limitMs ends a program that runs longer, its tree with it: ended limit, exit code -1', 0.6, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  const began = Date.now();
  const d = await later('console.log(process.pid); setInterval(function () {}, 1000)', { limitMs: 300 });
  return (d.ended === 'limit' && d.exitCode === -1 && Date.now() - began < 1300 && (await gone(Number(String(d.stdout).trim()), 2000))) || false;
}, test.limit.quick);
test.run('runAsync of a command that does not exist does not reject: exit code -1, empty output', 0.6, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  let d = null;
  try { d = await M.runAsync({ command: 'zz-no-such-command-' + process.pid, args: [] }); } catch (e) { return false; }
  return (d.exitCode === -1 && d.stdout === '' && d.stderr === '' && d.ended === 'exit') || false;
}, test.limit.quick);
test.run('runAsync with encoding buffer answers Buffers', 0.6, async function () {
  if (!M || typeof M.runAsync !== 'function') return false;
  const d = await later('process.stdout.write(Buffer.from([0, 255]))', { encoding: 'buffer' });
  return (Buffer.isBuffer(d.stdout) && Buffer.isBuffer(d.stderr) && d.stdout.length === 2 && d.stdout[0] === 0 && d.stdout[1] === 255) || false;
}, test.limit.quick);
test.run('output answers what the program wrote on its output, for a program that ends well', 0.4, function () {
  if (!M || typeof M.output !== 'function') return false;
  let got = null;
  try { got = M.output({ command: NODE, args: ['-e', 'process.stdout.write("out"); process.stderr.write("err")'] }); } catch (e) { return false; }
  return got === 'out' || false;
}, test.limit.quick);
test.run('output throws for a program that fails, past its limit or not there: its exit code, output and errors on the error', 0.6, function () {
  if (!M || typeof M.output !== 'function') return false;
  const thrown = function (o) { try { M.output(o); return null; } catch (e) { return e; } };
  const failed = thrown({ command: NODE, args: ['-e', 'process.stdout.write("half"); process.stderr.write("why"); process.exit(2)'] });
  const late = thrown({ command: NODE, args: ['-e', 'setInterval(function () {}, 1000)'], limitMs: 300 });
  const none = thrown({ command: 'zz-no-such-command-' + process.pid, args: [] });
  return (!!failed && failed.exitCode === 2 && failed.stdout === 'half' && failed.stderr === 'why' && /why/.test(failed.message) && !!late && late.exitCode === -1 && !!none && none.exitCode === -1) || false;
}, test.limit.quick);
const pidsDir = function (name) { return spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit/job/run/test/script/' + name); };
const settle = async function (fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await new Promise(function (r) { setTimeout(r, 50); }); } return fn(); };
test.run('handed a folder in SPIRIT_RUN_PIDS, run leaves there the number of the program it started, and so does a run inside it, for a program that outlives its parent', 0.8, async function () {
  if (!M) return false;
  const dir = pidsDir('pids');
  const grand = 'require(' + JSON.stringify(path.join(spirit.runRoot, 'spirit', 'job', 'run', 'script.js')) + ').run({ command: process.execPath, args: ["-e", "setTimeout(function () {}, 1500)"], detached: true });';
  const h = M.run({ command: NODE, args: ['-e', grand], env: Object.assign({}, process.env, { SPIRIT_RUN_PIDS: dir }), limitMs: 10000 });
  await h.done;
  const two = await settle(function () { return fs.readdirSync(dir).length === 2; }, 5000);
  const left = fs.readdirSync(dir);
  left.forEach(function (n) { if (Number(n)) M.endTree(Number(n)); });
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  return (two && left.indexOf(String(h.pid)) !== -1 && left.every(function (n) { return /^\d+$/.test(n); })) || false;
}, test.limit.slow, { why: 'it starts a program that starts another and ends' });
test.run('runAsync leaves the number of its program in SPIRIT_RUN_PIDS too', 0.6, async function () {
  if (!M) return false;
  const dir = pidsDir('async');
  const env = Object.assign({}, process.env, { SPIRIT_RUN_PIDS: dir });
  const d = await M.runAsync({ command: NODE, args: ['-e', 'process.stdout.write(String(process.pid))'], env: env, limitMs: 10000 });
  const noted = fs.readdirSync(dir);
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  return (d.exitCode === 0 && noted.length === 1 && noted[0] === d.stdout) || false;
}, test.limit.quick);
test.run('run, runAsync and runSync each write the command line of the program they start into its file in SPIRIT_RUN_PIDS', 0.6, async function () {
  if (!M) return false;
  const dir = pidsDir('lines');
  const env = Object.assign({}, process.env, { SPIRIT_RUN_PIDS: dir });
  const args = ['-e', '', 'spirit/server/script.js', '--relay'];
  await M.run({ command: NODE, args: args, env: env, limitMs: 10000 }).done;
  await M.runAsync({ command: NODE, args: args, env: env, limitMs: 10000 });
  M.runSync({ command: NODE, args: args, env: env, limitMs: 10000 });
  const lines = fs.readdirSync(dir).map(function (n) { return fs.readFileSync(path.join(dir, n), 'utf8'); });
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  const want = JSON.stringify([String(NODE)].concat(args));
  return (lines.length === 3 && lines.every(function (l) { return l === want; })) || false;
}, test.limit.quick);
