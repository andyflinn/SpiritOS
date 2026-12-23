'use strict';
const PATH = spirit.requireScript('spirit/path/script.js');
const LAB = spirit.requireScript('spirit/testicle/labNodes/script.js');

function isStart(line) {
  return PATH.startsNode(line.join(' ')) || line.some(function (a) { return a.indexOf('--remote-debugging-port') === 0; });
}
function startsOf(lines) { return lines.filter(function (l) { return Array.isArray(l) && isStart(l.map(String)); }); }
function allowed(suite) { return LAB.STARTS_ALLOWED.some(function (o) { return String(suite).indexOf(o) === 0; }); }

module.exports = { startsOf: startsOf, allowed: allowed };
