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
  r.start = async function () {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    const launch = 'const k = require(' + JSON.stringify(path.join(n.run, JOB_RUN)) + ').run({ command: process.execPath, args: ["spirit/server/script.js", "--port", ' + JSON.stringify(String(n.port)) + '], cwd: process.cwd(), detached: true }); process.stdout.write(String(k.pid), function () { process.exit(0); });';
    const pid = Number((await jobRun.runAsync({ command: process.execPath, args: ['-e', launch], cwd: n.run, env: env, limitMs: 30000 })).stdout.trim()) || 0;
    if (pid) LAB.noteNode(name, pid);
    n.up = !!(await H.until(answers, 60000));
    if (n.up) await post('spirit.debug', { debug: { on: true } });
    return n.up;
  };
  r.restart = async function () { await r.stop(); return r.start(); };
  return r;
}

module.exports = { restarter: restarter };
