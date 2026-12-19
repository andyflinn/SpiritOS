'use strict';
(function () {
  function createEntrySelector(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    root.className = 'entry-selector ' + (isPane ? 'entry-selector-face-pane fill' : 'entry-selector-face-dropdown') +
      (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;
    var gone = false;

    function pick(row, key) {
      root.value = row ? String(key || '') : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    Promise.resolve(window.spirit.requireScript ? window.spirit.requireScript('spirit/element/search/bundle/entry/list/script.js') : null).then(function () {
      if (gone) return;
      made = window.spirit.requireScript('spirit/element/search/bundle/entry/list/script.js').create(root, {
        bundle: options.bundle,
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose an entry…'),
        all: isPane ? undefined : options.all,
        columns: options.columns,
        empty: options.empty,
        pick: function (row, key) { pick(row, key); },
      });
    });

    root.refresh = function () { if (made) made.refresh(); };
    root.destroy = function () { gone = true; if (made) made.destroy(); made = null; if (root.parentNode) root.parentNode.removeChild(root); };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createEntrySelector(options); container.appendChild(root); return root; } };
})();
