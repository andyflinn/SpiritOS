'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/rowForm/script.js');
  keepAnswer('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); }
  keepAnswer('spirit/app/script.js');
  function readsOf(p) { var b = ANSWER[p]; return (b && b.client) || null; }

  function create(host, options) {
    var S = window.spirit;
    var key = String((options && options.key) || '');
    var gone = false;
    if (!key) { host.textContent = 'No app named: not configured.'; return { destroy: function () { host.innerHTML = ''; } }; }
    function row() { var A = readsOf('spirit/app/script.js'); return A ? A.rows()[key] || null : null; }
    var input = null;
    var form = ANSWER['spirit/element/rowForm/script.js'].create(host, { icon: '✏️', button: 'Change', press: function () {
      return S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.labelApp({ key: key, label: input.value }); }).then(null, function () {  });
    } });
    input = document.createElement('input');
    input.type = 'text';
    form.span.appendChild(document.createTextNode('Label '));
    form.span.appendChild(input);
    if (ANSWER['spirit/element/fieldInput/script.js']) ANSWER['spirit/element/fieldInput/script.js'].attach(input, 'spirit/type/string/label/script.js');
    function paint() {
      if (gone) return;
      var r = row();
      if (r && document.activeElement !== input) input.value = String(r.label || '');
    }
    function ask() {
      S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.searchApp({ q: '' }); }).then(function (got) {
        if (!gone) readsOf('spirit/app/script.js').handle('apps').seat(got.items);
      }, function () {  });
    }
    var offRow = readsOf('spirit/app/script.js').watch(key, paint);
    var offAll = readsOf('spirit/app/script.js').watch(function (k) { if (!k) ask(); });
    if (!row()) ask();
    paint();
    return { destroy: function () { gone = true; offRow(); offAll(); host.innerHTML = ''; } };
  }

  module.exports = { create: create };
}());
