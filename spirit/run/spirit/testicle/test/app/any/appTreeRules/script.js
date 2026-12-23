'use strict';
function underTest(p) { return spirit.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');

function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0 || p.indexOf('spirit/type/') === 0 || p.indexOf('spirit/element/') === 0;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = tools.fs || require('fs');
  function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
  function readText(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } }
  function readJson(rel) { try { return JSON.parse(readText(rel)); } catch (e) { return null; } }
  let TREE = [];
  try {
    TREE = tools.files().all.map(function (f) { return f.replace(/^spirit\/run\//, ''); });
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

  const READERS = TREE.filter(function (rel) { return /\.(js|json)$/.test(rel) && !inTest(rel); });
  const TEXTS = {};
  const textOf = function (rel) { if (!(rel in TEXTS)) TEXTS[rel] = readText(rel); return TEXTS[rel]; };
  let TYPE_USERS = null;
  const typeUsers = function (rel) {
    if (!TYPE_USERS) {
      TYPE_USERS = Object.create(null);
      READERS.forEach(function (f) {
        const re = /spirit\/type\/[\w.\-\/]*?script\.js/g;
        const t = textOf(f);
        let m = null;
        while ((m = re.exec(t))) { const list = TYPE_USERS[m[0]] = TYPE_USERS[m[0]] || []; if (list.indexOf(f) === -1) list.push(f); }
      });
    }
    return TYPE_USERS[rel] || [];
  };
  const typeFiles = function () {
    return TREE.filter(function (rel) {
      if (!/^spirit\/type\/.+\/script\.js$/.test(rel) || inTest(rel)) return false;
      return !asked || asked.indexOf('spirit/type/') !== 0 || asked === rel;
    });
  };
  test.over('a type of spirit/type/ is named by the trunk or an intrinsic app, not by non-intrinsic apps alone', 0.4, typeFiles, function (rel) {
    const users = typeUsers(rel).filter(function (f) { return f !== rel && textOf(f).indexOf(rel) !== -1; });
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
