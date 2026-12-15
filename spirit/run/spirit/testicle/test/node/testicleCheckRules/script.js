'use strict';
require('../../../../script.js');

const SCOPE = /^spirit\/app\/testicle\/(?!test\/|temp\/).+\.js$/;

function appliesTo(scriptPath) {
  return SCOPE.test(String(scriptPath || ''));
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const { execFileSync } = require('child_process');
  const rel = String(scriptPath || '');
  if (!rel) return;
  test.run('node reads it as a script: node --check passes', 0.2, function () {
    try { execFileSync(process.execPath, ['--check', path.join(tools.run, rel)], { stdio: 'ignore' }); return true; } catch (e) { return false; }
  }, test.limit.quick);
  test.run('its first plain require is the spirit object, spirit/script.js', 0.2, function () {
    try {
      const m = /(^|[^.\w])require(?:Script)?\(\s*['"]([^'"]+)['"]/m.exec(fs.readFileSync(path.join(tools.run, rel), 'utf8'));
      return !m || path.resolve(path.dirname(path.join(tools.run, rel)), m[2]) === path.join(tools.run, 'spirit', 'script.js') || m[2] === 'spirit/script.js' || false;
    } catch (e) { return false; }
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
