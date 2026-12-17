'use strict';
require('../../../../script.js');
const path = require('path');

function appliesTo(scriptPath) {
  return /^spirit\/element\/search(\/|\.js$)/.test(String(scriptPath || ''));
}

function folderRules(ARGS, test, RUN) {


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function code(rel) { let t = ''; try { t = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }

const SEARCH = 'spirit/element/search';
const TREE = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);
const NAMES = Array.from(new Set(TREE.map(function (f) {
  const m = new RegExp('^' + SEARCH + '/([^/]+?)(\\.js$|/(?!test/)[^/]+\\.js$)').exec(f);
  return m ? m[1] : '';
}).filter(function (n) { return n && n !== 'test' && n !== 'script'; }))).sort();
const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
const askedName = (new RegExp('^' + SEARCH + '/([^/.]+)').exec(asked) || [])[1] || '';
const TARGETS = askedName && askedName !== 'test' && askedName !== 'script' ? NAMES.filter(function (n) { return n === askedName; }) : NAMES;

const PLACED_BY_HAND = new RegExp('\\.' + ['requ', 'ired'].join('') + '\\b[^;\\n]*=(?!=)');
function placesItself(rel) { const c = code(rel); return /\bmodule\.exports\s*=/.test(c) && /\bcreate\b/.test(c) && !PLACED_BY_HAND.test(c); }
const PARTS = ['list', 'row', 'detail'];
function selectorOf(n) { return SEARCH + '/' + n + '/script.js'; }
function partOf(n, part) { return SEARCH + '/' + n + '/' + part + '/script.js'; }
const NO_DETAIL = ['icon', 'suite'];

function eachSearch(broken) {
  if (!TARGETS.length) return false;
  const bad = TARGETS.filter(broken);
  return !bad.length || false;
}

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
test.run('each search\'s selector is an element placed by its path', 0.4, function () {
  return eachSearch(function (n) { const sel = selectorOf(n); return !(isFile(sel) && placesItself(sel)); });
}, test.limit.quick);
test.run('each search\'s list is placed by its path', 0.4, function () {
  return eachSearch(function (n) { const f = partOf(n, 'list'); return !(isFile(f) && placesItself(f)); });
}, test.limit.quick);
test.run('each search\'s row is placed by its path', 0.4, function () {
  return eachSearch(function (n) { const f = partOf(n, 'row'); return !(isFile(f) && placesItself(f)); });
}, test.limit.quick);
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
test.run('each search\'s selector draws its own list.js', 0.4, function () {
  return eachSearch(function (n) {
    const dir = SEARCH + '/' + n; const c = code(selectorOf(n)) + '\n' + (isFile(dir + '/selector/script.js') ? code(dir + '/selector/script.js') : '');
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

test.run('no list\'s panel or detail stands beside the searches in spirit/element/', 0.4, function () {
  const loose = TREE.filter(function (f) { return ((/^spirit\/element\/[^/]+\.js$/).test(f) && (/(Panel|Detail|Details)\.js$/).test(f)) || (/^spirit\/element\/[^/]+(Panel|Detail|Details)\/script\.js$/).test(f); });
  return !loose.length || false;
}, test.limit.quick);
const GRANTS = partOf('grant', 'grantsPanel');
test.run('the grants panel stands in the grant search, placed by its path', 0.4, function () {
  return (isFile(GRANTS) && placesItself(GRANTS)) || false;
}, test.limit.quick);
const RELAY = partOf('contact', 'relayPanel');
test.run('there is no second contact detail: the relay panel is gone into the contact detail', 0.4, function () {
  return (!isFile(RELAY) && !isFile(SEARCH + '/contact/relayPanel.js')) || false;
}, test.limit.quick);
test.run('a contact row opens the contact detail alone, whatever the contact is', 0.4, function () {
  return (!/relayPanel/.test(code(partOf('contact', 'row'))) && /contact\/detail\/script\.js/.test(code(partOf('contact', 'row')))) ||
    false;
}, test.limit.quick);
}

function listRowsOwnTheirPanel(ARGS, test, RUN) {


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const arg = String(ARGS[0] || '');
const MODULE = 'spirit/element/search/script.js';
const BELOW = 'spirit/element/search/';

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
  files = [path.relative(RUN, (fs.existsSync(path.join(RUN, arg)) ? path.join(RUN, arg) : path.resolve(arg))).split(path.sep).join('/')];
} else {
  files = execFileSync('git', ['ls-files', '--', MODULE, BELOW], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean)
    .map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(function (f) { return inReach(f) && fs.existsSync(path.join(RUN, f)); });
}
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
test.run('an element finds its parts inside its own container, never by id across the page: no module looks across the page', 0.4, function () {
  if (!judged.length) return false;
  const found = judged.filter(function (rel) { return across(rel).length > 0; });
  return !found.length || false;
}, test.limit.quick);
}


function checks(scriptPath, tools) {
  const ARGS = scriptPath ? [scriptPath] : [];
  [folderRules, listRowsOwnTheirPanel].forEach(function (part) { part(ARGS, tools.test, tools.run); });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
