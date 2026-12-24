'use strict';

const path = require('path');
const JOB_RUN = 'spirit/job/run/script.js';
const jobRun = spirit.requireScript(JOB_RUN);
const LAB = spirit.requireScript('spirit/testicle/labNodes/script.js');
const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');

function restarter(n) {
  const name = path.basename(String(n.root || ''));
  const post = function (call, args) { return H.labCall(n.port, call, args); };
  const answers = function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); };
  const r = {};
  r.stop = async function () {
    LAB.stopNode(name);
    n.up = false;
    return !!(await H.until(function () { return answers().then(function (a) { return !a; }); }, 10000));
  };
  const cleanEnv = function () {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    return env;
  };
  const server = 'require(' + JSON.stringify(path.join(n.run, JOB_RUN)) + ').run({ command: process.execPath, args: ["spirit/server/script.js", "--port", ' + JSON.stringify(String(n.port)) + '], cwd: process.cwd(), detached: true })';
  const backUp = async function () {
    n.up = !!(await H.until(answers, 60000));
    if (n.up) await post('spirit.debug', { debug: { on: true } });
    return n.up;
  };
  r.start = async function () {
    const launch = 'const k = ' + server + '; process.stdout.write(String(k.pid), function () { process.exit(0); });';
    const pid = Number((await jobRun.runAsync({ command: process.execPath, args: ['-e', launch], cwd: n.run, env: cleanEnv(), limitMs: 30000 })).stdout.trim()) || 0;
    if (pid) LAB.noteNode(name, pid);
    return backUp();
  };
  r.restart = async function () {
    const pidFile = path.join(LAB.NODES, name + '.pid');
    const waiter = 'const fs = require("fs"), net = require("net"); const pidFile = ' + JSON.stringify(pidFile) + '; const at = Date.now() + 60000;' +
      ' const once = function () { if (Date.now() > at) return process.exit(0); if (fs.existsSync(pidFile)) return setTimeout(once, 50);' +
      ' const s = net.connect(' + Number(n.port) + ', "127.0.0.1"); s.on("connect", function () { s.destroy(); setTimeout(once, 50); });' +
      ' s.on("error", function () { const k = ' + server + '; fs.writeFileSync(pidFile, String(k.pid)); process.exit(0); }); }; once();';
    const launch = 'const k = require(' + JSON.stringify(path.join(n.run, JOB_RUN)) + ').run({ command: process.execPath, args: ["-e", ' + JSON.stringify(waiter) + '], cwd: process.cwd(), detached: true }); process.stdout.write(String(k.pid), function () { process.exit(0); });';
    if (!Number((await jobRun.runAsync({ command: process.execPath, args: ['-e', launch], cwd: n.run, env: cleanEnv(), limitMs: 30000 })).stdout.trim())) return false;
    LAB.stopNode(name);
    n.up = false;
    return backUp();
  };
  return r;
}

module.exports = { restarter: restarter };
