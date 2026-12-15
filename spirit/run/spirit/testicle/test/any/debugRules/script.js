'use strict';
require('../../../../script.js');

function appliesTo(scriptPath) {
  return false;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const SKIP = ['state', 'app-state', '.git', 'lab'];
  const OWN = 'spirit/testicle/test/any/debugRules/';
  const NAMES = new RegExp('spirit/' + 'DEBUG|/' + 'DEBUG/');
  function walk(dir, visit) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const at = path.join(dir, d.name);
      if (d.isDirectory()) { if (SKIP.indexOf(d.name) === -1) walk(at, visit); return; }
      visit(at, path.relative(tools.run, at).split(path.sep).join('/'));
    });
  }
  if (scriptPath) return;
  test.run('spirit/DEBUG is gone: no tracked file stands under it', 0.8, function () {
    let held = 0;
    walk(path.join(tools.run, 'spirit', 'DEBUG'), function () { held += 1; });
    return held === 0 || false;
  }, test.limit.quick);
  test.run('no script or page names spirit/DEBUG or fetches from its /DEBUG/ route', 0.8, function () {
    let bad = 0;
    walk(tools.run, function (at, rel) {
      if (!/\.(js|html)$/.test(rel) || rel.indexOf(OWN) !== -1) return;
      let text = '';
      try { text = fs.readFileSync(at, 'utf8'); } catch (e) { return; }
      if (NAMES.test(text)) bad += 1;
    });
    return bad === 0 || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
