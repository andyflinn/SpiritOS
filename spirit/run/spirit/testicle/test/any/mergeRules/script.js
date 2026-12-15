'use strict';
require('../../../../script.js');

function appliesTo(scriptPath) {
  return false;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const REPO = path.resolve(tools.run, '..', '..');
  const LINE = '**/test/script.json merge=theirs';
  const SKIP = ['state', 'app-state', '.git', 'lab'];
  function held() {
    let found = false;
    (function walk(dir) {
      if (found) return;
      let names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        if (found) return;
        if (d.isDirectory()) { if (SKIP.indexOf(d.name) === -1) walk(path.join(dir, d.name)); } else if (d.name === 'script.json' && path.basename(dir) === 'test') found = true;
      });
    })(REPO);
    return found;
  }
  if (scriptPath) return;
  test.run('a committed test/script.json is merged by the theirs driver: .gitattributes holds its line', 0.8, function () {
    if (!held()) return true;
    let text = '';
    try { text = fs.readFileSync(path.join(REPO, '.gitattributes'), 'utf8'); } catch (e) { return false; }
    return text.split(/\r?\n/).some(function (l) { return l.trim().replace(/\s+/g, ' ') === LINE; }) || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
