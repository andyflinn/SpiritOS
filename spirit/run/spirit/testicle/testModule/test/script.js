'use strict';

// spirit/run/spirit/testicle/testModule/test/script.js
// THE GENERAL RULES JUDGE THE PRODUCT MODULES (goal/G43.23, item 4; spec: ./script.md). The box: "the general rules
// judge no module: testModule.js looks for ./spirit.js."
//
// testsFor() of ../script.js, on this tree as it stands, read only: the general rule tests of spirit/test/
// folder (spirit-<child|sibling>-<general|node|browser>.js, named after spirit.js, which is at spirit/script.js since goal/G43.18) are
// handed a module under spirit/run/spirit/ as the file they judge, on the module's blast radius and on the whole list.

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/testicle/testModule/test/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/testicle/testModule/test'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const { testsFor } = SPIRIT.requireScript('spirit/testicle/testModule/script.js');

// THE RUNNERS OF THE RESOURCES (goal/G49.27, step 3; the box: "one runner per resource"): the general tests of the whole tree
// are spirit/testicle/run/<resource>/script.js, none, node and browser; spirit/test/ holds none any more.
const KINDS = ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/none/script.js'];
const GENERAL = fs.readdirSync(path.join(RUN, 'spirit', 'test')).filter(function (n) { return /-(child|sibling)-/.test(n) && /.js$/.test(n); })
  .map(function (n) { return 'spirit/test/' + n; }).sort();
// The module judged: an opted-in product module under spirit/run/spirit/ (it has its own spirit/test/<name>.js).
const MODULE = 'spirit/peer/door/script.js';
// What testsFor answers, asked once by the test that first needs it.
const W = { radius: null, all: null };
function radius() { return W.radius || (W.radius = testsFor(MODULE)); }
function all() { return W.all || (W.all = testsFor('')); }

// the world
test.run('the three runners are there, and spirit/test/ holds no general test', 0.2, function () {
  return (KINDS.every(function (k) { return fs.existsSync(path.join(RUN, k)); }) && !GENERAL.length) || false;
}, test.limit.quick);
test.run('spirit.js, the module they are named after, is spirit/script.js, and none is at the run root', 0.2, function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'script.js')) && !fs.existsSync(path.join(RUN, 'spirit.js'))) || false;
}, test.limit.quick);
test.run('spirit/peer/door/script.js is a product module with its own test, so it is opted in', 0.2, function () {
  return (fs.existsSync(path.join(RUN, MODULE)) && fs.existsSync(path.join(RUN, 'spirit', 'peer', 'door', 'test', 'script.js'))) || false;
}, test.limit.quick);

// a module's blast radius
test.run('the blast radius of spirit/peer/door/script.js holds its own test', 0.2, function () {
  return radius().some(function (e) { return e.test === 'spirit/peer/door/test/script.js'; }) || false;
}, test.limit.quick);
// Each general rule test written out, so that each check has a plain title of its own.
function onRadius(g) {
  const hit = radius().filter(function (e) { return e.test === g && e.file === MODULE; });
  return hit.length === 1 || false;
}
test.run('spirit/testicle/run/none/script.js judges spirit/peer/door/script.js on its blast radius', 0.2, function () { return onRadius('spirit/testicle/run/none/script.js'); }, test.limit.quick);
test.run('spirit/testicle/run/node/script.js judges spirit/peer/door/script.js on its blast radius', 0.2, function () { return onRadius('spirit/testicle/run/node/script.js'); }, test.limit.quick);
test.run('spirit/testicle/run/browser/script.js judges spirit/peer/door/script.js on its blast radius', 0.2, function () { return onRadius('spirit/testicle/run/browser/script.js'); }, test.limit.quick);

// ONE TEST FILE PER SCRIPT (goal/G45.1; spirit/run/spirit/test/TEST_SYSTEM.md; Andy: "there is ONE FUCKING test file in the
// test folder per script file, and every fucking test that applies to that file must be inserted in the that one file"):
// testsFor reads ./test/<name>.js for a script, and never a ./test/<name>-<what>.js. Judged on a planted tree of its own.
// one test file per script: no <name>-<what>.js is read
const ONE = { zz: null, part: null };
test.run('a script\'s one test file runs with it, and with the scripts below it', 0.2, function () {
  const planted = ownTemp('spirit-onefile-');
  try {
    const put = function (rel, text) { const f = path.join(planted, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text || '\n'); };
    put('spirit/zz.js'); put('spirit/test/zz.js'); put('spirit/test/zz-extra.js'); put('spirit/zz/part.js'); put('spirit/zz/test/part.js'); put('spirit/zz/test/part-more.js');
    ONE.zz = testsFor('spirit/zz.js', { root: planted }).map(function (e) { return e.test; });
    ONE.part = testsFor('spirit/zz/part.js', { root: planted }).map(function (e) { return e.test; });
  } finally { try { fs.rmSync(planted, { recursive: true, force: true }); } catch (e) { /* scratch */ } }
  const zz = ONE.zz; const part = ONE.part;
  return (zz.indexOf('spirit/test/zz.js') !== -1 && part.indexOf('spirit/zz/test/part.js') !== -1 && part.indexOf('spirit/test/zz.js') !== -1) || false;
}, test.limit.quick);
test.run('no test file named after a script with a dash and more is read, on its own script or below it', 0.2, function () {
  if (!ONE.zz || !ONE.part) return false;
  const zz = ONE.zz; const part = ONE.part;
  return (zz.indexOf('spirit/test/zz-extra.js') === -1 && part.indexOf('spirit/test/zz-extra.js') === -1 && part.indexOf('spirit/zz/test/part-more.js') === -1) || false;
}, test.limit.quick);

