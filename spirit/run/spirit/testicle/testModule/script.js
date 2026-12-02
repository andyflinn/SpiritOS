'use strict';

// spirit/run/spirit/testicle/testModule/script.js
// WHICH PRODUCT TESTS TO RUN (goal/G40.6). Andy: "one file in [the run tree's test folder] testModule(path-name.js) can auto execute
// the bast-radius tests for that one file, and then should be easy for desk or deskClient of ... to automate the
// testing of files named in an item...", and "test module must find all /test/files.js in the run tree."
//
// testsFor(path, { root }) -> [{ test, file? }], every path relative to root (spirit/run/ by default), '/'-separated.
//   - With no path: every test file in any test/ folder of the tree, and each general test once per file it judges.
//   - With a module's path: that file's blast radius. Its own test (./test/<name>.js, its one test file: goal/G45.1,
//     TEST_SYSTEM.md "one test file per script"; no ./test/<name>-<what>.js is read), every test under ./<name>/ (its
//     components), and the own tests of the modules on its line upward; never a sibling branch. Andy: "re-test all test
//     in ./file/ child-scopes and ../ and ../../ and ../../../ but NOT ../othername/...".
//   - A general test, ./test/<x>-child-<t>.js or ./test/<x>-sibling-<t>.js beside ./<x>.js, is one entry per file it
//     judges, that file in `file`: -child- judges ./<x>.js and ./<x>/ and below, -sibling- ./ and below. It judges every
//     module in its reach, with its own test or without (goal/G47.1; Andy: "all general test will auto-opt in ANY
//     applicable file."), and on a blast radius only the changed file and the files below it.
// It names tests and runs none: testicle runs each entry as its own suite, a general one with its file
// as the argument. Run from the command line it prints one entry a line, "<test>" or "<test> <file>".

const S = require('../../script.js');
const fs = require('fs');
const path = require('path');

const RUN = path.join(__dirname, '..', '..', '..');
// Never walked: node state, git, and the vendored folders, the libraries we carry but did not write (fileSystem.js's
// one list, goal/G43.25).
const SKIP = ['state', 'app-state', '.git'];
const VENDORED_FOLDERS = S.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
// THE TOOLS OF THE TEST SYSTEM (goal/G43.32, Q2; goal/G49.27, Andy: "each tool is spirit/testicle/<name>/script.js, its test
// beside it"): tools, not tests, and no module either; their own tests stand at spirit/testicle/<name>/test/script.js.
const TOOLS = ['spirit/testicle/testReport/script.js', 'spirit/testicle/testModule/script.js', 'spirit/testicle/headLessChrome/script.js'];
// THE SPECIAL GENERAL TESTS (goal/G47.1, box v94, 1: "spirit/testicle/scriptClassify/script.js is a \"special\" general test under its
// own name, with its suite row, always automatically executed by the server"): testicle's server runs them itself, so they
// are no test listed here, and they are named after no module.
const SPECIAL = ['spirit/testicle/scriptClassify/script.js'];

function posix(p) { return String(p).split(path.sep).join('/'); }

// Every .js under root: the test files (in a folder named test) and the modules (anywhere else).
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
      if (path.basename(dir) === 'test') tests.push(rel); else modules.push(rel);
    }
  }(root));
  return { tests: tests.sort(), modules: modules.sort() };
}

function dirOf(p) { const i = p.lastIndexOf('/'); return i === -1 ? '' : p.slice(0, i); }
function join(dir, name) { return dir ? dir + '/' + name : name; }
// A module's own test: ./test/<name>.js beside it.
function ownTest(m) { return join(join(dirOf(m), 'test'), path.posix.basename(m)); }

// THE BRANCHES, RECOGNIZED BY THEIR FOLDER (goal/G43.32; Andy: "app-branches are easily identified using the patterns:
// spirit/app/<name>/<name>.js, spirit/app/<name>/<name>.json", "and system branches by: spirit.<name>.api.js &&
// spirit.<name>.data.js", and of the test that judges them, "branch test only needs to associate a failure with either
// spirit/<name>/ or spirit/app/<name>/"): a system branch is spirit/<name>/ holding script.js and client/script.js, an app branch
// spirit/app/<name>/ holding its manifest.json (goal/G49.38). -> [{ dir, name, kind: 'system' | 'app' }], by dir.
// The manifest alone since goal/G43.32 (rule 2: "a manifest called run://spirit/app/[name]/[name].json must exists for
// sub-folders"; rule 4 left an app with a face and no server no <name>.js).
function branchesOf(root) {
  const at = root || RUN;
  const out = [];
  // Each folder found by the walk, by its path, and the files right in it by name (goal/G49.27: no branch path made from a word).
  const entries = function (rel) { try { return fs.readdirSync(path.join(at, rel), { withFileTypes: true }); } catch (e) { return []; } };
  const dirs = function (rel) { return entries(rel).filter(function (d) { return d.isDirectory() && SKIP.indexOf(d.name) === -1 && d.name !== 'test'; }).map(function (d) { return rel + '/' + d.name; }); };
  const files = function (rel) { return entries(rel).filter(function (d) { return d.isFile(); }).map(function (d) { return d.name; }); };
  // A BRANCH BY ITS script.js AND client/script.js, AN APP BY ITS manifest.json (goal/G49.38: the old api.js and data.js, and the old
  // <name>.json, are read no more).
  // Its parts as the spirit object names them in one place (spirit.isBranchPath; fullPathRules: no script.js joined on here).
  dirs('spirit').forEach(function (dir) { if (S.isBranchPath(dir, function (q) { return fs.existsSync(path.join(at, q)); })) out.push({ dir: dir, name: path.posix.basename(dir), kind: 'system' }); });
  dirs('spirit/app').forEach(function (dir) { const n = path.posix.basename(dir); if (files(dir).indexOf('manifest.json') !== -1) out.push({ dir: dir, name: n, kind: 'app' }); });
  return out.sort(function (x, y) { return x.dir < y.dir ? -1 : 1; });
}
function under(p, dir) { return dir === '' || p.indexOf(dir + '/') === 0; }

