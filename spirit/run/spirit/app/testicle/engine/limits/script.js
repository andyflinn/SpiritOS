'use strict';
const FIRST_RESULT_MS = 5000;
const BETWEEN_RESULTS_MS = 1000;
const DEBUG_MS = 10000;
const CLASSIFY_MS = 5 * 60 * 1000;

function firstResultMs(debug) { return debug ? DEBUG_MS : FIRST_RESULT_MS; }
function betweenResultsMs(debug) { return debug ? DEBUG_MS : BETWEEN_RESULTS_MS; }
function classifyMs(debug) { return debug ? DEBUG_MS : CLASSIFY_MS; }

module.exports = { firstResultMs: firstResultMs, betweenResultsMs: betweenResultsMs, classifyMs: classifyMs };
