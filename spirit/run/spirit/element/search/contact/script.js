'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/list/script.js');
  function createContactSelector(options) {
    var o = options || {};
    var isPane = o.face === 'pane';
    var root = document.createElement('div');
    root.className = 'contact-selector ' + (isPane ? 'contact-selector-face-pane fill' : 'contact-selector-face-dropdown') +
      (o.className ? ' ' + o.className : '');
    if (root.style) root.style.overflow = 'hidden';
    root.value = '';
    root.row = null;
    var made = null;
    var gone = false;
    var marked = [];
    function pick(row, key) {
      root.value = row ? String(key || row.key || '') : '';
      root.row = row || null;
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
    Promise.all(['spirit/element/search/contact/list/script.js', 'spirit/element/search/script.js', 'spirit/element/row/script.js',
      'spirit/element/search/contact/row/script.js'].map(function (p) { return window.spirit.requireScript(p); }).concat([window.spirit.requireScript('spirit/contact/script.js')])).then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/search/contact/list/script.js'].create(root, {
        face: isPane ? 'pane' : 'dropdown',
        placeholder: isPane ? '' : (o.placeholder || 'choose a contact…'),
        all: isPane ? undefined : o.all,
        table: o.table, key: o.key, label: o.label, data: o.data,
        filters: o.filters,
        statuses: o.statuses,
        details: typeof o.details === 'function' ? o.details : null,
        empty: o.empty,
        pick: pick,
      });
      marked.forEach(function (m) { made.mark(m[0], m[1]); });
      marked = [];
    });

    root.refresh = function () { if (made) made.refresh(); };
    root.mark = function (key, status) { if (made) made.mark(key, status); else marked.push([key, status]); };
    root.destroy = function () {
      gone = true;
      if (made) made.destroy();
      made = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return root;
  }

  module.exports = { create: function (container, options) { var root = createContactSelector(options); container.appendChild(root); return root; } };
})();
