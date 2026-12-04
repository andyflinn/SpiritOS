'use strict';
// spirit/run/spirit/element/search/bundle/entry/script.js
// ONE SHELL ELEMENT: a bundle's entries, picked or listed (goal/G41.14, as the branch selector; goal/G49.39: what a bundle holds is
// the spirit.bundle.entry branch's, one row per bundle and path, so its search stands under the bundle's). Its contract and its
// test: ./test/script.md and ./test/script.js.
//
// A THIN SELECTOR OVER ITS OWN LIST, ./list/script.js, WHICH IT LOADS ITSELF (rule/26). The list draws the branch picker as its
// filter (spirit/element/search/branch/script.js), the bundle's entries (spirit.bundle.entry.search) and each row (./row/script.js).
//
//   create(container, options) -> root
//     root.value   the chosen entry's key (owner, newline, label, newline, path), '' while none is; no number (box v12)
//     root.row     the chosen entry, { owner, label, path }, null while none is
//     one bubbling `change` on a pick; refresh() asks again
//     options.bundle     the bundle whose entries it lists, { owner, label }
//     options.face       'pane' is the list itself; the default is the dropdown
//     options.columns    the list's fields, of path and delete
//     options.placeholder, options.all, options.empty   handed to the list
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  function createEntrySelector(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    // A PANE FILLS THE BOX IT IS GIVEN, as the contact selector's (rule/16), so its list's size is its pane's, not its rows'.
    root.className = 'entry-selector ' + (isPane ? 'entry-selector-face-pane fill' : 'entry-selector-face-dropdown') +
      (options.className ? ' ' + options.className : '');
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    if (root.style) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;
    var gone = false;

    function pick(row, key) {
      root.value = row ? String(key || '') : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
    Promise.resolve(window.spirit.requireScript ? keepAnswer('spirit/element/search/bundle/entry/list/script.js') : null).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/bundle/entry/list/script.js'].create(root, {
        bundle: options.bundle,
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose an entry…'),
        all: isPane ? undefined : options.all,
        columns: options.columns,
        empty: options.empty,
        pick: function (row, key) { pick(row, key); },
      });
    });

    root.refresh = function () { if (made) made.refresh(); };
    // Its list destroyed with it (rule/8), and it takes itself out of its container, which it leaves empty (goal/G41.19, box v23).
    root.destroy = function () { gone = true; if (made) made.destroy(); made = null; if (root.parentNode) root.parentNode.removeChild(root); };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself").
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createEntrySelector(options); container.appendChild(root); return root; } };
})();
