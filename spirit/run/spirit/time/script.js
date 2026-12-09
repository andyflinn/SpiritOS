'use strict';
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
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function day(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return WEEKDAYS[d.getUTCDay()] + ', ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear() + ', ' + two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()) + ' UTC';
  }
  function clock(ms) {
    if (!valid(ms)) return '';
    var d = new Date(ms);
    return two(d.getHours()) + ':' + two(d.getMinutes());
  }
  module.exports = { local: local, clock: clock, utc: utc, day: day };
}());
