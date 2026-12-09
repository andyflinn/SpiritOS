'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/rowForm/script.js');
  keepAnswer('spirit/element/icon/script.js');
  keepAnswer('spirit/element/search/icon/list/script.js');
  keepAnswer('spirit/app/script.js');
  function apps() { var b = ANSWER['spirit/app/script.js']; return (b && b.client) || null; }

  function create(host, options) {
    var S = window.spirit;
    var key = String((options && options.key) || '');
    var gone = false;
    var picked = '';
    if (!key) { host.textContent = 'No app named: not configured.'; return { destroy: function () { host.innerHTML = ''; } }; }
    function row() { var A = apps(); return A ? A.rows()[key] || null : null; }
    var form = ANSWER['spirit/element/rowForm/script.js'].create(host, { icon: '✏️', button: 'Change', press: function () {
      if (!picked) return null;
      return S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.iconApp({ key: key, icon: picked }); }).then(null, function () {  });
    } });
    form.span.appendChild(document.createTextNode('Icon '));
    var shown = document.createElement('span');
    form.span.appendChild(shown);
    var listHost = document.createElement('span');
    form.span.appendChild(listHost);
    var list = ANSWER['spirit/element/search/icon/list/script.js'].create(listHost, { face: 'dropdown', pick: function (r, glyph) { picked = glyph || ''; } });
    function paint() {
      if (gone) return;
      var r = row();
      shown.innerHTML = '';
      if (r) ANSWER['spirit/element/icon/script.js'].create(shown, { glyph: r.icon });
    }
    function ask() {
      S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.searchApp({ q: '' }); }).then(function (got) {
        if (!gone) apps().handle('apps').seat(got.items);
      }, function () {  });
    }
    var offRow = apps().watch(key, paint);
    var offAll = apps().watch(function (k) { if (!k) ask(); });
    if (!row()) ask();
    paint();
    return { destroy: function () { gone = true; offRow(); offAll(); list.destroy(); host.innerHTML = ''; } };
  }

  module.exports = { create: create };
}());
