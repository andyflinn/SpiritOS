'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/deadPathRules/test/script.js
// THE DEAD PATH RULES MODULE ON A REPOSITORY OF ITS OWN (goal/G49.42; spec: ./script.md). The box: "Each module has its own test
// ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." ../script.js judges
// the documents planted, its tests kept here and not reported, and the verdict of each document under its title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/deadPathRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/deadPathRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

const TITLE = 'every path a document names stands in the repository';
const RUN = path.join(ROOT, 'spirit', 'run');
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

// What stands: one script in the run, one host script at the root.
write(path.join(RUN, 'spirit', 'zzStands', 'script.js'), "'use strict';\nmodule.exports = {};\n");
write(path.join(RUN, 'spirit', 'here', 'script.js'), "'use strict';\nmodule.exports = {};\n");
write(path.join(ROOT, 'bash', 'tool'), '#!/bin/sh\n');
// The documents, each a case.
const DOCS = {
  'KEEPS.md': 'The script `spirit/here/script.js`, run by bash/tool, and its folder spirit/here/.\n',
  'spirit/run/spirit/here/NEAR.md': 'Beside me: script.js. From the run: spirit/here/script.js.\n',
  'QUOTED.md': 'Andy: *"spirit/gone/script.js moves to spirit/here/script.js"*.\n> spirit/alsoGone/script.js was the old place.\n',
  'SHAPES.md': 'Each branch has spirit/<name>/script.js; a test is spirit/*/test/script.js; the root is $RUN/spirit/x.js.\n',
  'PLANTED.md': 'Its test plants spirit/zzGarbage/has.js in a scratch tree.\n',
  'RUNTIME.md': 'The key is spirit/state/identity.json; a lab tree is lab/node/personal1/spirit/run.\n',
  'GONE.md': 'The old file spirit/gone/script.js said so.\n',
  'GONEHOST.md': 'Run bash/goneTool first.\n',
  'GONEFOLDER.md': 'Helpers sat in spirit/goneFolder/.\n',
};
Object.keys(DOCS).forEach(function (d) { write(path.join(ROOT, d), DOCS[d]); });
let made = false;
try {
  require('child_process').execFileSync('git', ['init', '-q'], { cwd: ROOT, stdio: 'ignore' });
  require('child_process').execFileSync('git', ['add', '-A'], { cwd: ROOT, stdio: 'ignore' });
  made = true;
} catch (e) { made = false; }

// What checks says, kept and not reported: under the title, the verdict for each document, true, false, or null when not judged.
const V = { docs: null, of: {} };
async function judged() {
  if (V.docs) return V;
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: RUN, spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (k) { return k.title === TITLE; })[0];
  if (!one) return V;
  V.docs = typeof one.files === 'function' ? await one.files() : one.files;
  for (const d of (V.docs || [])) { let v = null; try { v = (await one.judge(d)) === true; } catch (e) { v = null; } V.of[d] = v; }
  return V;
}
const said = async function (doc) { const v = await judged(); return Object.prototype.hasOwnProperty.call(v.of, doc) ? v.of[doc] : null; };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repository is a git tree, and every planted document is judged, by its path in the run where it lies there', 0.4, async function () {
  const v = await judged();
  const want = Object.keys(DOCS).map(function (d) { return d.indexOf('spirit/run/') === 0 ? d.slice('spirit/run/'.length) : d; });
  return (made && Array.isArray(v.docs) && want.every(function (d) { return v.docs.indexOf(d) !== -1; })) || false;
}, test.limit.quick);
test.run('a document naming a script, a host script and a folder that stand keeps the rule', 0.4, async function () {
  return (await said('KEEPS.md')) === true;
}, test.limit.quick);
test.run('a document in the run naming a file beside it and one from the run keeps the rule', 0.4, async function () {
  return (await said('spirit/here/NEAR.md')) === true;
}, test.limit.quick);
test.run('old paths in Andy\'s quoted words, *"..."* or a "> " line, are left as he said them', 0.4, async function () {
  return (await said('QUOTED.md')) === true;
}, test.limit.quick);
test.run('a path with a placeholder or a pattern in it names a shape, and is not judged', 0.4, async function () {
  return (await said('SHAPES.md')) === true;
}, test.limit.quick);
test.run('a planted zz name is not judged', 0.4, async function () {
  return (await said('PLANTED.md')) === true;
}, test.limit.quick);
test.run('what a running node makes, spirit/state/ and the lab\'s trees, is not judged', 0.4, async function () {
  return (await said('RUNTIME.md')) === true;
}, test.limit.quick);
test.run('a document naming a script that is gone is red', 0.6, async function () {
  return (await said('GONE.md')) === false;
}, test.limit.quick);
test.run('a document naming a host script that is gone is red', 0.6, async function () {
  return (await said('GONEHOST.md')) === false;
}, test.limit.quick);
test.run('a document naming a folder that is gone is red', 0.6, async function () {
  return (await said('GONEFOLDER.md')) === false;
}, test.limit.quick);
