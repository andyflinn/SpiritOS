'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateWriterRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateWriterRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
const HELPER = "'use strict';\nfunction utc(ms) { return new Date(ms)." + ISO + "(); }\nmodule.exports = { utc: utc };\n";
const KEEPS = run('keeps', { 'spirit/time/script.js': HELPER, 'spirit/app/testicle/job/publishdata/cgi/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + UTC_S + "(); };\n", 'spirit/zz/script.js': "'use strict';\n// not " + ISO + "() here\nmodule.exports = 1;\n" });
const BREAKS = run('breaks', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + ISO + "(); };\n" });
const BREAKS_UTC = run('breaksUtc', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + UTC_S + "(); };\n" });
const ISOC = 'i' + 'so';
const HELPER_ISO = "'use strict';\nfunction utc(ms) { return new Date(ms)." + ISO + "(); }\nfunction " + ISOC + "(ms) { return utc(ms); }\nmodule.exports = { utc: utc, " + ISOC + ": " + ISOC + " };\n";
const CALLS_ISO = run('callsIso', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return { at: spiritTime." + ISOC + "(t) }; };\n" });
const NAMES_ONLY = run('namesOnly', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\n// the " + ISOC + "(ms) text is gone\nmodule.exports = function (t) { return { at: t }; };\n" });
const HAND_NEW = run('handNew', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t).getTime(); };\n" });
const HAND_PARSE = run('handParse', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return Date.parse(t); };\n" });
const HAND_GET = run('handGet', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (d) { return d.getHours(); };\n" });
const HAND_UTC = run('handUtc', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function () { return Date.UTC(2026, 0, 1); };\n" });
const HAND_NONE = run('handNone', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\n// a new Date(t) is not built here\nmodule.exports = function () { return Date.now(); };\n" });
const NO_HELPER = run('noHelper', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = 1;\n" });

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
const TITLE_ISO = 'no script makes a time text with iso(ms)', TITLE_HELPER = 'the shared helper hands out no iso: no time is made text through it';
const TITLE_HAND = 'no script builds or parses a date by hand: new Date and Date.parse stand only in spirit/time';
const TITLE = 'toISOString and toUTCString stand only in the doc writers';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a doc writer of the list, the helper, and a script that names the call only in a comment, keep the rule', 0.4, async function () {
  return (await verdict(TITLE, KEEPS)) === true;
}, test.limit.quick);
test.run('a script outside the list that calls toISOString is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS)) === false;
}, test.limit.quick);
test.run('a script outside the list that calls toUTCString is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_UTC)) === false;
}, test.limit.quick);
test.run('a run with no spirit/time/script.js is red on the rule: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, NO_HELPER)) === false;
}, test.limit.quick);
test.run('a script that calls iso(ms) is red on the rule: no time is made text', 0.4, async function () {
  return (await verdict(TITLE_ISO, CALLS_ISO)) === false;
}, test.limit.quick);
test.run('a script that names iso(ms) only in a comment keeps the rule', 0.4, async function () {
  return (await verdict(TITLE_ISO, NAMES_ONLY)) === true;
}, test.limit.quick);
test.run('a helper that still hands out iso is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_HELPER, run('helperIso', { 'spirit/time/script.js': HELPER_ISO }))) === false;
}, test.limit.quick);
test.run('a helper that hands out utc alone keeps the rule', 0.4, async function () {
  return (await verdict(TITLE_HELPER, KEEPS)) === true;
}, test.limit.quick);
test.run('a script that builds a date with new Date is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_HAND, HAND_NEW)) === false;
}, test.limit.quick);
test.run('a script that parses a date with Date.parse is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_HAND, HAND_PARSE)) === false;
}, test.limit.quick);
test.run('a script that reads Date.now and names new Date only in a comment keeps the rule', 0.4, async function () {
  return (await verdict(TITLE_HAND, HAND_NONE)) === true;
}, test.limit.quick);
test.run('a script that reads a date with getHours is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_HAND, HAND_GET)) === false;
}, test.limit.quick);
test.run('a script that builds a time with Date.UTC is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_HAND, HAND_UTC)) === false;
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
const HAND_TREE = handTree('handed', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + ISO + "(); };\n", 'spirit/yy/script.js': "'use strict';\nmodule.exports = function (t) { return t; };\n" });
const HAND_CLEAN = 'spirit/yy/script.js', HAND_BROKEN = 'spirit/zz/script.js', HAND_TITLE = TITLE, HAND_OWN = ['spirit/yy/script.js'];
test.run('handed one script, it judges that script alone: a broken script elsewhere in the tree leaves it green', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_CLEAN)).verdicts[HAND_TITLE] === true;
}, test.limit.quick);
test.run('handed the broken script, it is red on the rule', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_BROKEN)).verdicts[HAND_TITLE] === false;
}, test.limit.quick);
test.run('handed one script, it reads no file and no folder of the tree but its own', 0.4, async function () {
  const seen = (await handed(HAND_TREE, HAND_CLEAN)).seen;
  return (seen.indexOf(HAND_CLEAN) !== -1 && seen.every(function (s) { return HAND_OWN.indexOf(s) !== -1; })) || false;
}, test.limit.quick);
