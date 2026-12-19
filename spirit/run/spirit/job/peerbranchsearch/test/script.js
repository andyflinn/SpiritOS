'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(spirit.runRoot, 'spirit/job/peerbranchsearch/script.js');
let M = null;

test.run('spirit/job/peerbranchsearch/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { M = SPIRIT.requireScript('spirit/job/peerbranchsearch/script.js'); } catch (e) { M = null; }
  return !!M || false;
}, test.limit.quick);
test.run('its interface names the one verb run, and nothing else', 0.4, function () {
  const text = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
  const m = /verbs:\s*\[([^\]]*)\]/.exec(text);
  return (!!m && m[1].split(',').map(function (x) { return x.trim().replace(/['"]/g, ''); }).filter(Boolean).join('|') === 'run') || false;
}, test.limit.quick);
test.run('its manifest and run.json stand beside it', 0.2, function () {
  const d = path.join(spirit.runRoot, 'spirit/job/peerbranchsearch');
  return (fs.existsSync(path.join(d, 'manifest.json')) && fs.existsSync(path.join(d, 'run.json'))) || false;
}, test.limit.quick);
