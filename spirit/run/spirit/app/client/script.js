'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var APPS = 'apps';
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.app', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var all = job && job.id === 'spirit.app' && job.data ? job.data.apps : null;
        if (!all || typeof all !== 'object') return;
        var V = HOME;
        Object.keys(V.branch(APPS)).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(all, k)) V.del(APPS + '/' + k); });
        Object.keys(all).forEach(function (k) {
          var r = all[k] || {};
          V.set(APPS + '/' + k, { key: k, label: String(r.label || ''), icon: String(r.icon || ''), active: r.active === true, intrinsic: r.intrinsic === true, nodeMount: r.nodeMount === true, nodeRemote: r.nodeRemote !== false, cgi: r.cgi === true, shellMount: r.shellMount === true, branch: r.branch === true });
        });
      },
    });
    var appReads = {
      rows: function () { return HOME.branch(APPS); },
      watch: function (key, fn) {
        if (typeof key === 'function') { var all = key; return HOME.watch(APPS, function (whole, v) { all(HOME.row(whole, APPS), v); }); }
        return HOME.watch(APPS + '/' + key, function (whole, v) { if (typeof fn === 'function') fn(v); });
      },
      get branch() { return HOME.path(APPS); },
    };
    return appReads;
  });
}());
