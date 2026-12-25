'use strict';
const crypto = require('crypto');
const jobRun = spirit.requireScript('spirit/job/run/script.js');

function watchStarts(into) {
  const note = function (o) { const a = o || {}; into.push([String(a.command || '')].concat(Array.isArray(a.args) ? a.args.map(String) : []).join(' ')); };
  const kept = { run: jobRun.run, runSync: jobRun.runSync, runAsync: jobRun.runAsync, output: jobRun.output };
  jobRun.run = function (o) { note(o); return kept.run.apply(jobRun, arguments); };
  jobRun.runSync = function (o) { note(o); return kept.runSync.apply(jobRun, arguments); };
  jobRun.runAsync = function (o) { note(o); return kept.runAsync.apply(jobRun, arguments); };
  jobRun.output = function (o) { note(o); return kept.output.apply(jobRun, arguments); };
  return function () { jobRun.run = kept.run; jobRun.runSync = kept.runSync; jobRun.runAsync = kept.runAsync; jobRun.output = kept.output; };
}

function hashOf(body) { return crypto.createHash('sha256').update(String(body)).digest('hex').slice(0, 32); }
const NO_BEST_MS = 1000;
function recorder(times, noBestMs) {
  const fallback = Number(noBestMs) > 0 ? Number(noBestMs) : NO_BEST_MS;
  const R = { verdicts: [], script: '', queue: [], busy: false, holds: 0, afters: [], hear: [] };
  const limitOf = function (body) { const best = Number((times || {})[hashOf(body)]); return best > 0 ? Math.ceil(best * 1.5) : fallback; };
  R.tell = function () { R.hear.splice(0).forEach(function (f) { f(); }); };
  const pump = function () {
    if (R.busy || !R.queue.length) return;
    R.busy = true;
    const t = R.queue.shift();
    let timer = null;
    const cut = new Promise(function (r) { timer = setTimeout(function () { r('cut'); }, limitOf(t.body)); });
    const ran = Promise.resolve().then(t.body).then(function (v) { return v === true; }, function () { return false; });
    Promise.race([ran, cut]).then(function (v) {
      clearTimeout(timer);
      R.verdicts.push({ script: t.script, title: t.title, severity: t.severity, pass: v === true, cut: v === 'cut', at: Date.now() });
      R.busy = false;
      R.tell();
      pump();
    });
  };
  R.test = {
    hold: function () { R.holds += 1; },
    release: function () { R.holds = Math.max(0, R.holds - 1); R.tell(); },
    waits: function (p) { return Promise.resolve(p); },
    after: function (fn) { R.afters.push(fn); },
    forScript: function (s, fn) { const was = R.script; R.script = String(s || ''); try { fn(); } finally { R.script = was; } },
    run: function (title, severity, body, opts) { R.queue.push({ title: String(title), severity: severity, body: body, script: (opts && opts.script) || R.script }); pump(); },
  };
  R.until = function (ok) { return new Promise(function (r) { const again = function () { if (ok()) r(true); else R.hear.push(again); }; again(); }); };
  R.of = function (script) { return R.verdicts.filter(function (v) { return v.script === script; }); };
  return R;
}

function called(main, argv, opts) {
  const o = opts || {};
  const R = recorder(o.times, o.noBestMs);
  R.ended = false;
  R.started = [];
  const unwatch = watchStarts(R.started);
  R.done = Promise.resolve().then(function () { return main(argv, Object.assign({}, o, { test: R.test })); }).then(null, function () {})
    .then(function () { return R.until(function () { return !R.busy && !R.queue.length && R.holds === 0; }); })
    .then(async function () {
      for (const fn of R.afters) { try { await fn(); } catch (e) {  } }
      unwatch();
      R.ended = true;
      R.tell();
    });
  return R;
}

module.exports = { called: called, recorder: recorder, watchStarts: watchStarts };
