'use strict';
(function () {
  const PATH = spirit.requireScript('spirit/path/script.js');

  const ALLOWED = ['spirit/testicle/restart/test/'];

  function isBrowser(line) { return line.some(function (a) { return a.indexOf('--remote-debugging-port') === 0; }); }
  function isStart(line) { return PATH.startsNode(line.join(' ')) || isBrowser(line); }
  function asLines(lines) { return lines.filter(function (l) { return Array.isArray(l); }).map(function (l) { return l.map(String); }); }
  function startsOf(lines) { return asLines(lines).filter(isStart); }
  function browsersOf(lines) { return asLines(lines).filter(isBrowser); }
  function allowed(suite) { return ALLOWED.some(function (o) { return String(suite).indexOf(o) === 0; }); }

  if (typeof module === 'object' && module && module.exports) module.exports = { ALLOWED: ALLOWED, startsOf: startsOf, browsersOf: browsersOf, allowed: allowed };
}());
