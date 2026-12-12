'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/turn/script.js';

let U = null;
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const watch = function (p) { const w = { done: false }; p.then(function (v) { w.done = true; w.value = v; }); return w; };

test.run('spirit/app/testicle/turn/script.js exists and loads, handing out open', 0.2, function () {
  try { U = LOADER.requireScript(SUBJECT); } catch (e) { U = null; }
  return (!!U && typeof U.open === 'function') || false;
}, test.limit.quick);
test.run('open answers take, busy and holder; nothing is held, busy is false and holder is empty', 0.4, function () {
  if (!U) return false;
  const t = U.open();
  return (typeof t.take === 'function' && t.busy() === false && t.holder() === '') || false;
}, test.limit.quick);
test.run('take of a run on an idle turn is answered at once with a release, and busy and holder say run', 0.4, async function () {
  if (!U) return false;
  const t = U.open();
  const release = await t.take('run');
  const held = t.busy() === true && t.holder() === 'run';
  release();
  return (typeof release === 'function' && held && t.busy() === false && t.holder() === '') || false;
}, test.limit.quick);
test.run('a classify asked while a run is held waits, and is answered when the run is released', 0.6, async function () {
  if (!U) return false;
  const t = U.open();
  const run = await t.take('run');
  const w = watch(t.take('classify'));
  await sleep(100);
  const waited = w.done === false;
  run();
  await sleep(100);
  return (waited && w.done === true && t.holder() === 'classify') || false;
}, test.limit.quick);
test.run('a run asked while a classify is held waits too, and a second run while a run is held waits: one thing at a time', 0.6, async function () {
  if (!U) return false;
  const t = U.open();
  const c = await t.take('classify');
  const a = watch(t.take('run'));
  await sleep(100);
  const first = a.done === false;
  c();
  await sleep(100);
  const second = watch(t.take('run'));
  await sleep(100);
  return (first && a.done === true && second.done === false) || false;
}, test.limit.quick);
test.run('with a run and a classify both waiting, the classify goes first when the turn is released', 0.6, async function () {
  if (!U) return false;
  const t = U.open();
  const hold = await t.take('run');
  const order = [];
  const r = t.take('run').then(function (rel) { order.push('run'); rel(); });
  const c = t.take('classify').then(function (rel) { order.push('classify'); rel(); });
  await sleep(50);
  hold();
  await Promise.all([r, c]);
  return order.join() === 'classify,run' || false;
}, test.limit.quick);
test.run('the waiting of one kind are answered in the order they asked', 0.6, async function () {
  if (!U) return false;
  const t = U.open();
  const hold = await t.take('classify');
  const order = [];
  const ps = [1, 2, 3].map(function (n) { return t.take('run').then(function (rel) { order.push(n); rel(); }); });
  await sleep(50);
  hold();
  await Promise.all(ps);
  return order.join() === '1,2,3' || false;
}, test.limit.quick);
test.run('a release called twice frees the turn once: it never frees the next holder\'s turn', 0.6, async function () {
  if (!U) return false;
  const t = U.open();
  const a = await t.take('run');
  const b = watch(t.take('run'));
  a();
  await sleep(50);
  a();
  const c = watch(t.take('run'));
  await sleep(50);
  return (b.done === true && c.done === false && t.busy() === true) || false;
}, test.limit.quick);
test.run('a kind that is neither run nor classify is refused', 0.4, async function () {
  if (!U) return false;
  const t = U.open();
  let refused = false;
  try { await t.take('lab'); } catch (e) { refused = e instanceof Error; }
  return (refused && t.busy() === false) || false;
}, test.limit.quick);
test.run('two turns opened apart are apart: holding one leaves the other idle', 0.4, async function () {
  if (!U) return false;
  const a = U.open();
  const b = U.open();
  await a.take('run');
  return (a.busy() === true && b.busy() === false) || false;
}, test.limit.quick);
test.run('the module reads no file and starts no process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
