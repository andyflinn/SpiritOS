'use strict';
// spirit/run/spirit/time/script.js
// THE ONE PAINTER OF A TIME (goal/G49.59, box v21: "a date is stored as UTC integer, painted as local, UTC string in docs"; Andy, 2026-12-09):
// a time is kept as milliseconds since 1970, in UTC, and shown by this file alone, in the reader's own time zone.
//
//   spirit.time.local(ms)  ->  'YYYY-MM-DD HH:MM:SS' in the local time zone; '' for a value that is no time
//   spirit.time.day(ms)    ->  'Wednesday, December 9, 2026, 11:02 UTC', the day line of a document
//   spirit.time.clock(ms)  ->  'HH:MM' on the reader's own clock, where only the time of day is shown
//   spirit.time.utc(ms)    ->  'YYYY-MM-DD HH:MM:SS UTC', the string a document gives
//   spirit.time.iso(ms)    ->  'YYYY-MM-DDTHH:MM:SS.mmmZ', what toISOString gives; the text a stored or sent time keeps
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
  // day(ms) is the line a document gives for a moment: 'Wednesday, December 9, 2026, 11:02 UTC' (goal/G49.5, Andy: "README.md does not show the fucking time at all (UTC!!!)").
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function day(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return WEEKDAYS[d.getUTCDay()] + ', ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear() + ', ' + two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()) + ' UTC';
  }
  // iso(ms) is toISOString of that time, the string a node's rows and wire carry (goal/G49.59: toISOString stands in this file, a doc writer, and nowhere else;
  // a stored or sent time keeps the text it always had, by this one door).
  // clock(ms) is the time of day on the reader's own clock, HH:MM, for a place that shows nothing more (a chat line's mark).
  function clock(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return two(d.getHours()) + ':' + two(d.getMinutes());
  }
  function iso(ms) { return new Date(ms).toISOString(); }
  module.exports = { local: local, clock: clock, utc: utc, day: day, iso: iso };
}());
