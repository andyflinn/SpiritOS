'use strict';
(function () {
  const LIMITS = spirit.requireScript('spirit/app/testicle/engine/limits/script.js');

  function arm(j, ms, kill) {
    if (!j.timer) j.timer = LIMITS.clock(function () { j.timedOut = true; kill(j); });
    j.limitMs = ms || LIMITS.firstResultMs();
    if (j.limitMs === LIMITS.betweenResultsMs()) return j.timer.result();
    j.timer.start();
    return true;
  }
  function written(verified, inTime, late) { return !!verified && inTime !== false && !late; }
  function reasonOf(j) { return j.timedOut ? 'hung' : 'crashed'; }

  if (typeof module === 'object' && module && module.exports) module.exports = { arm: arm, written: written, reasonOf: reasonOf };
}());
