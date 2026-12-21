'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/appTreeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/appTreeRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
fs.mkdirSync(PLANT, { recursive: true });

const INTRINSIC = 'an intrinsic app holds no type folder and no element but its face, element/script.js';
const AGENTS = 'an app that is no branch holds no AGENTS.md and no <verb>.json';
const OWN_TYPE = 'a type of spirit/type/ is named by the trunk or an intrinsic app, not by non-intrinsic apps alone';
async function verdicts(title) {
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); },
    after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: PLANT, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); }, spirit: SPIRIT, forbids: {} });
  const one = kept.filter(function (k) { return k.title === title; })[0];
  if (!one) return null;
  const files = typeof one.files === 'function' ? await one.files() : one.files;
  const out = {};
  for (const f of files) { try { out[f] = (await one.judge(f)) === true; } catch (e) { out[f] = false; } }
  return out;
}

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
plant('spirit/app/zzmine/more.json', JSON.stringify({ request: { m: 'spirit/type/string/zzMember/script.js', s: 'spirit/type/string/zzSelf/script.js' } }));
plant('spirit/type/string/zzMember/script.js', 'module.exports = {};\n');
plant('spirit/type/object/zzHolder/script.js', "module.exports = { members: { m: 'spirit/type/string/zzMember/script.js' } };\n");
plant('spirit/type/string/zzSelf/script.js', "module.exports = { me: 'spirit/type/string/zzSelf/script.js' };\n");
plant('spirit/app/zzbranch/manifest.json', JSON.stringify({ icon: 'b', label: 'Zz Branch', intrinsic: false }));
plant('spirit/app/zzbranch/script.js', "module.exports = { verbs: { go: {} } };\n");
plant('spirit/app/zzbranch/client/script.js', 'module.exports = {};\n');
plant('spirit/app/zzbranch/go.json', JSON.stringify({ description: 'Go.', request: {} }));
plant('spirit/app/zzbranch/AGENTS.md', '# zzbranch\n');
plant('spirit/app/zznew/AGENTS.md', '# zznew\n');
plant('spirit/app/zzverb/manifest.json', JSON.stringify({ icon: 'v', label: 'Zz Verb', intrinsic: false }));
plant('spirit/app/zzverb/go.json', JSON.stringify({ description: 'Go.', request: {} }));
plant('spirit/type/string/zzIntr/script.js', 'module.exports = {};\n');
plant('spirit/app/zznew/element/script.js', "// face\nrequire('spirit/type/string/zzIntr/script.js'); require('spirit/element/zzElIntr/script.js');\n");
['zzElMine', 'zzElIntr', 'zzElShared', 'zzElParts'].forEach(function (e) { plant('spirit/element/' + e + '/script.js', 'module.exports = { create: function () {} };\n'); });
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
test.run('the intrinsic rule judges the elements and types of intrinsic apps', 0.4, async function () {
  V.i = await verdicts(INTRINSIC);
  return (!!V.i && 'spirit/app/zzfat/element/extra/script.js' in V.i) || false;
}, test.limit.quick);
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
test.run('a type named by a type of spirit/type/ beside a non-intrinsic app keeps the rule: that type is the trunk', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzMember/script.js'] === true) || false;
}, test.limit.quick);
test.run('a type naming itself is no user of itself: named besides by a non-intrinsic app alone, it is red', 0.4, function () {
  return (!!V.t && V.t['spirit/type/string/zzSelf/script.js'] === false) || false;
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

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/app/any/appTreeRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  let listed = 0;
  Object.keys(was).forEach(function (k) { jobs[k] = function (o) { if (o && o.command === 'git') asked += 1; return was[k].apply(this, arguments); }; });
  const judge = async function (batch) {
    const tools = { files: function () { listed += 1; return S.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN_AT); }, run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { limit: test.limit, run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    await judge(true); await judge(false);
    return (asked === 0 && listed > 0) || false;
  } finally { Object.assign(jobs, was); }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
