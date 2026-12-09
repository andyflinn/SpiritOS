'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js','spirit/app/script.js','spirit/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/app/rowFormToggle/script.js');
  keepAnswer('spirit/app/script.js');
  keepAnswer('spirit/job/script.js');
  function readsOf(p) { var b = ANSWER[p]; return (b && b.client) || null; }

  var LIVE = { running: true, pending: true };

  function create(host, options) {
    var S = window.spirit;
    var key = String((options && options.key) || '');
    var module = key;
    var gone = false;
    var serves = false;
    var offJobs = function () {};
    function label() { var A = readsOf('spirit/app/script.js'); var r = A ? A.rows()[key] : null; return (r && r.label) || key; }
    function job() {
      var J = readsOf('spirit/job/script.js');
      return J ? J.find(function (j) { return !!j && j.kind === 'server' && j.module === module && LIVE[j.status] === true; }) : null;
    }
    var asked = null;
    function on() { var j = job(); return j ? !!(j.data && j.data.debug === true) : asked === true; }
    function press() {
      var want = !on();
      return Promise.resolve(bound()).then(function (fam) { return fam.DEBUG({ on: want }); }).then(null, function () {  });
    }
    var t = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(host, { on: false, words: '', press: press });
    t.root.hidden = true;
    function shown(on) { if (t.root.hidden === on) t.root.hidden = !on; }
    function paint() {
      if (gone) return;
      if (!serves || (!job() && asked === null)) { shown(false); return; }
      var now = on();
      t.set(now, 'turn ' + (now ? 'off' : 'on') + ' DEBUG ' + label());
      shown(true);
    }
    Promise.resolve(keepAnswer('spirit/job/script.js')).then(function () {
      if (gone) return;
      offJobs = readsOf('spirit/job/script.js').watch(function (id, j) { if (j && j.module === module) asked = null; paint(); });
      paint();
    }, function () {  });
    var offRow = readsOf('spirit/app/script.js').watch(key, function () { paint(); readServes(); });
    function bound() {
      var file = S.appParts(S.slashedPath(key)).script;
      return Promise.resolve(S.requireScript(file));
    }
    function readServes() {
      var A = readsOf('spirit/app/script.js');
      var r = A ? A.rows()[key] || null : null;
      var was = serves;
      serves = !!(r && r.nodeMount === true);
      paint();
      if (!serves || was) return;
      Promise.resolve(bound()).then(function (fam) { return fam.DEBUG({}); }).then(function (got) {
        if (!job()) asked = !!(got && got.debug === true);
        paint();
      }, function () {  });
    }
    Promise.resolve(keepAnswer('spirit/app/script.js')).then(function () { if (!gone) readServes(); }, function () {  });
    return { destroy: function () { gone = true; offJobs(); offRow(); t.destroy(); } };
  }

  module.exports = { create: create };
}());
