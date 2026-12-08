'use strict';
// spirit/run/spirit/testicle/test/any/runArgumentsRules/script.js
// A RULE MODULE OF THE GENERAL TEST: AN APP'S MANIFEST SAYS WHETHER ITS RUN TAKES ARGUMENTS, AND AN APP THAT DOES HAS AN ELEMENT ON THE COMMON PART
// (goal/G49.58, step 5; Andy, 2026-12-08 20:28: "NO FUCKING PRODUCTION CODE READS FUCKING PRODUCTION CODE! - addendum to app manifest format:
// runArguments:spirit.type.boolean"; 20:18: "if the fuckin app has no fuckin run-arguments, the fuckin app needs no fuckin face on its own"). The box:
// "Tests (they may read code): runArguments is true exactly when run.json's request is not empty; an app with it true has an element built on the common
// part that draws no form, button or status of its own." Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// WHAT IT JUDGES. Given a script, the app it belongs to: the nearest folder above it holding a manifest.json, under spirit/app/ (a job app nested as
// spirit/app/cognitive/job/<name>/ included); given none, every app of the tree. A script that belongs to no app is green. Two tests, each over those apps.
const SPIRIT = require('../../../../script.js');

const COMMON = 'spirit/element/oneShotJobElement/script.js';

function appliesTo(scriptPath) {
  // Every script: the app it belongs to is judged; given none, every app of the tree.
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8'); } catch (e) { return null; } };
  const json = function (rel) { const t = read(rel); if (t === null) return null; try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
  // The nearest folder above a script holding a manifest.json, under spirit/app/; '' for a script that belongs to no app.
  const appOf = function (rel) {
    let dir = rel.slice(0, rel.lastIndexOf('/'));
    while (dir.indexOf('spirit/app/') === 0) {
      if (fs.existsSync(path.join(RUN, ...dir.split('/'), 'manifest.json'))) return dir;
      if (dir.lastIndexOf('/') < 0) break;
      dir = dir.slice(0, dir.lastIndexOf('/'));
    }
    return '';
  };
  // Every app of the tree, by its folder.
  const allApps = function () {
    const out = [];
    (function walk(dir) {
      let names = [];
      try { names = fs.readdirSync(path.join(RUN, ...dir.split('/')), { withFileTypes: true }); } catch (e) { return; }
      if (names.some(function (d) { return d.isFile() && d.name === 'manifest.json'; })) out.push(dir);
      names.forEach(function (d) { if (d.isDirectory() && d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.') walk(dir + '/' + d.name); });
    }('spirit/app'));
    return out.sort();
  };
  // The tests' own judgement of one app by its folder.
  const asks = function (dir) { const r = json(dir + '/run.json'); return !!(r && r.request && typeof r.request === 'object' && Object.keys(r.request).length > 0); };
  const says = function (dir) { const m = json(dir + '/manifest.json'); return !!m && m.runArguments === true; };
  const SAYS_OK = function (dir) { return says(dir) === asks(dir); };
  const OWN = /createElement\(\s*['"](button|input|textarea|select|form)['"]\s*\)|<\s*(button|input|textarea|select|form)\b/i;
  const REQUIRES = new RegExp('requireScript\\(\\s*[\'"]' + COMMON.replace(/[./]/g, '\\$&') + '[\'"]\\s*\\)');
  const ELEMENT_OK = function (dir) {
    if (!says(dir)) return true;
    const t = read(dir + '/element/script.js');
    if (t === null) return false;
    const code = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
    return REQUIRES.test(code) && /\.create\(/.test(code) && !OWN.test(code);
  };
  // One list, one judge: a script handed is judged as the app it belongs to (a script of no app is green); none handed, every app of the tree.
  const files = function () { if (asked) return [asked]; const l = allApps().map(function (d) { return d + '/script.js'; }); return l.length ? l : null; };
  // THE RUN ROW IS A CGI APP'S (goal/G49.58; Andy, 2026-12-08 21:08: "the manifest:runArguments applies to cgi apps and means app search does NOT draw a tile for it"):
  // an app with no cgi/script.js (the testicle, a server app whose verb run is an ordinary verb) has no Run row and is not judged here.
  const of = function (ok) { return function (rel) { const dir = appOf(rel); return dir === '' || !fs.existsSync(path.join(RUN, ...dir.split('/'), 'cgi', 'script.js')) ? true : ok(dir); }; };
  test.over('its manifest says runArguments exactly when its run.json asks for arguments', 0.4, files, of(SAYS_OK), test.limit.quick);
  test.over('an app that takes run arguments has an element built on the common part, drawing nothing of its own', 0.4, files, of(ELEMENT_OK), test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
