'use strict';


const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

function code(file) {
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}
function hits(file, re) {
  const c = code(file);
  if (c === null) return null;
  const out = [];
  c.split('\n').forEach(function (l, i) { if (re.test(l)) out.push(i + 1); });
  return out;
}
const F = path.join(RUN, 'spirit', 'peer', 'arrivals', 'script.js');

test.run('the file is read, and its code, comments left out, still holds a line of code', 0.2, function () {
  const c = code(F);
  if (c === null) return false;
  return /module\.exports/.test(c) || false;
}, test.limit.quick);
test.run('arrivals.js\'s code names no admitted mark', 0.2, function () {
  const h = hits(F, /admit/i);
  if (h === null) return false;
  return !h.length || false;
}, test.limit.quick);
