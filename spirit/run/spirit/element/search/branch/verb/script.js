'use strict';
// spirit/run/spirit/element/search/branch/verb/script.js
// ONE SHELL ELEMENT: the verb dropdown, the verbs of one branch (goal/G41.5).
//
//   Andy, 2026-10-27: "the Dropdowns for branch and verb MUST be new or updated shell elements for those data types.
//   including test folders." The branch half is the branch list (../list/script.js, the app-server selector until
//   goal/G43.32); this is the verb half, and the branch selector (spirit/element/search/branch/selector/script.js) holds the two side by side.
//
// spirit.requireScript('spirit/element/search/script.js')'s answer.api.verb.create(container, options) -> root, the control: root.value is the chosen verb, '' for its first option, All
// Verbs, every verb (goal/G41.14; Andy: "the apiVerbSelector element MUST offer a (valid) All option at the top, which
// results in an empty string as value"); a pick fires one bubbling `change`. root.show(names, branch) lists that branch's verbs,
// as its own script.js on this node hands them out (below), narrowed to names, the asked node's permitted verbs, when handed;
// with no branch it hides, lists nothing and clears the choice.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): the search, and the store its rows stand in.
  var parts = Promise.all([window.spirit.requireScript ? keepAnswer('spirit/element/search/script.js') : null,
    keepAnswer('spirit/client/script.js'),
    Promise.resolve(window.spirit.readyPromise)]);

  // A BRANCH'S VERBS, FROM ITS OWN SCRIPT ON THIS NODE, KEPT AT ITS OWN PATH (goal/G49.41; Andy: "the verbs ALWAYS come from the local
  // node's <branch>/script.js and are cached in the clients spirit object at their appropriate paths, the same path for local node OR
  // peers"): the branch's script.js, required by its path (which brings its client and so its store), hands out its verbs; each is
  // set into that branch's store, table verbs, '<branch>/verbs/<verb>' -> { name }, and the list is a view of that table. Whichever
  // node is asked, the same path. No api tree, no store branch of one.
  function storeApi() { return ANSWER['spirit/client/script.js'] || null; }
  // The branch's script.js as the spirit object names a folder's parts, in one place (spirit.appParts; Andy: "all exeptions are kept to
  // one sincle script"), its folder by spirit.slashedPath of the branch's whole path: no path glued here (fullPathRules).
  function keepVerbs(branch) {
    var S = window.spirit;
    var file = S.appParts(S.slashedPath(branch)).script;
    return Promise.resolve(S.requireScript(file)).then(function (b) {
      var store = storeApi();
      var verbs = b && b.verbs && typeof b.verbs === 'object' ? Object.keys(b.verbs) : [];
      if (store && typeof store.setPath === 'function') verbs.forEach(function (v) { store.setPath(branch + '/verbs/' + v, { name: v }); });
    }, function () { /* no script: no verbs */ });
  }
  // The view of the chosen branch's verbs table, branchOf() naming the branch at each read; one list, whichever branch is chosen.
  function viewOf(branchOf) {
    var at = function () { return branchOf() + '/verbs'; };
    return {
      get path() { return at(); },
      whole: function () { var s = storeApi(); return (s && branchOf() && s.getPath(at())) || {}; },
      rows: function () { var w = this.whole(); return Object.keys(w).map(function (k) { return Object.assign({ key: k }, w[k]); }); },
      seat: function () {},
      watch: function () { return function () {}; },
      ready: function () { return true; },
    };
  }

  function createApiVerbSelector(options) {
    options = options || {};
    var root = document.createElement('span');
    root.className = 'verb-selector' + (options.className ? ' ' + options.className : '');
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    if (root.style) root.style.overflow = 'hidden';
    root.hidden = true;
    root.value = '';
    // WHICH VERBS THE ASKED NODE LETS THIS ONE REACH (goal/G49.41; Andy: "the only important information a peers supplied is: WHICH verbs
    // are reachable (based on it's auth module)"): its answer's verbs of the branch, when an answer is handed; null shows them all.
    var reachable = null;
    var server = '';
    var list = { redraw: function () {} };

    // A PROBABILITYSEARCH DROPDOWN (the old shell's list search is forbidden on the face, goal/G40.8), a view of the chosen branch's
    // verbs table.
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
    // show(names, branch): the chosen branch's verbs, the same path whichever party is asked (a third argument changes nothing).
    root.show = function (t, s) {
      var next = String(s || '');
      // The asked node's answer for the branch, its permitted verb names (goal/G49.41, Q9); none handed shows every verb.
      reachable = Array.isArray(t) ? t.reduce(function (o, k) { o[String(k)] = true; return o; }, Object.create(null)) : null;
      root.value = '';
      root.hidden = !next;
      server = next;
      // The branch's verbs kept at its path, then the one list redrawn on them.
      made = made.then(function () { return next ? keepVerbs(next) : null; }).then(function () { if (server === next) list.redraw(); });
    };
    // Its list destroyed with it (goal/G41.28, rule/8: what an element subscribes, its destroy lets go), and it takes itself out of its container, which it leaves empty (goal/G41.19, box v23).
    root.destroy = function () { if (root.parentNode) root.parentNode.removeChild(root); made.then(function () { if (list && typeof list.destroy === 'function') list.destroy(); }); };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself"): create(container,
  // options) appends the control to the container and answers it.
  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createApiVerbSelector(options); container.appendChild(root); return root; } };
})();
