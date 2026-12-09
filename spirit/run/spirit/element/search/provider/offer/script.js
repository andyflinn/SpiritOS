'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  function createSelector(options) {
    var o = options || {};
    var isPane = o.face === 'pane';
    var root = document.createElement('div');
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
    Promise.resolve(keepAnswer('spirit/element/search/provider/offer/list/script.js')).then(function () {
      if (!gone) made = ANSWER['spirit/element/search/provider/offer/list/script.js'].create(root, Object.assign({}, o, { face: isPane ? 'pane' : 'dropdown', pick: pick }));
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
