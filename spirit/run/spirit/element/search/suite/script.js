'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  function createSuiteSelector(options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = 'suite-selector fill';
    root.style.overflow = 'hidden';
    var made = null;
    var gone = false;
    Promise.resolve(window.spirit.requireScript('spirit/element/search/suite/list/script.js')).then(function () {
      if (gone) return;
      made = window.spirit.requireScript('spirit/element/search/suite/list/script.js').create(root, { script: o.script, face: o.face, placeholder: o.placeholder, all: o.all, pick: o.pick });
    });
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createSuiteSelector(options); container.appendChild(root); return root; } };
})();
