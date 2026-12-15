'use strict';
const spirit = require('../../../../script.js');

const JOB = spirit.requireScript('spirit/job/run/script.js');

function start(options) {
  const o = options || {};
  return JOB.run({ job: 'spirit.app.testicle.job.classify', command: process.execPath, args: [String(o.classifier || '')].concat((o.scripts || []).map(String)), cwd: o.cwd, env: o.env, limitMs: o.limitMs, watch: {} });
}

module.exports = { start };
