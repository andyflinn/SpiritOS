'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/app/tile/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/app/row/script.js');
  ['spirit/element/search/script.js', 'spirit/element/search/app/row/script.js', 'spirit/element/search/app/tile/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  keepAnswer('spirit/app/script.js');
  var OWNED = /^spirit\.app\.[^.]+\./;
  function APPS() { return ANSWER['spirit/app/script.js'].client; }

  function create(host, opts) {
    var o = opts || {};
    var face = o.face || 'pane';
    function search(args) {
      var q = String((args && args.text) || '').trim();
      return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/app/script.js'); }).then(function (s) { return s.searchApp({ q: q }); }).then(function (got) {
        return { status: 200, body: { items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    var list = ANSWER['spirit/element/search/script.js'].create(host, {
      search: search,
      data: APPS().handle('apps'),
      branch: 'spirit/app/script.js',
      verb: 'search',
      face: o.face,
      tile: function (row, key) { return ANSWER['spirit/element/search/app/tile/script.js'].create(row, { press: function (r, k) { if (typeof o.pick === 'function') o.pick(r, k); } }); },
      onFace: function (f) { face = f; if (typeof o.onFace === 'function') o.onFace(f); },
      visible: o.visible,
      placeholder: 'choose an app…',
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return { text: text }; },
      filters: (o.servers === true ? [{ name: 'servers', word: 'servers', toggle: true,
        test: function (row, on) { return !on || (row && row.active === true && row.nodeMount === true) ? 1 : 0; } }] : [])
        .concat([{ name: 'jobs', word: 'jobs of apps', toggle: true, when: function () { return face !== 'tiles'; },
          test: function (row, on) { return face === 'tiles' || on || !OWNED.test(String((row && row.key) || '')) ? 1 : 0; } }])
        .concat([{ name: 'tiles', when: function () { return false; }, test: function (row) {
          var held = row && APPS().rows()[row.key];
          return face !== 'tiles' || !!(held && held.shellMount === true && held.active === true) ? 1 : 0;
        } }]),
      columns: [{ field: 'icon', label: '' }, { field: 'label', label: 'App', sort: 'text' }].concat(o.face === 'dropdown' ? [] : [{ field: 'active', label: '' }]),
      element: function (row) { return ANSWER['spirit/element/search/app/row/script.js'].create(row); },
      name: function (row) { return String((row && row.label) || ''); },
      empty: 'No app matches.',
    });
    list.refresh();
    var off = APPS().watch(function (key) { if (!key) list.refresh(); });
    return {
      list: list,
      refresh: function () { list.refresh(); },
      destroy: function () { off(); list.destroy(); host.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}());
