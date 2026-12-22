'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/pollutionRules/script.js');
const PLANTER = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const { providedNode } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

test.run('it hands out appliesTo, its resource node, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

const TREE_PLANT = {};
const LEAKY = 'spirit/zzglobal/leaky.js';
const CLEAN = 'spirit/zzglobal/clean.js';
const GLOBALS = 'loaded in a node, it adds nothing to the global object or to process but spirit';
TREE_PLANT[LEAKY] = ["'use strict';", "require('../script.js');", 'global.zzLeaked = 1;', 'module.exports = {};', ''].join('\n');
TREE_PLANT[CLEAN] = ["'use strict';", "require('../script.js');", 'const zzKept = 1;', 'module.exports = { zzKept: zzKept };', ''].join('\n');
const ASSIGNED = 'spirit/zzglobal/assigned.js';
const LATE = 'spirit/zzglobal/late.js';
const PAGED = 'spirit/zzglobal/paged.js';
TREE_PLANT[ASSIGNED] = ["'use strict';", "require('../script.js');", 'Object.assign(globalThis, { zzAssigned: 1 });', 'module.exports = {};', ''].join('\n');
TREE_PLANT[LATE] = ["'use strict';", "require('../script.js');", 'setTimeout(function () { globalThis.zzLate = 1; }, 20);', 'module.exports = {};', ''].join('\n');
TREE_PLANT[PAGED] = ["'use strict';", "if (typeof window !== 'undefined') window.zzPaged = 1;", 'globalThis.zzPaged = 1;', ''].join('\n');
const OWN_TEMP = 'spirit/zzglobal/ownTemp.js';
const TEMP_CHECK = 'it builds no temp path of its own: its temp folder comes from spirit/tempFolder/script.js';
TREE_PLANT[OWN_TEMP] = ["'use strict';", "require('../script.js');", "const os = require('os');", "module.exports = { where: os.tmpdir() };", ''].join('\n');

let node = null, run = null;
function heldEnv() {
  const env = Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/pollutionRules', SPIRIT_MOUNT_BASE: node.base, SPIRIT_MOUNT_RUN: run });
  delete env.SPIRIT_WORLD_ASK;
  return env;
}
async function lineOf(arg, check) {
  let out = '';
  out = String((await childNode.runAsync({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/node/script.js', arg ? [arg] : []), cwd: run, env: heldEnv() })).stdout || '');
  let script = '';
  let found = null;
  out.split('\n').forEach(function (l) {
    const t = l.replace(/^\*+\s*/, '').trim();
    const m = /^(.*) ([✅❌])$/.exec(t);
    if (!m) { if (t && !/^\*|Test completed/.test(t)) script = t; return; }
    if (!found && m[1] === check) found = { red: m[2] === '❌', script: script };
  });
  return found;
}

test.after(function () {
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
function plantAll(at) {
  Object.keys(TREE_PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(at, f)), { recursive: true }); fs.writeFileSync(path.join(at, f), TREE_PLANT[f]); });
}
test.run('the provided node comes up with the scripts planted in its tree', 0.2, async function () {
  node = await providedNode({ before: PLANTER.planted(plantAll, test) });
  if (!node || !node.up || !node.run) return false;
  run = node.run;
  return Object.keys(TREE_PLANT).every(function (f) { return fs.existsSync(path.join(run, f)); }) || false;
}, test.limit.slow, { why: 'it takes the provided node and plants into its tree' });

test.run('a node script that assigns a name onto global is red on the global object check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(LEAKY, GLOBALS);
  return (!!l && l.red && l.script.indexOf(LEAKY) !== -1) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a node script that puts a name on the global object by Object.assign, without writing global.x =, is red on the global object check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(ASSIGNED, GLOBALS);
  return (!!l && l.red && l.script.indexOf(ASSIGNED) !== -1) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a node script that puts a name on the global object only after it has loaded, in a timer, is red on the global object check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(LATE, GLOBALS);
  return (!!l && l.red && l.script.indexOf(LATE) !== -1) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a page script, loaded in a node, that puts a name on the global object is red on the global object check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(PAGED, GLOBALS);
  return (!!l && l.red && l.script.indexOf(PAGED) !== -1) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a node script that hands out its value through module.exports alone is green on the global object check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(CLEAN, GLOBALS);
  return (!!l && !l.red) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a script that calls the system temp folder directly is red on the temp check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(OWN_TEMP, TEMP_CHECK);
  return (!!l && l.red && l.script.indexOf(OWN_TEMP) !== -1) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
test.run('a script that builds no temp path is green on the temp check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(CLEAN, TEMP_CHECK);
  return (!!l && !l.red) || false;
}, test.limit.slow, { why: 'it runs the node runner on the provided node' });
