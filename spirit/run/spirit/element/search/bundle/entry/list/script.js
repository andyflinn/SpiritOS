'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/entry/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/bundle/entry/row/script.js', 'spirit/element/search/branch/script.js'].map(function (p) {
    return window.spirit.requireScript ? keepAnswer(p) : null;
  }).concat([keepAnswer('spirit/bundle/entry/script.js')]));
  function ENTRIES() { return ANSWER['spirit/bundle/entry/script.js'].client; }
  var COLUMNS = {
    path: { field: 'path', label: 'Path', sort: 'text' },
    delete: { field: 'delete', label: '' },
  };
  function under(p, chosen) { return !chosen || p === chosen || p.indexOf(chosen + '.') === 0; }

  function create(host, opts) {
    var o = opts || {};
    var list = null;
    var b = o.bundle && o.bundle.owner && o.bundle.label ? { owner: String(o.bundle.owner), label: String(o.bundle.label) } : null;
    var branch = ANSWER['spirit/element/search/branch/script.js'].create(document.createElement('span'), { placeholder: 'every branch', all: 'every branch' });
    var box = document.createElement('div');
    box.className = 'fill';
    box.style.overflow = 'hidden';
    host.appendChild(box);

    function search(args) {
      var ask = { text: String((args && args.text) || '').trim() };
      if (b) { ask.owner = b.owner; ask.label = b.label; }
      if (branch.value) ask.path = branch.value;
      return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/bundle/entry/script.js'); }).then(function (s) { return s.search(ask); }).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    var names = Array.isArray(o.columns) && o.columns.length ? o.columns : ['path'];
    list = ANSWER['spirit/element/search/script.js'].create(box, {
      search: search,
      data: ENTRIES().handle('rows'),
      branch: 'spirit/bundle/entry/script.js',
      verb: 'search',
      face: o.face,
      placeholder: o.placeholder || 'choose an entry…',
      all: o.all,
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return { text: text }; },
      columns: names.map(function (n) { return COLUMNS[n]; }).filter(Boolean),
      element: function (row, key) { return ANSWER['spirit/element/search/bundle/entry/row/script.js'].create(row); },
      name: function (row) { return row ? String(row.path || '') : ''; },
      filters: [
        { name: 'bundle', when: function () { return false; },
          test: function (row) { return !b || (row && row.owner === b.owner && row.label === b.label) ? 1 : 0; } },
      ],
      selectors: [
        { name: 'branch', element: branch, test: function (row) { return row && under(String(row.path || ''), branch.value) ? 1 : 0; } },
      ],
      empty: o.empty || 'No entry matches.',
    });
    branch.addEventListener('change', function () { list.refresh(); });
    list.refresh();
    return {
      list: list,
      refresh: function () { list.refresh(); },
      destroy: function () { if (list) list.destroy(); if (typeof branch.destroy === 'function') branch.destroy(); host.innerHTML = ''; },
    };
  }

  module.exports = { create: create, ready: parts };
}());
