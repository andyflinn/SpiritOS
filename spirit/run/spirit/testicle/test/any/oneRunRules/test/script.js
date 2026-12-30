'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/oneRunRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/oneRunRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const OWN = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
const CLEAN = "'use strict';\nfunction run(suite) { return suite; }\n";
const inCode = function (w) { return "'use strict';\nconst x = " + w.replace(/\W/g, '_') + ";\n" + 'function ' + w.replace(/\W/g, '_') + '() {}\n'; };
const inString = function (w) { return "'use strict';\nconst at = '" + w + "';\n"; };

test.run('it hands out appliesTo, resource none, own false, its forbids, checks, sideBySide and FORBIDDEN', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.sideBySide === 'function' && Array.isArray(RULE.FORBIDDEN) && RULE.FORBIDDEN.length === 6) || false;
});
test.run('it applies to product scripts, not to suites', 0.4, function () {
  return (RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/zz/test/script.js') === false) || false;
});
test.run('each forbidden word in a script\'s text is red, written in a string', 0.9, function () {
  return RULE.FORBIDDEN.every(function (w) { return RULE.sideBySide(inString(w)).join() === w; }) || false;
});
test.run('the lab lock function, the lab-held flag and the pool limit are red written as code', 0.9, function () {
  return RULE.FORBIDDEN.filter(function (w) { return !/\W/.test(w); }).every(function (w) { return RULE.sideBySide(inCode(w)).indexOf(w) !== -1; }) || false;
});
test.run('a script naming none of them is green, and so is the rule\'s own text', 0.6, function () {
  return (RULE.sideBySide(CLEAN).length === 0 && RULE.sideBySide(OWN).length === 0) || false;
});
test.run('checks judges every product script of a tree: the planted one red, its neighbour and its suite left green', 0.8, function () {
  const plant = function (rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); };
  plant('spirit/zz/script.js', inString(RULE.FORBIDDEN[0]));
  plant('spirit/zy/script.js', CLEAN);
  plant('spirit/zz/test/script.js', inString(RULE.FORBIDDEN[0]));
  const kept = [];
  const T = { over: function (title, severity, files, judge) { kept.push({ files: files, judge: judge }); }, run: function () {} };
  RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT });
  if (kept.length !== 1) return false;
  const files = kept[0].files() || [];
  const red = files.filter(function (rel) { return kept[0].judge(rel) !== true; });
  return (files.indexOf('spirit/zz/test/script.js') === -1 && files.indexOf('spirit/zy/script.js') !== -1 && red.join() === 'spirit/zz/script.js') || false;
});
