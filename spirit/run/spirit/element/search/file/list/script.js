'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fstat/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/file/tile/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/file/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit.requireScript) ['spirit/element/search/file/row/script.js', 'spirit/element/search/file/tile/script.js', 'spirit/element/search/script.js', 'spirit/element/fstat/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  window.spirit.requireScript('spirit/fs/script.js');
  function fsReads() { var b = window.spirit.requireScript('spirit/fs/script.js'); return (b && b.client) || null; }

  function accepted(accept, row) {
    if (row.kind === 'folder' || accept == null) return true;
    if (typeof accept === 'function') return !!accept(row);
    var name = String(row.path || '').toLowerCase();
    var mime = typeof window.spirit.requireScript('spirit/element/fstat/script.js').mimeOf === 'function' ? String(window.spirit.requireScript('spirit/element/fstat/script.js').mimeOf(name)) : '';
    return (Array.isArray(accept) ? accept : [accept]).some(function (a) {
      a = String(a).toLowerCase();
      return a.charAt(0) === '.' ? name.slice(-a.length) === a : mime.indexOf(a) === 0;
    });
  }

  function search(args, found) {
    var a = args || {};
    if (!a.contents) { found(Object.create(null), Object.create(null)); return Promise.resolve({ status: 200, body: { items: [], more: false } }); }
    return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (s) { return s.search({ q: a.q || '', contents: a.contents || '' }); }).then(function (body) {
      body = body || {};
      var F = fsReads();
      var next = Object.create(null);
      var lines = Object.create(null);
      var items = (body.items || []).map(function (i) {
        var row = null;
        try { row = JSON.parse(i.label); } catch (e) { row = null; }
        if (row && row.path) next[String(row.path).replace(/\/+$/, '')] = Number(row.score) || 0;
        if (row && row.path && row.line > 0) lines[String(row.path).replace(/\/+$/, '')] = Number(row.line);
        var raw = String((row && row.path) || i.key);
        var folder = /\/$/.test(raw);
        var path = raw.replace(/\/+$/, '');
        var k = (F && F.file(path)) || {};
        return { key: path, label: JSON.stringify({ path: path, name: path.slice(path.lastIndexOf('/') + 1), kind: folder ? 'folder' : (k.kind || 'file'),
          size: k.size, modified: k.modified, line: (row && row.line) || 0 }) };
      });
      found(next, lines);
      return { status: 200, body: { items: items, more: !!body.more } };
    });
  }

  function create(host, opts) {
    var o = opts || {};
    var opened = Object.create(null);
    var scores = Object.create(null);
    var lines = Object.create(null);
    var made = Object.create(null);
    var tiles = Object.create(null);
    function tileIcon(row, p) { return row.kind === 'folder' ? (opened[p] ? '📂' : '📁') : (typeof window.spirit.requireScript('spirit/element/fstat/script.js').iconOf === 'function' ? window.spirit.requireScript('spirit/element/fstat/script.js').iconOf(p) : '❔'); }
    var list = null;
    var flat = o.flat === true || typeof o.folder === 'function';
    var folderPick = typeof o.folder === 'function' ? o.folder : null;
    host.innerHTML =
      '<div class="' + (flat ? 'fill' : 'files-tree fill') + '" style="overflow:hidden"></div>';
    var inner = host.lastChild;
    list = window.spirit.requireScript('spirit/element/search/script.js').create(inner, {
      search: function (args) { return search(args, function (next, at) { scores = next; lines = at; }); },
      data: fsReads().handle('files'),
      branch: 'spirit/fs/script.js',
      verb: 'search',
      face: o.face,
      placeholder: o.placeholder || 'choose a file…',
      all: o.all,
      name: typeof o.name === 'function' ? o.name : function (row) { return String(row.path || row.key || ''); },
      args: function (text, values) { return { q: o.within && values.in !== 'contents' ? (text + ' ' + o.within).trim() : text, contents: values.in === 'contents' }; },
      columns: [
        { field: 'name', from: 'path', label: 'Name', sort: 'path' },
        { field: 'size', label: 'Size', sort: 'number', align: 'right' },
        { field: 'changed', from: 'modified', label: 'Changed', sort: 'date' },
      ],
      tile: function (row, key) {
        var p = String(key || row.path || '');
        var n = window.spirit.requireScript('spirit/element/search/file/tile/script.js').create(Object.assign({ key: p }, row), { icon: tileIcon(row, p), press: function (r, k) { list.press(k); } });
        tiles[p] = { node: n, row: row };
        return n;
      },
      element: function (row, key) { var make = typeof o.makeRow === 'function' ? o.makeRow : window.spirit.requireScript('spirit/element/search/file/row/script.js').create; var el = make(Object.assign({ path: key }, row, { open: !!opened[key] })); made[key] = el; return el; },
      visible: function (row) { var el = row ? made[row.key || row.path] : null; return !(el && el.row && el.row.gone); },
      score: function (row, values) { return values.in === 'contents' ? (scores[row.key || row.path] || 0) : null; },
      filters: [
        { name: 'in', choices: [{ value: 'names', word: 'names' }, { value: 'contents', word: 'contents' }] },
        { name: 'tree', when: function () { return false; }, test: function (row) {
          if (folderPick) return row.kind === 'folder' && folderPick(row) ? 1 : 0;
          if (flat) return row.kind !== 'folder' && accepted(o.accept, row) ? 1 : 0;
          if (!accepted(o.accept, row)) return 0;
          if (list && list.words()) return 1;
          var parts = String(row.path || '').split('/');
          for (var i = 1; i < parts.length; i++) { if (!opened[parts.slice(0, i).join('/')]) return 0; }
          return 1;
        } },
      ],
      fold: function (row, key) {
        if (row.kind !== 'folder' || folderPick) return false;
        if (!list.words()) { if (opened[key]) delete opened[key]; else opened[key] = true; }
        if (made[key]) made[key].apply({ open: !!opened[key] });
        var t = tiles[key];
        if (t && typeof window.spirit.requireScript('spirit/element/icon/script.js').create === 'function') { var ic = t.node.querySelector('.icon'); if (ic) { ic.innerHTML = ''; window.spirit.requireScript('spirit/element/icon/script.js').create(ic, { glyph: tileIcon(t.row, key) }); } }
        return true;
      },
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row ? Object.assign({}, row, { line: lines[key] || 0 }) : row, key); },
      empty: o.empty || 'No file matches.',
    });
    list.sort('name', 'asc');
    function treeLook() { inner.classList.toggle('files-tree', !flat && !list.words()); }
    inner.addEventListener('input', treeLook);
    inner.addEventListener('click', treeLook);
    list.refresh();
    var destroyList = list.destroy;
    list.destroy = function () { destroyList(); host.innerHTML = ''; };
    return list;
  }

  module.exports = { create: create };
}());
