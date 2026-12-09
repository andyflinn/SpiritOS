'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js','spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/app/rowFormToggle/script.js');
  keepAnswer('spirit/app/script.js');
  function readsOf(p) { var b = ANSWER[p]; return (b && b.client) || null; }

  function create(host, options) {
    var S = window.spirit;
    var key = String((options && options.key) || '');
    var gone = false;
    var parts = [];
    function row() { var A = readsOf('spirit/app/script.js'); return A ? A.rows()[key] || null : null; }
    function press() {
      var r = row();
      if (!r) return null;
      return S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.activeApp({ key: key, active: r.active !== true }); }).then(null, function () {  });
    }
    var t = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(host, { on: false, words: '', press: press });
    t.root.hidden = true;
    function shown(on) { if (t.root.hidden === on) t.root.hidden = !on; }
    function paint() {
      if (gone) return;
      var r = row();
      if (!r || (r.intrinsic === true && r.nodeMount !== true)) { shown(false); return; }
      var on = r.active === true;
      t.set(on, [(on ? 'Deactivate' : 'Activate'), r.label].concat(parts.length ? [parts.join(' and ')] : []).join(' '));
      shown(true);
    }
    function ask() {
      S.readyPromise.then(function () { return keepAnswer('spirit/app/script.js'); }).then(function (s) { return s.searchApp({ q: '' }); }).then(function (got) {
        if (!gone) readsOf('spirit/app/script.js').handle('apps').seat(got.items);
      }, function () {  });
    }
    function readParts() {
      var r = row();
      parts = (r && r.shellMount === true ? ['face'] : []).concat(r && r.nodeMount === true ? ['server'] : []);
      paint();
    }
    var offRow = readsOf('spirit/app/script.js').watch(key, function () { paint(); readParts(); });
    var offAll = readsOf('spirit/app/script.js').watch(function (k) { if (!k) ask(); });
    if (!row()) ask();
    paint();
    readParts();
    return { destroy: function () { gone = true; offRow(); offAll(); t.destroy(); } };
  }

  module.exports = { create: create };
}());
