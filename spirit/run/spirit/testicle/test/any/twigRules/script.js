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
  const OWN = 'spirit/testicle/test/any/twigRules/';
  const TWIG = new RegExp('-(?:' + 'child' + '|' + 'sibling' + ')-');
  function walk(dir, visit) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const at = path.join(dir, d.name);
      if (d.isDirectory()) { if (SKIP.indexOf(d.name) === -1) walk(at, visit); return; }
      visit(at, path.relative(tools.run, at).split(path.sep).join('/'));
    });
  }
  const inTestFolder = function (rel) { return /(^|\/)test\//.test(rel); };
  if (scriptPath) return;
  test.run('no file is a twig general test: none is named -child- or -sibling-, so every general test is a rule module of the product', 0.8, function () {
    let bad = 0;
    walk(tools.run, function (at, rel) { if (inTestFolder(rel) && TWIG.test(path.posix.basename(rel))) bad += 1; });
    return bad === 0 || false;
  }, test.limit.quick);
  test.run('no production script tells a twig general test by its name: none holds -(child|sibling)-, -child- or -sibling-', 0.8, function () {
    let bad = 0;
    walk(tools.run, function (at, rel) {
      if (!/\.js$/.test(rel) || inTestFolder(rel) || rel.indexOf(OWN) !== -1) return;
      let text = '';
      try { text = fs.readFileSync(at, 'utf8'); } catch (e) { return; }
      if (TWIG.test(text) || /\((?:child|sibling)\|(?:child|sibling)\)/.test(text)) bad += 1;
    });
    return bad === 0 || false;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
