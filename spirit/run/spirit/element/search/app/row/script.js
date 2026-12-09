'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  ['spirit/element/row/script.js', 'spirit/element/icon/script.js', 'spirit/element/search/app/rowFormAppActive/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function appReads() { var b = ANSWER['spirit/app/script.js']; return (b && b.client) || null; }
  var appReady = Promise.all([keepAnswer('spirit/app/script.js'), storeReady]).then(function () { return appReads(); });

  var apps = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(A) {
      if (gone || !A || off) return;
      off = A.watch(function (key, v) {
        if (!key || !v) return;
        idx.forKey(key).forEach(function (el) { el.apply({ label: String(v.label || ''), icon: String(v.icon || '') }); });
      });
    }
    listen(appReads());
    if (!off) appReady.then(listen);
    return function () { gone = true; if (off) off(); off = null; };
  }
  function index() {
    apps = apps || ANSWER['spirit/element/row/script.js'].index(dispatch);
    return apps;
  }

  function esc(s) { return window.spirit.escapeHtml(s); }
  function iconHtml(glyph) {
    if (!ANSWER['spirit/element/icon/script.js']) return esc(glyph);
    var hold = document.createElement('span');
    ANSWER['spirit/element/icon/script.js'].create(hold, { glyph: glyph });
    return hold.innerHTML;
  }

  function create(row) {
    var r = row || {};
    var el = ANSWER['spirit/element/row/script.js'].create({
      kind: 'app',
      key: String(r.key || ''),
      index: index(),
      row: { key: String(r.key || ''), label: String(r.label || ''), icon: String(r.icon || '') },
      fields: [
        { name: 'icon', paint: function (v) { return iconHtml(v.icon); } },
        { name: 'label', paint: function (v) { return esc(v.label); } },
      ],
    });
    var key = String(r.key || '');
    var installer = null;
    function dropInstaller() { if (installer && typeof installer.destroy === 'function') installer.destroy(); installer = null; }
    var mount = el.mount;
    var destroy = el.destroy;
    el.mount = function (hosts) {
      mount(hosts);
      dropInstaller();
      var cell = hosts && hosts.active;
      if (cell) {
        cell.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('button')) e.stopPropagation(); });
        var made = Promise.resolve(keepAnswer('spirit/element/search/app/rowFormAppActive/script.js')).then(function () {
          if (installer !== made) return;
          installer = ANSWER['spirit/element/search/app/rowFormAppActive/script.js'].create(cell, { key: key });
        });
        installer = made;
      }
      return el;
    };
    el.destroy = function () { dropInstaller(); return destroy(); };
    return el;
  }

  module.exports = { create: create };
}());
