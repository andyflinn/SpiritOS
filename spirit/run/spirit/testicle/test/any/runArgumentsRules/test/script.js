'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/runArgumentsRules/test/script.js
// THE RUN-ARGUMENTS RULES MODULE ON A TREE OF ITS OWN (goal/G49.58, box v41, "AGREED, NOT BUILT", Andy 2026-12-08 20:16 to 20:35:
// "NO FUCKING PRODUCTION CODE READS FUCKING PRODUCTION CODE! - addendum to app manifest format: runArguments:spirit.type.boolean",
// "if the fuckin app has no fuckin run-arguments, the fuckin app needs no fuckin face on its own"; the box: "Tests (they may read
// code): runArguments is true exactly when run.json's request is not empty; an app with it true has an element built on the common part
// that draws no form, button or status of its own"). The module ../script.js hands out the usual { appliesTo, resource, own, forbids,
// checks } and says two tests, each judging the app a script handed to it belongs to (none handed: every app of the tree):
//   'its manifest says runArguments exactly when its run.json asks for arguments'
//   'an app that takes run arguments has an element built on the common part, drawing nothing of its own'
// Planted in a scratch run, apps with a manifest.json, a run.json and an element/script.js of each shape.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/runArgumentsRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

// The module is loaded inside each test, so one that does not exist yet is each test red and not a suite that never ran.
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/runArgumentsRules/script.js'); } catch (e) { return null; } }

const MANIFEST = function (extra) { return JSON.stringify(Object.assign({ icon: '🎲', label: 'Zz', intrinsic: false }, extra || {})); };
const REQUEST = JSON.stringify({ description: 'it runs', request: { word: 'spirit/type/string/word/script.js' }, reply: {} });
const NO_REQUEST = JSON.stringify({ description: 'it runs', request: {}, reply: {} });
const ON_COMMON = "'use strict';\nconst common = spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { return common.create(host, { app: 'spirit/app/zzx/script.js' }); } };\n";
const OWN_BUTTON = "'use strict';\nconst common = spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { var b = document.createElement('button'); host.appendChild(b); return common.create(host, {}); } };\n";
const OWN_FORM = "'use strict';\nconst common = spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { host.innerHTML = '<input><div class=status></div>'; return common.create(host, {}); } };\n";
const NOT_ON_COMMON = "'use strict';\nmodule.exports = { create: function (host) { var s = document.createElement('span'); host.appendChild(s); return { destroy: function () { s.remove(); } }; } };\n";

// An app: its folder under spirit/app/, a manifest (runArguments as given), a run.json when given, an element when given.
function app(name, o) {
  const dir = 'spirit/app/' + name;
  plant(dir + '/manifest.json', MANIFEST(o.manifest));
  plant(dir + '/script.js', "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  // runArguments applies to cgi apps (Andy, 2026-12-08 21:08, c): an app is judged when it has cgi/script.js.
  if (!o.noCgi) plant(dir + '/cgi/script.js', "'use strict';\n");
  if (o.server) plant(dir + '/server/script.js', "'use strict';\n");
  if (o.run) plant(dir + '/run.json', o.run);
  if (o.element) plant(dir + '/element/script.js', o.element);
  return dir + '/script.js';
}
// THE FIRST TEST: runArguments exactly when the request is not empty.
const SAYS_AND_ASKS = app('zzSaysAndAsks', { manifest: { runArguments: true }, run: REQUEST, element: ON_COMMON });
const SAYS_NOT_NO_ASK = app('zzNoneNoAsk', { manifest: {}, run: NO_REQUEST });
const FALSE_NO_ASK = app('zzFalseNoAsk', { manifest: { runArguments: false }, run: NO_REQUEST });
const NO_RUN = app('zzNoRun', { manifest: {} });
const ASKS_NOT_SAID = app('zzAsksNotSaid', { manifest: {}, run: REQUEST, element: ON_COMMON });
const ASKS_SAID_FALSE = app('zzAsksSaidFalse', { manifest: { runArguments: false }, run: REQUEST, element: ON_COMMON });
const SAYS_NO_ASK = app('zzSaysNoAsk', { manifest: { runArguments: true }, run: NO_REQUEST, element: ON_COMMON });
const SAYS_NO_RUN = app('zzSaysNoRun', { manifest: { runArguments: true }, element: ON_COMMON });
// THE SECOND TEST: an element on the common part, drawing nothing of its own.
const OWN_BUTTON_APP = app('zzOwnButton', { manifest: { runArguments: true }, run: REQUEST, element: OWN_BUTTON });
const OWN_FORM_APP = app('zzOwnForm', { manifest: { runArguments: true }, run: REQUEST, element: OWN_FORM });
const NOT_COMMON_APP = app('zzNotCommon', { manifest: { runArguments: true }, run: REQUEST, element: NOT_ON_COMMON });
const NO_ELEMENT_APP = app('zzNoElement', { manifest: { runArguments: true }, run: REQUEST });
// An app with no arguments keeps any element it likes: its face is its own, and it keeps its tile.
const FACE_APP = app('zzFace', { manifest: {}, run: NO_REQUEST, element: NOT_ON_COMMON });
const FACE_BUTTON_APP = app('zzFaceButton', { manifest: { runArguments: false }, run: NO_REQUEST, element: OWN_BUTTON });
// An app with no cgi script is no cgi app and is not judged (Andy, 2026-12-08 21:08: "the manifest:runArguments applies to cgi apps"): the testicle, a server app whose run takes a suite.
const SERVER_APP = app('zzServerApp', { manifest: {}, run: REQUEST, server: true, noCgi: true, element: NOT_ON_COMMON });
const NO_CGI_APP = app('zzNoCgi', { manifest: { runArguments: true }, run: NO_REQUEST, noCgi: true });
// A job app nested as the real ones are: spirit/app/cognitive/job/<name>/.
const NESTED = app('cognitive/job/zzNested', { manifest: { runArguments: true }, run: REQUEST, element: ON_COMMON });

// What checks says for one path, kept and not reported; the verdict of one title: true, false, or null when it was not said or the
// module is missing.
async function verdict(scriptPath, title) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}
const SAYS = 'its manifest says runArguments exactly when its run.json asks for arguments';
const ELEMENT = 'an app that takes run arguments has an element built on the common part, drawing nothing of its own';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it says both tests, under the titles of the box', 0.4, async function () {
  const RULE = module_();
  if (!RULE) return false;
  const titles = [];
  RULE.checks(SAYS_AND_ASKS, { test: { limit: test.limit, run: function (t) { titles.push(t); }, over: function (t) { titles.push(t); } }, run: PLANT, spirit: SPIRIT, node: { node: null } });
  return (titles.indexOf(SAYS) !== -1 && titles.indexOf(ELEMENT) !== -1) || false;
}, test.limit.quick);

