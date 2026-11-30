'use strict';
const SPIRIT = require('../../../../../../script.js');

// spirit/run/spirit/testicle/test/app/any/appTreeRules/test/script.js
// THE APP TREE RULES MODULE ON A TREE OF ITS OWN (goal/G49.30; spec: ./script.md). The box of goal/G49.27: "Each module has its own
// test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." A scratch run,
// a git tree of its own (the module reads the tree from git), planted with apps and types that keep each rule and ones that break
// it; ../script.js judges it, its checks kept here and not reported, and each file's verdict under each title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/appTreeRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/appTreeRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const GIT = { made: false };
fs.mkdirSync(PLANT, { recursive: true });
try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// RULE 1 LIMITS ELEMENTS AND TYPES ONLY (goal/G49.36, Q1; Andy: "yes" to "limit it to elements and types, so an intrinsic app keeps its
// server parts?"): an intrinsic app with a server keeps its server, engine, client and interface; only its elements and types are judged.
const INTRINSIC = 'an intrinsic app holds no type folder and no element but its face, element/script.js';
const AGENTS = 'an app that is no branch holds no AGENTS.md and no <verb>.json';
// SPIRIT.TYPE IS THE INTRINSIC TYPE TREE (goal/G49.36; Andy: "a type that even multiple non-intrinsic apps share has still no business in
// the intrinsic type tree", "that's not the core's problem ... nothing forbids same-types in separate non-intrinsic apps"): a type
// of spirit/type/ named by non-intrinsic apps alone, one or several, is red; one the trunk or an intrinsic app names keeps the rule.
const OWN_TYPE = 'a type of spirit/type/ is named by the trunk or an intrinsic app, not by non-intrinsic apps alone';
// What checks says, kept and not reported: for a title, each file the walk judged and its verdict.
async function verdicts(title) {
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); },
    after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT, forbids: {} });
  const one = kept.filter(function (k) { return k.title === title; })[0];
  if (!one) return null;
  const files = typeof one.files === 'function' ? await one.files() : one.files;
  const out = {};
  for (const f of files) { try { out[f] = (await one.judge(f)) === true; } catch (e) { out[f] = false; } }
  return out;
}

