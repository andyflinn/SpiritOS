'use strict';
// spirit/run/spirit/element/test/search-child-general.js [<script> ...]
// THE -general GENERAL TEST BESIDE spirit/element/search/script.js (goal/G47.1, box v94, 2: "there will be, from now on only 3 types
// of general tests, at any level of the tree", "existing general tests fold into the appropriate of the 3 new general test
// name-formats"). Its contract: ./search-child-general.md. Its parts, each the test it was, every title kept, both read from
// the files: folderRules, listRowsOwnTheirPanel. No argument, each part judges all it applies to; each argument, that one, reported for it.
require('../../script.js');
const test = require('../../testicle/testReport/script.js');
// A path as given, absolute or not, scoped to run:// (the verifier hands absolute ones).
const RUN_DIR = require('path').join(__dirname, '..', '..', '..');
function runRel(a) {
  const p = require('path');
  const abs = p.isAbsolute(String(a)) ? String(a) : p.resolve(String(a));
  const r = p.relative(RUN_DIR, abs).split(p.sep).join('/');
  if (r && r.indexOf('..') !== 0 && !p.isAbsolute(r) && require('fs').existsSync(abs)) return r;
  return String(a).split(p.sep).join('/').replace(/^\.?\//, '').replace(/^spirit\/run\//, '');
}
const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; }).map(runRel);

