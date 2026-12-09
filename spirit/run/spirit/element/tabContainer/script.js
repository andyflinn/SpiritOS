'use strict';
(function () {
  var made = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function create(container, opts) {
    var o = opts || {};
    var pre = 'tc' + (++made) + '-';
    var tabs = Array.isArray(o.tabs) ? o.tabs.slice() : [];
    var current = tabs.some(function (t) { return t.name === o.selected; }) ? o.selected : (tabs[0] ? tabs[0].name : '');
    var boxes = {};
    var mounted = {};
    var gone = false;

    function rowHtml() {
      return tabs.map(function (t) {
        var look = (t.name === current ? 'font-weight:bold;' : '') + (t.italic ? 'font-style:italic;' : '');
        return '<button type="button" class="tab-button" data-tab="' + esc(t.name) + '" aria-selected="' + (t.name === current ? 'true' : 'false') + '"' +
          (look ? ' style="' + look + '"' : '') + '>' + esc(t.label) +
          (t.closable ? '<span class="tab-close" role="button" aria-label="close" data-tab-close="' + esc(t.name) + '">✕</span>' : '') + '</button>';
      }).join(' ');
    }
    container.innerHTML = '<div id="' + pre + 'box" class="fill" style="overflow:hidden"><div id="' + pre + 'tabs" class="tc-tabs" style="display:flex;flex-wrap:wrap">' + rowHtml() + '</div>' +
      '<div id="' + pre + 'content" class="tab-content fill"></div></div>';
    function part(name) { return container.querySelector('#' + pre + name); }

    function markRow() { var row = part('tabs'); if (row) row.innerHTML = rowHtml(); }
    function select(name) {
      if (gone) return;
      var t = tabs.filter(function (x) { return x.name === name; })[0];
      if (!t) return;
      current = name;
      markRow();
      if (!boxes[name]) {
        var box = document.createElement('div');
        box.className = 'fill';
        boxes[name] = box;
        var content = part('content');
        if (content) content.appendChild(box);
        try { mounted[name] = t.mount(box); } catch (e) {  }
      }
      Object.keys(boxes).forEach(function (k) { var off = k !== name; boxes[k].hidden = off; boxes[k].style.display = off ? 'none' : ''; });
    }
    function add(tab) {
      if (gone || !tab) return;
      if (!tabs.some(function (t) { return t.name === tab.name; })) tabs.push(tab);
      select(tab.name);
    }
    function close(name) {
      if (gone) return;
      var at = -1;
      tabs.forEach(function (t, i) { if (t.name === name) at = i; });
      if (at === -1) return;
      tabs.splice(at, 1);
      var made = mounted[name];
      delete mounted[name];
      try { if (made && typeof made.destroy === 'function') made.destroy(); } catch (e) {  }
      if (boxes[name]) { boxes[name].remove(); delete boxes[name]; }
      if (current === name) {
        var next = tabs[at] || tabs[at - 1];
        current = next ? next.name : '';
        if (next) { select(next.name); return; }
      }
      markRow();
    }
    function rename(name, to) {
      if (gone || !to) return;
      var t = tabs.filter(function (x) { return x.name === name; })[0];
      if (!t) return;
      if (typeof to.label === 'string') t.label = to.label;
      if (to.italic !== undefined) t.italic = to.italic;
      if (typeof to.name === 'string' && to.name !== name) {
        t.name = to.name;
        if (boxes[name]) { boxes[to.name] = boxes[name]; delete boxes[name]; }
        if (name in mounted) { mounted[to.name] = mounted[name]; delete mounted[name]; }
        if (current === name) current = to.name;
      }
      markRow();
    }
    function onClick(e) {
      var x = e && e.target && e.target.closest ? e.target.closest('[data-tab-close]') : null;
      if (x) { close(x.getAttribute('data-tab-close')); return; }
      var b = e && e.target && e.target.closest ? e.target.closest('[data-tab]') : null;
      if (b) select(b.getAttribute('data-tab'));
    }
    var box = part('box');
    box.addEventListener('click', onClick);
    if (current) select(current);

    return {
      select: select,
      selected: function () { return current; },
      add: add,
      close: close,
      rename: rename,
      destroy: function () {
        gone = true;
        box.removeEventListener('click', onClick);
        Object.keys(mounted).forEach(function (k) {
          var made = mounted[k];
          delete mounted[k];
          try { if (made && typeof made.destroy === 'function') made.destroy(); } catch (e) {  }
        });
        container.innerHTML = '';
      },
    };
  }

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.spirit = root.spirit || {};
  module.exports = { create: create };
}());