// THE BLAST RADIUS OF A script.js (goal/G49.41; Andy: "re-test all test in ./file/ child-scopes and ../ and ../../ and ../../../ but
// NOT ../othername/..."; cw's find: since scripts moved into folders, a change to spirit/element/search/script.js named the tests of
// a folder script/ under spirit/element/search/, which is none, and the line upward looked for <folder>.js, so the search test made up for it
// by judging all 12 searches in one run). The components of <folder>/script.js are <folder>/ and below; the scripts above it are
// the script.js of each folder up. Judged on a planted tree of its own.
const FOLD = { top: null, part: null };
test.run('a script.js\'s change reaches the own tests of the scripts in the folders under it', 0.2, function () {
  const planted = ownTemp('spirit-folders-');
  try {
    const put = function (rel) { const f = path.join(planted, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '\n'); };
    ['spirit/script.js', 'spirit/test/script.js', 'spirit/zz/script.js', 'spirit/zz/test/script.js', 'spirit/zz/part/script.js', 'spirit/zz/part/test/script.js',
      'spirit/zzother/script.js', 'spirit/zzother/test/script.js', 'spirit/test/zz-child-zzRules.js'].forEach(put);
    FOLD.top = testsFor('spirit/zz/script.js', { root: planted });
    FOLD.part = testsFor('spirit/zz/part/script.js', { root: planted });
  } finally { try { fs.rmSync(planted, { recursive: true, force: true }); } catch (e) { /* scratch */ } }
  return FOLD.top.some(function (e) { return e.test === 'spirit/zz/part/test/script.js'; }) || false;
}, test.limit.quick);
test.run('a -child- test is handed each script in the folders under a script.js that changed, one entry each', 0.2, function () {
  if (!FOLD.top) return false;
  const files = FOLD.top.filter(function (e) { return e.test === 'spirit/test/zz-child-zzRules.js'; }).map(function (e) { return e.file; }).sort();
  return files.join() === 'spirit/zz/part/script.js,spirit/zz/script.js' || false;
}, test.limit.quick);
test.run('a script.js\'s change reaches the own tests of the scripts above it, and never a sibling\'s', 0.2, function () {
  if (!FOLD.part) return false;
  const tests = FOLD.part.map(function (e) { return e.test; });
  return (tests.indexOf('spirit/zz/test/script.js') !== -1 && tests.indexOf('spirit/test/script.js') !== -1 && tests.indexOf('spirit/zzother/test/script.js') === -1) || false;
}, test.limit.quick);

// NO OPTING IN (goal/G47.1; Andy: "all general test will auto-opt in ANY applicable file."): a general test judges every
// module in its reach, with its own test or without one. Judged on a planted tree of its own.
// a general test judges a module with no test of its own
const OPT = { whole: null, lone: null };
test.run('on the whole list a general test judges a module with its own test', 0.2, function () {
  const planted = ownTemp('spirit-optin-');
  try {
    const put = function (rel) { const f = path.join(planted, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '\n'); };
    put('spirit/script.js'); put('spirit/test/script-sibling-zzRules.js'); put('spirit/lone.js'); put('spirit/sub/deep.js'); put('spirit/owned.js'); put('spirit/test/owned.js');
    OPT.whole = testsFor('', { root: planted }).filter(function (e) { return e.test === 'spirit/test/script-sibling-zzRules.js'; }).map(function (e) { return e.file; });
    OPT.lone = testsFor('spirit/lone.js', { root: planted }).filter(function (e) { return e.test === 'spirit/test/script-sibling-zzRules.js'; }).map(function (e) { return e.file; });
  } finally { try { fs.rmSync(planted, { recursive: true, force: true }); } catch (e) { /* scratch */ } }
  return OPT.whole.indexOf('spirit/owned.js') !== -1 || false;
}, test.limit.quick);
test.run('on the whole list a general test judges every module in its reach that has no test of its own', 0.2, function () {
  if (!OPT.whole) return false;
  return (OPT.whole.indexOf('spirit/lone.js') !== -1 && OPT.whole.indexOf('spirit/sub/deep.js') !== -1) || false;
}, test.limit.quick);
test.run('on the blast radius of a module with no test of its own the general test judges it', 0.2, function () {
  if (!OPT.lone) return false;
  return OPT.lone.join() === 'spirit/lone.js' || false;
}, test.limit.quick);