// ── folderRules ──
function folderRules(ARGS) {

// EVERY SEARCH, THE SAME SHAPE (goal/G43.32; spec: ./search-child-folderRules.md). Andy: "cw, we certainly want, in this
// item, uniformity, in the search elements and their folders, contain list, row an detail elements.", "all the others
// should adhere to the directory structure, as implied by MANY design decisions.". A -child- general test beside
// spirit/element/search/script.js (../../test/TEST_SYSTEM.md): it judges search.js and search/ and below.
//
//   node spirit/element/test/search-child-general.js spirit/element/search/contact/script.js     the search the file is of
//   node spirit/element/test/search-child-general.js                                      every search
//
// Judged on disc, from the files and their code with comments left out. What each element places on a page is judged by
// spirit/testicle/test/browser/pageRules/script.js.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

function code(rel) { let t = ''; try { t = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }

const SEARCH = 'spirit/element/search';
const TREE = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);
// Every search: a .js in search/ itself, or a folder there holding scripts (a folder with no selector beside it is a
// search too, and red). Since goal/G49.5's element batch each script is <name>/script.js: a search is search/<n>/script.js
// and its parts search/<n>/<part>/script.js; search/script.js is the search element itself, no search.
const NAMES = Array.from(new Set(TREE.map(function (f) {
  const m = new RegExp('^' + SEARCH + '/([^/]+?)(\\.js$|/(?!test/)[^/]+\\.js$)').exec(f);
  return m ? m[1] : '';
}).filter(function (n) { return n && n !== 'test' && n !== 'script'; }))).sort();
const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
const askedName = (new RegExp('^' + SEARCH + '/([^/.]+)').exec(asked) || [])[1] || '';
const TARGETS = askedName && askedName !== 'test' && askedName !== 'script' ? NAMES.filter(function (n) { return n === askedName; }) : NAMES;

// An element: its module.exports offers a create, placed by its own path.
// PLACED BY ITS PATH, AS THE LOADER PLACES IT (goal/G49.9, box v5: "the loader places that module.exports at the script's own place";
// "a script never places itself: it sets module.exports, and the loader places it"): it sets module.exports, offers a create,
// and puts nothing into spirit.required by hand.
function placesItself(rel) { const c = code(rel); return /\bmodule\.exports\s*=/.test(c) && /\bcreate\b/.test(c) && !/\.required\b[^;\n]*=(?!=)/.test(c); }
const PARTS = ['list', 'row', 'detail'];
// A search's selector and its parts, at their places since goal/G49.5's element batch: ./<name>/script.js.
function selectorOf(n) { return SEARCH + '/' + n + '/script.js'; }
function partOf(n, part) { return SEARCH + '/' + n + '/' + part + '/script.js'; }
// NO DETAIL WHERE NONE OPENS (Andy: "branch and icon: if no details are ever openened, there needs to be now detail panel.").
// suite: a suite row in testicle's file detail opens nothing (goal/G47.1, the UI cycle), so by the same words it has none.
// branch is not here: its folder holds a detail, the branch's verbs (goal/G43.32, "contain list, row an detail elements"; goal/G49.45).
const NO_DETAIL = ['icon', 'suite'];

// EACH RULE ONE TEST, OVER EVERY SEARCH JUDGED (goal/G47.2): a title is steady, so no search's name is built into it; the
// searches that break a rule are named in what its test answers.
// True when every search keeps the rule: broken(n) answers true for a search n that breaks it.
function eachSearch(broken) {
  if (!TARGETS.length) return false;
  const bad = TARGETS.filter(broken);
  return !bad.length || false;
}

// The searches.
test.run('there are eight or more searches, the values search not counted', 0.2, function () {
  return NAMES.length >= 8 || false;
}, test.limit.quick);
test.run('the job branch has its search, spirit/element/search/job/script.js', 0.4, function () {
  return NAMES.indexOf('job') !== -1 || false;
}, test.limit.quick);
test.run('the job list and its detail no longer stand in spirit/element/', 0.4, function () {
  const astray = ['spirit/element/job.js', 'spirit/element/jobDetail.js'].filter(isFile);
  return !astray.length || false;
}, test.limit.quick);
// Each search: SEARCH/<n>/script.js, its selector, and SEARCH/<n>/ holding its list, row and detail, each <part>/script.js.
test.run('each search\'s selector is an element placed by its path', 0.4, function () {
  return eachSearch(function (n) { const sel = selectorOf(n); return !(isFile(sel) && placesItself(sel)); });
}, test.limit.quick);
test.run('each search\'s list is placed by its path', 0.4, function () {
  return eachSearch(function (n) { const f = partOf(n, 'list'); return !(isFile(f) && placesItself(f)); });
}, test.limit.quick);
test.run('each search\'s row is placed by its path', 0.4, function () {
  return eachSearch(function (n) { const f = partOf(n, 'row'); return !(isFile(f) && placesItself(f)); });
}, test.limit.quick);
// Only where there is a search to judge by it: a detail where one opens, none where none does.
if (TARGETS.some(function (n) { return NO_DETAIL.indexOf(n) === -1; })) {
  test.run('each search that opens a detail has its detail placed by its path', 0.4, function () {
    return eachSearch(function (n) { const f = partOf(n, 'detail'); return !(NO_DETAIL.indexOf(n) !== -1 || (isFile(f) && placesItself(f))); });
  }, test.limit.quick);
}
if (TARGETS.some(function (n) { return NO_DETAIL.indexOf(n) !== -1; })) {
  test.run('a search whose detail is never opened has no detail', 0.4, function () {
    return eachSearch(function (n) { const f = partOf(n, 'detail'); return !(NO_DETAIL.indexOf(n) === -1 || !isFile(f)); });
  }, test.limit.quick);
}
// ONE LIST, SHARED BY POPUP AND LIST MODES (Andy: "all, any search-unit has ONE list shared by popup and list modes."): the
// selector requires its list and draws it, and makes no list of its own: no probabilitySearch, no rows.
test.run('each search\'s selector draws its own list.js', 0.4, function () {
  return eachSearch(function (n) {
    // The branch search's script.js is the picker (file search and verb, goal/G49.39); the dropdown that draws its list stands in
    // its own selector/script.js, so a search's selector is any of the two files that draw its list.
    const dir = SEARCH + '/' + n; const c = code(selectorOf(n)) + '\n' + (isFile(dir + '/selector/script.js') ? code(dir + '/selector/script.js') : '');
    // It requires its list by its path and creates through that require's answer (goal/G49.9: never through spirit.required).
    const listPath = dir + '/list/script.js';
    const asked = new RegExp("['\"]" + listPath.replace(/\//g, '\\/').replace(/\./g, '\\.') + "['\"]").test(c);
    const viaAnswer = new RegExp("\\[['\"]" + listPath.replace(/\//g, '\\/').replace(/\./g, '\\.') + "['\"]\\]\\.create\\(").test(c) || /\b(list|L)\.create\(/.test(c);
    return !(asked && viaAnswer);
  });
}, test.limit.quick);
test.run('each search\'s selector makes no list of its own', 0.4, function () {
  return eachSearch(function (n) {
    const sel = selectorOf(n);
    return /\.element\.search\.create\(|createElement\(['"](button|tr|li)['"]\)/.test(code(sel));
  });
}, test.limit.quick);

// A LIST'S PANELS STAND IN ITS SEARCH (Andy: "wsl, can you generalize the concept: if a detail panel is used for a list it
// should reside in that lists search-system", "the contact list already knows the difference between contact types. so should
// the detail panel.", and "wsl, assert this in the tests, it means that grant and relay \"panels\" move to their spot in the
// search-element-tree."). Judged on every search, whatever file was asked.
// Beside the searches, in spirit/element/ itself, no panel and no detail of a list: panel.js is the generic stack, no list's.
test.run('no list\'s panel or detail stands beside the searches in spirit/element/', 0.4, function () {
  const loose = TREE.filter(function (f) { return ((/^spirit\/element\/[^/]+\.js$/).test(f) && (/(Panel|Detail|Details)\.js$/).test(f)) || (/^spirit\/element\/[^/]+(Panel|Detail|Details)\/script\.js$/).test(f); });
  return !loose.length || false;
}, test.limit.quick);
const GRANTS = partOf('grant', 'grantsPanel');
test.run('the grants panel stands in the grant search, placed by its path', 0.4, function () {
  return (isFile(GRANTS) && placesItself(GRANTS)) || false;
}, test.limit.quick);
// One detail for every kind of contact: a relay's blocks are drawn by the contact detail, and the row opens nothing else.
const RELAY = partOf('contact', 'relayPanel');
test.run('there is no second contact detail: the relay panel is gone into the contact detail', 0.4, function () {
  return (!isFile(RELAY) && !isFile(SEARCH + '/contact/relayPanel.js')) || false;
}, test.limit.quick);
test.run('a contact row opens the contact detail alone, whatever the contact is', 0.4, function () {
  return (!/relayPanel/.test(code(partOf('contact', 'row'))) && /contact\/detail\/script\.js/.test(code(partOf('contact', 'row')))) ||
    false;
}, test.limit.quick);
}

// ── listRowsOwnTheirPanel ──
function listRowsOwnTheirPanel(ARGS) {

// A LIST ROW'S PANEL OWNS ITS PARTS (goal/G43.19, spec: ./search-child-listRowsOwnTheirPanel.md). Andy: "all: cw just did an
// emergency fix for me, which could be asserted with a general test spirit/element/test/search-child-listRowsOwnTheirPanel.js",
// and "wsl? can you please add such a test now?". What cw fixed at 19329f1d: a second item's details, mounted in a layer
// of their own, found their parts with document.getElementById and drew into the first item's hidden layer. The rule:
// an element finds its parts inside its own container, never by id across the page.
// Its name is its reach (../../../test/TEST_SYSTEM.md): a -child- test beside spirit/element/search/script.js judges search.js
// and every module in spirit/element/search/ and below. Judged in the code, comments left out: no document.getElementById,
// document.querySelector, document.querySelectorAll or document.getElementsBy*: each one named, by file and line, in its one red.
//
// Given a file, it judges that one (as testModule.js hands it); given none, search.js and every tracked module below it.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..');
// The product test system's own reporter (goal/G40.13).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const arg = String(ARGS[0] || '');
const MODULE = 'spirit/element/search/script.js';
const BELOW = 'spirit/element/search/';

// The code with its comments blanked, line breaks kept, so a line number stays a line number. Strings are kept whole.
function code(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') { while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; } out += '  '; i += 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      const q = c; out += c; i++;
      while (i < src.length && src[i] !== q) { if (src[i] === '\\') { out += src[i]; i++; } out += src[i]; i++; }
      out += q; i++; continue;
    }
    out += c; i++;
  }
  return out;
}
// A lookup across the whole page: the document asked for an element, by id, selector, class, tag or name.
const ACROSS = /\bdocument\s*\.\s*(getElementById|querySelectorAll|querySelector|getElementsByClassName|getElementsByTagName|getElementsByName)\s*\(/g;
function across(rel) {
  const text = code(fs.readFileSync(path.join(RUN, rel), 'utf8'));
  const out = [];
  let m;
  ACROSS.lastIndex = 0;
  while ((m = ACROSS.exec(text))) out.push(m.index);
  return out;
}
function inReach(rel) { return rel === MODULE || (rel.indexOf(BELOW) === 0 && /\.js$/.test(rel) && !/(^|\/)test\//.test(rel)); }

let files = [];
if (arg) {
  files = [path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/')];
} else {
  files = execFileSync('git', ['ls-files', '--', MODULE, BELOW], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean)
    .map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(function (f) { return inReach(f) && fs.existsSync(path.join(RUN, f)); });
}
// Every module of search.js and below, its code read.
const judged = files.filter(function (f) { return inReach(f) && fs.existsSync(path.join(RUN, f)); });
if (arg) {
  test.run('the module asked is search.js or a module below it', 0.2, function () {
    return judged.length === 1 || false;
  }, test.limit.quick);
} else {
  test.run('more than ten modules are read', 0.2, function () {
    return judged.length > 10 || false;
  }, test.limit.quick);
}
// Each lookup across the page is named in what the test answers, by file and line.
test.run('an element finds its parts inside its own container, never by id across the page: no module looks across the page', 0.4, function () {
  if (!judged.length) return false;
  const found = judged.filter(function (rel) { return across(rel).length > 0; });
  return !found.length || false;
}, test.limit.quick);
}

const PARTS = [folderRules, listRowsOwnTheirPanel];
if (!GIVEN.length) PARTS.forEach(function (part) { part([]); });
else GIVEN.forEach(function (one) { test.forScript(one, function () { PARTS.forEach(function (part) { part([one]); }); }); });
