'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dbOwnerRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/dbOwnerRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const OPENS = "'use strict';\nconst file = path.join(STATE, 'testicle.db');\n";
const FULL = "'use strict';\nconst file = path.join(run, \"spirit/state/app/testicle/data/testicle.db\");\n";
const NODE = "'use strict';\nconst file = path.join(root, 'spirit', 'state', `node.db`);\n";
const NONE = "'use strict';\nconst name = 'testicle.dbx';\nconst other = 'the testicle.db of a node';\n";
const OPENER = "'use strict';\nconst { DatabaseSync } = require('node:sqlite');\nconst db = new DatabaseSync(file, { readOnly: true });\n";
const STRUNG = "'use strict';\nconst page = 'new DatabaseSync(file)';\n";
const UNOWNED = "'use strict';\nconst file = path.join(STATE, 'zz.db');\n";
const reds = function (rel, text) { return RULE.strays(rel, text).join(); };

test.run('it hands out appliesTo, resource none, own false, its forbids, checks, namedDbs, opens and strays', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.namedDbs === 'function' && typeof RULE.opens === 'function' && typeof RULE.strays === 'function') || false;
}, test.limit.quick);
test.run('it applies to product scripts, not to suites', 0.4, function () {
  return (RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/zz/test/script.js') === false) || false;
}, test.limit.quick);
test.run('namedDbs finds a database file named in a string, bare or at the end of a path, in any quote, each once', 0.6, function () {
  return (RULE.namedDbs(OPENS).join() === 'testicle.db' && RULE.namedDbs(FULL).join() === 'testicle.db' && RULE.namedDbs(NODE).join() === 'node.db'
    && RULE.namedDbs(OPENS + FULL).join() === 'testicle.db' && RULE.namedDbs(NONE).length === 0) || false;
}, test.limit.quick);
test.run('a script naming testicle.db that is not the testicle database script is red, by its bare name or its whole path', 0.8, function () {
  return (reds('spirit/zz/script.js', OPENS) === 'testicle.db' && reds('spirit/app/testicle/job/publishdata/cgi/script.js', FULL) === 'testicle.db') || false;
}, test.limit.quick);
test.run('the owner names its own database freely, and no other one', 0.8, function () {
  return (reds('spirit/app/testicle/database/script.js', OPENS) === '' && reds('spirit/nodeStore/script.js', NODE) === ''
    && reds('spirit/nodeStore/script.js', OPENS) === 'testicle.db' && reds('spirit/app/testicle/database/script.js', NODE) === 'node.db') || false;
}, test.limit.quick);
test.run('opens finds a sqlite database opened in code, not one written inside a string', 0.6, function () {
  return (RULE.opens(OPENER) === true && RULE.opens(STRUNG) === false && RULE.opens(OPENS) === false) || false;
}, test.limit.quick);
test.run('a script that is no owner and opens a database itself is red, whatever file it opens; an owner opens freely', 0.8, function () {
  return (reds('spirit/zz/script.js', OPENER) === 'DatabaseSync' && reds('spirit/zz/script.js', OPENS + OPENER) === 'testicle.db,DatabaseSync'
    && reds('spirit/nodeStore/script.js', OPENER) === '' && reds('spirit/app/desk/engine/script.js', OPENER) === '') || false;
}, test.limit.quick);
test.run('the rule itself, which writes every owner and opener down as data, is no stray', 0.4, function () {
  return (reds('spirit/testicle/test/any/dbOwnerRules/script.js', OPENS + OPENER + UNOWNED) === '' && reds('spirit/zz/script.js', OPENS + OPENER + UNOWNED) !== '') || false;
}, test.limit.quick);
test.run('a database with no owner written in the rule is red wherever it is named', 0.6, function () {
  return reds('spirit/zz/script.js', UNOWNED) === 'zz.db' || false;
}, test.limit.quick);
test.run('checks judges every product script of a tree: the planted name red, the owner and the suite green', 0.8, async function () {
  const plant = function (rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); };
  plant('spirit/zz/script.js', OPENS);
  plant('spirit/app/testicle/database/script.js', OPENS);
  plant('spirit/zz/test/script.js', OPENS);
  const kept = [];
  const T = { limit: test.limit, over: function (title, severity, files, judge) { kept.push({ files: files, judge: judge }); }, run: function () {} };
  RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT });
  if (kept.length !== 1) return false;
  const files = kept[0].files() || [];
  const red = files.filter(function (rel) { return kept[0].judge(rel) !== true; });
  return (files.indexOf('spirit/zz/test/script.js') === -1 && files.indexOf('spirit/app/testicle/database/script.js') !== -1 && red.join() === 'spirit/zz/script.js') || false;
}, test.limit.quick);
