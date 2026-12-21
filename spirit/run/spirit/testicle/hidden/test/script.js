'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/hidden/script.js');
const path = require('path');

const seen = function (withArgs) { const got = []; const f = H.hidden(function () { got.push(Array.prototype.slice.call(arguments)); }, withArgs); return { f: f, got: got }; };

test.run('a spawn with arguments and options gets windowsHide added, its own options kept', 0.6, function () {
  const s = seen(true);
  s.f('node', ['a'], { cwd: 'x' });
  const o = s.got[0][2];
  return (o.windowsHide === true && o.cwd === 'x' && Array.isArray(s.got[0][1])) || false;
}, test.limit.quick);
test.run('a spawn with no options gets an options object with windowsHide', 0.6, function () {
  const s = seen(true);
  s.f('node', ['a']);
  s.f('node');
  return (s.got[0][2].windowsHide === true && s.got[1][1].windowsHide === true) || false;
}, test.limit.quick);
test.run('an exec with a callback and no options gets the options before the callback', 0.6, function () {
  const s = seen(false);
  const cb = function () {};
  s.f('dir', cb);
  return (s.got[0][1].windowsHide === true && s.got[0][2] === cb) || false;
}, test.limit.quick);
test.run('a windowsHide set to false by its caller is left as it is', 0.4, function () {
  const s = seen(true);
  s.f('node', [], { windowsHide: false });
  return s.got[0][2].windowsHide === false || false;
}, test.limit.quick);
test.run('preloaded with --require, it hides what a script takes out of child_process before anything else loads', 0.6, function () {
  const code = "const { spawn } = require('child_process'); process.stdout.write(String(spawn.__hidden === true));";
  const r = jobRun.runSync({ command: process.execPath, args: ['--require=' + path.join(spirit.runRoot, 'spirit/testicle/hidden/script.js'), '-e', code] });
  return String(r.stdout).trim() === 'true' || false;
}, test.limit.slow, { why: 'it runs a child process with the module preloaded' });

test.run('handed a folder for process numbers, a process leaves its own there, and so does one whose parent has ended', 0.8, async function () {
  const fs = require('fs');
  const dir = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder('spirit/testicle/hidden/test/script/pids');
  const grand = "require('child_process').spawn(process.execPath, ['-e', ''], { detached: true, stdio: 'ignore' }).unref();";
  const env = Object.assign({}, process.env, { SPIRIT_RUN_PIDS: dir, NODE_OPTIONS: '--require=' + path.join(spirit.runRoot, 'spirit/testicle/hidden/script.js') });
  const r = jobRun.runSync({ command: process.execPath, args: ['-e', grand], env: env });
  const until = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').until;
  const two = await until(function () { return Promise.resolve(fs.readdirSync(dir).length === 2); }, 8000);
  const left = fs.readdirSync(dir);
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  return (!!two && left.indexOf(String(r.pid)) !== -1 && left.every(function (n) { return /^\d+$/.test(n); })) || false;
}, test.limit.slow, { why: 'it starts a process that starts another and ends' });
