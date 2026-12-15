'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/jobAliveRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/jobAliveRules/script.js'); } catch (e) { return null; } }

const ALIVE = "'use strict';\nfunction f(J, id) { return J.running(id) || J.aliveFor(id) > 0; }\nmodule.exports = f;\n";
const DISPLAY = "'use strict';\nfunction f(j) { return j.status === 'failed' ? 'failed' : j.status === 'completed' ? 'finished' : 'cancelled'; }\nmodule.exports = f;\n";
const OTHER = "'use strict';\nconst A = ['red', 'green'];\nmodule.exports = A;\n";
const LISTED = "'use strict';\nfunction f(j) { return ['completed', 'failed', 'cancelled', 'stopped'].indexOf(String(j.status)) === -1; }\nmodule.exports = f;\n";
const LISTED_DQ = "'use strict';\nconst E = [\"stopped\", \"completed\"];\nmodule.exports = E;\n";
const LISTED_VAR = "'use strict';\nvar TERMINAL = ['cancelled', 'failed'];\nmodule.exports = TERMINAL;\n";
const GOOD = plant('spirit/element/zzGood/script.js', ALIVE);
const SHOWN = plant('spirit/element/zzDisplay/script.js', DISPLAY);
const OTHERS = plant('spirit/element/zzOther/script.js', OTHER);
const BAD = plant('spirit/element/zzBad/script.js', LISTED);
const BAD_DQ = plant('spirit/app/zz/element/script.js', LISTED_DQ);
const BAD_VAR = plant('spirit/element/zzVar/script.js', LISTED_VAR);

async function said(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function () {}, after: function () {}, forScript: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const out = [];
  for (const k of kept) {
    let ok = null;
    try { ok = (await k.body()) === true; } catch (e) { ok = null; }
    out.push({ title: k.title, ok: ok });
  }
  return out;
}
const allGreen = function (r) { return r !== null && r.length > 0 && r.every(function (x) { return x.ok === true; }); };
const someRed = function (r) { return r !== null && r.some(function (x) { return x.ok === false; }); };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a face that asks running and aliveFor is green, and the rule says something about it', 0.6, async function () { return allGreen(await said(GOOD)); }, test.limit.quick);
test.run('a face that compares one status word to paint a text is green: that is display, no list', 0.6, async function () { return allGreen(await said(SHOWN)); }, test.limit.quick);
test.run('an array of other words is no list of ending words: green', 0.6, async function () { return allGreen(await said(OTHERS)); }, test.limit.quick);
test.run('a face holding the four ending words in a list to judge alive is red', 0.6, async function () { return someRed(await said(BAD)); }, test.limit.quick);
test.run('a list in double quotes, under an app\'s element, is red too', 0.6, async function () { return someRed(await said(BAD_DQ)); }, test.limit.quick);
test.run('a list of two ending words is red', 0.6, async function () { return someRed(await said(BAD_VAR)); }, test.limit.quick);
test.run('appliesTo says yes to a face, no to a test, a non-face script, a vendored file and the three excepted faces', 0.6, function () {
  const RULE = module_();
  const v = SPIRIT.requireScript('spirit/fs/fileSystem/script.js');
  const vendored = (v.VENDORED_FOLDERS || [])[0];
  if (!RULE || !vendored) return false;
  return RULE.appliesTo('spirit/element/statusBox/script.js') === true
    && RULE.appliesTo('spirit/app/testicle/element/script.js') === true
    && RULE.appliesTo('spirit/element/statusBox/test/script.js') === false
    && RULE.appliesTo('spirit/job/client/script.js') === false
    && RULE.appliesTo(vendored + '/element/lib.js') === false
    && RULE.EXCEPT.length === 3 && RULE.EXCEPT.every(function (e) { return RULE.appliesTo(e) === false; });
}, test.limit.quick);
