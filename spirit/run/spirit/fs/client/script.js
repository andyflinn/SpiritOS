'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var FILES = 'files';
  var ICONS = 'icons';
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.fs', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        if (!job || job.id !== 'spirit.fs' || !job.data) return;
        var V = HOME;
        if (job.data.treeComplete) { V.ready(FILES, true); return; }
        var cmd = job.data.command;
        if (!cmd || !cmd.path) return;
        if (!V.ready(FILES)) V.quietly(FILES, true);
        var p = String(cmd.path);
        if (cmd.op === 'deleteFile') V.del(FILES + '/' + p);
        else if (cmd.op === 'deleteDirectory') {
          V.del(FILES + '/' + p);
          Object.keys(V.branch(FILES)).forEach(function (k) { if (k.indexOf(p + '/') === 0) V.del(FILES + '/' + k); });
        } else {
          var was = V.branch(FILES)[p] || {};
          var row = { kind: cmd.op === 'createDirectory' ? 'folder' : was.kind || 'file', size: cmd.size, modified: cmd.modified, core: cmd.core === true, branch: cmd.branch === true, app: cmd.app === true, live: cmd.live === true };
          if (row.kind === 'folder') { row.debug = cmd.debug === true; row.label = typeof cmd.label === 'string' ? cmd.label : ''; row.icon = typeof cmd.icon === 'string' ? cmd.icon : ''; }
          V.set(FILES + '/' + p, row);
        }
      },
    });
    var fsReads = {
      file: function (p) { return p ? HOME.get(FILES + '/' + p) || null : null; },
      files: function () { return HOME.branch(FILES); },
      ready: function () { return !!HOME.ready(FILES); },
      watch: function (p, fn) {
        if (typeof p === 'function') { var all = p; return HOME.watch(FILES, function (whole, v) { all(HOME.row(whole, FILES), v); }); }
        return HOME.watch(FILES + '/' + p, function (whole, v) { if (typeof fn === 'function') fn(v); });
      },
      get branch() { return HOME.path(FILES); },
      icons: {
        keep: function (set) {
          var s = set && typeof set === 'object' ? set : {};
          Object.keys(HOME.branch(ICONS)).forEach(function (g) { if (!Object.prototype.hasOwnProperty.call(s, g)) HOME.del(ICONS + '/' + g); });
          HOME.quietly(ICONS, true);
          Object.keys(s).forEach(function (g) { HOME.set(ICONS + '/' + g, { glyph: g, keywords: Array.isArray(s[g]) ? s[g] : [] }); });
          HOME.ready(ICONS, true);
        },
        row: function (g) { return g ? HOME.get(ICONS + '/' + g) || null : null; },
        watch: function (g, fn) { return HOME.watch(ICONS + '/' + g, function (whole, v) { if (typeof fn === 'function') fn(v); }); },
        get branch() { return HOME.path(ICONS); },
      },
    };
    return fsReads;
  });
}());
