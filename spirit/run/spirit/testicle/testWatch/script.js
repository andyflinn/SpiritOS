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
    var watch = { timers: function (since) { var s = Number(since) || 0; return fired.filter(function (f) { return f.at >= s; }); } };
    Object.defineProperty(root, sym, { value: watch });
    return watch;
  }

  function inNode(root) { return install(root, KEY, LIMIT_MS, KEPT); }
  function pageSource() { return '(' + install.toString() + ')(window, ' + JSON.stringify(KEY) + ', ' + LIMIT_MS + ', ' + KEPT + ');'; }
  function pageRead(since) { return 'JSON.stringify((window[Symbol.for(' + JSON.stringify(KEY) + ')] || { timers: function () { return []; } }).timers(' + Number(since) + '))'; }

  if (typeof module === 'object' && module && module.exports) module.exports = { inNode: inNode, pageSource: pageSource, pageRead: pageRead, LIMIT_MS: LIMIT_MS };
}());
