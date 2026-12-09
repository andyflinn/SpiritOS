'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/grant/row/script.js');
  if (window.spirit.requireScript) ['spirit/element/search/script.js', 'spirit/element/search/grant/row/script.js'].forEach(function (p) { window.spirit.requireScript(p); });

  function create(host, opts) {
    var o = opts || {};
    var g = o.grants;
    if (!g || !g.branch || !g.key || !g.label || typeof g.search !== 'function') {
      var note = document.createElement('div');
      note.className = 'job-manifest-note';
      note.style.overflow = 'hidden';
      note.textContent = 'not configured: a grants table is required ({ branch, key, label, search, revoke, stream })';
      host.appendChild(note);
      return { list: null, refresh: function () {}, destroy: function () { host.innerHTML = ''; } };
    }
    function search(args) {
      var text = String((args && args.text) || '').trim();
      return Promise.resolve(g.search(text)).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    var list = ANSWER['spirit/element/search/script.js'].create(host, {
      search: search,
      data: g.branch,
      verb: 'search',
      face: o.face === 'dropdown' ? 'dropdown' : 'pane',
      placeholder: o.placeholder || 'choose a grant…',
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return { text: text }; },
      columns: [
        { field: 'name', label: 'Whose', sort: 'text' },
        { field: 'path', label: 'Path', sort: 'text' },
        { field: 'revoke', label: '', width: '6em', align: 'right' },
      ],
      element: function (row) { return ANSWER['spirit/element/search/grant/row/script.js'].create(row, { grants: g }); },
      filters: o.filters,
      selectors: o.selectors,
      empty: o.empty || 'No grant matches.',
    });
    list.refresh();
    return {
      list: list,
      refresh: function () { list.refresh(); },
      destroy: function () { list.destroy(); },
    };
  }

  module.exports = { create: create };
}());
