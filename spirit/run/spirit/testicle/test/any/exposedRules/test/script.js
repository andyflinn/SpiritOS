'use strict';
const fs = require('fs');
const path = require('path');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const RULE = spirit.requireScript('spirit/testicle/test/any/exposedRules/script.js');
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/exposedRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const ASK = 'requireS' + 'cript';
const TITLE = 'no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it';
const RUN = path.join(ROOT, 'spirit', 'run');
function plant(rel, text) { const at = path.join(RUN, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function load(p) { return 'spirit.' + ASK + "('" + p + "')"; }

plant('spirit/zzTool/script.js', "'use strict';\nfunction shown() { return 1; }\nfunction hidden() { return 2; }\nmodule.exports = { shown: shown };\n");
plant('spirit/zzBranch/script.js', "'use strict';\nmodule.exports = {};\n");
plant('spirit/zzBranch/part/script.js', "'use strict';\nmodule.exports = { open: function () {} };\n");
const FILED = {
  'spirit/zzTool/script.js': ['spirit.zzTool.shown'],
  'spirit/zzBranch/part/script.js': ['spirit.zzBranch.part.open'],
  'spirit/zzBranch/hall/room/script.js': ['spirit.zzBranch.hall.room.open'],
  'spirit/script.js': ['spirit.' + ASK, 'spirit.runRoot'],
  'spirit/zzVerb/script.js': ['spirit.zzVerb.script.search'],
};
const exposedOf = function (p) { return Promise.resolve(FILED[p] ? RULE.namesIn(p, FILED[p]) : null); };

const HELD = plant('spirit/zzHeld/script.js', "'use strict';\nconst T = " + load('spirit/zzTool/script.js') + ";\nmodule.exports = { one: function () { return T.shown(); } };\n");
const HELD_PAST = plant('spirit/zzHeldPast/script.js', "'use strict';\nconst T = " + load('spirit/zzTool/script.js') + ";\nmodule.exports = { one: function () { return T.hidden(); } };\n");
const DIRECT_PAST = plant('spirit/zzDirectPast/script.js', "'use strict';\nmodule.exports = { one: function () { return " + load('spirit/zzTool/script.js') + ".hidden(); } };\n");
const SPREAD_PAST = plant('spirit/zzSpreadPast/script.js', "'use strict';\nconst { shown, hidden } = " + load('spirit/zzTool/script.js') + ";\nmodule.exports = { shown: shown, hidden: hidden };\n");
const COMPUTED = plant('spirit/zzComputed/script.js', "'use strict';\nconst T = " + load('spirit/zzTool/script.js') + ";\nmodule.exports = { one: function (k) { return T[k](); } };\n");
const CHAIN = plant('spirit/zzChain/script.js', "'use strict';\nmodule.exports = { one: function () { return spirit.zzBranch.part.open(spirit.runRoot); } };\n");
const CHAIN_PAST = plant('spirit/zzChainPast/script.js', "'use strict';\nmodule.exports = { one: function () { return spirit.zzBranch.part.shut(); } };\n");
const CORE_PAST = plant('spirit/zzCorePast/script.js', "'use strict';\nmodule.exports = { one: function () { return spirit.zzNoSuchMember; } };\n");
const UNFILED = plant('spirit/zzUnfiled/script.js', "'use strict';\nconst B = " + load('spirit/zzBranch/script.js') + ";\nmodule.exports = { one: function () { return B.anything; } };\n");
const OWN = plant('spirit/zzOwn/script.js', "'use strict';\nfunction inner() { return 3; }\nconst table = { a: inner };\nmodule.exports = { one: function (k) { return table[k]() + inner(); } };\n");
const STRUNG = plant('spirit/zzStrung/script.js', "'use strict';\nconst planted = \"const T = " + load('spirit/zzTool/script.js').replace(/'/g, "\\'") + "; T.hidden(); spirit.zzNoSuchMember;\";\nmodule.exports = { planted: planted };\n");
plant('spirit/zzBranch/hall/room/script.js', "'use strict';\nmodule.exports = { open: function () {} };\n");
const WALK = plant('spirit/zzWalk/script.js', "'use strict';\nmodule.exports = { one: function () { return spirit.zzBranch.hall && spirit.zzBranch.hall.room.open(); } };\n");
const PLANTED = plant('spirit/zzPlanted/script.js', "'use strict';\nwindow.spirit.zzMine = { a: 1 };\nmodule.exports = { one: function () { return spirit.zzMine.a; } };\n");
const SHADOW = plant('spirit/zzShadow/script.js', "'use strict';\nfunction a() { const o = spirit; return o.runRoot; }\nfunction b() { const o = 'xy'; return o.slice(1); }\nmodule.exports = { a: a, b: b };\n");
plant('spirit/zzVerb/script.js', "'use strict';\nmodule.exports = { 'script.search': function () {} };\n");
const DOTTED = plant('spirit/zzDotted/script.js', "'use strict';\nconst V = " + load('spirit/zzVerb/script.js') + ";\nmodule.exports = { one: function () { return V['script.search']() && " + load('spirit/zzVerb/script.js') + "['script.search'](); } };\n");
const DOTTED_PAST = plant('spirit/zzDottedPast/script.js', "'use strict';\nconst V = " + load('spirit/zzVerb/script.js') + ";\nmodule.exports = { one: function () { return V['script.gone'](); } };\n");
const OUTSIDE = plant('spirit/zzOutside/script.js', "'use strict';\nconst W = " + load('spirit/zzWorldOnly/script.js') + ";\nconst C = " + load('spirit/element/markdownIt/zzLib.js') + ";\nmodule.exports = { one: function () { return W.anything() + C.whatever(); } };\n");
plant('spirit/element/markdownIt/zzLib.js', "'use strict';\nmodule.exports = {};\n");
const CALLED = plant('spirit/zzCalled/script.js', "'use strict';\nconst got = " + load('spirit/zzTool/script.js') + ".shown();\nmodule.exports = { one: function () { return got.whatever; } };\n");

const judged = function (rel) { return RULE.judgeFile(rel, fs.readFileSync(path.join(RUN, rel), 'utf8'), RUN, exposedOf); };

test.run('it hands out appliesTo, its resource none, own false, its forbids, checks, usesOf, namesIn and judgeFile', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.usesOf === 'function' && typeof RULE.namesIn === 'function' && typeof RULE.judgeFile === 'function') || false;
}, test.limit.quick);
test.run('appliesTo takes every .js file and nothing else', 0.4, function () {
  return RULE.appliesTo('spirit/zzTool/script.js') && RULE.appliesTo('spirit/zzTool/test/script.js') && !RULE.appliesTo('spirit/zzTool/test/script.md');
}, test.limit.quick);
test.run('usesOf finds a name used through a variable holding a loaded script, on the answer itself, in a destructuring, on a spirit path and on the spirit object, and a computed name', 0.4, function () {
  const at = function (rel) { return RULE.usesOf(fs.readFileSync(path.join(RUN, rel), 'utf8'), RUN); };
  const has = function (uses, p, name) { return uses.some(function (u) { return u.path === p && (name === '[]' ? u.computed === true : u.name === name); }); };
  return has(at(HELD_PAST), 'spirit/zzTool/script.js', 'hidden') && has(at(DIRECT_PAST), 'spirit/zzTool/script.js', 'hidden') &&
    has(at(SPREAD_PAST), 'spirit/zzTool/script.js', 'hidden') && has(at(CHAIN_PAST), 'spirit/zzBranch/part/script.js', 'shut') &&
    has(at(CORE_PAST), 'spirit/script.js', 'zzNoSuchMember') && has(at(COMPUTED), 'spirit/zzTool/script.js', '[]');
}, test.limit.quick);
test.run('usesOf finds nothing in a string a script plants, and holds no variable that keeps what a call on a loaded script answered', 0.4, function () {
  const strung = RULE.usesOf(fs.readFileSync(path.join(RUN, STRUNG), 'utf8'), RUN);
  const called = RULE.usesOf(fs.readFileSync(path.join(RUN, CALLED), 'utf8'), RUN);
  return strung.length === 0 && called.some(function (u) { return u.name === 'shown'; }) && !called.some(function (u) { return u.name === 'whatever'; });
}, test.limit.quick);
test.run('namesIn takes from what testicle files for a script the first name after the script\'s own path, and the whole dotted name after it', 0.4, function () {
  const names = RULE.namesIn('spirit/zzBranch/part/script.js', ['spirit.zzBranch.part.open', 'spirit.zzBranch.part.set.name', 'spirit.zzOther.open']);
  const core = RULE.namesIn('spirit/script.js', ['spirit.runRoot', 'spirit.set.name']);
  return JSON.stringify(names) === JSON.stringify(['open', 'set', 'set.name']) && JSON.stringify(core) === JSON.stringify(['runRoot', 'set', 'set.name']);
}, test.limit.quick);
test.run('judgeFile: a script using only exposed names, through a variable, a spirit path or the spirit object, is green', 0.6, async function () {
  return (await judged(HELD)) === true && (await judged(CHAIN)) === true;
}, test.limit.quick);
test.run('judgeFile: a name a loaded script does not expose is red, through a variable, on the answer, in a destructuring, on a spirit path and on the spirit object', 0.6, async function () {
  const all = await Promise.all([HELD_PAST, DIRECT_PAST, SPREAD_PAST, CHAIN_PAST, CORE_PAST].map(judged));
  return all.every(function (v) { return v === false; });
}, test.limit.quick);
test.run('judgeFile: a computed name on a loaded script is red, and a use of a script testicle filed nothing for is red', 0.6, async function () {
  return (await judged(COMPUTED)) === false && (await judged(UNFILED)) === false;
}, test.limit.quick);
test.run('judgeFile: a script reaching its own functions, by name or computed on its own table, is green', 0.6, async function () {
  return (await judged(OWN)) === true && (await judged(STRUNG)) === true;
}, test.limit.quick);
test.run('judgeFile: a spirit path walked through a folder to a script placed deeper is no use of the script above it, and a name a script puts on the spirit object itself is its own: both green', 0.6, async function () {
  return (await judged(WALK)) === true && (await judged(PLANTED)) === true && (await judged(CORE_PAST)) === false;
}, test.limit.quick);
test.run('judgeFile: a dotted verb named by a string in brackets counts as that name: green when testicle files it, red when not', 0.6, async function () {
  return (await judged(DOTTED)) === true && (await judged(DOTTED_PAST)) === false && (await judged(COMPUTED)) === false;
}, test.limit.quick);
test.run('judgeFile: a use of a script the tree does not hold, or of a vendored one, is not judged here: green', 0.6, async function () {
  return (await judged(OUTSIDE)) === true && (await judged(UNFILED)) === false;
}, test.limit.quick);
test.run('judgeFile: a name that holds the spirit object in one function and something else in another is no holder of the spirit object: green', 0.6, async function () {
  return (await judged(SHADOW)) === true;
}, test.limit.quick);
test.run('checks judges a script through testicle\'s filing on the node it runs with: a reach past what spirit/time exposes is red, its exposed local is green', 0.6, async function () {
  plant('spirit/time/script.js', fs.readFileSync(path.join(spirit.runRoot, 'spirit/time/script.js'), 'utf8'));
  const good = plant('spirit/zzTimeGood/script.js', "'use strict';\nconst T = " + load('spirit/time/script.js') + ";\nmodule.exports = { one: function () { return T.local(1); } };\n");
  const bad = plant('spirit/zzTimeBad/script.js', "'use strict';\nconst T = " + load('spirit/time/script.js') + ";\nmodule.exports = { one: function () { return T.zzNotExposed(1); } };\n");
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); } };
  RULE.checks(good, { test: T, run: RUN });
  RULE.checks(bad, { test: T, run: RUN });
  const mine = kept.filter(function (k) { return k.title === TITLE; });
  if (mine.length !== 2) return false;
  const one = function (k) { const f = typeof k.files === 'function' ? k.files() : k.files; return Promise.resolve(k.judge(f[0])); };
  return (await one(mine[0])) === true && (await one(mine[1])) === false;
}, test.limit.slow, { why: 'it asks testicle on the node for what spirit/time exposes' });
