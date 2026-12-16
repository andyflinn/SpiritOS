'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/fs/client/script.js'); else window.spirit.requireScript('spirit/fs/client/script.js');
module.exports = {
  node: 'spirit/fs/node/script.js',
  verbs: ['search', 'stat', 'load', 'save', 'delete'],
  names: function (call, tools) {
    function orNull(p) { return p.then(function (b) { return b; }, function (e) { if (e && e.status) return null; throw e; }); }
    return {
      loadFile: function (path) {
        return call('load', { path: path }).then(function (b) { return b && typeof b.text === 'string' ? b.text : null; }, function (e) {
          if (e && e.status === 404) return null;
          throw e;
        });
      },
      statFile: function (path) { return orNull(call('stat', { path: path })).then(function (b) { return b && typeof b.size === 'number' ? b : null; }); },
      saveFile: function (path, content) { return call('save', { path: path, content: content }).then(function () { return { ok: true }; }, function (e) { if (e && e.status) return { ok: false, reason: e.message || e.code }; throw e; }); },
      deleteFile: function (path) { return call('delete', { path: path }).then(function () { return { ok: true }; }, function (e) { if (e && e.status) return { ok: false, reason: e.message || e.code }; throw e; }); },
      loadDataUrl: function (path) {
        var bad = tools.check('spirit.fs.loadDataUrl', { path: 'spirit/type/string/file/script.js' }, { path: path });
        if (bad) return Promise.reject(bad);
        return tools.file(path).then(function (r) {
          if (!r || r.status !== 200) return null;
          var bin = '';
          for (var i = 0; i < r.bytes.length; i++) bin += String.fromCharCode(r.bytes[i]);
          var b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(r.bytes).toString('base64');
          return 'data:' + (r.type || 'application/octet-stream') + ';base64,' + b64;
        }, function () { return null; });
      },
    };
  },
};
