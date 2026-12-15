'use strict';
const spirit = require('../../../../script.js');

const JOB = spirit.requireScript('spirit/job/run/script.js');

function start(options) {
  const o = options || {};
  const suite = String(o.suite || '');
  return JOB.run({ job: 'spirit.app.testicle.job.run', command: process.execPath, args: [suite].concat((o.args || []).map(String)), cwd: o.cwd, env: o.env, limitMs: o.limitMs, watch: {} });
}

module.exports = { start };
