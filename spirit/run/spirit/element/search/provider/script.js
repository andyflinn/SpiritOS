'use strict';
// spirit/run/spirit/element/search/provider/script.js
// THE PROVIDER SEARCH (goal/G49.47), over its list, ./list/script.js.
//
//   create(container, options) -> root; root.destroy() lets its list go, and takes itself out of its container.
//     options.open   the mounter's panel stack's open, where a provider's detail opens; with none, the list's own stack
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  function createSelector(options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = 'provider-selector fill';
    // Its box keeps what it holds inside (spirit/testicle/test/browser/pageRules/script.js: overflow not visible).
    root.style.overflow = 'hidden';
    var made = null;
    var gone = false;
    // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
    Promise.resolve(keepAnswer('spirit/element/search/provider/list/script.js')).then(function () {
      if (!gone) made = ANSWER['spirit/element/search/provider/list/script.js'].create(root, o);
    });
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }
  module.exports = { create: function (container, options) { var root = createSelector(options); container.appendChild(root); return root; } };
}());
