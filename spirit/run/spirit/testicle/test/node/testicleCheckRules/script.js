'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');

const SCOPE = /^spirit\/app\/testicle\/(?!test\/|temp\/).+\.js$/;

function appliesTo(scriptPath) {
  return SCOPE.test(String(scriptPath || ''));
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const path = require('path');
  const { execFileSync } = require('child_process');
  const rel = String(scriptPath || '');
  if (!rel) return;
  test.run('node reads it as a script: node --check passes', 0.2, function () {
    try { jobRun.output({ command: process.execPath, args: ['--check', path.join(tools.run, rel)] }); return true; } catch (e) { return false; }
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
