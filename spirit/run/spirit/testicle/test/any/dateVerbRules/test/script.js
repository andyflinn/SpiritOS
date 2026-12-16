'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateVerbRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateVerbRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, req) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'x.json'), JSON.stringify({ description: 'planted', request: req, reply: { ok: 'spirit/type/boolean/script.js' } })); return root; };
const KEEPS = run('keeps', { at: 'spirit/type/number/UTC/script.js', modifiedAt: 'spirit/type/number/UTC/script.js?', timeoutMs: 'spirit/type/number/integer/script.js', grantedMs: 'spirit/type/number/integer/script.js', patienceMs: 'spirit/type/number/integer/script.js', changed: 'spirit/type/number/integer/script.js', since: 'spirit/type/number/integer/script.js' });
const BREAKS = run('breaks', { at: 'spirit/type/number/integer/script.js' });
const BREAKS_NAME = run('breaksName', { mtimeMs: 'spirit/type/number/float/script.js?' });
const claim = function (name, reply) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'contact'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'contact', 'claim.json'), JSON.stringify({ description: 'planted', request: { key: 'spirit/type/string/ID/script.js' }, reply: reply })); return root; };
const OLD_KEPT = claim('oldKept', { claimed: 'spirit/type/number/UTC/script.js' });
const OLD_ONLY = claim('oldOnly', { claimedAt: 'spirit/type/string/description/script.js' });
const OLD_NEW = claim('oldNew', { claimedAt: 'spirit/type/string/description/script.js', claimed: 'spirit/type/number/integer/script.js' });
const BREAKS_SEEN = run('breaksSeen', { seen: 'spirit/type/string/label/script.js', expires: 'spirit/type/number/integer/script.js' });
const EMPTY = run('empty', { path: 'spirit/type/string/file/script.js' });

async function verdict(title, run) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? files() : files; if (!l || !l.length) return false; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const write = process.stderr.write;
  process.stderr.write = function () { return true; };
  try {
    RULE.checks('', { test: T, run: run || PLANT, spirit: SPIRIT, node: { node: null } });
    for (const t of kept) {
      let v = null;
      try { v = (await t.body()) === true; } catch (e) { v = null; }
      if (t.title === title) return v;
    }
    return null;
  } finally { process.stderr.write = write; }
}
const TITLE = 'every verb field that holds a time has the type spirit.type.number.UTC';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('verb files whose time fields are the UTC type, and whose spans (timeoutMs, grantedMs, patienceMs) and change numbers (changed, since) are plain numbers, keep the rule', 0.4, async function () {
  return (await verdict(TITLE, KEEPS)) === true;
}, test.limit.quick);
test.run('a verb file whose field at is any other number type is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS)) === false;
}, test.limit.quick);
test.run('a verb file whose field mtimeMs is a float is red on the rule: a name ending in Ms holds a time', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_NAME)) === false;
}, test.limit.quick);
test.run('a run whose verb files hold no time field has nothing to judge, and the rule is red: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, EMPTY)) === false;
}, test.limit.quick);
test.run('the claim verb that holds only the UTC number claimed keeps the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_KEPT)) === true;
}, test.limit.quick);
test.run('the claim verb that still holds its old string claimedAt is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_ONLY)) === false;
}, test.limit.quick);
test.run('a claim verb whose old string stays beside a number that is not the UTC type is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_NEW)) === false;
}, test.limit.quick);
test.run('a run holding none of the new numbers is red on the rule that asks for them', 0.4, async function () {
  return (await verdict('every old text time of a verb has its UTC number: claimed, and created on the desk chat and checks', EMPTY)) === false;
}, test.limit.quick);
test.run('a verb field called seen as text, or expires as any other number, is red on the rule: both names hold a time', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_SEEN)) === false;
}, test.limit.quick);

const handTree = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
async function handed(run, scriptPath) {
  const kept = [];
  const seen = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; let ok = true; for (const f of l) { if ((await judge(f)) !== true) ok = false; } return ok; } }); }, after: function () {} };
  const readFile = fs.readFileSync, readDir = fs.readdirSync;
  const rel = function (p) { return path.relative(run, String(p)).split(path.sep).join('/'); };
  const inTree = function (r) { if (r.indexOf('..') !== 0) seen.push(r); };
  fs.readFileSync = function (p) { inTree(rel(p)); return readFile.apply(fs, arguments); };
  fs.readdirSync = function (p) { inTree(rel(p) + '/'); return readDir.apply(fs, arguments); };
  const verdicts = {};
  try {
    RULE.checks(scriptPath, { test: T, run: run, spirit: SPIRIT, node: { node: null } });
    for (const t of kept) { let v = null; try { v = (await t.body()) === true; } catch (e) { v = null; } verdicts[t.title] = v; }
  } finally { fs.readFileSync = readFile; fs.readdirSync = readDir; }
  return { verdicts: verdicts, seen: seen };
}
const HAND_TREE = handTree('handed', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = 1;\n", 'spirit/zz/get.json': JSON.stringify({ description: 'planted', request: { at: 'spirit/type/number/integer/script.js' }, reply: { ok: 'spirit/type/boolean/script.js' } }), 'spirit/yy/script.js': "'use strict';\nmodule.exports = 2;\n", 'spirit/yy/get.json': JSON.stringify({ description: 'planted', request: { at: 'spirit/type/number/UTC/script.js' }, reply: { ok: 'spirit/type/boolean/script.js' } }) });
const HAND_CLEAN = 'spirit/yy/script.js', HAND_BROKEN = 'spirit/zz/script.js', HAND_TITLE = TITLE, HAND_OWN = ['spirit/yy/', 'spirit/yy/script.js', 'spirit/yy/get.json'];
test.run('handed one script, it judges that script alone: a broken script elsewhere in the tree leaves it green', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_CLEAN)).verdicts[HAND_TITLE] === true;
}, test.limit.quick);
test.run('handed the broken script, it is red on the rule', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_BROKEN)).verdicts[HAND_TITLE] === false;
}, test.limit.quick);
test.run('handed one script, it reads no file and no folder of the tree but the verb files beside it', 0.4, async function () {
  const seen = (await handed(HAND_TREE, HAND_CLEAN)).seen;
  return (seen.indexOf('spirit/yy/get.json') !== -1 && seen.every(function (s) { return HAND_OWN.indexOf(s) !== -1; })) || false;
}, test.limit.quick);
