'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var JOBS = 'jobs';
  var EVENTS = 'events';
  var EVENT_WINDOW = 256;
  var EVENT_BYTES = 8192;
  var TICK_MS = 5000;
  var ENDED = ['completed', 'failed', 'cancelled', 'stopped'];
  function eventOf(job) {
    var obj = job.id === 'spirit.fs' ? (job.data && job.data.command) : job.kind === 'permanent' ? job.data : job.app;
    if (!obj || typeof obj !== 'object') return '';
    try { return JSON.stringify(obj); } catch (e) { return ''; }
  }
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.job', function (HOME) {
    var lastAt = {};
    var tickAt = {};
    var held = {};
    var timers = {};
    function endedRow(row) {
      return !!row && (ENDED.indexOf(String(row.status)) !== -1 || !!(row.app && typeof row.app === 'object' && row.app.job && row.app.job.state === 'end'));
    }
    function drop(id) {
      HOME.del(EVENTS + '/' + id);
      HOME.del(JOBS + '/' + id);
      delete held[id];
      delete lastAt[id];
      delete tickAt[id];
      if (timers[id] && typeof clearTimeout === 'function') { clearTimeout(timers[id]); delete timers[id]; }
    }
    function treeLoading(id) {
      if (id !== 'spirit.fs' || typeof D.viewAt !== 'function' || typeof D.readyBranch !== 'function') return false;
      var F = D.viewAt('spirit.fs');
      return !!F && !D.readyBranch(F.path('files'));
    }
    function expired(id) { return !!held[id] && Date.now() - (lastAt[id] || 0) >= TICK_MS; }
    function watchHold(id) {
      if (typeof setTimeout !== 'function') return;
      if (timers[id]) clearTimeout(timers[id]);
      timers[id] = setTimeout(function () {
        delete timers[id];
        if (!held[id]) return;
        if (expired(id)) drop(id); else watchHold(id);
      }, Math.max(0, TICK_MS - (Date.now() - (lastAt[id] || 0))) + 20);
    }
    D.addTranslator({
      onJob: function (job) {
        if (!job || !job.id) return;
        var V = HOME;
        var id = String(job.id);
        if (job.alive === true && Object.keys(job).length === 2) {
          tickAt[id] = Date.now();
          if (V.get(JOBS + '/' + id)) lastAt[id] = Date.now();
          return;
        }
        lastAt[id] = Date.now();
        delete held[id];
        if (timers[id] && typeof clearTimeout === 'function') { clearTimeout(timers[id]); delete timers[id]; }
        var row = Object.assign({}, job);
        delete row.fromNode;
        var had = V.get(JOBS + '/' + id);
        if (job.kind === 'permanent' && had && had.data && typeof had.data === 'object') row.data = Object.assign({}, had.data, job.data || {});
        var json = eventOf(job);
        var kept = V.get(EVENTS + '/' + id);
        var lines = kept && Array.isArray(kept.lines) ? kept.lines : [];
        if (json && !treeLoading(id) && (!lines.length || lines[lines.length - 1].json !== json)) {
          lines = lines.concat([{ at: job.updatedAt || Date.now(), json: json }]);
          if (lines.length > EVENT_WINDOW) lines = lines.slice(lines.length - EVENT_WINDOW);
          var from = lines.length - 1;
          var bytes = lines[from].json.length;
          while (from > 0 && bytes + lines[from - 1].json.length <= EVENT_BYTES) { from -= 1; bytes += lines[from].json.length; }
          if (from > 0) lines = lines.slice(from);
          V.set(EVENTS + '/' + id, { lines: lines });
        }
        V.set(JOBS + '/' + id, row);
      },
      onDelete: function (gone) {
        if (!gone || !gone.id) return;
        var id = String(gone.id);
        var row = HOME.get(JOBS + '/' + id);
        if (row) { held[id] = true; watchHold(id); return; }
        drop(id);
      },
    });
    var hearers = [];
    D.addTranslator({ onJob: function (job) { if (!job) return; hearers.slice().forEach(function (h) { try { h(job); } catch (e) {  } }); } });
    function hear(fn) {
      if (typeof fn !== 'function') return function () {};
      hearers.push(fn);
      return function () { var i = hearers.indexOf(fn); if (i !== -1) hearers.splice(i, 1); };
    }
    var jobsReads = {
      probability: function (job) {
        if (!job) return 1;
        if (job.id === 'spirit.fs') return 0.1;
        return endedRow(job) ? 0.5 : 1;
      },
      hear: hear,
      aliveFor: function (id) {
        var key = String(id || '');
        if (!key || !HOME.get(JOBS + '/' + key)) return 0;
        return Math.max(0, TICK_MS - (Date.now() - (tickAt[key] || 0)));
      },
      job: function (id) { return id && !expired(String(id)) ? HOME.get(JOBS + '/' + id) || null : null; },
      running: function (id) {
        var row = id && !expired(String(id)) ? HOME.get(JOBS + '/' + id) : null;
        if (!row || ENDED.indexOf(String(row.status)) !== -1) return false;
        var s = row.app && typeof row.app === 'object' && row.app.job ? String(row.app.job.state || '') : '';
        return s === 'start' || s === 'running' || s === 'progress';
      },
      jobs: function () {
        var all = HOME.branch(JOBS);
        var out = {};
        Object.keys(all || {}).forEach(function (id) { if (!expired(id)) out[id] = all[id]; });
        return out;
      },
      events: function (id) { var k = id ? HOME.get(EVENTS + '/' + id) : null; return k && Array.isArray(k.lines) ? k.lines : []; },
      eventWindow: EVENT_WINDOW,
      find: function (test) {
        var all = jobsReads.jobs();
        var k = Object.keys(all).filter(function (id) { return typeof test === 'function' && test(all[id]); })[0];
        return k ? all[k] : null;
      },
      watch: function (id, fn) {
        if (typeof id === 'function') { var all = id; return HOME.watch(JOBS, function (whole, v) { all(HOME.row(whole, JOBS), v); }); }
        if (!id) return function () {};
        return HOME.watch(JOBS + '/' + id, function (whole, v) { if (typeof fn === 'function') fn(v); });
      },
      get branch() { return HOME.path(JOBS); },
    };
    return jobsReads;
  });
}());
