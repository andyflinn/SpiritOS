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
  const rel = String(scriptPath || '');
  if (!rel) return;
  test.run('it holds no NUL byte, so a page can load it as text', 0.2, function () { try { return fs.readFileSync(path.join(tools.run, rel)).indexOf(0) === -1 || false; } catch (e) { return false; } }, test.limit.quick);
  test.run('it throws nothing at its top level', 0.2, function () { try { return !/^throw\b/m.test(fs.readFileSync(path.join(tools.run, rel), 'utf8')) || false; } catch (e) { return false; } }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
