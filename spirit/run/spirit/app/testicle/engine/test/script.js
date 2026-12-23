'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');

const FAKE = 'spirit/app/testicle/temp/zzHold/script.js';
const NOBODY = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const KEY = 'spirit.app.testicle';
const W = { node: null, was: true, state: '', before: null };
const codeOf = function (r) { return (r && r.body && r.body.code) || ''; };
const ask = function (verb, args) { return LABH.labCall(W.node.port, verb, args || {}); };
const answering = function () { return ask(KEY + '.preferences').then(function (r) { return r.status === 200; }); };
const switched = async function (on) {
  const r = await ask('spirit.app.active', { key: KEY, active: on });
  if (r.status !== 200) return false;
  return !!(await test.waits(LABH.until(function () { return answering().then(function (a) { return a === on; }); }, 30000)));
};
const under = function (dir) {
  const out = [];
  (function walk(d) {
    let l = [];
    try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    l.forEach(function (e) { const f = path.join(d, e.name); out.push(f); if (e.isDirectory()) walk(f); });
  }(dir));
  return out;
};
test.after(async function () {
  if (!W.node || W.was) return;
  await switched(false);
  under(W.state).filter(function (f) { return W.before.indexOf(f) === -1; }).reverse().forEach(function (f) { try { fs.rmSync(f, { recursive: true, force: true }); } catch (e) {  } });
});

test.run('the testicle-provided node, its testicle switched on, refuses to hold a script with no red: no-current-red, and holds nothing', 0.8, async function () {
  W.node = await LABH.providedNode({});
  if (!W.node || !W.node.up || !W.node.port || !W.node.run) return false;
  W.state = path.join(W.node.run, 'spirit', 'state', 'app', 'testicle');
  W.before = under(W.state);
  W.was = await answering();
  planter(W.node.run, test).plant(FAKE, "'use strict';\nmodule.exports = {};\n");
  if (!W.was && !(await switched(true))) return false;
  const asked = await ask(KEY + '.script.hold', { script: FAKE, holder: NOBODY });
  const after = await ask(KEY + '.script.hold', { script: FAKE });
  return (codeOf(asked) === 'no-current-red' && codeOf(after) === 'no-current-red') || false;
}, test.limit.long, { why: 'it switches testicle on in the testicle-provided node and waits for it to answer' });
