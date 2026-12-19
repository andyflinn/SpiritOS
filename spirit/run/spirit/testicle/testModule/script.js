'use strict';


const S = spirit;
const fs = require('fs');
const path = require('path');

const RUN = path.join(__dirname, '..', '..', '..');
const PATH = S.requireScript('spirit/path/script.js');

function posix(p) { return String(p).split(path.sep).join('/'); }

function walk(root) {
  const tests = [];
  const modules = [];
  (function into(dir) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const d of names) {
      const full = path.join(dir, d.name);
      if (PATH.isStateFolder(d.name) || PATH.isVendored(full)) continue;
      if (d.isDirectory()) { into(full); continue; }
      if (!d.isFile() || !/\.js$/.test(d.name)) continue;
      const rel = posix(path.relative(root, full));
      if (PATH.isTool(rel) || PATH.isSpecial(rel)) continue;
      if (PATH.isSuite(rel)) tests.push(rel); else modules.push(rel);
    }
  }(root));
  return { tests: tests.sort(), modules: modules.sort() };
}

function dirOf(p) { const i = p.lastIndexOf('/'); return i === -1 ? '' : p.slice(0, i); }
function join(dir, name) { return dir ? dir + '/' + name : name; }

function branchesOf(root) {
  const at = root || RUN;
  const out = [];
  const entries = function (rel) { try { return fs.readdirSync(path.join(at, rel), { withFileTypes: true }); } catch (e) { return []; } };
  const dirs = function (rel) { return entries(rel).filter(function (d) { return d.isDirectory() && !PATH.isStateFolder(d.name) && !PATH.isUnderTest(d.name + '/'); }).map(function (d) { return rel + '/' + d.name; }); };
  const files = function (rel) { return entries(rel).filter(function (d) { return d.isFile(); }).map(function (d) { return d.name; }); };
  dirs('spirit').forEach(function (dir) { if (S.isBranchPath(dir, function (q) { return fs.existsSync(path.join(at, q)); })) out.push({ dir: dir, name: path.posix.basename(dir), kind: 'system' }); });
  dirs('spirit/app').forEach(function (dir) { const n = path.posix.basename(dir); if (files(dir).indexOf('manifest.json') !== -1) out.push({ dir: dir, name: n, kind: 'app' }); });
  return out.sort(function (x, y) { return x.dir < y.dir ? -1 : 1; });
}
function under(p, dir) { return dir === '' || p.indexOf(dir + '/') === 0; }


function testsFor(file, opts) {
  const root = (opts && opts.root) || RUN;
  const tree = walk(root);
  const isModule = Object.create(null);
  tree.modules.forEach(function (m) { isModule[m] = true; });
  const isTest = Object.create(null);
  tree.tests.forEach(function (t) { isTest[t] = true; });
  const has = function (m) { return !!isModule[m]; };

  let target = '';
  if (file) {
    target = posix(path.isAbsolute(file) ? path.relative(root, file) : file).replace(/^\.\//, '');
    if (!opts || !opts.root) target = target.replace(/^spirit\/run\//, '');
  }

  const out = [];
  const seen = Object.create(null);
  const add = function (test, judged) {
    const key = test + '|' + (judged || '');
    if (seen[key]) return;
    seen[key] = true;
    out.push(judged ? { test: test, file: judged } : { test: test });
  };

  let judged;
  if (!target) {
    judged = tree.modules;
    tree.tests.forEach(function (t) { add(t); });
  } else {
    const inFolder = path.posix.basename(target) === 'script.js';
    const below = inFolder ? dirOf(target) : join(dirOf(target), path.posix.basename(target, '.js'));
    judged = tree.modules.filter(function (m) { return m === target || under(m, below); });
    if (isTest[PATH.ownTestOf(target)]) add(PATH.ownTestOf(target));
    tree.tests.forEach(function (t) { if (under(t, below)) add(t); });
    let dir = inFolder ? dirOf(below) : dirOf(target);
    while (dir) {
      [join(dir, 'script.js'), join(dirOf(dir), path.posix.basename(dir) + '.js')].forEach(function (parent) { if (isTest[PATH.ownTestOf(parent)]) add(PATH.ownTestOf(parent)); });
      dir = dirOf(dir);
    }
  }
  const production = judged.filter(function (m) { return !PATH.isRunner(m); });
  tree.modules.filter(PATH.isRunner).forEach(function (r) {
    const world = r.indexOf(PATH.STAND_IN + '/') === 0 ? PATH.STAND_IN : '';
    production.forEach(function (m) { if (under(m, world)) add(r, m); });
  });
  return out;
}

module.exports = { testsFor: testsFor, branchesOf: branchesOf };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/testModule/script.js')) {
  testsFor(process.argv[2] || '').forEach(function (t) { console.log(t.file ? t.test + ' ' + t.file : t.test); });
}
