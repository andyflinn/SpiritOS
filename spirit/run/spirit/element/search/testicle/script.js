'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  function createTesticleSearch(options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = o.face === 'dropdown' ? 'testicle-search' : 'testicle-search fill';
    root.style.overflow = 'hidden';
    var made = null;
    var gone = false;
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

  module.exports = { create: function (container, options) { var root = createTesticleSearch(options); container.appendChild(root); return root; } };
})();
