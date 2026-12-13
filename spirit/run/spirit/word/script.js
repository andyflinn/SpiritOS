'use strict';
(function () {
  var HARD = Object.create(null);
  ['spirit', 
    'api',
    'agent', 
    'app', 
    'backup',
    'branch',
    'boolean',
    'bundle',
    'cgi',
    'chat',
    'client',
    'cognitive',
    'console',
    'contact',
    'count',
    'data',
    'detail', 
    'element',
    'error',
    'face', 
    'file',
    'float',
    'fs',
    'git',
    'glyph',
    'grant',
    'icon',
    'info',
    'integer',
    'job', 
    'json',
    'label',
    'manifest',
    'model',
    'monitor',
    'net',
    'node',
    'number',
    'object',
    'panel',
    'paragraph',
    'payload',
    'peer',
    'persona',
    'path',
    'probability',
    'provider',
    'relay',
    'require',
    'row', 
    'script', 
    'search',
    'server', 
    'state',
    'string', 
    'style', 
    'stream',
    'suite',
    'temperature',
    'test', 
    'testicle',
    'thinking',
    'tile',
    'type',
    'word',
  ].forEach(function (w) { HARD[w] = true; });

  function wordOf(word, T) { try { return T && T.isValid(word) === true ? word : ''; } catch (e) { return ''; } }
  function typeOf() { var S = typeof spirit !== 'undefined' ? spirit : (typeof window !== 'undefined' ? window.spirit : null); return S ? S.requireScript('spirit/type/string/word/script.js') : null; }
  function levels(path) {
    var parts = String(path || '').split('.');
    var out = [];
    for (var i = parts.length; i > 1; i--) out.push(parts.slice(0, i).join('/') + '/word.json');
    return parts[0] === 'spirit' ? out : [];
  }
  function holds(text, w) {
    var o = null;
    try { o = JSON.parse(String(text)); } catch (e) { return false; }
    return !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, w) && o[w] === true;
  }

  if (typeof require === 'function' && typeof module === 'object' && module && module.exports) {
    require('../script.js');
    var fs = require('fs');
    var path = require('path');
    var VENDORED_FOLDERS = spirit.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
    var readOr = function (file) { try { return fs.readFileSync(file, 'utf8'); } catch (e) { return null; } };
    var check = function (at, word) {
      var w = wordOf(word, typeOf());
      if (!w) return null;
      if (HARD[w]) return w;
      return levels(at).some(function (rel) {
        try { return holds(fs.readFileSync(path.join(__dirname, '..', '..', rel), 'utf8'), w); } catch (e) { return false; }
      }) ? w : null;
    };
    var heldBelow = function (dir, w) {
      var names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return false; }
      return names.some(function (e) {
        var below = path.join(dir, e.name);
        if (!e.isDirectory() || VENDORED_FOLDERS.holds(below)) return false;
        return holds(readOr(path.join(below, 'word.json')), w) || heldBelow(below, w);
      });
    };
    module.exports = {
      check: check,
      add: function (at, word) {
        var w = wordOf(word, typeOf());
        var rel = levels(at)[0];
        if (!w || !rel || !/^[a-z]+(\.[a-z]+)*$/.test(String(at)) || check(at, w)) return false;
        var file = path.join(__dirname, '..', '..', rel);
        var dir = path.dirname(file);
        try { if (!fs.statSync(dir).isDirectory()) return false; } catch (e) { return false; }
        if (heldBelow(dir, w)) return false;
        var text = readOr(file);
        var o = {};
        if (text !== null) {
          try { o = JSON.parse(text); } catch (e) { return false; }
          if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
        }
        o[w] = true;
        fs.writeFileSync(file, JSON.stringify(o, null, 2) + '\n');
        return true;
      },
    };
    return;
  }

  var kept = Object.create(null);
  var told = [];
  var unwatch = null;
  var watching = 0;
  function ask(rel) { return window.spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (s) { return s.loadFile(rel); }).then(null, function () { return null; }); }
  function rowOf(rel) {
    return Promise.resolve(window.spirit.requireScript('spirit/fs/script.js')).then(function (b) {
      var F = b && b.client;
      if (!F) return null;
      if (F.ready()) return F.file(rel);
      return new Promise(function (resolve) {
        var done = false;
        var off = F.watch(function () {
          if (done || !F.ready()) return;
          done = true;
          if (off) off();
          resolve(F.file(rel));
        });
        if (done) off();
      });
    }, function () { return null; });
  }
  function read(rel) {
    return rowOf(rel).then(function (row) {
      var stamp = row ? String(row.modified) + ':' + String(row.size) : '';
      if (kept[rel] && kept[rel].stamp === stamp) return kept[rel].text;
      var text = row ? ask(rel) : Promise.resolve(null);
      kept[rel] = { stamp: stamp, text: text };
      return text;
    });
  }
  function watch() {
    var turn = ++watching;
    Promise.resolve(window.spirit.requireScript('spirit/fs/script.js')).then(function (b) {
      if (turn !== watching || !told.length || !(b && b.client)) return;
      unwatch = b.client.watch(function (p) {
        if (!/(^|\/)word\.json$/.test(String(p || ''))) return;
        told.slice().forEach(function (fn) { try { fn(); } catch (e) {  } });
      });
    });
  }
  var WORD = {
    check: function (at, word) {
      return Promise.resolve(typeOf()).then(function (T) {
        var w = wordOf(word, T);
        if (!w) return null;
        if (HARD[w]) return w;
        return Promise.all(levels(at).map(read)).then(function (texts) {
          return texts.some(function (t) { return t != null && holds(t, w); }) ? w : null;
        });
      });
    },
    changed: function (fn) {
      told.push(fn);
      if (told.length === 1) watch();
      return function () {
        told = told.filter(function (x) { return x !== fn; });
        if (told.length) return;
        watching++;
        if (unwatch) { unwatch(); unwatch = null; }
      };
    },
  };
  if (typeof module !== 'undefined' && module) module.exports = WORD;
}());
