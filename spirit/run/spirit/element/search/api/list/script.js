'use strict';
// spirit/run/spirit/element/search/api/list/script.js
// THE BRANCH LIST, THE API SEARCH'S LIST (goal/G43.32; Andy: "uniformity, in the search elements and their folders, contain
// list, row an detail elements."): the app-server selector of apiAuth/G1.8, which stood in ../script.js beside the branch
// selector it is half of. Each row is ../row/script.js; in a pane, a row pressed opens its branch's verbs, ./detail.js.
// Its contract and its test: ./test/script.md and ./test/list.js.
//
//   Andy: "the appServer selector (a subComponent of the api-path selector)", and the tree it reads: "the shell's api tree is
//   a straight copy of the node's owner-api-tree ?" — "yes". So it fills itself from the verb api on the flat apiDoor
//   (goal/G30.6), and lists spirit.requireScript('spirit/fuckingGarbage/apiTreeIndex/script.js')'s answer.servers(tree): sorted, a server that did not answer left out
//   (apiTreeIndex.js decides; this paints). SINCE goal/G30.4 that answer is the whole flat table, the node's own branches
//   (fs, job, relay ...) beside the apps', so the list holds every branch the grant system sees (Andy, 2026-10-20: "the grant
//   system looks at apiDoors whole damn table of branches and verbs").
//
//   spirit.requireScript('spirit/element/search/script.js')'s answer.api.list.create(container, options) -> root
//     root.value   the chosen branch's name; root.tree the api answer it was painted from, so the verb half can read one
//                  branch's verbs without asking again. One bubbling `change` once value is set; `tree` once a tree is in.
//     root.load(fn, party)  lists another party's tree, fn() a promise of it, kept under party (a peer's key or a relay's
//                  address), and clears the choice; no fn: this node's own. root.party is whose it draws, '' this node's
//     options.face        'pane' is the list itself, a row pressed opening its detail under it; the default is the dropdown
//     options.placeholder, options.all   the dropdown's words; all is what the field reads while nothing is chosen, and the
//                         dropdown's None sets it back (Grants: unchosen means every branch)
//     options.tree        another party's tree (introSpector: a peer node's, a relay's), a function answering a promise of it
//     options.party       whose that tree is, as root.load's party
//
// A PROBABILITYSEARCH (goal/G41.5; the old shell's list search, forbidden on the face, goal/G40.8), never a native select.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): the list, its row and its detail,
  // the reader of the api tree, and the node branch's cache manager, the keeper of the api tree (goal/G41.28).
  var parts = Promise.all([keepAnswer('spirit/element/search/script.js'), keepAnswer('spirit/element/search/api/row/script.js'),
    keepAnswer('spirit/element/search/api/detail/script.js'), keepAnswer('spirit/fs/script.js'), keepAnswer('spirit/script.js')]);
  // THIS NODE'S BRANCHES ARE THE FS CACHE'S (goal/G49.41; Andy: "there's only ONE tree, and that's the fs-cache and it's derivatives in the
  // spirit object and the server routes", "the fs-cache carries knowledge of branches, loaded or not!!!!! active or not!!!"): on this node
  // the list is a view of the fs branch's cache, its folders marked branch, each by its spirit path; no api tree is asked or kept.
  function fsReads() { var b = ANSWER['spirit/fs/script.js']; return (b && b.client) || null; }
  function isBranch(row) { return !!row && row.kind === 'folder' && row.branch === true; }
  function dotted(p) { return typeof window.spirit.dottedPath === 'function' ? window.spirit.dottedPath(String(p || '')) : String(p || '').split('/').join('.'); }
  // Another party's tree is still read through the api tree's index, loaded only for it, never for this node's own.
  function partyIndex() { return Promise.resolve(keepAnswer('spirit/fuckingGarbage/apiTreeIndex/script.js')); }
  // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the node branch's reads, its data, as spirit.requireScript handed
  // it back; this node's own tree and verbs through its handle. The node's handle is on the page's node alone, so another
  // party's branch is read through the reads that name a party, with no watch of its own: whoever keeps its tree redraws.
  function nodeReads() { var b = ANSWER['spirit/script.js']; return (b && b.client) || null; }
  function handleOn(branch, party) {
    var N = nodeReads();
    if (!party) return N.handle(branch);
    var whole = function () { return (branch === 'apiTree' ? N.branches(party) : N.verbs(party)) || {}; };
    return {
      get path() { return branch === 'apiTree' ? N.treeBranchOf(party) : N.verbsBranchOf(party); },
      rows: function () { var w = whole(); return Object.keys(w).map(function (k) { return Object.assign({ key: k }, w[k]); }); },
      whole: whole,
      seat: function () {},
      watch: function () { return function () {}; },
      ready: function () { return true; },
    };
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

    // EVERY TREE IS A BRANCH OF THE NODE BRANCH'S READS (goal/G48.4; Andy: "fix the introSpector, too"): the node's own tree is its apiTree
    // branch, another party's the apiTree branch under that party's node (spirit/client/script.js keepTree's party); root.party
    // names whose it draws, '' for this node's own.
    root.party = typeof options.tree === 'function' ? partyOf(options.party) : '';
    // A party's tree with no name of its party is kept under one shared party slot, never in this node's own.
    function partyOf(p) { return String(p || '') || 'party'; }
    function clearDetail() { if (detail) detail.destroy(); detail = null; }
    var list = { redraw: function () {} };
    // THE LIST IS MADE FOR ITS SOURCE (goal/G47.1, wsl's red: a party's tree loaded later still drew the node's own branch):
    // the shared search takes its branch as it is made, so a load for another party makes the list again, on that party's.
    function makeList() {
      // This node's own: the fs cache's branch folders, keyed by path, each named and chosen by its spirit path. A party's: its tree.
      var own = !root.party;
      var nameOf = function (row, key) { return own ? dotted(key || (row && (row.path || row.key))) : String(key || (row && row.name) || ''); };
      list = ANSWER['spirit/element/search/script.js'].create(host, {
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose a server…'),
        all: isPane ? undefined : options.all,
        data: own ? fsReads().handle('files') : handleOn('apiTree', root.party),
        filters: own ? [{ name: 'branch', when: function () { return false; }, test: function (row) { return isBranch(row) ? 1 : 0; } }] : undefined,
        columns: [{ field: 'name' }],
        name: function (row) { return nameOf(row, row && (row.key || row.path)); },
        element: function (row, key) { return ANSWER['spirit/element/search/api/row/script.js'].create(Object.assign({}, row, { name: nameOf(row, key) })); },
        pick: function (row, key) {
          root.value = row ? nameOf(row, key || row.key) : '';
          root.dispatchEvent(new Event('change', { bubbles: true }));
        },
        // A PANE'S PRESS: the branch's verbs under the list, from the branch's own script.js on this node (the detail).
        details: isPane ? function (row, key) {
          clearDetail();
          detail = ANSWER['spirit/element/search/api/detail/script.js'].create(detailBox, { branch: nameOf(row, key) });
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
      if (party !== root.party) {
        root.party = party;
        made = made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); host.innerHTML = ''; makeList(); });
      }
      list.redraw();
      // This node's own is the fs cache, nothing to read; a party's tree, asked of it, kept in that party's.
      if (!party) return made.then(function () { list.redraw(); root.dispatchEvent(new Event('tree', { bubbles: false })); });
      return Promise.all([fn(), made, partyIndex()]).then(function (both) {
        var tree = both[0];
        root.tree = tree && typeof tree === 'object' ? tree : null;
        nodeReads().keepTree(root.tree, both[2], party);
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