// the whole list
test.run('the whole list names entries', 0.2, function () {
  return all().length > 0 || false;
}, test.limit.quick);
function onWhole(g) {
  const judged = all().filter(function (e) { return e.test === g && e.file; });
  return judged.some(function (e) { return e.file === MODULE; }) || false;
}
test.run('spirit/testicle/run/none/script.js judges modules on the whole list, spirit/peer/door/script.js among them', 0.2, function () { return onWhole('spirit/testicle/run/none/script.js'); }, test.limit.quick);
test.run('spirit/testicle/run/node/script.js judges modules on the whole list, spirit/peer/door/script.js among them', 0.2, function () { return onWhole('spirit/testicle/run/node/script.js'); }, test.limit.quick);
test.run('spirit/testicle/run/browser/script.js judges modules on the whole list, spirit/peer/door/script.js among them', 0.2, function () { return onWhole('spirit/testicle/run/browser/script.js'); }, test.limit.quick);

// THE BRANCH RULES JUDGE A SCRIPT'S BRANCH FROM THE SCRIPT (goal/G47.1, box v94, 2: they are a rule module of the node runner,
// spirit/testicle/run/node/script.js, which is one entry per module like every general test): no entry is a branch folder.
const { branchesOf } = SPIRIT.requireScript('spirit/testicle/testModule/script.js');
// Vendored folders left out as the fs cache leaves them (spirit/fs/fileSystem/script.js).
const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
// EVERY BRANCH THE SYSTEM KNOWS (goal/G49.34: with desk moved, branchesOf finds the old shape alone, a handful; no count of the
// tree's branches is written here, goal/G47.4): the old ones branchesOf finds, and every folder spirit.isBranchPath takes, its
// script.js and client/script.js. There must be some, or the check judged nothing.
test.run('no general test is handed a branch folder, on the whole list', 0.2, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const fresh = [];
  (function walk(rel) {
    let names = []; try { names = fs.readdirSync(path.join(RUN, rel), { withFileTypes: true }); } catch (e) { return; }
    if (SPIRIT.isBranchPath(rel, has) === true) fresh.push(rel);
    names.forEach(function (d) { if (d.isDirectory() && d.name !== 'test' && d.name !== 'state' && !VENDORED.holds(rel + '/' + d.name) && d.name[0] !== '.') walk(rel + '/' + d.name); });
  }('spirit'));
  const dirs = branchesOf(RUN).map(function (b) { return b.dir; }).concat(fresh);
  const folders = all().filter(function (e) { return e.file && dirs.indexOf(e.file) !== -1; });
  return (fresh.length > 0 && dirs.length > 0 && !folders.length) || false;
}, test.limit.quick);
// NO OLD FORMAT, NO OLD BRANCH SHAPE (goal/G49.38; Andy: "I'm talking about removing ALL legacy app AND branch support"): on a root
// of its own, branchesOf finds a branch by its script.js and client/script.js and an app by its manifest.json, and neither a folder of
// the old branch shape (api.js and data.js) nor one of the old app format (its own <name>.json).
const BRANCHES_ROOT = (function () {
  const root = tempFolder('spirit/testicle/testModule/test/branches');
  const put = function (rel, text) { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
  put('spirit/zzoldbranch/api.js', "'use strict';\nmodule.exports = { verbs: {} };\n");
  put('spirit/zzoldbranch/data.js', "'use strict';\n");
  put('spirit/app/zzold/zzold.json', JSON.stringify({ identity: { icon: 'o', label: 'Zz Old', intrinsic: false }, shell: { mount: true }, node: { mount: true } }));
  put('spirit/app/zzold/zzold.js', "'use strict';\n");
  put('spirit/zznewbranch/script.js', "'use strict';\nmodule.exports = { verbs: {} };\n");
  put('spirit/zznewbranch/client/script.js', "'use strict';\n");
  put('spirit/app/zznew/manifest.json', JSON.stringify({ icon: 'n', label: 'Zz New', intrinsic: false }));
  put('spirit/app/zznew/element/script.js', "'use strict';\n");
  return root;
}());
test.run('branchesOf finds no folder of the old branch shape and none of the old app format', 0.2, function () {
  const dirs = branchesOf(BRANCHES_ROOT).map(function (b) { return b.dir; });
  return (dirs.indexOf('spirit/zzoldbranch') === -1 && dirs.indexOf('spirit/app/zzold') === -1) || false;
}, test.limit.quick);
test.run('branchesOf finds a branch by its script.js and client/script.js, and an app by its manifest.json', 0.2, function () {
  const dirs = branchesOf(BRANCHES_ROOT).map(function (b) { return b.dir; });
  return (dirs.indexOf('spirit/zznewbranch') !== -1 && dirs.indexOf('spirit/app/zznew') !== -1) || false;
}, test.limit.quick);
test.run('on the blast radius of spirit/app/desk/server/script.js, the node runner judges desk.js itself', 0.2, function () {
  const desk = testsFor('spirit/app/desk/server/script.js').filter(function (e) { return e.test === 'spirit/testicle/run/node/script.js'; }).map(function (e) { return e.file; });
  return desk.join() === 'spirit/app/desk/server/script.js' || false;
}, test.limit.quick);
// A -CHILD- TEST BESIDE A FOLDER HOLDING SCRIPT.JS (goal/G49.5, box v5: "the test system's rule widens by one case, so they
// still count: a -child- test is a general test beside ./<name>.js, or beside a folder ./<name>/ holding script.js; it judges
// that script and everything in ./<name>/"; Andy: "b."). On this tree: spirit/element/test/search-child-general.js stands
// beside spirit/element/search/, which holds spirit/element/search/script.js and no search.js beside it.
test.run('a -child- test beside a folder holding script.js judges a script in that folder, on its blast radius', 0.2, function () {
  if (fs.existsSync(path.join(RUN, 'spirit', 'element', 'search.js')) || !fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'script.js'))) return false;
  // The job search and its components below it (goal/G49.41: <folder>/script.js reaches <folder>/ and below), nothing beside it.
  const hit = testsFor('spirit/element/search/job/script.js').filter(function (e) { return e.test === 'spirit/element/test/search-child-general.js'; }).map(function (e) { return e.file; });
  return (hit.indexOf('spirit/element/search/job/script.js') !== -1 && hit.every(function (f) { return f.indexOf('spirit/element/search/job/') === 0; })) || false;
}, test.limit.quick);
test.run('a -child- test beside a folder holding script.js judges that script.js, on the whole list', 0.2, function () {
  return all().some(function (e) { return e.test === 'spirit/element/test/search-child-general.js' && e.file === 'spirit/element/search/script.js'; }) || false;
}, test.limit.quick);
test.run('a -child- test beside a folder holding script.js judges nothing outside that folder, on the whole list', 0.2, function () {
  const files = all().filter(function (e) { return e.test === 'spirit/element/test/search-child-general.js'; }).map(function (e) { return e.file; });
  return (files.length > 0 && files.every(function (f) { return f === 'spirit/element/search/script.js' || f.indexOf('spirit/element/search/') === 0; })) || false;
}, test.limit.quick);
// THE SPECIAL GENERAL TESTS (goal/G47.1, box v94, 1): testicle runs spirit/testicle/scriptClassify/script.js itself; it is no test here.
test.run('spirit/testicle/scriptClassify/script.js, the classifier, is listed as no test and handed no module', 0.2, function () {
  const listed = all().filter(function (e) { return e.test === 'spirit/testicle/scriptClassify/script.js' || e.file === 'spirit/testicle/scriptClassify/script.js'; });
  return (all().length > 0 && !listed.length) || false;
}, test.limit.quick);

