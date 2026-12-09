'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ICONS = 'icons';
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.app.icons', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var a = job && job.module === 'spirit.app.icons' && job.app && job.app.icons;
        if (!a || typeof a !== 'object') return;
        var V = HOME;
        if (a.removed) { if (a.glyph) V.del(ICONS + '/' + String(a.glyph)); return; }
        var r = a.row;
        if (r && typeof r === 'object' && r.glyph) V.set(ICONS + '/' + String(r.glyph), { glyph: String(r.glyph), keywords: Array.isArray(r.keywords) ? r.keywords.map(String) : [] });
      },
    });
    return {
      rows: function () { return HOME.branch(ICONS); },
      row: function (glyph) { return glyph ? HOME.get(ICONS + '/' + glyph) || null : null; },
      watch: function (fn) { return HOME.watch(ICONS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, ICONS), v); }); },
      get branch() { return HOME.path(ICONS); },
    };
  });
}());
