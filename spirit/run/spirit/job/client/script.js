'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var JOBS = 'jobs';
  var EVENTS = 'events';
  var EVENT_WINDOW = 256;
  function eventOf(job) {
    var obj = job.id === 'spirit.fs' ? (job.data && job.data.command) : job.kind === 'permanent' ? job.data : job.app;
    if (!obj || typeof obj !== 'object') return '';
    try { return JSON.stringify(obj); } catch (e) { return ''; }
  }
  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.job', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        if (!job || !job.id) return;
        var V = HOME;
        var id = String(job.id);
        var row = Object.assign({}, job);
        delete row.fromNode;
        var had = V.get(JOBS + '/' + id);
        if (job.kind === 'permanent' && had && had.data && typeof had.data === 'object') row.data = Object.assign({}, had.data, job.data || {});
        var json = eventOf(job);
        var kept = V.get(EVENTS + '/' + id);
        var lines = kept && Array.isArray(kept.lines) ? kept.lines : [];
        if (json && (!lines.length || lines[lines.length - 1].json !== json)) {
          lines = lines.concat([{ at: job.updatedAt || Date.now(), json: json }]);
          if (lines.length > EVENT_WINDOW) lines = lines.slice(lines.length - EVENT_WINDOW);
          V.set(EVENTS + '/' + id, { lines: lines });
        }
        V.set(JOBS + '/' + id, row);
      },
      onDelete: function (gone) {
        if (!gone || !gone.id) return;
        var V = HOME;
        V.del(EVENTS + '/' + String(gone.id));
        V.del(JOBS + '/' + String(gone.id));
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
      hear: hear,
      job: function (id) { return id ? HOME.get(JOBS + '/' + id) || null : null; },
      jobs: function () { return HOME.branch(JOBS); },
      events: function (id) { var k = id ? HOME.get(EVENTS + '/' + id) : null; return k && Array.isArray(k.lines) ? k.lines : []; },
      eventWindow: EVENT_WINDOW,
      find: function (test) {
        var all = HOME.branch(JOBS);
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
