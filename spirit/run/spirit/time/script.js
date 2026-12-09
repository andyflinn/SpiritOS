'use strict';
// spirit/run/spirit/time/script.js
// THE ONE PAINTER OF A TIME (goal/G49.59, box v21: "a date is stored as UTC integer, painted as local, UTC string in docs"; Andy, 2026-12-09):
// a time is kept as milliseconds since 1970, in UTC, and shown by this file alone, in the reader's own time zone.
//
//   spirit.time.local(ms)  ->  'YYYY-MM-DD HH:MM:SS' in the local time zone; '' for a value that is no time
//   spirit.time.utc(ms)    ->  'YYYY-MM-DD HH:MM:SS UTC', the string a document gives
//
// A page and the node load it the same way: spirit.requireScript('spirit/time/script.js').
(function () {
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function valid(ms) { return typeof ms === 'number' && isFinite(ms) && !isNaN(new Date(ms).getTime()); }
  function local(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  }
  function utc(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()) + ' ' + two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()) + ':' + two(d.getUTCSeconds()) + ' UTC';
  }
  module.exports = { local: local, utc: utc };
}());