test.run('an app whose manifest says runArguments true and whose run.json has a request is green', 0.4, async function () { return (await verdict(SAYS_AND_ASKS, SAYS)) === true; }, test.limit.quick);
test.run('a nested job app (spirit/app/cognitive/job/<name>) is judged as any other', 0.4, async function () { return (await verdict(NESTED, SAYS)) === true; }, test.limit.quick);
test.run('an app that says nothing of runArguments and whose request is empty is green: absent means false', 0.4, async function () { return (await verdict(SAYS_NOT_NO_ASK, SAYS)) === true; }, test.limit.quick);
test.run('an app that says runArguments false and whose request is empty is green', 0.4, async function () { return (await verdict(FALSE_NO_ASK, SAYS)) === true; }, test.limit.quick);
test.run('an app with no run.json that says nothing of runArguments is green', 0.4, async function () { return (await verdict(NO_RUN, SAYS)) === true; }, test.limit.quick);
test.run('an app whose request is not empty and whose manifest says nothing of runArguments is red', 0.4, async function () { return (await verdict(ASKS_NOT_SAID, SAYS)) === false; }, test.limit.quick);
test.run('an app whose request is not empty and whose manifest says runArguments false is red', 0.4, async function () { return (await verdict(ASKS_SAID_FALSE, SAYS)) === false; }, test.limit.quick);
test.run('an app whose manifest says runArguments true and whose request is empty is red', 0.4, async function () { return (await verdict(SAYS_NO_ASK, SAYS)) === false; }, test.limit.quick);
test.run('an app whose manifest says runArguments true and that has no run.json is red', 0.4, async function () { return (await verdict(SAYS_NO_RUN, SAYS)) === false; }, test.limit.quick);

test.run('an app with runArguments true whose element requires the common part, calls its create and draws nothing else is green', 0.4, async function () { return (await verdict(SAYS_AND_ASKS, ELEMENT)) === true; }, test.limit.quick);
test.run('an app with runArguments true whose element creates a button of its own is red', 0.4, async function () { return (await verdict(OWN_BUTTON_APP, ELEMENT)) === false; }, test.limit.quick);
test.run('an app with runArguments true whose element writes an input or a status line of its own is red', 0.4, async function () { return (await verdict(OWN_FORM_APP, ELEMENT)) === false; }, test.limit.quick);
test.run('an app with runArguments true whose element is not built on the common part is red', 0.4, async function () { return (await verdict(NOT_COMMON_APP, ELEMENT)) === false; }, test.limit.quick);
test.run('an app with runArguments true that has no element is red', 0.4, async function () { return (await verdict(NO_ELEMENT_APP, ELEMENT)) === false; }, test.limit.quick);
test.run('an app with runArguments false keeps an element of its own: green, even one that draws a button', 0.4, async function () {
  return ((await verdict(FACE_APP, ELEMENT)) === true && (await verdict(FACE_BUTTON_APP, ELEMENT)) === true) || false;
}, test.limit.quick);
test.run('an app with no cgi script, a server app whose run takes arguments, is not judged: green in both tests, whatever its manifest says', 0.4, async function () {
  return ((await verdict(SERVER_APP, SAYS)) === true && (await verdict(SERVER_APP, ELEMENT)) === true && (await verdict(NO_CGI_APP, SAYS)) === true && (await verdict(NO_CGI_APP, ELEMENT)) === true) || false;
}, test.limit.quick);
test.run('a script that belongs to no app is green in both tests', 0.4, async function () {
  plant('spirit/zz/loose/script.js', "'use strict';\n");
  return ((await verdict('spirit/zz/loose/script.js', SAYS)) === true && (await verdict('spirit/zz/loose/script.js', ELEMENT)) === true) || false;
}, test.limit.quick);
test.run('handed no script it judges every app: one bad app anywhere makes it red', 0.4, async function () {
  return ((await verdict('', SAYS)) === false && (await verdict('', ELEMENT)) === false) || false;
}, test.limit.quick);
test.run('a script of another app does not make this app red', 0.4, async function () {
  return ((await verdict(SAYS_AND_ASKS, SAYS)) === true && (await verdict(ASKS_NOT_SAID, SAYS)) === false && (await verdict(SAYS_AND_ASKS, ELEMENT)) === true) || false;
}, test.limit.quick);
