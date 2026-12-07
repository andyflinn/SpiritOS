'use strict';

// spirit/run/spirit/element/search/script/row/test/script.js
// The tests of spirit/element/search/script/row/script.js, and of no other module (spec: ./script.md; goal/G49.55, Andy 13:04: the script
// a search of its own). The browser file runs in node on a BARE window (rule/26): its parts are the stand-ins requireScript hands it, each
// recording what it is asked.

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'script', 'row', 'script.js');

// The file as a page runs it: a function of the window and its module, its parts handed by requireScript.
function load(parts) {
  const src = fs.readFileSync(FILE, 'utf8');
  const mod = { exports: {} };
  const win = { spirit: { requireScript: function (p) { return parts[p]; } } };
  new Function('window', 'module', src)(win, mod);
  return mod.exports;
}

test.run('a script row is the file row of the same row: the row goes to spirit/element/search/file/row/script.js and its element comes back', 0.4, function () {
  const asked = [];
  const el = { made: true };
  const R = load({ 'spirit/element/search/file/row/script.js': { create: function (row) { asked.push(row); return el; } } });
  const row = { path: 'spirit/a/script.js' };
  return (typeof R.create === 'function' && R.create(row) === el && asked.length === 1 && asked[0] === row) || false;
}, test.limit.quick);
test.run('it hands out create and nothing else', 0.2, function () {
  const R = load({ 'spirit/element/search/file/row/script.js': { create: function () { return null; } } });
  return (Object.keys(R).join(',') === 'create') || false;
}, test.limit.quick);
