'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fstat/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/time/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/word/script.js');
  if (window.spirit.requireScript) ['spirit/element/row/script.js', 'spirit/element/icon/script.js', 'spirit/word/script.js', 'spirit/element/fstat/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var files = null;

  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function fsReads() { var b = window.spirit.requireScript('spirit/fs/script.js'); return (b && b.client) || null; }
  var fsReady = Promise.all([window.spirit.requireScript('spirit/fs/script.js'), storeReady]).then(function () { return fsReads(); });

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function iconHtml(glyph) {
    var I = window.spirit.requireScript('spirit/element/icon/script.js');
    if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
    if (!I || typeof I.create !== 'function' || typeof document === 'undefined') return esc(glyph);
    var hold = document.createElement('span');
    I.create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function iconOf(p) { return window.spirit.requireScript('spirit/element/fstat/script.js') && typeof window.spirit.requireScript('spirit/element/fstat/script.js').iconOf === 'function' ? window.spirit.requireScript('spirit/element/fstat/script.js').iconOf(p) : '❔'; }
  function bytes(n) {
    var f = window.spirit && spirit.formatBytes;
    return typeof n !== 'number' ? '' : (f ? f(n) : n + ' B');
  }
  function when(ms) {
    if (!ms) return '';
    var T = window.spirit.requireScript('spirit/time/script.js');
    if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
    return !T || !Number(ms) ? String(ms) : T.local(Number(ms));
  }

  var WORD_COLOUR = { holds: '#87cefa', red: '#d8b4fe' };
  function wordColours(p) {
    var parts = String(p || '').split('/');
    if (parts[0] !== 'spirit' || !(window.spirit.requireScript('spirit/word/script.js') || {}).check) return Promise.resolve({});
    var out = { spirit: WORD_COLOUR.holds };
    return Promise.all(parts.slice(1).map(function (part, i) {
      var stem = part.split('.')[0];
      return window.spirit.requireScript('spirit/word/script.js').check(parts.slice(0, i + 1).join('.'), stem).then(function (word) {
        if (!word) return;
        var at = window.spirit;
        parts.slice(1, i + 1).forEach(function (up) { at = at ? at[up.split('.')[0]] : undefined; });
        var held = at ? at[word] : undefined;
        out[part] = held && (typeof held === 'object' || typeof held === 'function') ? WORD_COLOUR.holds : WORD_COLOUR.red;
      });
    })).then(function () { return out; });
  }
  function wordSpan(text, name, colours) {
    var c = colours && colours[name];
    return c ? '<span style="color:' + c + '">' + esc(text) + '</span>' : esc(text);
  }
  function dirHtml(dir, colours) {
    return dir.split('/').filter(Boolean).map(function (part) { return wordSpan(part, part, colours) + '/'; }).join('');
  }

  function known(p) { var F = fsReads(); return F ? F.file(p) : null; }
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(F) {
      if (gone || !F || off) return;
      off = F.watch(function (p, v) {
        if (!p) return;
        idx.forKey(p).forEach(function (el) {
          if (!v) { el.apply({ gone: true }); el.leave(); }
          else el.apply({ kind: v.kind, size: v.size, modified: v.modified, core: v.core === true, gone: false });
        });
      });
    }
    listen(fsReads());
    if (!off) fsReady.then(listen);
    return function () { gone = true; if (typeof off === 'function') off(); };
  }

  function index() { files = files || window.spirit.requireScript('spirit/element/row/script.js').index(dispatch); return files; }

  function create(row) {
    var r = row || {};
    var p = String(r.path || '');
    var k = known(p) || {};
    var el = window.spirit.requireScript('spirit/element/row/script.js').create({
      kind: 'file',
      key: p,
      index: index(),
      row: { path: p, name: p.slice(p.lastIndexOf('/') + 1), kind: r.kind || k.kind || 'file',
        size: r.size !== undefined ? r.size : k.size, modified: r.modified || k.modified, core: (r.core !== undefined ? r.core : k.core) === true, gone: false, open: r.open === true },
      fields: [
        { name: 'name', from: ['path', 'kind', 'gone', 'core', 'words', 'open'], paint: function (v) {
          var glyph = v.gone ? '❌' : v.kind === 'folder' ? (v.open ? '📂' : '📁') : iconOf(v.path);
          var p = String(v.path || '');
          var cut = p.lastIndexOf('/');
          return '<span class="file-depth" style="--depth:' + (p.split('/').length - 1) + '">' + iconHtml(glyph) + '</span> ' +
            (cut >= 0 ? '<span class="path-dir">' + dirHtml(p.slice(0, cut + 1), v.words) + '</span>' : '') + '<span class="path-file"' + (v.core ? ' style="color:var(--spirit-core, #e6c200)" title="core: write-protected"' : '') + '>' + wordSpan(p.slice(cut + 1), p.slice(cut + 1), v.words) + '</span>';
        } },
        { name: 'size', paint: function (v) { return v.kind === 'folder' ? '' : esc(bytes(v.size)); } },
        { name: 'changed', from: ['modified'], paint: function (v) { return esc(when(v.modified)); } },
      ],
      actions: [
        { name: 'open', label: 'Open', run: function (el, ctx) {
          if (typeof ctx.open === 'function') return ctx.open(el.row.path, el);
          if (typeof ctx.launchApp === 'function') return ctx.launchApp('text-file-launcher', { path: el.row.path });
          return null;
        } },
        { name: 'remove', label: 'Remove', run: function (el) { return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (s) { return s.delete({ path: el.row.path }); }); } },
      ],
      expand: function (el) {
        return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (f) {
          return f.stat({ path: el.row.path });
        }).then(function (stat) { return { stat: stat && typeof stat.size === 'number' ? stat : null }; });
      },
    });
    var live = true;
    var paintWords = function () { wordColours(p).then(function (words) { if (live) el.apply({ words: words }); }); };
    var offWords = null;
    var listen = function () {
      if (!live || !(window.spirit.requireScript('spirit/word/script.js') || {}).check) return;
      offWords = window.spirit.requireScript('spirit/word/script.js').changed(paintWords);
      paintWords();
    };
    if ((window.spirit.requireScript('spirit/word/script.js') || {}).check) listen();
    else if (window.spirit.requireScript) Promise.resolve(window.spirit.requireScript('spirit/word/script.js')).then(listen, function () {  });
    var destroy = el.destroy;
    el.destroy = function () { live = false; if (offWords) offWords(); return destroy.apply(el, arguments); };
    var cells = null;
    var mount = el.mount;
    el.mount = function (h) { cells = h || null; return mount.apply(el, arguments); };
    el.leave = function () {
      var td = cells ? cells[Object.keys(cells)[0]] : null;
      var line = td && typeof td.closest === 'function' ? td.closest('tr') : null;
      if (line && line.parentNode) line.parentNode.removeChild(line);
    };
    return el;
  }

  module.exports = { create: create };
}());
