'use strict';
(function () {
  const KINDS = ['classify', 'run'];

  function open() {
    let holder = '';
    const waiting = { classify: [], run: [] };
    function next() {
      if (holder) return;
      const kind = waiting.classify.length ? 'classify' : (waiting.run.length ? 'run' : '');
      if (!kind) return;
      waiting[kind].shift()(kind);
    }
    function take(kind) {
      if (KINDS.indexOf(kind) === -1) return Promise.reject(new Error('a turn is taken by run or classify, not ' + String(kind)));
      return new Promise(function (resolve) {
        waiting[kind].push(function (k) {
          holder = k;
          let freed = false;
          resolve(function () {
            if (freed) return;
            freed = true;
            holder = '';
            next();
          });
        });
        next();
      });
    }
    return { take: take, busy: function () { return holder !== ''; }, holder: function () { return holder; } };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { open };
}());
