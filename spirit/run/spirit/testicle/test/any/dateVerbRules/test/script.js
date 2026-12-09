'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/dateVerbRules/test/script.js
// THE DATEVERBRULES MODULE ON A TREE OF ITS OWN (goal/G49.59, box v21; spec: ./script.md). The box: "Each module has its own test ... planting a tiny script
// breaking a rule and one keeping it, so a module that passes everything is red." Files are planted in a scratch run; ../script.js judges the tree,
// its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateVerbRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateVerbRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
// Words built from parts, so this file holds no call that a rule over the tree would judge.
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, req) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'x.json'), JSON.stringify({ description: 'planted', request: req, reply: { ok: 'spirit/type/boolean/script.js' } })); return root; };
const KEEPS = run('keeps', { at: 'spirit/type/number/UTC/script.js', modifiedAt: 'spirit/type/number/UTC/script.js?', timeoutMs: 'spirit/type/number/integer/script.js', grantedMs: 'spirit/type/number/integer/script.js', patienceMs: 'spirit/type/number/integer/script.js', changed: 'spirit/type/number/integer/script.js', since: 'spirit/type/number/integer/script.js' });
const BREAKS = run('breaks', { at: 'spirit/type/number/integer/script.js' });
const BREAKS_NAME = run('breaksName', { mtimeMs: 'spirit/type/number/float/script.js?' });
// The claim verb's old claimedAt string stays (Andy 12:11 and 12:13), a new time field beside it is judged.
const claim = function (name, reply) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'contact'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'contact', 'claim.json'), JSON.stringify({ description: 'planted', request: { key: 'spirit/type/string/ID/script.js' }, reply: reply })); return root; };
const OLD_KEPT = claim('oldKept', { claimedAt: 'spirit/type/string/description/script.js', claimedAtMs: 'spirit/type/number/UTC/script.js' });
const OLD_ONLY = claim('oldOnly', { claimedAt: 'spirit/type/string/description/script.js' });
const OLD_NEW = claim('oldNew', { claimedAt: 'spirit/type/string/description/script.js', claimedAtMs: 'spirit/type/number/integer/script.js' });
const EMPTY = run('empty', { path: 'spirit/type/string/file/script.js' });

// What checks says on the planted run, kept and not reported: the verdict of one title, every title before it run first, true, false, or null when it was not said.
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
test.run('the claim verb\'s old string claimedAt is left alone, a new UTC number beside it is judged and kept', 0.4, async function () {
  return (await verdict(TITLE, OLD_KEPT)) === true;
}, test.limit.quick);
test.run('the claim verb with only its old string has nothing left to judge, and the rule is red: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, OLD_ONLY)) === false;
}, test.limit.quick);
test.run('a new time field beside the old string that is not the UTC type is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_NEW)) === false;
}, test.limit.quick);
