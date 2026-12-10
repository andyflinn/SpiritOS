'use strict';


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
test.run('it keeps no store of its own: no database and no file of its own is opened but the state.json of a script', 0.4, function () {
  const own = code();
  const writes = own.match(/writeFileSync\([^,]*,/g) || [];
  return (!/node:sqlite|DatabaseSync/.test(own) && writes.length > 0 && writes.every(function (w) { return w === 'writeFileSync(here.file,'; })) || false;
}, test.limit.quick);
test.run('its scripts come from testicle.script.search and it walks the disk no more', 0.4, function () {
  const own = code();
  return (/script\.search/.test(own) && !/readdirSync/.test(own)) || false;
}, test.limit.quick);
