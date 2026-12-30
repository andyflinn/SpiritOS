'use strict';

const L = 'La' + 'b';
const FORBIDDEN = [
  'with' + L + 'Lock',
  'labs' + 'Held',
  'MAX_' + L.toUpperCase() + '_NODES',
  '.lab' + '.lock',
  'lab' + '.hand',
  'lab' + '.give',
];

function appliesTo(scriptPath) {
  return /\.js$/.test(String(scriptPath || '')) && !spirit.requireScript('spirit/path/script.js').isSuite(String(scriptPath));
}

function sideBySide(text) {
  const raw = String(text == null ? '' : text);
  return FORBIDDEN.filter(function (w) { return raw.indexOf(w) !== -1; });
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const P = spirit.requireScript('spirit/path/script.js');
  const read = function (rel) { try { return fs.readFileSync(path.join(tools.run, rel), 'utf8'); } catch (e) { return null; } };
  const scripts = function () {
    const out = [];
    (function walk(dir, rel) {
      let names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const r = rel ? rel + '/' + d.name : d.name;
        if (d.isDirectory()) { if (!P.isStateFolder(d.name) && !P.isVendored(r) && r.indexOf(P.STAND_IN) !== 0) walk(path.join(dir, d.name), r); return; }
        if (/\.js$/.test(d.name) && !P.isVendored(r) && !P.isSuite(r)) out.push(r);
      });
    }(path.join(tools.run, 'spirit'), 'spirit'));
    return out;
  };
  const files = function () {
    if (!scriptPath) { const all = scripts(); return all.length ? all : null; }
    const rel = String(scriptPath);
    return read(rel) === null ? null : [rel];
  };
  test.over('no product script keeps a lab lock, a lab-held flag, a pool limit or a hand-out of lab nodes: one test runs at a time and publishdata never beside one, so nothing runs side by side', 0.9, files, function (rel) {
    const text = read(rel);
    return text !== null && sideBySide(text).length === 0;
  });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, sideBySide: sideBySide, FORBIDDEN: FORBIDDEN };
