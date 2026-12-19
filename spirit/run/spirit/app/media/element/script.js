'use strict';
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([window.spirit.requireScript('spirit/element/fstat/script.js'), window.spirit.requireScript('spirit/element/search/file/script.js'), window.spirit.requireScript('spirit/element/icon/script.js')]).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });

  function tagFor(kind) { return kind === 'audio' ? 'audio' : kind === 'video' ? 'video' : 'img'; }

  function view(host, path) {
    var FS = window.spirit.requireScript('spirit/element/fstat/script.js');
    if (FS instanceof Error || typeof (FS && FS.then) === 'function') FS = null;
    var body = host;
    var mime = FS.mimeOf(path);
    var tag = tagFor(FS.kindOf(mime));
    var urls = [];
    var live = true;
    var el = document.createElement(tag);
    el.className = 'media-view';
    if (tag !== 'audio') el.style.cssText = 'flex:1 1 0;min-height:0;min-width:0;width:100%;height:100%;object-fit:contain;margin:0;display:block';
    if (tag !== 'img') el.controls = true;
    body.appendChild(el);
    function url(blobOrSource) { var u = URL.createObjectURL(blobOrSource); urls.push(u); return u; }

    if (!S.transport || typeof S.transport.file !== 'function') {
      el.src = '/' + encodeURI(path);
    } else if (tag !== 'img' && window.MediaSource && MediaSource.isTypeSupported(mime)) {
      var source = new MediaSource();
      var queue = [];
      var buffer = null;
      var failed = false;
      var ended = false;
      el.src = url(source);
      var feed = function () {
        if (!buffer || buffer.updating || failed) return;
        if (queue.length) { try { buffer.appendBuffer(queue.shift()); } catch (e) { failed = true; } return; }
        if (ended && source.readyState === 'open') { try { source.endOfStream(); } catch (e) {  } }
      };
      source.addEventListener('sourceopen', function () {
        try { buffer = source.addSourceBuffer(mime); } catch (e) { failed = true; return; }
        buffer.addEventListener('updateend', feed);
        buffer.addEventListener('error', function () { failed = true; });
        feed();
      });
      FS.read(path, function (piece) { if (live) { queue.push(piece); feed(); } }).then(function (r) {
        ended = true;
        if (!live) return;
        if (failed) el.src = url(new Blob([r.bytes], { type: mime }));
        else feed();
      });
    } else {
      FS.read(path).then(function (r) { if (live && r.status === 200) el.src = url(new Blob([r.bytes], { type: mime })); });
    }
    return {
      destroy: function () {
        live = false;
        try { el.removeAttribute('src'); if (typeof el.load === 'function') el.load(); } catch (e) {  }
        urls.forEach(function (u) { URL.revokeObjectURL(u); });
        urls = [];
        host.innerHTML = '';
      },
    };
  }

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var shown = null;
    var picker = null;
    var title = typeof o.title === 'function' ? o.title : function () {};
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill stack';
    box.style.overflow = 'hidden';
    container.appendChild(box);
    parts.then(function () {
      if (gone) return;
      var FS = window.spirit.requireScript('spirit/element/fstat/script.js');
      if (FS instanceof Error || typeof (FS && FS.then) === 'function') FS = null;
      var row = document.createElement('div');
      row.className = 'shell-bubble shell-row-form';
      window.spirit.requireScript('spirit/element/icon/script.js').create(row, { glyph: '🎬' });
      var pick = document.createElement('span');
      pick.className = 'shell-row-form-span';
      row.appendChild(pick);
      var area = document.createElement('div');
      area.className = 'fill';
      box.appendChild(row);
      box.appendChild(area);
      picker = window.spirit.requireScript('spirit/element/search/file/script.js').create(pick, {
        face: 'dropdown',
        placeholder: 'choose a picture, song or video…',
        name: function () { return 'choose a picture, song or video…'; },
        accept: function (row) { var kind = FS.kindOf(FS.mimeOf(row.path)); return !!kind && kind !== 'code'; },
        pick: function (row, key) {
          if (!row || row.kind !== 'file') return;
          if (shown) shown.destroy();
          title({ file: key.split('/').pop(), icon: FS.iconOf(key) });
          shown = view(area, key);
        },
      });
      if (o.path) { title({ file: String(o.path).split('/').pop(), icon: FS.iconOf(String(o.path)) }); shown = view(area, String(o.path)); }
    }, function (e) { box.textContent = (e && e.message) || 'Media could not be loaded.'; });
    return {
      destroy: function () {
        gone = true;
        if (shown) shown.destroy();
        if (picker) picker.destroy();
        shown = null;
        picker = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
