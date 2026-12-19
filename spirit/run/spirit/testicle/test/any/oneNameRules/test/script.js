'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/oneNameRules/script.js');
const ROUTE = 'spirit/testicle/test/any/oneNameRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
const TITLE = 'it hands out every function under the name it is declared with';
async function verdict(rel) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); } };
  RULE.checks(rel, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === TITLE; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const SAME = plant('spirit/zz/same/script.js', "'use strict';\nfunction create(c) { return c; }\nfunction sort(a) { return a; }\nconst self = {};\nself.sort = sort;\nmodule.exports = { create: create, self: self };\n");
const EXPORTED = plant('spirit/zz/exported/script.js', "'use strict';\nfunction makeIt(c) { return c; }\nmodule.exports = { create: makeIt };\n");
const MEMBER = plant('spirit/zz/member/script.js', "'use strict';\nfunction requireOne(p) { return p; }\nconst self = {};\nself.requireScript = requireOne;\nmodule.exports = self;\n");
const QUOTED = plant('spirit/zz/quoted/script.js', "'use strict';\nfunction create(c) { return c; }\nconst text = \"module.exports = { make: create };\";\nmodule.exports = { create: create, text: text };\n");
const VALUE = plant('spirit/zz/value/script.js', "'use strict';\nfunction size() { return 1; }\nconst at = {};\nat.width = 3;\nat.height = at.width;\nmodule.exports = { size: size, at: at, count: 2 };\n");

test.run('it hands out appliesTo, its resource none, own false, its forbids, checks and aliasesIn', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.aliasesIn === 'function') || false;
}, test.limit.quick);
test.run('it applies to every script of the tree, tests too, and not to vendored code or a file that is no .js', 0.4, function () {
  return (RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/zz/test/script.js') === true && RULE.appliesTo('spirit/element/codeMirror/lib/codemirror.js') === false && RULE.appliesTo('spirit/zz/note.md') === false && RULE.appliesTo('') === false) || false;
}, test.limit.quick);
test.run('a script handing out each function under its own name is green', 0.6, async function () {
  return (await verdict(SAME)) === true;
}, test.limit.quick);
test.run('a script exporting a function under another name is red, the alias named', 0.6, async function () {
  return ((await verdict(EXPORTED)) === false && JSON.stringify(RULE.aliasesIn(fs.readFileSync(path.join(PLANT, EXPORTED), 'utf8'))) === JSON.stringify(['create: makeIt'])) || false;
}, test.limit.quick);
test.run('a script setting a member to a function of another name is red, as requireScript set to requireOne was', 0.6, async function () {
  return ((await verdict(MEMBER)) === false && JSON.stringify(RULE.aliasesIn(fs.readFileSync(path.join(PLANT, MEMBER), 'utf8'))) === JSON.stringify(['requireScript = requireOne'])) || false;
}, test.limit.quick);
test.run('an alias written inside a string, and a member set to a value that is no declared function, keep the rule', 0.6, async function () {
  return ((await verdict(QUOTED)) === true && (await verdict(VALUE)) === true) || false;
}, test.limit.quick);
