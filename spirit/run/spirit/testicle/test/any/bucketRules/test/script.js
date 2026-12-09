'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/bucketRules/test/script.js
// THE BUCKET RULES MODULE ON A TREE OF ITS OWN (goal/G49.61, box v10; spec: ./script.md). The box: "Each module has its own
// test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." Two
// scripts are planted in a scratch run, one that hands its search the row and one that hands it fields picked by hand;
// ../script.js judges each, its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/bucketRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/bucketRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

// The seat's name built from its parts, so this file holds no seat that the rule would judge.
const SEAT = 'bucket.seat' + 'For';
const plantOf = function (body) { return "'use strict';\nmodule.exports = function (rows, q) {\n  const bucket = createProbabilityBucket(Infinity);\n  rows.forEach(function (row, i) {\n    const score = q ? probability(q, row) : 0;\n" + body + '  });\n  return bucket;\n};\n'; };
const KEEPS = plant('spirit/zz/keeps/script.js', plantOf('    ' + SEAT + '(score, row);\n'));
const GUARDED = plant('spirit/zz/guarded/script.js', plantOf('    if (score > 0) ' + SEAT + '(score, row);\n'));
const RETURNS = plant('spirit/zz/returns/script.js', plantOf('    if (q && !(score > 0)) return;\n    ' + SEAT + '(score, row);\n'));
const CONTINUES = plant('spirit/zz/continues/script.js', "'use strict';\nmodule.exports = function (rows, q) {\n  const bucket = createProbabilityBucket(Infinity);\n  for (const row of rows) {\n    const p = probability(q, row);\n    if (!(p > 0)) continue;\n    " + SEAT + '(p, row);\n  }\n  return bucket;\n};\n');
const TOO_BIG = plant('spirit/zz/toobig/script.js', "'use strict';\nmodule.exports = function (rows, room) {\n  const bucket = createProbabilityBucket(Infinity);\n  for (const row of rows) {\n    if (size(row) > room) { more = true; continue; }\n    " + SEAT + '(1, row);\n  }\n  return bucket;\n};\n');

// What checks says for one path, kept and not reported; the verdict of one title, every title before it run first (they
// find the module it judges), true, false, or null when it was not said.
const RULE_TITLE = 'it seats every row a search offers its bucket, the words only ranking';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  for (const t of kept) {
    let v = null;
    try { v = (await t.body()) === true; } catch (e) { v = null; }
    if (t.title === title) return v;
  }
  return null;
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a planted script that seats every row it is offered keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script that seats a row only under "if (score > 0)" is red', 0.4, async function () {
  return (await verdict(GUARDED, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script that returns before the seat when the score is not above 0 is red', 0.4, async function () {
  return (await verdict(RETURNS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script that continues before the seat when the score is not above 0 is red', 0.4, async function () {
  return (await verdict(CONTINUES, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script that leaves out a row too big for its answer, a size and no score, keeps the rule', 0.4, async function () {
  return (await verdict(TOO_BIG, RULE_TITLE)) === true;
}, test.limit.quick);
