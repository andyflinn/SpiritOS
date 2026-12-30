'use strict';
(function () {
  const KEY = 'spirit.testWatch';
  const LIMIT_MS = 100;
  const KEPT = 500;

  function install(root, key, limitMs, kept) {
    var sym = Symbol.for(key);
    if (root[sym]) return root[sym];
    var fired = [];
    var own = root.setTimeout;
    root.setTimeout = function (fn, ms) {
      var n = Number(ms) || 0;
      if (n < limitMs || typeof fn !== 'function') return own.apply(this, arguments);
      var stack = String((new Error()).stack || '');
      var args = Array.prototype.slice.call(arguments);
      args[0] = function () {
        fired.push({ ms: n, at: Date.now(), stack: stack });
        if (fired.length > kept) fired.shift();
        return fn.apply(this, arguments);
      };
      return own.apply(this, args);
    };
    var thrown = [];
    var loaded = [];
    var keep = function (list, row) { list.push(row); if (list.length > kept) list.shift(); };
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('error', function (e) { keep(thrown, { at: Date.now(), what: String((e && e.error && e.error.stack) || (e && e.message) || 'error') }); });
      root.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; keep(thrown, { at: Date.now(), what: String((r && r.stack) || r) }); });
    }
    if (typeof root.fetch === 'function' && root.document) {
      var ownFetch = root.fetch;
      root.fetch = function (u) {
        var file = String((u && u.url) || u || '').replace(/^[a-z]+:\/\/[^\/]+/i, '').replace(/[?#].*$/, '').replace(/^\/+/, '');
        if (/(^|\/)test\//.test(file)) keep(loaded, { at: Date.now(), file: file, stack: String((new Error()).stack || '') });
        return ownFetch.apply(this, arguments);
      };
    }
    var from = function (list) { return function (since) { var s = Number(since) || 0; return list.filter(function (f) { return f.at >= s; }); }; };
    var watch = { timers: from(fired), errors: from(thrown), loads: from(loaded) };
    Object.defineProperty(root, sym, { value: watch });
    return watch;
  }

  function inNode(root) { return install(root, KEY, LIMIT_MS, KEPT); }
  function pageSource() { return '(' + install.toString() + ')(window, ' + JSON.stringify(KEY) + ', ' + LIMIT_MS + ', ' + KEPT + ');'; }
  function pageRead(since, what) { var k = what === 'errors' || what === 'loads' ? what : 'timers'; return 'JSON.stringify(((window[Symbol.for(' + JSON.stringify(KEY) + ')] || {})[' + JSON.stringify(k) + '] || function () { return []; })(' + Number(since) + '))'; }

  if (typeof module === 'object' && module && module.exports) module.exports = { inNode: inNode, pageSource: pageSource, pageRead: pageRead, LIMIT_MS: LIMIT_MS };
}());
