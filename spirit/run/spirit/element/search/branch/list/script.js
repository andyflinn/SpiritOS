'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = Promise.all([keepAnswer('spirit/element/search/script.js'), keepAnswer('spirit/element/search/branch/row/script.js'),
    keepAnswer('spirit/element/search/branch/detail/script.js'), keepAnswer('spirit/fs/script.js')]);
  function fsReads() { var b = ANSWER['spirit/fs/script.js']; return (b && b.client) || null; }
  function isBranch(row) { return !!row && row.kind === 'folder' && row.branch === true; }
  function callable(row) { return row.app !== true || row.live === true; }
  function dotted(p) { return typeof window.spirit.dottedPath === 'function' ? window.spirit.dottedPath(String(p || '')) : String(p || '').split('/').join('.'); }
  function answeredIn(names) {
    var out = Object.create(null);
    (Array.isArray(names) ? names : []).forEach(function (k) { out[String(k)] = true; });
    return out;
  }


  function createBranchList(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    root.className = 'app-server-selector' + (isPane ? ' fill' : '') + (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    if (!isPane) root.style.display = 'inline-block';
    var host = document.createElement(isPane ? 'div' : 'span');
    if (isPane) host.className = 'fill';
    root.appendChild(host);
    var detailBox = null;
    var detail = null;
    if (isPane) { detailBox = document.createElement('div'); root.appendChild(detailBox); }
    root.value = '';
    root.tree = null;

    root.party = typeof options.tree === 'function' ? partyOf(options.party) : '';
    var answered = null;
    function partyOf(p) { return String(p || '') || 'party'; }
    function clearDetail() { if (detail) detail.destroy(); detail = null; }
    var list = { redraw: function () {} };
    function nameOf(row, key) { return dotted(key || (row && (row.path || row.key))); }
    function makeList() {
      list = ANSWER['spirit/element/search/script.js'].create(host, {
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose a server…'),
        all: isPane ? undefined : options.all,
        data: fsReads().handle('files'),
        filters: [{ name: 'branch', when: function () { return false; }, test: function (row) {
          if (root.party) return row && row.kind === 'folder' && answered && answered[nameOf(row, row.key || row.path)] ? 1 : 0;
          return isBranch(row) && callable(row) ? 1 : 0;
        } }],
        columns: [{ field: 'name' }],
        name: function (row) { return nameOf(row, row && (row.key || row.path)); },
        element: function (row, key) { return ANSWER['spirit/element/search/branch/row/script.js'].create(Object.assign({}, row, { name: nameOf(row, key) })); },
        pick: function (row, key) {
          root.value = row ? nameOf(row, key || row.key) : '';
          root.dispatchEvent(new Event('change', { bubbles: true }));
        },
        details: isPane ? function (row, key) {
          clearDetail();
          detail = ANSWER['spirit/element/search/branch/detail/script.js'].create(detailBox, { branch: nameOf(row, key) });
        } : undefined,
        empty: 'No server matches.',
      });
    }
    var made = parts.then(makeList);

    root.load = function (fn, p) {
      root.value = '';
      root.tree = null;
      clearDetail();
      var party = typeof fn === 'function' ? partyOf(p) : '';
      root.party = party;
      answered = null;
      list.redraw();
      if (!party) return made.then(function () { list.redraw(); root.dispatchEvent(new Event('tree', { bubbles: false })); });
      return Promise.all([fn(), made]).then(function (both) {
        var tree = both[0];
        root.tree = tree && typeof tree === 'object' ? tree : null;
        answered = answeredIn(root.tree);
        list.redraw();
        root.dispatchEvent(new Event('tree', { bubbles: false }));
      }, function () {  });
    };
    root.load(options.tree, options.party);
    root.destroy = function () { clearDetail(); if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); }); };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createBranchList(options); container.appendChild(root); return root; } };
})();
