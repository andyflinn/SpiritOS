'use strict';
// spirit/run/spirit/element/search/testicle/script.js
// THE TESTICLE SEARCH, A THIN ELEMENT OVER ITS OWN LIST, ./list/script.js, WHICH IT LOADS ITSELF (rule/26), as
// ../suite/script.js is over suite/list.js. Its folder holds list.js, row.js and detail.js (goal/G43.32:
// "every branch's search is search/<branch>.js, the selector, and its folder holds list.js, row.js and
// detail.js").
//
// goal/G47.1, the search cycle, the box: "The UI gets its first non-closable tab in the workbench centre pane: the testicle
// search, spirit/element/search/testicle/script.js, with its companion folder holding its row and detail."
//
//   spirit.required.spirit.element.search.testicle.create(container, { pick, face }) -> { destroy() }
//     pick   called with (row, key) when a test row is clicked: testicle's face opens its detail in a closable tab
//     face   'dropdown' or 'pane' (the default), handed to its list (box v123: "every search supports both pane and dropdown")
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // ITS APP'S INTERFACE AND DATA, IT LOADS ITSELF (goal/G47.1, box v142: "all of testicle's elements must subscribe to the data they
  // display"; box v140; rule 26): testicle's script.js and its cache manager, client/script.js, which the page's one stream feeds; mounted
  // alone, on a page nothing else loaded them on, it has them.
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  function createTesticleSearch(options) {
    var o = options || {};
    var root = document.createElement('div');
    // A pane fills its box; a dropdown is its field alone, its pop-up in the page's top layer.
    root.className = o.face === 'dropdown' ? 'testicle-search' : 'testicle-search fill';
    // Its box keeps what it holds inside (goal/G47.1, the box: "an element container always must constrain its children's display to
    // its own size"; overflow not visible): its list scrolls in itself, a dropdown's pop-up stands in the page's top layer.
    root.style.overflow = 'hidden';
    var made = null;
    var gone = false;
    // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
    Promise.resolve(keepAnswer('spirit/element/search/testicle/list/script.js')).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/testicle/list/script.js'].create(root, { pick: o.pick, face: o.face });
    });
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19, box v23: "every element gets a container and appends itself").
  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: function (container, options) { var root = createTesticleSearch(options); container.appendChild(root); return root; } };
})();
