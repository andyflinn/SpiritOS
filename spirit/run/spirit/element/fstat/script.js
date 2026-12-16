'use strict';
(function () {

  function sp() { return window.spirit || {}; }
  function esc(s) {
    var f = sp().escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function stat(args) {
    return (window.spirit && window.spirit.readyPromise ? window.spirit.readyPromise : Promise.reject(new Error('no spirit object')))
      .then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (f) { return f.stat(args); }).then(function (body) { return body && typeof body.size === 'number' ? body : null; }, function () { return null; });
  }

  function mimeOf(path) {
    var name = String(path || '');
    var dot = name.lastIndexOf('.');
    var ext = dot >= 0 ? name.substring(dot).toLowerCase() : '';
    var types = sp().MIME_TYPES || {};
    return types[ext] || 'application/octet-stream';
  }
  function kindOf(mime) {
    var m = String(mime || '');
    if (m.indexOf('image/') === 0) return 'image';
    if (m.indexOf('audio/') === 0) return 'audio';
    if (m.indexOf('video/') === 0) return 'video';
    if (m.indexOf('text/') === 0 || m.indexOf('javascript') !== -1 || m.indexOf('json') !== -1) return 'code';
    return null;
  }

  function join(parts) {
    var size = parts.reduce(function (n, p) { return n + p.length; }, 0);
    var all = new Uint8Array(size);
    var at = 0;
    parts.forEach(function (p) { all.set(p, at); at += p.length; });
    return all;
  }
  function read(path, onPiece) {
    var clean = String(path || '').replace(/^\/+/, '');
    var each = typeof onPiece === 'function' ? onPiece : function () {};
    var t = window.spirit.transport;
    if (t && typeof t.file === 'function') return Promise.resolve(t.file(clean, each));
    return fetch('/' + encodeURI(clean), { credentials: 'same-origin' }).then(function (r) {
      var type = r.headers.get('Content-Type') || '';
      if (!r.body || typeof r.body.getReader !== 'function') {
        return r.arrayBuffer().then(function (b) { var bytes = new Uint8Array(b); each(bytes); return { status: r.status, type: type, bytes: bytes }; });
      }
      var reader = r.body.getReader();
      var parts = [];
      function pump() {
        return reader.read().then(function (step) {
          if (step.done) return { status: r.status, type: type, bytes: join(parts) };
          parts.push(step.value);
          each(step.value);
          return pump();
        });
      }
      return pump();
    });
  }

  function factRow(pairs) {
    return '<div class="fact-row">' + pairs.map(function (p) {
      return '<div class="fact"><span class="fact-label">' + esc(String(p[0])) + '</span><span class="fact-value">' + esc(String(p[1])) + '</span></div>';
    }).join('') + '</div>';
  }
  var ICONS = { code: '📜', video: '📹', image: '🌇', audio: '🔊' };
  function iconOf(path) { return ICONS[kindOf(mimeOf(path))] || '❔'; }

  function factsView(host, path) {
    var facts = [['MIME type', mimeOf(path)]];
    function draw() { host.innerHTML = factRow(facts); }
    draw();
    return Promise.all([stat({ path: path }), window.spirit.requireScript('spirit/time/script.js')]).then(function (r) {
      var s = r[0], T = r[1];
      if (!s || typeof s.size !== 'number') return;
      var bytes = sp().formatBytes ? sp().formatBytes(s.size) : s.size + ' B';
      facts.push(['Size', bytes], ['Changed', T.local(s.changed)], ['Created', T.local(s.created)]);
      draw();
    });
  }

  function create(host, opts) {
    var o = opts || {};
    var path = String(o.path || '');
    host.innerHTML = '<div class="stack fill" style="overflow:hidden">' +
      '<div data-part="body" class="fill"></div><div data-part="facts"></div></div>';
    function part(name) { return host.querySelector('[data-part="' + name + '"]'); }
    var body = part('body');
    if (body) body.hidden = true;
    function slot(name) { var s = part(name); if (s && name === 'body') s.hidden = false; return s; }
    factsView(part('facts'), path);
    return { path: path, slot: slot };
  }

  module.exports = { create: create, read: read, mimeOf: mimeOf, kindOf: kindOf, iconOf: iconOf };
}());
