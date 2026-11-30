'use strict';
const SPIRIT = require('../../../../../script.js');
// spirit/run/spirit/testicle/test/app/any/appTreeRules/script.js
// A RULE MODULE OF THE APP GENERAL TEST: WHAT AN APP'S OWN TREE HOLDS (goal/G49.30; Andy: "so we need general rules for app
// branches", "intrinsic one must have no <app>/type/folder and only <app>/element/script.js if they have face components",
// "non intrinsic app may use intrinsic elements and types, but must keep their own types in <app>/type/ and their own elements in
// <app>/element/", "they are new general rules"; and why: "how else can apps ever ship separately???? from separate repos??").
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/typeRules/script.js says each).
// Its own test: ./test/script.js. Judged on disc, from the files git keeps or has not been told to ignore: no node is started.
//
//   1. an intrinsic app holds no type/ folder, and no element but its face, element/script.js (element.js while it is of the old
//      format): every other element and every type file of it is a red row of its own; its server parts are not judged.
//   2. a type of spirit/type/ is named by the trunk or an intrinsic app: one named by non-intrinsic apps alone, one or several, is a
//      red row of its own where it stands (goal/G49.36).
//   3. an app that is no branch holds no AGENTS.md and no <verb>.json (goal/G49.31): each one holding either is a red row.
//   4. an element of spirit/element/ that one non-intrinsic app alone names belongs in that app's element/ folder (goal/G49.33).
//      Rules 2 and 4 spare an intrinsic app: it holds no type/ folder and no element but its face.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// A file of an app judges the app rules, a type file the type rule; given nothing, every app and every type.
function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0 || p.indexOf('spirit/type/') === 0 || p.indexOf('spirit/element/') === 0;
}

