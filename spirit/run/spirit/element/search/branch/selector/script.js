'use strict';
// spirit/run/spirit/element/search/branch/selector/script.js
// ONE SHELL ELEMENT: the branch selector, a factory apps build their screens with.
//
//   Andy, 2026-10-02 (goal/G2.14): "i can guarantee you: there will be many" —
//   so one file per element, each adding itself to window.spirit,
//   which the shell hands to apps at mount as api.ui.element.
//
// On the globals every shell script has (spirit, document) and nothing inside shell.js. Its root element is the control: it carries
// .value and fires one bubbling `change` when the value is set.
//
// It keeps its verb half (goal/G41.14; Andy: "apiBranchSelector.js will use apiVerbSelector as part of itself,
// because the verb selector NEEDs the branch selector to have any meaning at all."). Built from its two halves
// (goal/G41.5): the branch dropdown, ./list/script.js, and the verb dropdown, search/branch/verb, which it
// loads itself. It only puts them side by side and joins their choices into one path.
//
// THE API SEARCH, ITS SELECTOR (goal/G43.32; Andy: "uniformity, in the search elements and their folders, contain list,
// row an detail elements."): its folder holds the branch list (./list/script.js, the app-server selector, which stood
// in this file), its row (./row/script.js) and its detail (./detail/script.js), and the verb half (./verb/script.js).
// Its contract and its test: ./test/script.md and ./test/api.js.

(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/list/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/verb/script.js');
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): its two halves, the branch list and
  // the verb half, its filter.
  var parts = Promise.all(['spirit/element/search/branch/list/script.js', 'spirit/element/search/branch/verb/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }));

  // ── THE BRANCH SELECTOR (apiAuth/G1.9) ─────────────────────────────
  //
  //   Andy: "api-graph-selector [appServer-dropdown] [verb-dropdown] the
  //   verb-dropdown selection chances automatically depending on the
  //   selection in the appServer-dropdown", and "the verb dropdown will have
  //   an option ( ** all verbs **)".
  //
  // Both halves are probabilitySearch dropdowns (the old shell's list search is forbidden on the face, goal/G40.8), never
  // native selects; the verb half shows only once a branch is chosen (Andy: "[chose a verb, displayed only when a server
  // is chosen ]"). root.branch is the chosen branch ('' for none), root.verb the chosen verb ('' when none or All Verbs
  // is chosen), and root.value the PATH a grant takes: 'branch' when no single verb is chosen, 'branch.verb' when one
  // is, '' with no branch. options.all names the branch half's first row (unchosen: every branch). It fires a bubbling
  // change.
  //
  // AND A PANE (box v123: "every search supports both pane and dropdown; a selector with only one is red (today testicle.js,
  // pane only, and api.js, dropdown only)"): options.face 'pane' is the branch list itself, filling the box it is given, a row
  // pressed opening its branch's verbs (the list's detail), so there is no verb half; root.branch and root.value are the
  // branch pressed.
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
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    if (root.style) root.style.overflow = 'hidden';
    // SIDE BY SIDE (goal/G29.7; Andy, 2026-10-18: "get those two selector, server and verb NEXT to each other, not
    // stacked"): the pair is one inline row in the line it stands in.
    root.style.display = 'inline-flex';
    root.style.alignItems = 'center';
    // Their gap, 1em, is shell.css's .branch-selector (goal/G47.1, box v109).
    root.branch = '';
    root.verb = '';
    root.value = '';
    var branches = null;
    var verbs = null;
    // The party's ask, as load was handed it: fn() its branches, fn(branch) that branch's permitted verbs; null for this node's own.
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
        // WHICH OF THE BRANCH'S VERBS THE ASKED NODE LETS THIS ONE REACH (goal/G49.45: spirit.verb { branch, which: '' } answers that branch's
        // permitted verb names): asked of the party through the load's own ask, handed the branch; this node's owner reaches every verb.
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
    // A NEW PARTY'S TREE (goal/G30.5): the choice clears, the verb half hides, and root.tree is the tree once loaded.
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
    // Both halves destroyed with it (goal/G41.28, rule/8: what an element subscribes, its destroy lets go), and it takes itself out of its container, which it leaves empty (goal/G41.19, box v23).
    root.destroy = function () { if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (branches) branches.destroy(); if (verbs) verbs.destroy(); }); };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself"): create(container,
  // options) appends the control to the container and answers it.
  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createBranchSelector(options); container.appendChild(root); return root; } };
})();
