'use strict';

const OWNER = 'spirit/repo/owner.json';
<<<<<<< Updated upstream
const RECORD = /(^|\/)test\/script\.json$/;

const SELF = 'spirit/testicle/test/any/repoOwnerRules/script.js';

function appliesTo(scriptPath) { return !scriptPath || String(scriptPath) === SELF; }

function tracked(run) {
  try {
    return require('child_process').execFileSync('git', ['ls-files'], { cwd: run, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').map(function (f) { return f.trim(); }).filter(Boolean);
  } catch (e) { return null; }
}

function owned(files) {
  if (!Array.isArray(files)) return false;
  return !files.some(function (f) { return RECORD.test(f); }) || files.indexOf(OWNER) !== -1;
=======

function appliesTo(scriptPath) {
  return !scriptPath;
>>>>>>> Stashed changes
}

function checks(scriptPath, tools) {
  const test = tools.test;
<<<<<<< Updated upstream
  test.run('a committed test/script.json needs spirit/repo/owner.json, the owner\'s key', 0.6, function () {
    return owned(tracked(tools.run)) || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, owned: owned };
=======
  if (scriptPath) return;
  test.run('a committed test/script.json needs spirit/repo/owner.json, the owner\'s key', 0.8, function () {
    let files = [];
    try { files = require('child_process').execFileSync('git', ['ls-files'], { cwd: tools.run, encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { return false; }
    if (!files.some(function (f) { return /(^|\/)test\/script\.json$/.test(f); })) return true;
    return files.indexOf(OWNER) !== -1 || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
>>>>>>> Stashed changes
