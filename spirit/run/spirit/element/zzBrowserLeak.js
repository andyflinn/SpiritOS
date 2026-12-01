'use strict';
// planted by spirit/testicle/test/browser/pageRules/test/script.js: what it leaves on the window
var zzLeakVar = 1;
(function () {
  var S = window.spirit;
  function create(container) { var el = document.createElement('div'); el.style.overflow = 'hidden'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }
  module.exports = { create: create };
}());
