'use strict';

// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/cgi/test/script.js
// The tests of spirit/app/cognitive/job/identifyDocStaleness/cgi/script.js, and of no other module (spec: ./script.md). What the cgi does with a
// scratch node, a stand-in model and planted scripts is tried by the app's own test, ../../test/script.js; here the file's contract is read: it serves
// the two verbs the app declares, it hands the agent the job file the app holds, and it keeps no store of its own. One test.run per test (goal/G47.2).

const SPIRIT = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const APP = path.join(__dirname, '..', '..');
const code = function () { return fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); };

test.run('it serves the verbs the app declares, run and complain, and no other', 0.4, function () {
  const served = /appServer\.serve\(\{([\s\S]*)\}\);/.exec(code());
  if (!served) return false;
  const names = (served[1].match(/^\s{2}([a-z]+): \{/gm) || []).map(function (l) { return l.replace(/[\s:{]/g, ''); });
  const declared = require(path.join(APP, 'script.js')).verbs;
  return (JSON.stringify(names) === JSON.stringify(declared)) || false;
}, test.limit.quick);
test.run('it hands the agent the job file the app holds, and the callback is its own complain', 0.4, function () {
  const own = code();
  return (own.indexOf("'/cognitive/job/identifyDocStaleness.json'") !== -1 && fs.existsSync(path.join(APP, 'cognitive', 'job', 'identifyDocStaleness.json')) && /APP \+ '\.complain'/.test(own)) || false;
}, test.limit.quick);
test.run('it keeps no store of its own: no database and no file of its own is opened but the test/script.json of a script', 0.4, function () {
  const own = code();
  return (!/node:sqlite|DatabaseSync/.test(own) && (own.match(/writeFileSync\(/g) || []).length === 1) || false;
}, test.limit.quick);
// goal/G49.58, box v54, step 5: the testicle's script table is the one source of scripts; the job's "all scripts" comes from the verb
// testicle.script.search, then keeps those with a test/script.md; it walks the disk no more.
test.run('its scripts come from testicle.script.search and it walks the disk no more', 0.4, function () {
  const own = code();
  return (/script\.search/.test(own) && !/readdirSync/.test(own)) || false;
}, test.limit.quick);
