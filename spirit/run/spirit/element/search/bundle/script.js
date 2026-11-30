'use strict';
// spirit/run/spirit/element/search/bundle/script.js
// ONE SHELL ELEMENT: the bundle selector, the bundle picker apps build their screens with (goal/G41.14; Andy, box:
// "bundleSelector.js and bundleSelector/ folder, featuring a pane mode and a dropdown mode for displaying and selecting
// bundle rows", "these shell elements must follow the design pattern of the contactSelector"). Its contract and its
// test: ./test/script.md and ./test/bundle.js.
//
// A THIN SELECTOR OVER ITS OWN LIST, spirit/element/search/bundle/list/script.js, WHICH IT LOADS ITSELF (rule/26: "every
// shell element loads its own elements dynamically through the fucking apirit.require functionality"). The list draws
// the node's bundles (spirit.bundle.search) and each row (bundle/row.js).
//
//   spirit.required.spirit.element.search.bundle.create(container, options) -> root
//     root.value   the chosen bundle's key (owner, newline, label), '' while none is; no number (goal/G49.39, box v12)
//     root.row     the chosen bundle, { owner, label }, null while none is
//     one bubbling `change` on a pick; refresh() asks again
//     options.face       'pane' is the list itself; the default is the dropdown
//     options.columns    the list's fields, of label and owner
//     options.tabs       in a pane, the tabContainer a row pressed opens its detail (./detail/script.js) in (goal/G41.32; Andy: "when some
//                        clicks on a (selects) a bundle row, a new closable tab opens in the tabContainer configured in the
//                        bundleSelector:pane"; "if a bundle already has an branchEditor-tab in the configured tabContainer,
//                        that tab will become the active tab"). None configured, a press opens nothing
//     options.tabLabel   tabLabel(row), from whoever mounts it, names that tab (goal/G41.31): words, or { label, italic };
//                        the bundle's label when it is not given
//     options.owner      an app server's path: only the bundles it owns are listed (goal/G41.25)
//     options.placeholder, options.all, options.empty   handed to the list
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  function createBundleSelector(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    // A PANE FILLS THE BOX IT IS GIVEN, as the contact selector's (rule/16: "a box that states its size: class fill ... inside a
    // pane that fills its app"), so its list's size is its pane's, not its rows' (search-child-browser.js).
    root.className = 'bundle-selector ' + (isPane ? 'bundle-selector-face-pane fill' : 'bundle-selector-face-dropdown') +
      (options.className ? ' ' + options.className : '');
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    if (root.style) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;

    function pick(row, key) {
      root.value = row ? String(key || (String(row.owner) + '\n' + String(row.label))) : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
      if (isPane && options.tabs && row) openTab(row);
    }
    function openTab(row) {
      var tabs = options.tabs;
      var name = 'bundle-' + String(row.owner) + '-' + String(row.label);
      keepAnswer('spirit/element/search/bundle/detail/script.js').then(function () {
        var said = typeof options.tabLabel === 'function' ? options.tabLabel(row) : String(row.label || '');
        var header = said && typeof said === 'object' ? said : { label: String(said || '') };
        tabs.add({ name: name, label: String(header.label || ''), italic: header.italic === true, closable: true, mount: function (box) {
          return ANSWER['spirit/element/search/bundle/detail/script.js'].create(box, { owner: String(row.owner || 'node'), label: String(row.label || ''), gone: function () { tabs.close(name); } });
        } });
      });
    }
    // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
    var gone = false;
    Promise.resolve(window.spirit.requireScript ? keepAnswer('spirit/element/search/bundle/list/script.js') : null).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/bundle/list/script.js'].create(root, {
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose a bundle…'),
        all: isPane ? undefined : options.all,
        columns: options.columns,
        owner: options.owner,
        empty: options.empty,
        pick: function (row, key) { pick(row, key); },
      });
    });

    root.refresh = function () { if (made) made.refresh(); };
    // Destroy lets its list go, the list's watches with it, and takes itself out of its container, which it leaves
    // empty (goal/G41.19, box v23: "destroy empties it").
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself"): create(container,
  // options) appends the control to the container and answers it.
  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createBundleSelector(options); container.appendChild(root); return root; } };
})();
