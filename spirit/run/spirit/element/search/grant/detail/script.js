'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  var parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].map(function (p) { return window.spirit.requireScript(p); }));
  function create(host, opts) {
    var o = opts || {};
    var g = o.grants;
    var r = o.row || {};
    var gone = false;
    var box = document.createElement('div');
    box.className = 'fill';
    if (box.style) box.style.overflow = 'auto';
    host.appendChild(box);
    if (!g || !g.key || !g.label || typeof g.revoke !== 'function' || !o.row) {
      box.className = 'job-manifest-note';
      if (box.style) box.style.overflow = 'hidden';
      box.textContent = 'not configured: a grant row and its grants table are required ({ row, grants: { key, label, revoke } })';
      return { destroy: function () { host.innerHTML = ''; } };
    }
    var id = String(r[g.key] || '');
    var path = String(r.path || '');
    var form = null;
    var said = null;
    var label = String(r[g.label] || id);
    function paint() {
      if (!form) return;
      form.span.textContent = label + ' · ' + path;
    }
    var off = typeof g.watch === 'function' ? g.watch(function (key, v) {
      if (gone || key !== id + '\n' + path) return;
      if (!v) { if (said) said.textContent = 'revoked'; return; }
      label = String(v[g.label] || id);
      paint();
    }) : null;
    parts.then(function () {
      if (gone) return;
      form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '🔒', button: 'Revoke' });
      paint();
      said = document.createElement('div');
      box.appendChild(said);
      ANSWER['spirit/element/armingButton/script.js'].attach(form.button, { label: 'Revoke', run: function () {
        said.textContent = '';
        return Promise.resolve(g.revoke(id, path)).then(function () { if (!gone) said.textContent = 'revoked'; },
          function (e) { if (!gone) said.textContent = String((e && e.message) || e); });
      } });
    });
    return { destroy: function () { gone = true; if (typeof off === 'function') off(); host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
