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
  'RUNTIME.md': 'The key is spirit/state/identity.json; a lab tree is lab/node/personal1/spirit/run; npm fills spirit/fs/chokidar/node_modules.\n',
  'GONE.md': 'The old file spirit/gone/script.js said so.\n',
  'GONEHOST.md': 'Run bash/goneTool first.\n',
  'GONEFOLDER.md': 'Helpers sat in spirit/goneFolder/.\n',
  'ESCAPED.md': 'Andy: *"the \\"old\\" one, spirit/gone/script.js, goes"*, and *"a "plain" quote, spirit/alsoGone/x.js, too"*.\n',
  'andy/NOTES.md': 'Andy\'s own notes name spirit/gone/script.js.\n',
  'platform/wsl/testState.md': 'A report publishData wrote names spirit/gone/script.js.\n',
};
// Not the rule's documents: Andy's own notes and the reports publishData writes.
const LEFT_OUT = ['andy/NOTES.md', 'platform/wsl/testState.md'];
Object.keys(DOCS).forEach(function (d) { write(path.join(ROOT, d), DOCS[d]); });
// The scripts, each a case of its comments, in the run.
const SCRIPTS = {
  'spirit/keeps/script.js': "'use strict';\n// spirit/run/spirit/keeps/script.js, beside spirit/here/script.js; Andy: \"spirit/gone/script.js moves here\".\n/* run by bash/tool */\nmodule.exports = {};\n",
  'spirit/inCode/script.js': "'use strict';\n// Its own path: spirit/run/spirit/inCode/script.js.\nconst OLD = 'spirit/gone/script.js';\nmodule.exports = { OLD: OLD };\n",
  'spirit/rules/oneRule/script.js': "'use strict';\n// It forbids spirit/goneForbidden/, which is gone.\nmodule.exports = {};\n",
  'spirit/breaksLine/script.js': "'use strict';\n// Moved from spirit/gone/script.js.\nmodule.exports = {};\n",
  'spirit/breaksBlock/script.js': "'use strict';\n/* Its helper sat in\n   spirit/goneFolder/. */\nmodule.exports = {};\n",
  'spirit/slashStarInLine/script.js': "'use strict';\n// every type under spirit/type/* is read\nconst OLD = 'spirit/gone/script.js';\n/* run by bash/tool */\nmodule.exports = { OLD: OLD };\n",
  'spirit/slashStarInString/script.js': "'use strict';\nconst G = 'spirit/*';\nconst OLD = \"spirit/gone/script.js\";\nconst T = `spirit/alsoGone/x.js`;\nconst E = '*/';\nmodule.exports = { G: G, OLD: OLD, T: T, E: E };\n",
  'spirit/inRegex/script.js': "'use strict';\nconst R = /\\/\\/ spirit\\/gone\\/script\\.js/;\nconst U = 'see // spirit/gone/script.js';\nmodule.exports = { R: R, U: U };\n",
  'spirit/quoteOverLines/script.js': "'use strict';\n// Andy: \"spirit/gone/script.js will be deleted, handlers for\n// it move to spirit/alsoGone/x.js\", as he said.\nmodule.exports = {};\n",
  'spirit/afterString/script.js': "'use strict';\nconst A = '/*';\n// Moved from spirit/gone/script.js.\nmodule.exports = { A: A };\n",
};
Object.keys(SCRIPTS).forEach(function (s) { write(path.join(RUN, s), SCRIPTS[s]); });
let made = false;
try {
  require('child_process').execFileSync('git', ['init', '-q'], { cwd: ROOT, stdio: 'ignore' });
  require('child_process').execFileSync('git', ['add', '-A'], { cwd: ROOT, stdio: 'ignore' });
  made = true;
} catch (e) { made = false; }