// A general test's reach, or null when it is a plain test: the folder holding its test folder, the module it is named
// after, beside the test folder, and the files it judges. The spirit-* general tests stand in spirit/test/ beside
// spirit/script.js (goal/G43.32, box point 5: they "judge the same modules as today"): -sibling- judges spirit/ and
// below; -child- of a module that is its folder's namesake, as spirit/script.js is, judges that folder too, so it
// still judges spirit/script.js and spirit/ below.
function generalOf(t, has, modules) {
  const m = /^(.*?)-(child|sibling)-[^/]+\.js$/.exec(path.posix.basename(t));
  if (!m) return null;
  const folder = dirOf(dirOf(t));
  let module = join(folder, m[1] + '.js');
  // A -CHILD- TEST ALSO COUNTS BESIDE A FOLDER ./<name>/ HOLDING script.js (goal/G49.5, box v5; Andy: "why would general tests
  // move?", "b."): after the script.js move, ./<name>.js is ./<name>/script.js, and the general test stays where it stands.
  // Found among the modules by its folder and its name (goal/G49.27: no script.js path made from pieces).
  const inFolder = (modules || []).filter(function (f) { return dirOf(f) === join(folder, m[1]) && path.posix.basename(f) === 'script.js'; })[0];
  if (!has(module) && m[2] === 'child' && inFolder) module = inFolder;
  if (!has(module)) return null;
  const own = path.posix.basename(folder) === m[1] ? folder : join(folder, m[1]);
  const judges = m[2] === 'child'
    ? function (f) { return f === module || under(f, own); }
    : function (f) { return under(f, folder); };
  return { judges: judges };
}

// THE RUNNERS OF THE RESOURCES (goal/G49.27, step 3; the box: "one runner per resource"): spirit/testicle/run/<resource>/script.js,
// each a general test judging every module (its modules' appliesTo says which of them each judges), one entry per module.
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

  // The files general tests may judge, and the plain tests to run.
  let judged;
  if (!target) {
    judged = tree.modules;
    tree.tests.forEach(function (t) { if (!generalOf(t, has, tree.modules)) add(t); });
  } else {
    // A SCRIPT IN A FOLDER OF ITS OWN (goal/G49.5: ./<name>.js became ./<name>/script.js; goal/G49.41, Andy's Windows testicle killing
    // the search test every minute): its components are the folder it stands in, not a folder named script beside it, and the
    // modules above it are each folder's script.js, so a change to the search element reaches every search under it, each its
    // own entry, and a search row's change runs its parents' own tests. A file of the old shape keeps the old reach.
    const inFolder = path.posix.basename(target) === 'script.js';
    const below = inFolder ? dirOf(target) : join(dirOf(target), path.posix.basename(target, '.js'));
    judged = tree.modules.filter(function (m) { return m === target || under(m, below); });
    if (isTest[ownTest(target)]) add(ownTest(target));
    tree.tests.forEach(function (t) { if (under(t, below) && !generalOf(t, has, tree.modules)) add(t); });
    // The line upward: each folder above the file is a module's components; that module's own test runs, the module its
    // folder's script.js, or <folder>.js beside it.
    let dir = inFolder ? dirOf(below) : dirOf(target);
    while (dir) {
      [join(dir, 'script.js'), join(dirOf(dir), path.posix.basename(dir) + '.js')].forEach(function (parent) { if (isTest[ownTest(parent)]) add(ownTest(parent)); });
      dir = dirOf(dir);
    }
  }
  tree.tests.forEach(function (t) {
    const g = generalOf(t, has, tree.modules);
    if (!g) return;
    // The branch rules judge a script's branch from the script itself since goal/G47.1, box v94, 2 (their module,
    // spirit/testicle/test/any/branchRules/script.js): every general test is one entry per module, none per branch folder.
    judged.filter(g.judges).forEach(function (m) { add(t, m); });
  });
  tree.modules.filter(isRunner).forEach(function (r) { judged.forEach(function (m) { add(r, m); }); });
  return out;
}

module.exports = { testsFor: testsFor, branchesOf: branchesOf, isRunner: isRunner, TOOLS: TOOLS, SPECIAL: SPECIAL };

if (require.main === module) {
  testsFor(process.argv[2] || '').forEach(function (t) { console.log(t.file ? t.test + ' ' + t.file : t.test); });
}
