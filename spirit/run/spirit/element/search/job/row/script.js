'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/progressBar/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/time/script.js');
  var S = window.spirit = window.spirit || {};
  ['spirit/element/row/script.js', 'spirit/element/icon/script.js', 'spirit/element/progressBar/script.js'].forEach(function (p) { S.requireScript(p); });

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  var STATUS_ICON = {
    pending: '⏳',
    running: '🏃‍♂️',
    completed: '✅',
    failed: '❌',
    cancelled: '🟠',
    stopped: '🟠',
    error: '⚠️',
  };
  var TERMINAL = ['completed', 'failed', 'cancelled', 'stopped'];

  function actionOf(job) {
    var j = job || {};
    if (TERMINAL.indexOf(j.status) !== -1) return 'delete';
    return j.kind === 'process' || (j.kind === 'server' && j.data && j.data.operated === 'user') ? 'cancel' : '';
  }

  function nameOf(job) { return String(job.module || job.id); }

  function kindOf(job) { return job.kind === 'permanent' ? 'node' : job.kind === 'server' ? 'server' : 'transient'; }

  function progressOf(job) {
    var c = job && job.app && typeof job.app === 'object' ? job.app.job : null;
    var bar = (window.spirit.requireScript('spirit/element/progressBar/script.js') || {}).progressBar;
    if (!c || typeof c !== 'object' || TERMINAL.indexOf(job.status) !== -1 || typeof bar !== 'function') return '';
    if (c.state === 'start') return bar(0, 0, String(c.name || ''));
    if (c.state === 'progress') return bar(Number(c.done) || 0, Number(c.total) || 0, String(c.text || ''));
    return '';
  }

  function glyphOf(glyph) {
    var I = window.spirit.requireScript('spirit/element/icon/script.js');
    if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
    if (!I || typeof I.create !== 'function') return esc(glyph);
    var hold = document.createElement('span');
    I.create(hold, { glyph: glyph });
    return hold.innerHTML;
  }

  var index = null;
  function mark(id) {
    if (!index || !id) return;
    index.forKey(String(id)).forEach(function (el) { el.apply({ latest: !el.row.latest }); });
  }
  function create(row, options) {
    var o = options || {};
    var R = window.spirit.requireScript('spirit/element/row/script.js');
    if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
    var job = row || {};
    var latest = typeof o.latest === 'function' ? o.latest : function () { return ''; };
    index = index || R.index(function () {});
    return R.create({
      kind: 'job',
      key: String(job.key || job.id || ''),
      index: index,
      row: job,
      fields: [
        { name: 'latest', paint: function (j) { return j.id === latest() ? '<span class="job-latest" title="the most recent update" style="color:#3c3">●</span>' : ''; } },
        { name: 'status', paint: function (j) { return (STATUS_ICON[j.status] ? glyphOf(STATUS_ICON[j.status]) + ' ' : '') + esc(j.status); } },
        { name: 'name', paint: function (j) { return esc(nameOf(j)); } },
        { name: 'kind', paint: function (j) { return esc(kindOf(j)); } },
        { name: 'progress', paint: function (j) { return progressOf(j); } },
        { name: 'updated', paint: function (j) { return j.updatedAt ? esc(typeof window.spirit.requireScript('spirit/time/script.js').local === 'function' ? window.spirit.requireScript('spirit/time/script.js').local(Number(j.updatedAt)) : '') : ''; } },
      ],
      actions: [],
    });
  }

  module.exports = { create: create, kindOf: kindOf, STATUS_ICON: STATUS_ICON, mark: mark, actionOf: actionOf };
}());