// What checks says, kept and not reported: under the title, the verdict for each document, true, false, or null when not judged.
const V = { docs: null, of: {}, scripts: null, ofScript: {} };
const COMMENT_TITLE = 'every path a comment names stands in the repository';
async function judged() {
  if (V.docs) return V;
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: RUN, spirit: SPIRIT, node: { node: null }, forbids: { 'spirit/rules/oneRule': ['spirit/goneForbidden/'] } });
  const two = kept.filter(function (k) { return k.title === COMMENT_TITLE; })[0];
  if (two) {
    V.scripts = typeof two.files === 'function' ? await two.files() : two.files;
    for (const s of (V.scripts || [])) { let v = null; try { v = (await two.judge(s)) === true; } catch (e) { v = null; } V.ofScript[s] = v; }
  }
  const one = kept.filter(function (k) { return k.title === TITLE; })[0];
  if (!one) return V;
  V.docs = typeof one.files === 'function' ? await one.files() : one.files;
  for (const d of (V.docs || [])) { let v = null; try { v = (await one.judge(d)) === true; } catch (e) { v = null; } V.of[d] = v; }
  return V;
}
const saidOf = async function (s) { const v = await judged(); return Object.prototype.hasOwnProperty.call(v.ofScript, s) ? v.ofScript[s] : null; };
const said = async function (doc) { const v = await judged(); return Object.prototype.hasOwnProperty.call(v.of, doc) ? v.of[doc] : null; };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repository is a git tree, and every planted document is judged, by its path in the run where it lies there', 0.4, async function () {
  const v = await judged();
  const want = Object.keys(DOCS).filter(function (d) { return LEFT_OUT.indexOf(d) === -1; }).map(function (d) { return d.indexOf('spirit/run/') === 0 ? d.slice('spirit/run/'.length) : d; });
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
test.run('a quote of Andy holding escaped or plain quotes inside ends at its "*, so the paths inside it are his and left alone', 0.4, async function () {
  return (await said('ESCAPED.md')) === true;
}, test.limit.quick);
test.run('Andy\'s own notes, andy/, and the reports publishData writes into platform/ are not judged', 0.4, async function () {
  const v = await judged();
  return (Array.isArray(v.docs) && LEFT_OUT.every(function (d) { return v.docs.indexOf(d) === -1; })) || false;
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
test.run('every planted script is judged under the comments\' title', 0.4, async function () {
  const v = await judged();
  return (Array.isArray(v.scripts) && Object.keys(SCRIPTS).every(function (s) { return v.scripts.indexOf(s) !== -1; })) || false;
}, test.limit.quick);
test.run('a script whose comments name paths that stand, and an old one only in Andy\'s quoted words, keeps the rule', 0.4, async function () {
  return (await saidOf('spirit/keeps/script.js')) === true;
}, test.limit.quick);
test.run('a gone path in a script\'s code, not its comments, is not this rule\'s', 0.4, async function () {
  return (await saidOf('spirit/inCode/script.js')) === true;
}, test.limit.quick);
test.run('a rule module naming in its comments a gone path it hands out as forbidden keeps the rule', 0.4, async function () {
  return (await saidOf('spirit/rules/oneRule/script.js')) === true;
}, test.limit.quick);
test.run('a /* inside a // comment opens no block: the code below it is not read as a comment', 0.4, async function () {
  return (await saidOf('spirit/slashStarInLine/script.js')) === true;
}, test.limit.quick);
test.run('a /* or */ inside a string or a template opens and closes no block', 0.4, async function () {
  return (await saidOf('spirit/slashStarInString/script.js')) === true;
}, test.limit.quick);
test.run('a // inside a regular expression or a string is no comment', 0.4, async function () {
  return (await saidOf('spirit/inRegex/script.js')) === true;
}, test.limit.quick);
test.run('Andy\'s words quoted over two comment lines are his and left alone', 0.4, async function () {
  return (await saidOf('spirit/quoteOverLines/script.js')) === true;
}, test.limit.quick);
test.run('a // comment after a string holding /* is still read, and naming a gone script it is red', 0.6, async function () {
  return (await saidOf('spirit/afterString/script.js')) === false;
}, test.limit.quick);
test.run('a // comment naming a gone script is red', 0.6, async function () {
  return (await saidOf('spirit/breaksLine/script.js')) === false;
}, test.limit.quick);
test.run('a /* */ comment naming a gone folder is red', 0.6, async function () {
  return (await saidOf('spirit/breaksBlock/script.js')) === false;
}, test.limit.quick);
