'use strict';
const SPIRIT = require('../../../../../script.js');
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const RUN = tools.run;
function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
function isDir(rel) { try { return fs.statSync(path.join(RUN, rel)).isDirectory(); } catch (e) { return false; } }

const TREE = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);


function appApp() {
  test.run('the shell app, spirit/app/appSelector.js and spirit/app/appSelector/ are gone', 0.4, function () {
    const gone = ['spirit/app/shell', 'spirit/app/appSelector', 'spirit/app/appSelector.js'].filter(function (p) { return isDir(p) || isFile(p) || TREE.some(function (f) { return f.indexOf(p + '/') === 0; }); });
    return !gone.length ? true : false;
  }, test.limit.quick);
  test.run('the app branch is intrinsic, its six parts (changeAppIcon to serverDEBUG) standing in spirit/element/search/app/', 0.4, function () {
    const parts = ['spirit/element/search/app/changeAppIcon/script.js', 'spirit/element/search/app/changeAppLabel/script.js', 'spirit/element/search/app/detail/script.js',
      'spirit/element/search/app/rowFormAppActive/script.js', 'spirit/element/search/app/rowFormToggle/script.js', 'spirit/element/search/app/serverDEBUG/script.js'];
    const missing = parts.filter(function (p) { return !isFile(p); });
    return !missing.length ? true : false;
  }, test.limit.quick);
}
appApp();

test.over('no app manifest carries shell.true; mount and tile stay its own, and a new-format manifest.json has no shell', 0.2, function () {
  const apps = path.join(RUN, 'spirit', 'app');
  let names = [];
  try { names = fs.readdirSync(apps, { withFileTypes: true }).filter(function (d) { return d.isDirectory(); }).map(function (d) { return d.name; }); } catch (e) { return null; }
  const manifests = [];
  names.forEach(function (n) {
    const p = path.join(apps, n, 'manifest.json');
    if (fs.existsSync(p)) manifests.push(path.relative(RUN, p).split(path.sep).join('/'));
  });
  return manifests.length ? manifests : null;
}, function (f) {
  let j = null;
  try { j = JSON.parse(fs.readFileSync(path.join(RUN, f), 'utf8')); } catch (e) { return false; }
  if (!j || typeof j !== 'object') return false;
  return !Object.prototype.hasOwnProperty.call(j, 'shell');
}, test.limit.quick);
test.run('spirit/app/app/, the shell app, is gone: the one shell is spirit/element/script.js', 0.2, function () {
  return (!fs.existsSync(path.join(RUN, 'spirit', 'app', 'app')) && fs.existsSync(path.join(RUN, 'spirit/element/script.js'))) || false;
}, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
