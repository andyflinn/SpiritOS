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
  test.run('it is a script on disc', 0.2, function () { try { return fs.statSync(path.join(tools.run, rel)).isFile() || false; } catch (e) { return false; } }, test.limit.quick);
  test.run("'use strict' heads it", 0.2, function () {
    try {
      const s = fs.readFileSync(path.join(tools.run, rel), 'utf8').split(/\r?\n/).filter(function (l) { return l.trim() && !/^\s*\/\//.test(l); })[0] || '';
      return /^\s*['"]use strict['"];?\s*$/.test(s) || false;
    } catch (e) { return false; }
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
