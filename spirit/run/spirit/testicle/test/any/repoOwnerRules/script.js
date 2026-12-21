'use strict';

const OWNER = 'spirit/repo/owner.json';
const RECORD = /(^|\/)test\/script\.json$/;

const SELF = 'spirit/testicle/test/any/repoOwnerRules/script.js';

function appliesTo(scriptPath) { return !scriptPath || String(scriptPath) === SELF; }

function tracked(run) {
  const r = spirit.requireScript('spirit/job/run/script.js').runSync({ command: 'git', args: ['ls-files'], cwd: run });
  if (r.exitCode !== 0) return null;
  return String(r.stdout).split('\n').map(function (f) { return f.trim(); }).filter(Boolean);
}

function owned(files) {
  if (!Array.isArray(files)) return false;
  return !files.some(function (f) { return RECORD.test(f); }) || files.indexOf(OWNER) !== -1;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  test.run('a committed test/script.json needs spirit/repo/owner.json, the owner\'s key', 0.6, function () {
    return owned(tracked(tools.run)) || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, owned: owned };
