'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  function createBundleSelector(options) {
    options = options || {};
    var isPane = options.face === 'pane';
    var root = document.createElement('div');
    root.className = 'bundle-selector ' + (isPane ? 'bundle-selector-face-pane fill' : 'bundle-selector-face-dropdown') +
      (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;

    function pick(row, key) {
      root.value = row ? String(key || (String(row.owner) + '\n' + String(row.label))) : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
      if (isPane && options.tabs && row) openTab(row);
    }
    if (isPane && options.tabs) keepAnswer('spirit/element/search/bundle/detail/script.js');
    function openTab(row) {
      var tabs = options.tabs;
      var name = 'bundle-' + String(row.owner) + '-' + String(row.label);
      if (ANSWER['spirit/element/search/bundle/detail/script.js']) return add();
      Promise.resolve(keepAnswer('spirit/element/search/bundle/detail/script.js')).then(add);
      function add() {
        var said = typeof options.tabLabel === 'function' ? options.tabLabel(row) : String(row.label || '');
        var header = said && typeof said === 'object' ? said : { label: String(said || '') };
        tabs.add({ name: name, label: String(header.label || ''), italic: header.italic === true, closable: true, mount: function (box) {
          return ANSWER['spirit/element/search/bundle/detail/script.js'].create(box, { owner: String(row.owner || 'node'), label: String(row.label || ''), gone: function () { tabs.close(name); } });
        } });
      }
    }
    var gone = false;
    Promise.resolve(window.spirit.requireScript ? keepAnswer('spirit/element/search/bundle/list/script.js') : null).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/bundle/list/script.js'].create(root, {
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (options.placeholder || 'choose a bundle…'),
        all: isPane ? undefined : options.all,
        columns: options.columns,
        owner: options.owner,
        empty: options.empty,
        pick: function (row, key) { pick(row, key); },
      });
    });

    root.refresh = function () { if (made) made.refresh(); };
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createBundleSelector(options); container.appendChild(root); return root; } };
})();
