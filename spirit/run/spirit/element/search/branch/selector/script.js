'use strict';

(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/list/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/verb/script.js');
  var parts = Promise.all(['spirit/element/search/branch/list/script.js', 'spirit/element/search/branch/verb/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }));

  function createSelectorPane(options) {
    var root = document.createElement('div');
    root.className = 'branch-selector-face-pane fill' + (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.branch = '';
    root.verb = '';
    root.value = '';
    var branches = null;
    var gone = false;
    parts.then(function () {
      if (gone) return;
      branches = ANSWER['spirit/element/search/branch/list/script.js'].create(root, { face: 'pane', tree: options.tree, party: options.party });
      branches.addEventListener('change', function (event) {
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        root.branch = root.value = branches.value || '';
        root.dispatchEvent(new Event('change', { bubbles: true }));
      });
      branches.addEventListener('tree', function () { root.tree = branches.tree; root.dispatchEvent(new Event('tree', { bubbles: false })); });
      root.branches = branches;
    });
    root.load = function (fn, party) { return parts.then(function () { root.branch = root.value = ''; return branches ? branches.load(fn, party) : null; }); };
    root.destroy = function () { gone = true; if (root.parentNode) root.parentNode.removeChild(root); if (branches) branches.destroy(); branches = null; };
    return root;
  }

  function createBranchSelector(options) {
    options = options || {};
    if (options.face === 'pane') return createSelectorPane(options);
    var root = document.createElement('div');
    root.className = 'branch-selector' + (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.style.display = 'inline-flex';
    root.style.alignItems = 'center';
    root.branch = '';
    root.verb = '';
    root.value = '';
    var branches = null;
    var verbs = null;
    var asker = typeof options.tree === 'function' ? options.tree : null;

    function settle() {
      root.value = !root.branch ? '' : root.verb ? root.branch + '.' + root.verb : root.branch;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function quiet(event) { if (event && typeof event.stopPropagation === 'function') event.stopPropagation(); }
    var made = parts.then(function () {
      branches = ANSWER['spirit/element/search/branch/list/script.js'].create(root, { placeholder: options.branchPlaceholder, all: options.all, tree: options.tree, party: options.party });
      verbs = ANSWER['spirit/element/search/branch/verb/script.js'].create(root, { party: branches.party });
      branches.addEventListener('change', function (event) {
        quiet(event);
        if (branches.value === root.branch) return;
        root.branch = branches.value || '';
        root.verb = '';
        var b = root.branch;
        if (b && typeof asker === 'function') Promise.resolve(asker(b)).then(function (names) { if (root.branch === b) verbs.show(Array.isArray(names) ? names : null, b); }, function () { if (root.branch === b) verbs.show([], b); });
        else verbs.show(null, b);
        settle();
      });
      verbs.addEventListener('change', function (event) {
        quiet(event);
        root.verb = verbs.value || '';
        settle();
      });
      branches.addEventListener('tree', function () { root.tree = branches.tree; root.dispatchEvent(new Event('tree', { bubbles: false })); });
      root.branches = branches;
      root.verbs = verbs;
    });
    root.load = function (fn, party) {
      return made.then(function () {
        root.branch = '';
        root.verb = '';
        asker = typeof fn === 'function' ? fn : null;
        verbs.show(null, '');
        settle();
        return branches.load(fn ? function () { return fn(); } : fn, party);
      });
    };
    root.destroy = function () { if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (branches) branches.destroy(); if (verbs) verbs.destroy(); }); };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createBranchSelector(options); container.appendChild(root); return root; } };
})();
