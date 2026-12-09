'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  function createJobSelector(options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = 'job-selector fill';
    root.style.overflow = 'hidden';
    var made = null;
    var gone = false;
    Promise.resolve(keepAnswer('spirit/element/search/job/list/script.js')).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/job/list/script.js'].create(root, { open: o.open, face: o.face, placeholder: o.placeholder, pick: o.pick });
    });
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createJobSelector(options); container.appendChild(root); return root; } };
})();
