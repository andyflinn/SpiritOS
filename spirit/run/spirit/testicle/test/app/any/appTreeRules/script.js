'use strict';
function underTest(p) { return require('../../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}
const SPIRIT = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0 || p.indexOf('spirit/type/') === 0 || p.indexOf('spirit/element/') === 0;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
  function readText(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } }
  function readJson(rel) { try { return JSON.parse(readText(rel)); } catch (e) { return null; } }
  let TREE = [];
  try {
    TREE = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 })
      .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);
  } catch (e) { TREE = []; }
  const inTest = function (rel) { return underTest(rel); };
  const APPS = {};
  TREE.forEach(function (rel) {
    const m = /^spirit\/app\/([^/]+)\/manifest\.json$/.exec(rel);
    if (!m) return;
    const j = readJson(rel);
    APPS['spirit/app/' + m[1]] = !!(j && j.intrinsic === true);
  });
  const appOf = function (rel) { const m = /^(spirit\/app\/[^/]+)\//.exec(rel); return m && Object.prototype.hasOwnProperty.call(APPS, m[1]) ? m[1] : ''; };
  const asked = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');

  const intrinsicFiles = function () {
    return TREE.filter(function (rel) {
      const app = appOf(rel);
      if (!app || APPS[app] !== true || inTest(rel)) return false;
      if (asked && appOf(asked) !== app) return false;
      return (/\.js$/.test(rel) && rel.indexOf(app + '/element/') === 0) || rel.indexOf(app + '/type/') === 0;
    });
  };
  test.over('an intrinsic app holds no type folder and no element but its face, element/script.js', 0.4, intrinsicFiles, function (rel) {
    const app = appOf(rel);
    return rel === app + '/element/script.js';
  }, test.limit.slow, { why: 'it reads the tree from git' });

  const READERS = TREE.filter(function (rel) { return /\.(js|json)$/.test(rel) && !inTest(rel) && rel.indexOf('spirit/type/') !== 0; });
  const TEXTS = {};
  const textOf = function (rel) { if (!(rel in TEXTS)) TEXTS[rel] = readText(rel); return TEXTS[rel]; };
  const typeFiles = function () {
    return TREE.filter(function (rel) {
      if (!/^spirit\/type\/.+\/script\.js$/.test(rel) || inTest(rel)) return false;
      return !asked || asked.indexOf('spirit/type/') !== 0 || asked === rel;
    });
  };
  test.over('a type of spirit/type/ is named by the trunk or an intrinsic app, not by non-intrinsic apps alone', 0.4, typeFiles, function (rel) {
    const users = READERS.filter(function (f) { return textOf(f).indexOf(rel) !== -1; });
    if (!users.length) return true;
    return users.some(function (u) { const app = appOf(u); return !app || APPS[app] === true; });
  }, test.limit.slow, { why: 'it reads every script and json of the tree for the names of the types' });

  const elementFiles = function () {
    return TREE.filter(function (rel) {
      if (!/^spirit\/element\/.+\/script\.js$/.test(rel) || inTest(rel)) return false;
      return !asked || asked.indexOf('spirit/element/') !== 0 || asked === rel;
    });
  };
  const ELEMENT_READERS = TREE.filter(function (rel) { return /\.(js|json|html)$/.test(rel) && !inTest(rel); });
  test.over('an element of spirit/element/ named by one non-intrinsic app alone stands in that app\'s element folder', 0.4, elementFiles, function (rel) {
    const dir = rel.replace(/\/script\.js$/, '');
    const users = ELEMENT_READERS.filter(function (f) { return f.indexOf(dir + '/') !== 0 && textOf(f).indexOf(dir + '/') !== -1; });
    if (!users.length) return true;
    const apps = users.map(appOf);
    const one = apps[0];
    return !(one && APPS[one] === false && apps.every(function (a) { return a === one; }));
  }, test.limit.slow, { why: 'it reads every script of the tree for the paths of the elements' });

  const inTree = function (rel) { return TREE.indexOf(rel) !== -1; };
  const isBranch = function (app) { return isFile(app + '/api.js') || tools.spirit.isBranchPath(app, inTree) === true; };
  const nonBranchDirs = function () {
    return Object.keys(APPS).filter(function (app) { return (!asked || appOf(asked) === app) && !isBranch(app); }).sort();
  };
  test.over('an app that is no branch holds no AGENTS.md and no <verb>.json', 0.4, nonBranchDirs, function (app) {
    if (isFile(app + '/AGENTS.md')) return false;
    const name = app.split('/').pop();
    return !TREE.some(function (rel) {
      if (rel.indexOf(app + '/') !== 0 || rel.slice(app.length + 1).indexOf('/') !== -1 || !/\.json$/.test(rel)) return false;
      if (rel === app + '/manifest.json' || rel === app + '/' + name + '.json') return false;
      const j = readJson(rel);
      return !!j && typeof j.description === 'string';
    });
  }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
