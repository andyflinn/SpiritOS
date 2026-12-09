'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/grant/grantsPanel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/bundleEditor/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/grant/grantsPanel/script.js', 'spirit/element/tabContainer/script.js', 'spirit/element/bundleEditor/script.js']
    .map(function (p) { return S.requireScript(p); }));

  function create(container) {
    var gone = false;
    var tabs = null;
    container.innerHTML = '';
    parts.then(function () {
      if (gone) return;
      tabs = ANSWER['spirit/element/tabContainer/script.js'].create(container, {
        tabs: [
          { name: 'grants', label: 'Grants', mount: function (box) {
            return ANSWER['spirit/element/search/grant/grantsPanel/script.js'].create(box, { ids: { table: 'spirit.contact.search' }, grants: ANSWER['spirit/element/search/grant/grantsPanel/script.js'].nodeGrants });
          } },
          { name: 'bundles', label: 'Bundles', mount: function (box) {
            return ANSWER['spirit/element/bundleEditor/script.js'].create(box, { tabs: tabs, tabLabel: function (row) { return String(row.owner || 'node') + '-' + String(row.label || ''); } });
          } },
        ],
      });
    }, function () { if (!gone) container.textContent = 'Grants could not be loaded.'; });
    return {
      destroy: function () {
        gone = true;
        if (tabs) tabs.destroy();
        tabs = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
