'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/labCallRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/labCallRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const POST = "'use strict';\nfunction ask(base) { return fetch(base + '/spirit', { method: 'POST', body: JSON.stringify({ call: 'spirit.branch', args: {} }) }); }\n";
const SAME = "'use strict';\nfunction ask() { return fetch('/spirit', { method: 'POST', body: JSON.stringify({ call: 'spirit.branch', args: {} }) }); }\n";
const STRUNG = "'use strict';\nconst PAGE = \"fetch(base + '/spirit', { method: 'POST' })\";\n";
const UP = "'use strict';\nfunction up(base) { return fetch(base + '/').then(function (r) { return r.status > 0; }); }\n";
const SUBSCRIBE = "'use strict';\nfunction s(base) { return fetch(base + '/spirit', { method: 'POST', body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) }); }\n";
const RELAY = "'use strict';\nfunction s(base) { return fetch(base + '/spirit', { method: 'POST', body: JSON.stringify({ call: 'spirit.relay.stream', args: {} }) }); }\n";
const reds = function (rel, text) { return RULE.ownCalls(rel, text).length; };

test.run('it hands out appliesTo, resource none, own false, its forbids, checks and ownCalls', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.ownCalls === 'function') || false;
}, test.limit.quick);
test.run('it applies to product scripts, not to suites', 0.4, function () {
  return (RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/zz/test/script.js') === false) || false;
}, test.limit.quick);
test.run('a product script posting to a node at a base of its own is red', 0.8, function () {
  return reds('spirit/zz/script.js', POST) === 1 || false;
}, test.limit.quick);
test.run('a product script posting to its own page origin is red: only the core is that door', 0.8, function () {
  return reds('spirit/zz/script.js', SAME) === 1 || false;
}, test.limit.quick);
test.run('the core\'s doors, spirit/script.js and spirit/shell/boot/script.js, post freely', 0.8, function () {
  return (reds('spirit/script.js', SAME) === 0 && reds('spirit/shell/boot/script.js', SAME) === 0) || false;
}, test.limit.quick);
test.run('in headLessChrome only the post inside labCall goes free: the same post in another of its functions is red, and labCall elsewhere is no door', 0.8, function () {
  const TOOL = 'spirit/testicle/headLessChrome/script.js';
  const CALL = "'use strict';\nfunction labCall(port, verb) {\n  return fetch('http://127.0.0.1:' + port + '/spirit', { method: 'POST', body: JSON.stringify({ call: verb, args: {} }) });\n}\n";
  const OTHER = "function other(base) {\n  return fetch(base + '/spirit', { method: 'POST', body: '{}' });\n}\n";
  return (reds(TOOL, CALL) === 0 && reds(TOOL, CALL + OTHER) === 1 && reds(TOOL, OTHER + CALL) === 1 && reds('spirit/zz/script.js', CALL) === 1) || false;
}, test.limit.quick);
test.run('a fetch written inside a string is no post, and a fetch of a node\'s root is no post to /spirit', 0.6, function () {
  return (reds('spirit/zz/script.js', STRUNG) === 0 && reds('spirit/zz/script.js', UP) === 0) || false;
}, test.limit.quick);
test.run('the three stream reads post freely in their own scripts, and nowhere else', 0.8, function () {
  const JOB = 'spirit/testicle/jobStream/script.js';
  const MEASURE = 'spirit/app/testicle/job/publishdata/measure/script.js';
  return (reds(JOB, SUBSCRIBE) === 0 && reds(MEASURE, SUBSCRIBE) === 0 && reds(MEASURE, RELAY) === 0
    && reds(JOB, RELAY) === 1 && reds(JOB, POST) === 1 && reds(MEASURE, POST) === 1 && reds('spirit/zz/script.js', SUBSCRIBE) === 1) || false;
}, test.limit.quick);
test.run('checks judges every product script of a tree: the planted post red, its neighbours and its suite green', 0.8, async function () {
  const plant = function (rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); };
  plant('spirit/zz/script.js', POST);
  plant('spirit/zy/script.js', UP);
  plant('spirit/zz/test/script.js', POST);
  const kept = [];
  const T = { limit: test.limit, over: function (title, severity, files, judge) { kept.push({ files: files, judge: judge }); }, run: function () {} };
  RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT });
  if (kept.length !== 1) return false;
  const files = kept[0].files() || [];
  const red = files.filter(function (rel) { return kept[0].judge(rel) !== true; });
  return (files.indexOf('spirit/zz/test/script.js') === -1 && files.indexOf('spirit/zy/script.js') !== -1 && red.join() === 'spirit/zz/script.js') || false;
}, test.limit.quick);
