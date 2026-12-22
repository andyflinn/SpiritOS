'use strict';
const FIRST_RESULT_MS = 5000;
const BETWEEN_RESULTS_MS = 1000;
const DEBUG_MS = 10000;

function firstResultMs(debug) { return debug ? DEBUG_MS : FIRST_RESULT_MS; }
function betweenResultsMs(debug) { return debug ? DEBUG_MS : BETWEEN_RESULTS_MS; }

module.exports = { firstResultMs: firstResultMs, betweenResultsMs: betweenResultsMs };