// THE TOOLS OF spirit/test/ (goal/G43.32, Q2): tools, not tests, and judged as no module; their own tests are listed.
// spirit/test/'s tools are not tests
const TOOLS = ['spirit/testicle/testReport/script.js', 'spirit/testicle/testModule/script.js', 'spirit/testicle/headLessChrome/script.js'];
test.run('the three tools are in spirit/test/', 0.2, function () {
  return TOOLS.every(function (t) { return fs.existsSync(path.join(RUN, t)); }) || false;
}, test.limit.quick);
test.run('none of the three tools, testReport.js, testModule.js and headLessChrome.js, is listed as a test', 0.2, function () {
  const asTest = all().filter(function (e) { return TOOLS.indexOf(e.test) !== -1; });
  return (all().length > 0 && !asTest.length) || false;
}, test.limit.quick);
test.run('none of the three tools is handed to a general test as a module', 0.2, function () {
  const asModule = all().filter(function (e) { return TOOLS.indexOf(e.file) !== -1; });
  return (all().length > 0 && !asModule.length) || false;
}, test.limit.quick);
test.run('the own tests of the tools in spirit/testicle/ are listed', 0.2, function () {
  return (all().some(function (e) { return e.test === 'spirit/testicle/testModule/test/script.js'; }) && all().some(function (e) { return e.test === 'spirit/testicle/testReport/test/script.js'; })) || false;
}, test.limit.quick);
