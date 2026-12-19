'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(spirit.runRoot, 'spirit/job/peerbranchsearch/client/script.js');
let C = null;

test.run('spirit/job/peerbranchsearch/client/script.js exists and loads in node, handing an object', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { C = SPIRIT.requireScript('spirit/job/peerbranchsearch/client/script.js'); } catch (e) { C = null; }
  return (!!C && typeof C === 'object') || false;
}, test.limit.quick);
test.run('it keeps no read of its own: no keep, status, watch or branch', 0.4, function () {
  return (!!C && ['keep', 'status', 'watch', 'branch'].every(function (k) { return !(k in C); })) || false;
}, test.limit.quick);
