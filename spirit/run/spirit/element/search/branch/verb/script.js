'use strict';
(function () {
  var parts = Promise.all([window.spirit.requireScript ? window.spirit.requireScript('spirit/element/search/script.js') : null,
    Promise.resolve(window.spirit.readyPromise)]);

  function verbsOf(branch) {
    var S = window.spirit;
    var own = S.appParts(S.slashedPath(branch));
    var b = S.requireScript(own.script);
    var out = {};
    if (b && !(b instanceof Error) && b.verbs && typeof b.verbs === 'object') Object.keys(b.verbs).forEach(function (v) { out[v] = { name: v }; });
    return out;
  }
  function viewOf(branchOf) {
    var at = function () { return branchOf() + '/verbs'; };
    return {
      get path() { return at(); },
      whole: function () { return branchOf() ? verbsOf(branchOf()) : {}; },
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
      list = window.spirit.requireScript('spirit/element/search/script.js').create(root, {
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
      made = made.then(function () { if (server === next) list.redraw(); });
    };
    root.destroy = function () { if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); }); };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createVerbSelector(options); container.appendChild(root); return root; } };
})();
