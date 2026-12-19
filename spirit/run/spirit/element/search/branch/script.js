'use strict';
(function () {
  var parts = Promise.all(['spirit/element/search/file/script.js', 'spirit/element/search/branch/verb/script.js']
    .map(function (p) { return window.spirit.requireScript ? window.spirit.requireScript(p) : null; }).concat([Promise.resolve(window.spirit.readyPromise)]));
  function isBranch(row) { return !!row && row.kind === 'folder' && row.branch === true; }

  function createBranchPane(o) {
    var root = document.createElement('div');
    root.className = 'branch-picker-face-pane fill';
    if (root.style) { root.style.overflow = 'hidden'; root.style.display = 'flex'; root.style.flexDirection = 'column'; root.style.minHeight = '0'; }
    root.branch = '';
    root.verb = '';
    root.value = '';
    var folders = null;
    var gone = false;
    var made = parts.then(function () {
      if (gone) return;
      folders = window.spirit.requireScript('spirit/element/search/file/script.js').create(root, {
        face: 'pane',
        all: o.all,
        folder: isBranch,
        name: function (row) { return window.spirit.dottedPath(String((row && (row.path || row.key)) || '')); },
        empty: 'No branch matches.',
        pick: function (row) {
          var b = row && row.path ? window.spirit.dottedPath(String(row.path)) : '';
          if (b === root.branch) return;
          root.branch = root.value = b;
          root.dispatchEvent(new Event('change', { bubbles: true }));
        },
      });
    });
    root.destroy = function () {
      gone = true;
      if (root.parentNode) root.parentNode.removeChild(root);
      made.then(function () { if (folders && typeof folders.destroy === 'function') folders.destroy(); });
    };
    return root;
  }

  function createBranchPicker(options) {
    var o = options || {};
    if (o.face === 'pane') return createBranchPane(o);
    var root = document.createElement('div');
    root.className = 'branch-picker';
    if (root.style) { root.style.overflow = 'hidden'; root.style.display = 'inline-flex'; root.style.alignItems = 'center'; }
    root.branch = '';
    root.verb = '';
    root.value = '';
    var folders = null;
    var verbs = null;
    var gone = false;
    function settle() {
      root.value = !root.branch ? '' : root.verb ? root.branch + '.' + root.verb : root.branch;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function quiet(event) { if (event && typeof event.stopPropagation === 'function') event.stopPropagation(); }
    var made = parts.then(function () {
      if (gone) return;
      var span = document.createElement('span');
      root.appendChild(span);
      folders = window.spirit.requireScript('spirit/element/search/file/script.js').create(span, {
        face: 'dropdown',
        placeholder: o.placeholder || 'choose a branch…',
        all: o.all,
        folder: isBranch,
        name: function (row) { return window.spirit.dottedPath(String((row && (row.path || row.key)) || '')); },
        empty: 'No branch matches.',
        pick: function (row) {
          var b = row && row.path ? window.spirit.dottedPath(String(row.path)) : '';
          if (b === root.branch) return;
          root.branch = b;
          root.verb = '';
          if (verbs) verbs.show(null, b);
          settle();
        },
      });
      verbs = window.spirit.requireScript('spirit/element/search/branch/verb/script.js').create(root, {});
      verbs.addEventListener('change', function (event) {
        quiet(event);
        root.verb = verbs.value || '';
        settle();
      });
    });
    root.destroy = function () {
      gone = true;
      if (root.parentNode) root.parentNode.removeChild(root);
      made.then(function () { if (folders && typeof folders.destroy === 'function') folders.destroy(); if (verbs) verbs.destroy(); });
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createBranchPicker(options); container.appendChild(root); return root; } };
}());
