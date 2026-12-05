'use strict';
// spirit/run/spirit/element/search/provider/script.js
// THE PROVIDER SEARCH (goal/G49.47), over its list, ./list/script.js, in both faces (goal/G49.48; Andy: "finish the fucking
// provider search with appropriate filters").
//
//   create(container, options) -> root; root.destroy() lets its list go, and takes itself out of its container.
//     options.face          'pane' is the providers' list with its Add form and details; the default is a dropdown
//     options.ofApi         an api's folder, a filter its mounter sets and the user does not see: only the providers that
//                           serve that api are offered
//     options.open          in a pane, the mounter's panel stack's open, where a provider's detail opens; with none, the list's own
//     options.placeholder, options.all   the dropdown's
//     root.value            the picked provider's id, '' while none is; root.row the row; one bubbling change on a pick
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
    var isPane = o.face === 'pane';
    var root = document.createElement('div');
    // A PANE FILLS THE BOX IT IS GIVEN (rule/16); a dropdown is a closed field whose list opens above it. Its box keeps what it
    // holds inside (spirit/testicle/test/browser/pageRules/script.js: overflow not visible).
    root.className = 'provider-selector ' + (isPane ? 'provider-selector-face-pane fill' : 'provider-selector-face-dropdown');
    root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;
    var gone = false;
    function pick(row, key) {
      root.value = row ? String((row.id || key) || '') : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
    Promise.resolve(keepAnswer('spirit/element/search/provider/list/script.js')).then(function () {
      if (!gone) made = ANSWER['spirit/element/search/provider/list/script.js'].create(root, Object.assign({}, o, { face: isPane ? 'pane' : 'dropdown', pick: pick }));
    });
    root.refresh = function () { if (made && made.refresh) made.refresh(); };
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
