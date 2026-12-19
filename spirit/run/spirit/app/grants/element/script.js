'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/grant/grantsPanel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/bundleEditor/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/grant/grantsPanel/script.js', 'spirit/element/tabContainer/script.js', 'spirit/element/bundleEditor/script.js']
    .map(function (p) { return S.requireScript(p); })).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });

  function create(container) {
    var gone = false;
    var tabs = null;
    container.innerHTML = '';
    parts.then(function () {
      if (gone) return;
      tabs = window.spirit.requireScript('spirit/element/tabContainer/script.js').create(container, {
        tabs: [
          { name: 'grants', label: 'Grants', mount: function (box) {
            return window.spirit.requireScript('spirit/element/search/grant/grantsPanel/script.js').create(box, { ids: { table: 'spirit.contact.search' }, grants: window.spirit.requireScript('spirit/element/search/grant/grantsPanel/script.js').nodeGrants });
          } },
          { name: 'bundles', label: 'Bundles', mount: function (box) {
            return window.spirit.requireScript('spirit/element/bundleEditor/script.js').create(box, { tabs: tabs, tabLabel: function (row) { return String(row.owner || 'node') + '-' + String(row.label || ''); } });
          } },
        ],
      });
    }, function (e) { if (!gone) container.textContent = (e && e.message) || 'Grants could not be loaded.'; });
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