// The world: an intrinsic app of each kind, a non-intrinsic app, and types named by one app, by two, and by the trunk.
plant('spirit/app/zzold/zzold.json', JSON.stringify({ identity: { icon: 'z', label: 'Zz Old', intrinsic: true } }));
plant('spirit/app/zzold/element.js', '// face\n');
plant('spirit/app/zznew/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz New', intrinsic: true }));
plant('spirit/app/zznew/element/script.js', '// face\n');
plant('spirit/app/zzfat/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Fat', intrinsic: true }));
plant('spirit/app/zzfat/element/script.js', '// face\n');
plant('spirit/app/zzfat/helper.js', '// a script beside its face\n');
plant('spirit/app/zzfat/server/script.js', '// its server\n');
plant('spirit/app/zzfat/engine/script.js', '// its engine\n');
plant('spirit/app/zzfat/element/extra/script.js', '// an element beside its face\n');
plant('spirit/app/zzfat/type/string/zzOwn/script.js', '// a type of its own\n');
plant('spirit/app/zzfat/test/script.js', '// a test, not judged\n');
plant('spirit/app/zzmine/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Mine', intrinsic: false }));
plant('spirit/app/zzmine/script.js', "module.exports = { verbs: { a: { x: 'spirit/type/string/zzAlone/script.js', y: 'spirit/type/string/zzShared/script.js' } } };\n");
plant('spirit/app/zzmine/helper.js', '// a script of a non-intrinsic app\n');
plant('spirit/app/zzother/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Other', intrinsic: false }));
plant('spirit/app/zzother/script.js', "module.exports = { verbs: { b: { y: 'spirit/type/string/zzShared/script.js' } } };\n");
plant('spirit/zztrunk/script.js', "module.exports = { verbs: { c: { z: 'spirit/type/string/zzTrunk/script.js' } } };\n");
['zzAlone', 'zzShared', 'zzTrunk', 'zzNobody', 'zzMixed', 'zzTrunkToo'].forEach(function (t) { plant('spirit/type/string/' + t + '/script.js', 'module.exports = {};\n'); });
plant('spirit/app/zznew/helperTypes.json', JSON.stringify({ request: { m: 'spirit/type/string/zzMixed/script.js' } }));
plant('spirit/app/zzother/more.json', JSON.stringify({ request: { m: 'spirit/type/string/zzMixed/script.js', t: 'spirit/type/string/zzTrunkToo/script.js' } }));
plant('spirit/zztrunk/more.json', JSON.stringify({ request: { t: 'spirit/type/string/zzTrunkToo/script.js' } }));
// AGENTS.md and <verb>.json (goal/G49.31; Andy: "every BRANCH must hold AGENTS.md and <verb>.json files, apps like job are NOT
// branches and won't hold those files"): zzbranch is a branch holding both; zznew holds an AGENTS.md, zzverb a <verb>.json, and
// zzfat and zzother neither, none of them a branch.
plant('spirit/app/zzbranch/manifest.json', JSON.stringify({ icon: 'b', label: 'Zz Branch', intrinsic: false }));
plant('spirit/app/zzbranch/script.js', "module.exports = { verbs: { go: {} } };\n");
plant('spirit/app/zzbranch/client/script.js', 'module.exports = {};\n');
plant('spirit/app/zzbranch/go.json', JSON.stringify({ description: 'Go.', request: {} }));
plant('spirit/app/zzbranch/AGENTS.md', '# zzbranch\n');
plant('spirit/app/zznew/AGENTS.md', '# zznew\n');
plant('spirit/app/zzverb/manifest.json', JSON.stringify({ icon: 'v', label: 'Zz Verb', intrinsic: false }));
plant('spirit/app/zzverb/go.json', JSON.stringify({ description: 'Go.', request: {} }));
// Rules 2 and 4 spare an intrinsic app (goal/G49.33): zzIntr, a type named by zznew alone, keeps the type rule. Elements: zzElMine
// named by zzmine alone is red; zzElIntr named by zznew alone, and zzElShared by zzmine and zzother, keep the element rule.
plant('spirit/type/string/zzIntr/script.js', 'module.exports = {};\n');
plant('spirit/app/zznew/element/script.js', "// face\nrequire('spirit/type/string/zzIntr/script.js'); require('spirit/element/zzElIntr/script.js');\n");
['zzElMine', 'zzElIntr', 'zzElShared', 'zzElParts'].forEach(function (e) { plant('spirit/element/' + e + '/script.js', 'module.exports = { create: function () {} };\n'); });
// zzElParts: its script.js named by zzmine alone, its part row/script.js by zzother: the folder is shared (goal/G49.33, cw: search/icon).
plant('spirit/element/zzElParts/row/script.js', 'module.exports = { create: function () {} };\n');
plant('spirit/app/zzother/helper.js', "require('spirit/element/zzElParts/row/script.js');\n");
plant('spirit/app/zzmine/element/script.js', "// face\nrequire('spirit/element/zzElMine/script.js'); require('spirit/element/zzElShared/script.js'); require('spirit/element/zzElParts/script.js');\n");
plant('spirit/app/zzother/element/script.js', "// face\nrequire('spirit/element/zzElShared/script.js');\n");
const ELEMENT = "an element of spirit/element/ named by one non-intrinsic app alone stands in that app's element folder";
const V = {};

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to a file of an app, a type file, and the whole tree, and not to a trunk script', 0.4, function () {
  return (RULE.appliesTo('spirit/app/zz/x.js') && RULE.appliesTo('spirit/type/string/zz/script.js') && RULE.appliesTo('') && !RULE.appliesTo('spirit/net/script.js')) || false;
}, test.limit.quick);
test.run('the planted run is a git tree', 0.2, function () { return GIT.made || false; }, test.limit.quick);
test.run('the intrinsic rule judges the elements and types of intrinsic apps', 0.4, async function () {
  V.i = await verdicts(INTRINSIC);
  return (!!V.i && 'spirit/app/zzfat/element/extra/script.js' in V.i) || false;
}, test.limit.quick);
// NO OLD FORMAT (goal/G49.38; Andy: "eliminate ALL support and documentation for legacy app support"): a folder holding its
// <name>.json, intrinsic true in it, beside element.js, is no app, so nothing of it is judged as an intrinsic app's.
test.run('a folder of the old format, its <name>.json saying intrinsic true, is no app: none of its files is judged', 0.4, function () {
  return (!!V.i && !Object.keys(V.i).some(function (k) { return k.indexOf('spirit/app/zzold/') === 0; })) || false;
}, test.limit.quick);
test.run('an intrinsic app with its element/script.js alone keeps the rule', 0.4, function () {
  return (!!V.i && V.i['spirit/app/zznew/element/script.js'] === true) || false;
}, test.limit.quick);
test.run("an intrinsic app's element beside its face is red", 0.4, function () {
  return (!!V.i && V.i['spirit/app/zzfat/element/extra/script.js'] === false) || false;
}, test.limit.quick);
test.run("an intrinsic app's server parts are not judged: its server, its engine and a script beside its face", 0.4, function () {
  return (!!V.i && !('spirit/app/zzfat/server/script.js' in V.i) && !('spirit/app/zzfat/engine/script.js' in V.i) && !('spirit/app/zzfat/helper.js' in V.i)) || false;
}, test.limit.quick);
test.run("an intrinsic app's type folder is red", 0.4, function () {
  return (!!V.i && V.i['spirit/app/zzfat/type/string/zzOwn/script.js'] === false) || false;
}, test.limit.quick);
test.run("an intrinsic app's test is not judged, nor any script of a non-intrinsic app", 0.4, function () {
  return (!!V.i && !('spirit/app/zzfat/test/script.js' in V.i) && !('spirit/app/zzmine/helper.js' in V.i)) || false;
}, test.limit.quick);
test.run('the type rule judges every type of spirit/type/', 0.4, async function () {
  V.t = await verdicts(OWN_TYPE);
  return (!!V.t && ['zzAlone', 'zzShared', 'zzTrunk', 'zzNobody'].every(function (t) { return ('spirit/type/string/' + t + '/script.js') in V.t; })) || false;
}, test.limit.quick);
test.run('a type of spirit/type/ named by one non-intrinsic app alone is red', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzAlone/script.js'] === false) || false;
}, test.limit.quick);
test.run('a type named by two non-intrinsic apps alone is red too', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzShared/script.js'] === false) || false;
}, test.limit.quick);
test.run('a type named by an intrinsic app beside a non-intrinsic one keeps the rule', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzMixed/script.js'] === true) || false;
}, test.limit.quick);
test.run('a type named by the trunk beside a non-intrinsic app keeps the rule', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzTrunkToo/script.js'] === true) || false;
}, test.limit.quick);
test.run('a type named by the trunk keeps the rule', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzTrunk/script.js'] === true) || false;
}, test.limit.quick);
test.run("a type named by nobody is no app's own, and keeps this rule", 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzNobody/script.js'] === true) || false;
}, test.limit.quick);
test.run('the no-branch rule judges each app that is no branch, and not a branch', 0.4, async function () {
  V.a = await verdicts(AGENTS);
  return (!!V.a && ['zznew', 'zzverb', 'zzfat', 'zzother'].every(function (a) { return ('spirit/app/' + a) in V.a; }) && !('spirit/app/zzbranch' in V.a)) || false;
}, test.limit.quick);
test.run('an app that is no branch, holding no AGENTS.md and no <verb>.json, keeps the rule', 0.4, function () {
  return (!!V.a && V.a['spirit/app/zzfat'] === true && V.a['spirit/app/zzother'] === true) || false;
}, test.limit.quick);
test.run('an app that is no branch holding an AGENTS.md is red', 0.4, function () {
  return (!!V.a && V.a['spirit/app/zznew'] === false) || false;
}, test.limit.quick);
test.run('an app that is no branch holding a <verb>.json is red', 0.4, function () {
  return (!!V.a && V.a['spirit/app/zzverb'] === false) || false;
}, test.limit.quick);
test.run('a type named by one intrinsic app alone keeps the type rule: an intrinsic app holds no type folder', 0.4, async function () {
  const v = await verdicts(OWN_TYPE);
  return (!!v && v['spirit/type/string/zzIntr/script.js'] === true && v['spirit/type/string/zzAlone/script.js'] === false) || false;
}, test.limit.quick);
test.run('the element rule judges every element of spirit/element/', 0.4, async function () {
  V.e = await verdicts(ELEMENT);
  return (!!V.e && ['zzElMine', 'zzElIntr', 'zzElShared'].every(function (e) { return ('spirit/element/' + e + '/script.js') in V.e; })) || false;
}, test.limit.quick);
test.run('an element of spirit/element/ named by one non-intrinsic app alone is red', 0.4, function () {
  return (!!V.e && V.e['spirit/element/zzElMine/script.js'] === false) || false;
}, test.limit.quick);
test.run('an element named by one intrinsic app alone, or by two apps, keeps the element rule', 0.4, function () {
  return (!!V.e && V.e['spirit/element/zzElIntr/script.js'] === true && V.e['spirit/element/zzElShared/script.js'] === true) || false;
}, test.limit.quick);
test.run("an element whose folder's other parts another app uses keeps the element rule, its folder being shared", 0.4, function () {
  return (!!V.e && V.e['spirit/element/zzElParts/script.js'] === true) || false;
}, test.limit.quick);
