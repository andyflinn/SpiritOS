'use strict';
const FIRST_RESULT_MS = 5000;
const BETWEEN_RESULTS_MS = 1000;

function firstResultMs() { return FIRST_RESULT_MS; }
function betweenResultsMs() { return BETWEEN_RESULTS_MS; }

function clock(expired) {
  const c = { timer: null, limitMs: 0, over: false };
  const arm = function (ms) {
    if (c.over) return;
    if (c.timer) clearTimeout(c.timer);
    c.limitMs = ms;
    c.timer = setTimeout(function () { c.timer = null; c.over = true; expired(ms); }, ms);
  };
  c.start = function () { arm(FIRST_RESULT_MS); };
  c.result = function () { if (c.timer) arm(BETWEEN_RESULTS_MS); };
  c.stop = function () { if (c.timer) clearTimeout(c.timer); c.timer = null; c.over = true; };
  return c;
}

module.exports = { firstResultMs: firstResultMs, betweenResultsMs: betweenResultsMs, clock: clock };