// checks(scriptPath, tools): tools { test, run, spirit }; scriptPath '' judges the whole tree.
function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
  function readText(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } }
  function readJson(rel) { try { return JSON.parse(readText(rel)); } catch (e) { return null; } }
  // The tree: every file git keeps and every file not yet added that git does not ignore. A file tracked but deleted on disc is not there.
  let TREE = [];
  try {
    TREE = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 })
      .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);
  } catch (e) { TREE = []; }
  const inTest = function (rel) { return /(^|\/)test\//.test(rel); };
  // The app folders: each sub-folder of spirit/app/ holding its <name>.json or its manifest.json; its intrinsic as that file says it.
  const APPS = {};
  TREE.forEach(function (rel) {
    const m = /^spirit\/app\/([^/]+)\/([^/]+)\.json$/.exec(rel);
    if (!m || (m[2] !== 'manifest' && m[2] !== m[1])) return;
    const j = readJson(rel);
    const own = j && (m[2] === 'manifest' ? j : j.identity);
    APPS['spirit/app/' + m[1]] = !!(own && own.intrinsic === true);
  });
  const appOf = function (rel) { const m = /^(spirit\/app\/[^/]+)\//.exec(rel); return m && Object.prototype.hasOwnProperty.call(APPS, m[1]) ? m[1] : ''; };
  const asked = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');

  // 1. An intrinsic app's elements and types, each judged: its face alone may be there, and no type/ folder at all. ITS SERVER PARTS
  // ARE NOT JUDGED (goal/G49.36, Q1: "limit it to elements and types, so an intrinsic app keeps its server parts?", Andy: "yes"): its
  // server, its engine, its client and its script.js stand as any app's.
  const intrinsicFiles = function () {
    return TREE.filter(function (rel) {
      const app = appOf(rel);
      if (!app || APPS[app] !== true || inTest(rel)) return false;
      if (asked && appOf(asked) !== app) return false;
      return (/\.js$/.test(rel) && (rel.indexOf(app + '/element/') === 0 || rel === app + '/element.js')) || rel.indexOf(app + '/type/') === 0;
    });
  };
  test.over('an intrinsic app holds no type folder and no element but its face, element/script.js', 0.4, intrinsicFiles, function (rel) {
    const app = appOf(rel);
    return rel === app + '/element/script.js' || rel === app + '/element.js';
  }, test.limit.slow, { why: 'it reads the tree from git' });

  // 2. Every type of spirit/type/, judged by who names its path: one app alone, and nothing outside it, makes it that app's own.
  const READERS = TREE.filter(function (rel) { return /\.(js|json)$/.test(rel) && !inTest(rel) && rel.indexOf('spirit/type/') !== 0; });
  const TEXTS = {};
  const textOf = function (rel) { if (!(rel in TEXTS)) TEXTS[rel] = readText(rel); return TEXTS[rel]; };
  const typeFiles = function () {
    return TREE.filter(function (rel) {
      if (!/^spirit\/type\/.+\/script\.js$/.test(rel) || inTest(rel)) return false;
      return !asked || asked.indexOf('spirit/type/') !== 0 || asked === rel;
    });
  };
  // SPIRIT.TYPE IS THE TRUNK'S AND THE INTRINSIC APPS' (goal/G49.36; Andy: "a type that even multiple non-intrinsic apps share has still
  // no business in the intrinsic type tree"; "that's not the core's problem ... nothing forbids same-types in separate non-intrinsic
  // apps"): a type kept in spirit/type/ is named by the trunk or by an intrinsic app; named by non-intrinsic apps alone, one or several,
  // it is red. A type named by nobody is no app's own.
  test.over('a type of spirit/type/ is named by the trunk or an intrinsic app, not by non-intrinsic apps alone', 0.4, typeFiles, function (rel) {
    const users = READERS.filter(function (f) { return textOf(f).indexOf(rel) !== -1; });
    if (!users.length) return true;
    return users.some(function (u) { const app = appOf(u); return !app || APPS[app] === true; });
  }, test.limit.slow, { why: 'it reads every script and json of the tree for the names of the types' });

  // 4. Every element of spirit/element/, judged by who names its path: one non-intrinsic app alone, and nothing outside it, makes it
  // that app's own, which belongs in the app's element/ folder (Andy: "non intrinsic app may use intrinsic elements and types, but must
  // keep their own types in <app>/type/ and their own elements in <app>/element/"; goal/G49.33, the contactLabel element chat alone uses).
  // An intrinsic app's extra elements stand in spirit/element/ (rule 1), so one of its alone keeps the rule.
  const elementFiles = function () {
    return TREE.filter(function (rel) {
      if (!/^spirit\/element\/.+\/script\.js$/.test(rel) || inTest(rel)) return false;
      return !asked || asked.indexOf('spirit/element/') !== 0 || asked === rel;
    });
  };
  const ELEMENT_READERS = TREE.filter(function (rel) { return /\.(js|json|html)$/.test(rel) && !inTest(rel); });
  test.over('an element of spirit/element/ named by one non-intrinsic app alone stands in that app\'s element folder', 0.4, elementFiles, function (rel) {
    const dir = rel.replace(/\/script\.js$/, '');
    // A FOLDER IS ONE ELEMENT, ALL ITS PARTS (goal/G49.33, cw: search/icon, its list and row used by Icons and the app icon changer):
    // whoever names any path under its folder uses it.
    const users = ELEMENT_READERS.filter(function (f) { return f.indexOf(dir + '/') !== 0 && textOf(f).indexOf(dir + '/') !== -1; });
    if (!users.length) return true;
    const apps = users.map(appOf);
    const one = apps[0];
    return !(one && APPS[one] === false && apps.every(function (a) { return a === one; }));
  }, test.limit.slow, { why: 'it reads every script of the tree for the paths of the elements' });

  // 3. An app that is no branch holds no AGENTS.md and no <verb>.json (goal/G49.31; Andy: "every BRANCH must hold AGENTS.md and
  // <verb>.json files, apps like job are NOT branches and won't hold those files"). A branch is what the system says one is,
  // spirit.isBranchPath (script.js and client/script.js), or an old one with its api.js; its AGENTS.md is judged by
  // spirit/testicle/test/any/branchRules/script.js. A <verb>.json is a .json beside the app's manifest holding a description.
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

// The names its checks look for: none.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
