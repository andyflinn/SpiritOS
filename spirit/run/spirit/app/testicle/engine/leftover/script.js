'use strict';
(function () {
  function judged(j) { return !!j && !j.classify && !j.batch && !j.stopped && !!j.script && /\.js$/.test(String(j.suite || '')) && !!j.kid; }
  function look(j, find, end, write) {
    if (!judged(j)) return Promise.resolve(null);
    return Promise.resolve(find(j)).then(function (pids) {
      const left = Array.isArray(pids) ? pids : [];
      if (left.length) end(left);
      write(j, !left.length, left);
      return left;
    });
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { judged: judged, look: look };
}());
