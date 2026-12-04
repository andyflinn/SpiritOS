'use strict';

// spirit/run/spirit/app/publishData/test/script.js
// THE publishData APP'S INTERFACE, spirit/app/publishData/script.js (goal/G49.32, box v7: the one-shot jobs "become cgi apps with a verb run", each
// "script.js declaring the one verb run", "run.json", run taking nothing; spec: ./script.md). Judged on disc and in node: no node
// is started. One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const DIR = 'spirit/app/publishData';
const FILE = path.join(RUN, DIR, 'script.js');
const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
const own = function () { return (read(DIR + '/script.js') || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); };
const W = {};

test.run('its script.js loads in node and declares its verbs', 0.2, function () {
  try { W.m = require(FILE); } catch (e) { W.m = null; }
  return (!!W.m && !!W.m.verbs && typeof W.m.verbs === 'object') || false;
}, test.limit.quick);
// ITS FILE LISTS THE NAME, THE LOADER PUTS THE TABLE FROM run.json IN ITS PLACE (goal/G49.42, the one place): the list from the
// file, the table as every caller gets it, spirit.requireScript.
test.run('its one verb is run, and run takes nothing', 0.4, async function () {
  if (!W.m) return false;
  // The names copied first: the loader puts its table on this same export once it has loaded the file.
  const listed = JSON.stringify(W.m.verbs);
  let b = null; try { b = await SPIRIT.requireScript(DIR + '/script.js'); } catch (e) { b = null; }
  return (listed === '["run"]' && !!b && JSON.stringify(Object.keys(b.verbs || {})) === '["run"]' && JSON.stringify(b.verbs.run) === '{}') || false;
}, test.limit.quick);
test.run('its run.json describes run and takes nothing, as script.js declares it', 0.4, function () {
  let j = null; try { j = JSON.parse(read(DIR + '/run.json')); } catch (e) { j = null; }
  return (!!j && typeof j.description === 'string' && !!j.description.trim() && JSON.stringify(j.request || {}) === '{}') || false;
}, test.limit.quick);
test.run('it requires its own client, spirit/app/publishData/client/script.js, and no other script', 0.4, function () {
  const named = own().match(/requireScript\(\s*'([^']+)'\s*\)/g) || [];
  const paths = named.map(function (r) { return /'([^']+)'/.exec(r)[1]; }).filter(function (p, i, a) { return a.indexOf(p) === i; });
  return (JSON.stringify(paths) === JSON.stringify(['spirit/app/publishData/client/script.js'])) || false;
}, test.limit.quick);
test.run('in node, requiring it brings its client, at spirit.app.publishData.client', 0.2, async function () {
  const s = globalThis.spirit;
  try { await Promise.resolve(s.requireScript(DIR + '/script.js')); } catch (e) { return false; }
  const c = s.app && s.app.publishData && s.app.publishData.client;
  return (!!c && typeof c === 'object') || false;
}, test.limit.quick);
test.run('its folder is a cgi app and a branch: cgi/script.js beside it and its client, no server and no face', 0.4, function () {
  const p = SPIRIT.appParts(DIR);
  return (has(p.cgi) && has(p.script) && has(p.client) && has(p.manifest) && !has(p.server) && !has(p.face) &&
    SPIRIT.isAppPath(DIR, has, read) === true && SPIRIT.isBranchPath(DIR, has) === true) || false;
}, test.limit.quick);
