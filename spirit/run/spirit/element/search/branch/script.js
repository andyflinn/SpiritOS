'use strict';
// spirit/run/spirit/element/search/branch/script.js
// THE BRANCH PICKER (goal/G49.39, box v12: "branch picker = file selector filtered to branch folders + verb dropdown"; it
// takes the place of the api picker in grants and bundles; Andy: "a file selection filtered to \"branch\" folders selects a branch, and a verb-dropdown then
// optionally can limit the grant to a verb"). Two halves side by side: the file selector (spirit/element/search/file/script.js)
// in its folder mode, listing only the folders the node's file tree marks as branches, and the verb dropdown
// (spirit/element/search/api/verb/script.js), shown once a branch is chosen, listing the verbs the branch's own script.js hands out. A branch is named by its spirit path
// (spirit.slashedPath's other way, spirit.dottedPath), never by a number.
//
//   create(container, options) -> root, the control
//     root.branch   the chosen branch's spirit path, spirit.fs or spirit.app.desk, '' while none is
//     root.verb     the chosen verb, '' while none is or All Verbs is chosen
//     root.value    the path a grant or a bundle entry takes: the branch alone, or the branch, a dot and the verb; '' with none
//     one bubbling `change` on every choice; destroy() lets both halves go
//     options.placeholder   the branch half's words while none is chosen ('choose a branch…')
//     options.all           the branch half's first row, every branch (a filter's unchosen)
//     options.face          'pane': the branch folders' list alone, filling its box, a press choosing the branch; else the dropdowns
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): its two halves.
  var parts = Promise.all(['spirit/element/search/file/script.js', 'spirit/element/search/api/verb/script.js']
    .map(function (p) { return window.spirit.requireScript ? keepAnswer(p) : null; }).concat([Promise.resolve(window.spirit.readyPromise)]));
  // The store and the node branch's reads, where it keeps the verbs; asked beside its halves, never waited for with them.
  if (window.spirit.requireScript) ['spirit/client/script.js', 'spirit/script.js'].forEach(function (p) { Promise.resolve(keepAnswer(p)).catch(function () { /* none: nothing kept */ }); });
  // THE VERBS STAND IN THE STORE (the page rule: every search is a view of a branch of the store, no rows of its own): the chosen
  // branch's verbs are set into the node branch's verbs, 'branch.verb' -> { branch, name }, the rows the verb dropdown is a view of.
  function keepVerbs(branch, names) {
    var store = ANSWER['spirit/client/script.js'];
    var node = ANSWER['spirit/script.js'] && ANSWER['spirit/script.js'].client;
    if (!store || typeof store.setPath !== 'function' || !node || !node.verbsBranch) return;
    names.forEach(function (v) { store.setPath(node.verbsBranch + '/' + branch + '.' + v, { branch: branch, name: v }); });
  }
  // A VIEW OF THE FS CACHE, NOTHING ASKED OF THE NODE (goal/G49.41; Andy: "the branch picker is supposed to be a motherfucking view of
  // the fs-cache....", "the fs-cache carries knowledge of branches, loaded or not!!!!! active or not!!!"): its branches are the cache's
  // folders marked branch, and a chosen branch's verbs are what its own script.js hands out, loaded as any file, active or not; it never
  // asks the node for its whole api tree. DEBUG, every server's own, is owner only and never offered.
  function verbsOf(branch) {
    var S = window.spirit;
    var dir = typeof S.slashedPath === 'function' ? S.slashedPath(branch) : String(branch).split('.').join('/');
    return Promise.resolve(S.requireScript(dir + '/script.js')).then(function (b) {
      return b && b.verbs && typeof b.verbs === 'object' ? Object.keys(b.verbs).filter(function (v) { return v !== 'DEBUG'; }) : [];
    }, function () { return []; });
  }
  // A BRANCH FOLDER: one the node's file tree marks a branch (spirit.isBranchPath, its script.js and client/script.js).
  function isBranch(row) { return !!row && row.kind === 'folder' && row.branch === true; }

  // AND A PANE (box v123: "every search supports both pane and dropdown; a selector with only one is red"; Andy: "any search must
  // support both pane AND dropdown"): options.face 'pane' is the branch folders' list itself, filling the box it is given, a row
  // pressed choosing its branch, so there is no verb half, as the api picker's pane has none (spirit/element/search/api/script.js).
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
      folders = ANSWER['spirit/element/search/file/script.js'].create(root, {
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
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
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
      folders = ANSWER['spirit/element/search/file/script.js'].create(span, {
        face: 'dropdown',
        placeholder: o.placeholder || 'choose a branch…',
        all: o.all,
        folder: isBranch,
        // The dropdown's field says the branch's spirit path, as everything names it.
        name: function (row) { return window.spirit.dottedPath(String((row && (row.path || row.key)) || '')); },
        empty: 'No branch matches.',
        pick: function (row) {
          var b = row && row.path ? window.spirit.dottedPath(String(row.path)) : '';
          if (b === root.branch) return;
          root.branch = b;
          root.verb = '';
          if (verbs) verbsOf(b).then(function (names) { if (gone || root.branch !== b) return; keepVerbs(b, names); verbs.show(null, b); });
          settle();
        },
      });
      verbs = ANSWER['spirit/element/search/api/verb/script.js'].create(root, {});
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

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself").
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createBranchPicker(options); container.appendChild(root); return root; } };
}());
