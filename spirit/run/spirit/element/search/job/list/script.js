'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/job/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/panel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/job/row/script.js', 'spirit/element/panel/script.js',
    'spirit/element/search/job/detail/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([keepAnswer('spirit/job/script.js'),
      Promise.resolve(window.spirit.readyPromise)]));

  function J() { return ANSWER['spirit/element/search/job/script.js']; }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var list = null;
    var off = null;
    var latest = '';
    var stack = null;
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack ? stack.open(k, spec) : Promise.resolve(null); };

    container.innerHTML = '<div data-jobs="list" class="fill" style="overflow:hidden"></div>';

    function rowOf(row) { return J().row.create(row, { latest: function () { return latest; } }); }

    function openJob(job) {
      var id = String((job && job.id) || '');
      if (!id) return;
      var layer = null;
      Promise.resolve(openOver('job/' + id, { icon: J().row.STATUS_ICON[job.status] || '📋', label: id, fill: function (host) {
        return J().detail.create(host, {
          id: id,
          title: function (t) { if (layer) layer.set(t); },
          close: function () { if (layer) layer.hide(); },
        });
      } })).then(function (l) { layer = l; });
    }

    parts.then(function () {
      if (gone) return;
      var box = container.firstElementChild;
      if (typeof o.open !== 'function') stack = ANSWER['spirit/element/panel/script.js'].create(container, box);
      var data = ANSWER['spirit/job/script.js'].client;
      var kindOf = J().row.kindOf;
      list = ANSWER['spirit/element/search/script.js'].create(box, {
        data: data.handle('jobs'),
        columns: [
          { field: 'latest', label: '' },
          { field: 'status', label: 'Status', sort: 'text' },
          { field: 'name', label: 'Name', sort: 'text' },
          { field: 'kind', label: 'Kind', sort: 'text' },
          { field: 'progress', label: 'Progress' },
          { field: 'updated', label: 'Updated', sort: 'number' },
        ],
        filters: [{ name: 'kind', choices: [{ value: 'all', word: 'all' }, { value: 'node', word: 'node' }, { value: 'server', word: 'servers' }, { value: 'transient', word: 'transient' }, { value: 'failed', word: 'failed' }],
          test: function (job, v) { return !v || v === 'all' || (v === 'failed' ? job.status === 'failed' : kindOf(job) === v) ? 1 : 0; } }],
        element: rowOf,
        details: openJob,
        face: o.face === 'dropdown' ? 'dropdown' : 'pane',
        placeholder: o.placeholder || 'choose a job…',
        pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
        empty: '(no jobs)',
      });
      off = data.watch(function (id) {
        if (!id || id === latest) return;
        var was = latest;
        latest = id;
        J().row.mark(was);
        J().row.mark(id);
      });
    }, function () { container.textContent = 'Jobs could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (typeof off === 'function') off();
        off = null;
        if (list && typeof list.destroy === 'function') list.destroy();
        list = null;
        if (stack) stack.destroy();
        stack = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
