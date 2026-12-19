'use strict';

const JOB = spirit.requireScript('spirit/job/run/script.js');

function start(options) {
  const o = options || {};
  return JOB.run({ job: 'spirit.app.testicle.job.classify', command: process.execPath, args: spirit.requireScript('spirit/path/script.js').startArgs(String(o.classifier || ''), o.scripts), cwd: o.cwd, env: o.env, limitMs: o.limitMs, watch: {} });
}

module.exports = { start };
