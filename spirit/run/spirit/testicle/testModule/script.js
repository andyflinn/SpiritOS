'use strict';


const S = require('../../script.js');
const fs = require('fs');
const path = require('path');

const RUN = path.join(__dirname, '..', '..', '..');
const SKIP = ['state', 'app-state', '.git'];
const VENDORED_FOLDERS = S.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const KIND = S.requireScript('spirit/type/string/file/script/testicle/script.js');
const TOOLS = ['spirit/testicle/testReport/script.js', 'spirit/testicle/testModule/script.js', 'spirit/testicle/headLessChrome/script.js'];
const SPECIAL = ['spirit/testicle/scriptClassify/script.js'];

function posix(p) { return String(p).split(path.sep).join('/'); }

function walk(root) {
  const tests = [];
  const modules = [];
  (function into(dir) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const d of names) {
      const full = path.join(dir, d.name);
      if (SKIP.indexOf(d.name) !== -1 || VENDORED_FOLDERS.holds(full)) continue;
      if (d.isDirectory()) { into(full); continue; }
      if (!d.isFile() || !/\.js$/.test(d.name)) continue;
      const rel = posix(path.relative(root, full));
      if (TOOLS.indexOf(rel) !== -1 || SPECIAL.indexOf(rel) !== -1) continue;
      if (KIND.ownTest(rel)) tests.push(rel); else modules.push(rel);
    }
  }(root));
  return { tests: tests.sort(), modules: modules.sort() };
}

function dirOf(p) { const i = p.lastIndexOf('/'); return i === -1 ? '' : p.slice(0, i); }
function join(dir, name) { return dir ? dir + '/' + name : name; }
function ownTest(m) { return join(join(dirOf(m), 'test'), path.posix.basename(m)); }

function branchesOf(root) {
  const at = root || RUN;
  const out = [];
  const entries = function (rel) { try { return fs.readdirSync(path.join(at, rel), { withFileTypes: true }); } catch (e) { return []; } };
  const dirs = function (rel) { return entries(rel).filter(function (d) { return d.isDirectory() && SKIP.indexOf(d.name) === -1 && d.name !== 'test'; }).map(function (d) { return rel + '/' + d.name; }); };
  const files = function (rel) { return entries(rel).filter(function (d) { return d.isFile(); }).map(function (d) { return d.name; }); };
  dirs('spirit').forEach(function (dir) { if (S.isBranchPath(dir, function (q) { return fs.existsSync(path.join(at, q)); })) out.push({ dir: dir, name: path.posix.basename(dir), kind: 'system' }); });
  dirs('spirit/app').forEach(function (dir) { const n = path.posix.basename(dir); if (files(dir).indexOf('manifest.json') !== -1) out.push({ dir: dir, name: n, kind: 'app' }); });
  return out.sort(function (x, y) { return x.dir < y.dir ? -1 : 1; });
}
function under(p, dir) { return dir === '' || p.indexOf(dir + '/') === 0; }

function generalOf(t, has, modules) {
  const m = /^(.*?)-(child|sibling)-[^/]+\.js$/.exec(path.posix.basename(t));
  if (!m) return null;
  const folder = dirOf(dirOf(t));
  let module = join(folder, m[1] + '.js');
  const inFolder = (modules || []).filter(function (f) { return dirOf(f) === join(folder, m[1]) && path.posix.basename(f) === 'script.js'; })[0];
  if (!has(module) && m[2] === 'child' && inFolder) module = inFolder;
  if (!has(module)) return null;
  const own = path.posix.basename(folder) === m[1] ? folder : join(folder, m[1]);
  const judges = m[2] === 'child'
    ? function (f) { return f === module || under(f, own); }
    : function (f) { return under(f, folder); };
  return { judges: judges };
}

const RUNNER = /^spirit\/testicle\/run\/[^/]+\/script\.js$/;
function isRunner(rel) { return RUNNER.test(String(rel)); }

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
    tree.tests.forEach(function (t) { if (!generalOf(t, has, tree.modules)) add(t); });
  } else {
    const inFolder = path.posix.basename(target) === 'script.js';
    const below = inFolder ? dirOf(target) : join(dirOf(target), path.posix.basename(target, '.js'));
    judged = tree.modules.filter(function (m) { return m === target || under(m, below); });
    if (isTest[ownTest(target)]) add(ownTest(target));
    tree.tests.forEach(function (t) { if (under(t, below) && !generalOf(t, has, tree.modules)) add(t); });
    let dir = inFolder ? dirOf(below) : dirOf(target);
    while (dir) {
      [join(dir, 'script.js'), join(dirOf(dir), path.posix.basename(dir) + '.js')].forEach(function (parent) { if (isTest[ownTest(parent)]) add(ownTest(parent)); });
      dir = dirOf(dir);
    }
  }
  tree.tests.forEach(function (t) {
    const g = generalOf(t, has, tree.modules);
    if (!g) return;
    judged.filter(g.judges).forEach(function (m) { add(t, m); });
  });
  tree.modules.filter(isRunner).forEach(function (r) { judged.forEach(function (m) { add(r, m); }); });
  return out;
}

module.exports = { testsFor: testsFor, branchesOf: branchesOf, isRunner: isRunner, TOOLS: TOOLS, SPECIAL: SPECIAL };

if (require.main === module) {
  testsFor(process.argv[2] || '').forEach(function (t) { console.log(t.file ? t.test + ' ' + t.file : t.test); });
}
