'use strict';
// spirit/run/spirit/element/search/branch/list/script.js
// THE BRANCH LIST, THE API SEARCH'S LIST (goal/G43.32; Andy: "uniformity, in the search elements and their folders, contain
// list, row an detail elements."): the app-server selector of apiAuth/G1.8, which stood in ../script.js beside the branch
// selector it is half of. Each row is ../row/script.js; in a pane, a row pressed opens its branch's verbs, ./detail.js.
// Its contract and its test: ./test/script.md and ./test/list.js.
//
//   Its rows are the fs cache's folders marked branch, each by its spirit path (below, ONE TREE); a party's answer narrows them.
//
//   spirit.requireScript('spirit/element/search/script.js')'s answer.api.list.create(container, options) -> root
//     root.value   the chosen branch's spirit path; root.tree a party's answer, as it came. One bubbling `change` once value is
//                  set; `tree` once the list stands (this node's) or a party's answer is in.
//     root.load(fn, party)  narrows the list to the branches another party's answer names, fn() a promise of that answer, and
//                  clears the choice; no fn: this node's own. root.party is whose it draws, '' this node's
//     options.face        'pane' is the list itself, a row pressed opening its detail under it; the default is the dropdown
//     options.placeholder, options.all   the dropdown's words; all is what the field reads while nothing is chosen, and the
//                         dropdown's None sets it back (Grants: unchosen means every branch)
//     options.tree        another party's answer (introSpector: a peer node's, a relay's), a function answering a promise of it
//     options.party       whose that tree is, as root.load's party
//
// A PROBABILITYSEARCH (goal/G41.5; the old shell's list search, forbidden on the face, goal/G40.8), never a native select.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): the list, its row and its detail, and the
  // fs branch, whose cache it is a view of.
  var parts = Promise.all([keepAnswer('spirit/element/search/script.js'), keepAnswer('spirit/element/search/branch/row/script.js'),
    keepAnswer('spirit/element/search/branch/detail/script.js'), keepAnswer('spirit/fs/script.js')]);
  // ONE TREE, THE FS CACHE (goal/G49.41; Andy: "there's only ONE tree, and that's the fs-cache and it's derivatives in the spirit object and
  // the server routes", "the fs-cache carries knowledge of branches, loaded or not!!!!! active or not!!!", "WHY WOULD the fs branch on a peer
  // have a different fucking name than the fs branch on the local node????????????"): the list is a view of the fs branch's cache, its
  // folders marked branch, each by its spirit path, for this node and for any party alike; a party's answer only narrows it to the
  // branches that party names. No api tree is kept, here or in the store.
  function fsReads() { var b = ANSWER['spirit/fs/script.js']; return (b && b.client) || null; }
  function isBranch(row) { return !!row && row.kind === 'folder' && row.branch === true; }
  // AN APP'S SERVER ONLY WHEN IT RUNS (goal/G49.41; Andy: "the fucking api search doesn't check STATE if the server needs running"): an
  // app folder (the row's app mark) is listed only while it is live, switched on in its state (spirit/fs/filter/live/script.js); a
  // branch of the node itself is always there.
  function callable(row) { return row.app !== true || row.live === true; }
  function dotted(p) { return typeof window.spirit.dottedPath === 'function' ? window.spirit.dottedPath(String(p || '')) : String(p || '').split('/').join('.'); }
  // The branches a party's answer names (goal/G49.45: spirit.branch answers the dotted names of the branches holding a permitted verb).
  function answeredIn(names) {
    var out = Object.create(null);
    (Array.isArray(names) ? names : []).forEach(function (k) { out[String(k)] = true; });
    return out;
  }


  function createBranchList(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    // A PANE FILLS THE BOX IT IS GIVEN, its list in a fill box of its own (rule/16), so the list's size is its pane's and not its
    // rows' (search-child-browser.js); a dropdown stands inline.
    root.className = 'app-server-selector' + (isPane ? ' fill' : '') + (options.className ? ' ' + options.className : '');
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    if (root.style) root.style.overflow = 'hidden';
    // An input control stands inline, never a block of its own (goal/G29.7: server and verb side by side); a pane is a block.
    if (!isPane) root.style.display = 'inline-block';
    var host = document.createElement(isPane ? 'div' : 'span');
    if (isPane) host.className = 'fill';
    root.appendChild(host);
    var detailBox = null;
    var detail = null;
    if (isPane) { detailBox = document.createElement('div'); root.appendChild(detailBox); }
    root.value = '';
    root.tree = null;

    // root.party names whose branches it draws, '' for this node's own; answered, the branches that party's answer names.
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
          // ANOTHER PARTY: every folder its answer names, by the same path, whether this node marks it a branch or not (goal/G49.41; Andy:
          // "my introspector, when pointed at the spirit-relay, does NOT list the relay branch"): spirit/relay is no branch on a node,
          // which serves none, but a relay answers it, and its verbs are this node's copy of spirit/relay/script.js all the same.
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
        // A PANE'S PRESS: the branch's verbs under the list, from the branch's own script.js on this node (the detail).
        details: isPane ? function (row, key) {
          clearDetail();
          detail = ANSWER['spirit/element/search/branch/detail/script.js'].create(detailBox, { branch: nameOf(row, key) });
        } : undefined,
        empty: 'No server matches.',
      });
    }
    var made = parts.then(makeList);

    // ANY PARTY'S TREE (goal/G30.5): options.tree, a function answering a promise of the tree, lists another party's
    // branches (introSpector: a peer node's, a relay's); root.load(fn) lists a new one and clears the choice. Without it,
    // this node's own.
    root.load = function (fn, p) {
      root.value = '';
      root.tree = null;
      clearDetail();
      var party = typeof fn === 'function' ? partyOf(p) : '';
      root.party = party;
      answered = null;
      list.redraw();
      // This node's own: the fs cache, nothing to ask. A party's: its answer, asked of it, narrowing the same list; nothing kept.
      if (!party) return made.then(function () { list.redraw(); root.dispatchEvent(new Event('tree', { bubbles: false })); });
      return Promise.all([fn(), made]).then(function (both) {
        var tree = both[0];
        root.tree = tree && typeof tree === 'object' ? tree : null;
        answered = answeredIn(root.tree);
        list.redraw();
        root.dispatchEvent(new Event('tree', { bubbles: false }));
      }, function () { /* the list stays empty; the node says why elsewhere */ });
    };
    root.load(options.tree, options.party);
    // Its list and its detail destroyed with it (goal/G41.28, rule/8: what an element subscribes, its destroy lets go), and it
    // takes itself out of its container, which it leaves empty (goal/G41.19, box v23).
    root.destroy = function () { clearDetail(); if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); }); };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself").
  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createBranchList(options); container.appendChild(root); return root; } };
})();
