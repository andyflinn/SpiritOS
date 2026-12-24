'use strict';
(function () {
  const FIRST_RESULT_MS = 5000;
  const BETWEEN_RESULTS_MS = 1000;
  const SILENT_MS = FIRST_RESULT_MS;
  const HELD = {};

  function firstResultMs() { return FIRST_RESULT_MS; }
  function betweenResultsMs() { return BETWEEN_RESULTS_MS; }

  function clock(expired) {
    const c = { timer: null, limitMs: 0, over: false, last: 0, windowMs: 0 };
    const arm = function () {
      if (c.over) return;
      if (c.timer) clearTimeout(c.timer);
      c.limitMs = SILENT_MS;
      c.timer = setTimeout(function () { c.timer = null; c.over = true; expired(SILENT_MS); }, SILENT_MS);
    };
    c.start = function () { if (c.over) return; c.last = Date.now(); c.windowMs = FIRST_RESULT_MS; arm(); };
    c.result = function () {
      if (!c.timer) return true;
      const now = Date.now();
      const inTime = now - c.last <= c.windowMs;
      c.last = now;
      c.windowMs = BETWEEN_RESULTS_MS;
      arm();
      return inTime;
    };
    c.hold = function () {
      if (c.over || !c.timer) return false;
      clearTimeout(c.timer);
      c.timer = HELD;
      return true;
    };
    c.stop = function () { if (c.timer) clearTimeout(c.timer); c.timer = null; c.over = true; };
    return c;
  }

  const L = { firstResultMs: firstResultMs, betweenResultsMs: betweenResultsMs, clock: clock };
  if (typeof module === 'object' && module && module.exports) module.exports = L;
}());
