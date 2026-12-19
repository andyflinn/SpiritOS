'use strict';
const SPIRIT = spirit;
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPORTER = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

async function bootNode(ONE, scratch) {
  ONE.node = await (scratch || H.scratchNode)({ shared: true });
  return !!(ONE.node && ONE.node.up);
}
async function letGo(ONE) {
  const n = ONE.node;
  if (!n || n.letGo || typeof n.release !== 'function') return;
  n.letGo = true;
  try { await n.release(); } catch (e) {  }
}

async function main(argv, opts) {
  const o = opts || {};
  const test = o.test || REPORTER;
  const list = o.list || NONE.found();
  const given = NONE.givenOf(argv);
  const ONE = { node: null };
  const tools = { test: test, run: NONE.RUN, spirit: SPIRIT, node: ONE, forbids: NONE.forbidsOf(list) };
  test.hold();
  if (NONE.needed('node', list, given, false)) {
    const up = await NONE.timed(function () { return bootNode(ONE, o.scratch); }, test.limit.slow);
    test.run('the shared scratch node comes up', 0.2, function () { return up || false; }, test.limit.quick);
  }
  await NONE.runModules('node', list, given, tools, 'script');
  test.after(function () { return letGo(ONE); });
  test.release();
}

module.exports = { main: main, bootNode: bootNode, letGo: letGo };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/run/node/script.js')) main(process.argv.slice(2));
