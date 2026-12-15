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
  const OWN = ['spirit/testicle/labNodes/', 'spirit/app/testicle/lab/', 'spirit/testicle/test/any/labNodeRules/'];
  const A = 'la' + 'b';
  const B = 'no' + 'de';
  const NAMES = new RegExp('[\'"]' + A + '[\'"]\\s*,\\s*[\'"]' + B + '[\'"]|' + A + '[/\\\\]' + B + '(?![A-Za-z])');
  function named() {
    const out = [];
    (function walk(dir) {
      let names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const at = path.join(dir, d.name);
        if (d.isDirectory()) { if (SKIP.indexOf(d.name) === -1) walk(at); return; }
        if (!/\.js$/.test(d.name)) return;
        const rel = path.relative(tools.run, at).split(path.sep).join('/');
        if (OWN.some(function (o) { return rel.indexOf(o) !== -1; })) return;
        let text = '';
        try { text = fs.readFileSync(at, 'utf8'); } catch (e) { return; }
        if (NAMES.test(text)) out.push(rel);
      });
    })(tools.run);
    return out;
  }
  if (scriptPath) return;
  test.run('no script outside the lab module names the lab node folders', 0.8, function () {
    return named().length === 0 || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
