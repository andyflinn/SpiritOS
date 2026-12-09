'use strict';
// spirit/run/spirit/time/script.js
// THE ONE PAINTER OF A TIME (goal/G49.59, box v21: "a date is stored as UTC integer, painted as local, UTC string in docs"; Andy, 2026-12-09):
// a time is kept as milliseconds since 1970, in UTC, and shown by this file alone, in the reader's own time zone.
//
//   spirit.time.local(ms)  ->  'YYYY-MM-DD HH:MM:SS' in the local time zone; '' for a value that is no time
//   spirit.time.clock(ms)  ->  'HH:MM' on the reader's own clock, where only the time of day is shown
//   spirit.time.utc(ms)    ->  'YYYY-MM-DD HH:MM:SS UTC', the string a document gives
//   spirit.time.fromTexts(list)  ->  the list's texts as milliseconds, once, for a migration: '' is 0, an unparsed text takes its neighbour's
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
  // iso(ms) is toISOString of that time, the string a node's rows and wire carry (goal/G49.59: toISOString stands in this file, a doc writer, and nowhere else;
  // a stored or sent time keeps the text it always had, by this one door).
  // clock(ms) is the time of day on the reader's own clock, HH:MM, for a place that shows nothing more (a chat line's mark).
  function clock(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return two(d.getHours()) + ':' + two(d.getMinutes());
  }
  function iso(ms) { return new Date(ms).toISOString(); }
  // THE OLD TEXT TIMES, TURNED TO NUMBERS ONCE (goal/G49.59; Andy, 2026-12-09 12:18: "can the old strings be transferred once to the new integers so that no code ever
  // references the strings anymore", 12:19: "a row whose text does not parse, set it to its neighbour"): a list of the rows' texts in their order, each as the milliseconds it
  // reads as; an empty text is none, 0; a text that does not parse takes the number of its neighbour, the nearest row before it that parsed, else the nearest after it, else 0.
  function fromTexts(texts) {
    var list = (texts || []).map(function (t) { return t == null ? '' : String(t); });
    var got = list.map(function (s) { if (s === '') return 0; var n = Date.parse(s); return isFinite(n) ? n : null; });
    return got.map(function (n, i) {
      if (n !== null) return n;
      var j;
      for (j = i - 1; j >= 0; j--) if (got[j] !== null && list[j] !== '') return got[j];
      for (j = i + 1; j < got.length; j++) if (got[j] !== null && list[j] !== '') return got[j];
      return 0;
    });
  }
  module.exports = { local: local, clock: clock, utc: utc, iso: iso, fromTexts: fromTexts };
}());
