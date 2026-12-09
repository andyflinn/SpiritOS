'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/bundle/row/script.js');
  if (window.spirit.requireScript) ['spirit/element/search/script.js', 'spirit/element/search/bundle/row/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  keepAnswer('spirit/bundle/script.js');
  function BUNDLES() { return ANSWER['spirit/bundle/script.js'].client; }
  var COLUMNS = {
    label: { field: 'label', label: 'Bundle', sort: 'text' },
    owner: { field: 'owner', label: 'Owner', sort: 'text' },
  };

  function create(host, opts) {
    var o = opts || {};
    var list = null;
    var owner = typeof o.owner === 'string' && o.owner ? o.owner : '';
    function search(args) {
      var text = String((args && args.text) || '').trim();
      var ask = owner ? { text: text, owner: owner } : { text: text };
      return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/bundle/script.js'); }).then(function (s) { return s.search(ask); }).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    var names = Array.isArray(o.columns) && o.columns.length ? o.columns : ['label', 'owner'];
    list = ANSWER['spirit/element/search/script.js'].create(host, {
      search: search,
      data: BUNDLES().handle('rows'),
      branch: 'spirit/bundle/script.js',
      verb: 'search',
      face: o.face,
      placeholder: o.placeholder || 'choose a bundle…',
      all: o.all,
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return { text: text }; },
      filters: owner ? [{ name: 'owner', when: function () { return false; }, test: function (r) { return r && (r.owner || 'node') === owner ? 1 : 0; } }] : [],
      columns: names.map(function (n) { return COLUMNS[n]; }).filter(Boolean),
      element: function (row, key) {
        return ANSWER['spirit/element/search/bundle/row/script.js'].create(row);
      },
      name: function (row) { return String((row && row.label) || ''); },
      empty: o.empty || 'No bundle matches.',
    });
    list.refresh();
    return {
      list: list,
      refresh: function () { list.refresh(); },
      destroy: function () { if (list) list.destroy(); host.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}());
