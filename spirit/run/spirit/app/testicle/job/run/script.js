'use strict';

const JOB = spirit.requireScript('spirit/job/run/script.js');

function start(options) {
  const o = options || {};
  const suite = String(o.suite || '');
  return JOB.run({ job: 'spirit.app.testicle.job.run', command: process.execPath, args: spirit.requireScript('spirit/path/script.js').startArgs(suite, o.args), cwd: o.cwd, env: o.env, limitMs: o.limitMs, watch: {} });
}

module.exports = { start };
