'use strict';
const SPIRIT = require('../../../../../script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const REPAIR = SPIRIT.requireScript('spirit/app/testicle/engine/repair/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

test.run('handed no world, repair answers it is not alive, at once, and touches nothing', 0.4, async function () {
  const t0 = Date.now();
  const r = await REPAIR.repair({});
  return (r.alive === false && r.apps === 0 && r.tabs === 0 && Date.now() - t0 < 500) || false;
}, test.limit.quick);
test.run('handed a world whose node does not answer, repair answers it is not alive', 0.4, async function () {
  const r = await REPAIR.repair({ SPIRIT_MOUNT_BASE: 'http://127.0.0.1:9', SPIRIT_MOUNT_RUN: '' });
  return r.alive === false || false;
}, test.limit.slow, { why: 'it asks a port where nothing listens' });
const W = {};
test.run('in the world testicle provides, repair finds the node alive, turns on every app with a server, and closes the tabs a suite left open', 0.6, async function () {
  if (!process.env.SPIRIT_MOUNT_BASE || !process.env.SPIRIT_CHROME_PORT) return false;
  const a = await H.providedPage();
  const b = await H.providedPage();
  if (!a || a.error || !b || b.error) return false;
  const r = await REPAIR.repair(process.env);
  const list = await fetch('http://127.0.0.1:' + process.env.SPIRIT_CHROME_PORT + '/json/list').then(function (x) { return x.json(); });
  W.r = r;
  return (r.alive === true && r.apps > 0 && r.tabs >= 2 && list.filter(function (t) { return t.type === 'page'; }).length <= 1) || false;
}, test.limit.slow, { why: 'it opens two tabs in the provided browser and repairs the world' });
