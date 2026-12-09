'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = Promise.all([window.spirit.requireScript ? keepAnswer('spirit/element/search/script.js') : null,
    keepAnswer('spirit/client/script.js'),
    Promise.resolve(window.spirit.readyPromise)]);

  function storeOf() { return ANSWER['spirit/client/script.js'] || null; }
  function keepVerbs(branch) {
    var S = window.spirit;
    var file = S.appParts(S.slashedPath(branch)).script;
    return Promise.resolve(S.requireScript(file)).then(function (b) {
      var store = storeOf();
      var verbs = b && b.verbs && typeof b.verbs === 'object' ? Object.keys(b.verbs) : [];
      if (store && typeof store.setPath === 'function') verbs.forEach(function (v) { store.setPath(branch + '/verbs/' + v, { name: v }); });
    }, function () {  });
  }
  function viewOf(branchOf) {
    var at = function () { return branchOf() + '/verbs'; };
    return {
      get path() { return at(); },
      whole: function () { var s = storeOf(); return (s && branchOf() && s.getPath(at())) || {}; },
      rows: function () { var w = this.whole(); return Object.keys(w).map(function (k) { return Object.assign({ key: k }, w[k]); }); },
      seat: function () {},
      watch: function () { return function () {}; },
      ready: function () { return true; },
    };
  }

  function createVerbSelector(options) {
    options = options || {};
    var root = document.createElement('span');
    root.className = 'verb-selector' + (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.hidden = true;
    root.value = '';
    var reachable = null;
    var server = '';
    var list = { redraw: function () {} };

    var made = parts.then(makeList);
    function makeList() {
      list = ANSWER['spirit/element/search/script.js'].create(root, {
        face: 'dropdown',
        placeholder: options.placeholder || 'All Verbs',
        all: 'All Verbs',
        data: viewOf(function () { return server; }),
        filters: [{ name: 'reachable', when: function () { return false; }, test: function (row) { return !reachable || (row && reachable[row.name]) ? 1 : 0; } }],
        columns: [{ field: 'name' }],
        name: function (row) { return row.name; },
        pick: function (row, key) {
          root.value = row ? String((row.name != null ? row.name : key) || '') : '';
          root.dispatchEvent(new Event('change', { bubbles: true }));
        },
        empty: 'No verb matches.',
      });
    }
    root.show = function (t, s) {
      var next = String(s || '');
      reachable = Array.isArray(t) ? t.reduce(function (o, k) { o[String(k)] = true; return o; }, Object.create(null)) : null;
      root.value = '';
      root.hidden = !next;
      server = next;
      made = made.then(function () { return next ? keepVerbs(next) : null; }).then(function () { if (server === next) list.redraw(); });
    };
    root.destroy = function () { if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); }); };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createVerbSelector(options); container.appendChild(root); return root; } };
})();
