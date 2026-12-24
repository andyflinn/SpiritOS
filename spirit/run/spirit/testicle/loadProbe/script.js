'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const { run: runJob } = spirit.requireScript('spirit/job/run/script.js');

function placeKeys(rel) { const k = rel.replace(/\.js$/, '').split('/'); if (k.length > 1 && k[k.length - 1] === 'script') k.pop(); return k.slice(1); }

async function measure(o, write, before) {
  const say = typeof write === 'function' ? write : function (t) { process.stdout.write(t); };
  const rel = String(o.rel);
  const iface = !!o.iface;
  const keys = rel.replace(/\.js$/, '').split('/');
  if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
  const was = before || {};
  const g0 = was.g0 || Object.getOwnPropertyNames(globalThis);
  const p0 = was.p0 || Object.getOwnPropertyNames(process);
  const s = was.spirit || null;
  let errText = was.errText || (s ? '' : 'no spirit');
  const timers = function () { return process.getActiveResourcesInfo().filter(function (k) { return k === 'Timeout' || k === 'Immediate'; }).length; };
  const timersBefore = timers();
  const viaSpirit = function (st) { return /[\\/]spirit[\\/](client[\\/])?script\.js:/.test(st); };
  const stackNow = function () { return String(new Error().stack).split('\n').slice(3).join('\n'); };
  let wire = 0;
  const N = require('net');
  const C = N.Socket.prototype.connect;
  N.Socket.prototype.connect = function () { const st = stackNow(); if (!/undici/.test(st) && !viaSpirit(st)) wire += 1; return C.apply(this, arguments); };
  const F = globalThis.fetch;
  if (typeof F === 'function') globalThis.fetch = function () { if (!viaSpirit(stackNow())) wire += 1; return F.apply(this, arguments); };
  const tellNames = function (put) {
    const fresh = function (o, had) { return Object.getOwnPropertyNames(o).filter(function (k) { return had.indexOf(k) === -1; }); };
    const names = { errText: errText, g: fresh(globalThis, g0), p: fresh(process, p0) };
    put('\n@@names' + JSON.stringify(names) + '\n');
    return names;
  };
  const atExit = function () { tellNames(typeof write === 'function' ? write : function (t) { require('fs').writeSync(1, t); }); };
  process.once('exit', atExit);
  say('\n@@start\n');
  let at = null; let promise = false;
  try {
    if (errText) throw new Error(errText);
    at = s.requireScript(rel);
    if (at instanceof Error) throw at;
    promise = !!(at && typeof at.then === 'function');
  } catch (e) { errText = String(e && e.message || e); }
  process.removeListener('exit', atExit);
  const names = tellNames(say);
  if (!errText && iface && promise) { try { at = await at; } catch (e) { errText = String(e && e.message || e); } }
  await new Promise(function (r) { setImmediate(r); });
  const settleBy = Date.now() + 200;
  while (timers() > timersBefore && Date.now() < settleBy) await new Promise(function (r) { setTimeout(r, 1); });
  const settled = tellNames(say);
  const place = keys.slice(1).reduce(function (x, k) { return x == null ? undefined : x[k]; }, s || {});
  const facts = {
    err: !!errText, errText: errText, g: settled.g, p: settled.p,
    promise: iface ? false : promise,
    placed: iface ? place !== undefined : place !== undefined && place === at,
    timers: timers() - timersBefore, wire: wire
  };
  say('\n@@' + JSON.stringify(facts) + '\n');
  return facts;
}

function askOf(RUN, rel) {
  const branch = /\/script\.js$/.test(rel) && SPIRIT.isBranchPath(path.posix.dirname(rel), function (p) { return fs.existsSync(path.join(RUN, p)); }) === true;
  return { rel: rel, iface: /\/api\.js$/.test(rel) || branch };
}

function spawned(run, o) {
  return new Promise(function (resolve) {
    const beside = function () { try { return fs.readdirSync(run).filter(function (n) { return n !== 'spirit'; }); } catch (e) { return null; } };
    const runBefore = beside();
    const kid = runJob({ command: process.execPath, args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/loadProbe/script.js', [JSON.stringify(o)]), cwd: run, limitMs: 20000 });
    kid.closeInput();
    let out = '';
    kid.onLine(function (l) { out += l + '\n'; });
    kid.done.then(function (d) {
      const hung = d.ended === 'limit';
      const read = function (re) { const m = re.exec(out); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } };
      const r = read(/\n@@(\{.*)\n/);
      const told = out.match(/\n@@names\{.*\n/g) || [];
      let names = null;
      try { names = told.length ? JSON.parse(told[told.length - 1].slice('\n@@names'.length).trim()) : null; } catch (e) { names = null; }
      const runAfter = beside();
      const said = /\n@@start\n([\s\S]*?)(\n@@names\{|\n@@\{|$)/.exec(out);
      const facts = r || (hung ? { err: true, promise: false, placed: false } : { err: false, program: true, promise: false, placed: false });
      facts.names = names;
      facts.runNew = runBefore && runAfter ? runAfter.filter(function (n) { return runBefore.indexOf(n) === -1; }) : null;
      facts.printed = said ? said[1].trim() : null;
      resolve(facts);
    });
  });
}

module.exports = { askOf: askOf, measure: measure, spawned: spawned, placeKeys: placeKeys };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/loadProbe/script.js')) {
  const before = { g0: Object.getOwnPropertyNames(globalThis), p0: Object.getOwnPropertyNames(process), spirit: globalThis.spirit, errText: '' };
  let o = {};
  try { o = JSON.parse(process.argv[2] || '{}'); } catch (e) { before.errText = String(e && e.message || e); }
  measure(o, null, before).then(function () { process.exit(0); }, function () { process.exit(0); });
}
