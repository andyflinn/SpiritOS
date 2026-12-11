'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RUN = tools.run;
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const arg = String(ARGS[0] || '');
const TM = SPIRIT.requireScript('spirit/testicle/testModule/script.js');
const SPIRIT_TEST_KEEPS = TM.TOOLS.concat(['spirit/test/TEST_SYSTEM.md'], TM.SPECIAL || [], (TM.SPECIAL || []).map(function (f) { return f.replace(/\.js$/, '.md'); }));

function inTestFolder(rel) { return /(^|\/)test\/[^/]+$/.test(rel) && !VENDORED_FOLDERS.holds(rel); }
function exists(rel) { return fs.existsSync(path.join(RUN, rel)); }
function modulesIn(dir) {
  try { return fs.readdirSync(path.join(RUN, dir)).filter(function (n) { return /\.js$/.test(n) && fs.statSync(path.join(RUN, dir, n)).isFile(); }).map(function (n) { return n.slice(0, -3); }); } catch (e) { return []; }
}

function garbage(rel) {
  const at = rel.lastIndexOf('test/');
  const dir = rel.slice(0, at).replace(/\/$/, '');
  const file = rel.slice(at + 'test/'.length);
  const m = file.match(/^(.+)\.(js|md)$/);
  const stem = m ? m[1] : '';
  const twin = m ? rel.slice(0, -m[2].length) + (m[2] === 'js' ? 'md' : 'js') : '';
  const general = stem.match(/^(.+?)-(child|sibling)-.+$/);
  const named = !general && stem.indexOf('-') > 0 ? stem.slice(0, stem.indexOf('-')) : '';
  if (SPIRIT_TEST_KEEPS.indexOf(rel) !== -1) return false;
  if (/(^|\/)test$/.test(dir)) {
    if (!m) return true;
    if (!exists(dir + '/' + stem + '.js') && named && exists(dir + '/' + named + '.js')) return true;
    if (!exists(dir + '/' + stem + '.js')) return true;
    return !exists(twin);
  }
  const modules = modulesIn(dir);
  if (!modules.length) return true;
  if (m) {
    if (!general && modules.indexOf(stem) === -1 && named && modules.indexOf(named) !== -1) return true;
    const of = general ? general[1] : stem;
    const childOfFolder = !!general && general[2] === 'child' && exists((dir ? dir + '/' : '') + of + '/script.js');
    if (modules.indexOf(of) === -1 && !childOfFolder) return true;
    return !exists(twin);
  }
  const owner = modules.filter(function (n) { return file.indexOf(n + '-') === 0; })[0];
  const folder = dir.slice(dir.lastIndexOf('/') + 1);
  const ofFolder = modules.indexOf('script') !== -1 && !!folder && file.indexOf(folder + '-') === 0;
  return !owner && !ofFolder;
}

const tracked = function () {
  return execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean)
    .filter(function (f) { return inTestFolder(f) && exists(f); });
};
const handed = arg ? path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/') : '';
const WHOLE = !handed || handed === 'spirit/script.js';
const MODULE = !WHOLE && /\.js$/.test(handed) && !inTestFolder(handed) && exists(handed);
let judged = null;
function read() {
  let files = [];
  if (WHOLE) files = tracked();
  else if (MODULE) {
    const own = handed.replace(/([^/]+)\.js$/, 'test/$1');
    files = tracked().filter(function (f) { return f === own + '.js' || f === own + '.md' || f.indexOf(own + '-') === 0; });
  } else files = [handed];
  judged = files.filter(inTestFolder);
  return judged;
}
if (WHOLE) {
  test.run('the scan read every test folder, more than a hundred files', 0.2, function () {
    return read().length > 100 || false;
  }, test.limit.quick);
} else if (MODULE) {
  test.run('the module handed has test files of its own, and they are read', 0.2, function () {
    return read().length > 0 || false;
  }, test.limit.quick);
} else {
  test.run('the file handed is in a test folder', 0.2, function () {
    return read().length === 1 || false;
  }, test.limit.quick);
}
const isProduction = function (rel) { return /\.js$/.test(rel) && !underTest(rel) && !VENDORED_FOLDERS.holds(rel) && exists(rel); };
const ownTestOf = function (rel) { return rel.replace(/([^/]+)\.js$/, 'test/$1.js'); };
const scriptsJudged = function () {
  const scripts = WHOLE ? execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean).filter(isProduction) : [handed];
  return scripts.length ? scripts : null;
};
if (WHOLE || MODULE) {
  test.over('every production script has its own test', 0.2, scriptsJudged, function (rel) { return exists(ownTestOf(rel)); }, test.limit.quick);
}

const NAME_EXEMPT = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_LOADERS;
const namesJudged = function () { const s = scriptsJudged(); if (!s) return null; const kept = s.filter(function (rel) { return NAME_EXEMPT.indexOf(rel) === -1; }); return kept.length ? kept : null; };
if ((WHOLE || MODULE) && NAME_EXEMPT.indexOf(handed) === -1) {
  test.over('a product script is called <name>/script.js', 0.81, namesJudged, function (rel) { return path.posix.basename(rel) === 'script.js'; }, test.limit.quick);
}

const PLACERS = ['spirit/script.js', 'spirit/client/script.js'];
const readsRequired = function (rel) {
  let code = '';
  try { code = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return false; }
  code = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return READS_REQUIRED.test(code);
};
const READS_REQUIRED = new RegExp('\\.' + ['requ', 'ired'].join('') + '\\b');
if (WHOLE || MODULE) {
  test.over('a script reaches another only through what spirit.requireScript hands back', 0.81, function () {
    const scripts = (scriptsJudged() || []).filter(function (rel) { return PLACERS.indexOf(rel) === -1; });
    if (!scripts.length) return PLACERS.indexOf(handed) !== -1 ? [] : null;
    return scripts;
  }, function (rel) { return !readsRequired(rel); }, test.limit.quick);
}

const KINDS = /^[^/]+-(child|sibling)-(general|node|browser)\.(js|md)$/;
const wrongKind = function (rel) { return /-(child|sibling)-/.test(path.posix.basename(rel)) && !KINDS.test(path.posix.basename(rel)); };
const judgedList = function () { return judged && judged.length ? judged : null; };
test.over('every general test is <file>-<child | sibling>-<general | node | browser>.js, and no other', 0.4, judgedList, function (rel) { return !wrongKind(rel); }, test.limit.quick);
test.over('every file in a test folder matches a production file: none is garbage', 0.4, judgedList, function (rel) { return !garbage(rel); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
