'use strict';

// spirit/run/spirit/element/search/script/list/test/script.js
// The tests of spirit/element/search/script/list/script.js, and of no other module (spec: ./script.md; goal/G49.55, Andy 13:04: the script
// a search of its own). The browser file runs in node on a BARE window (rule/26): its parts are the stand-ins requireScript hands it, each
// recording what it is asked.

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'script', 'list', 'script.js');

// The file as a page runs it: a function of the window and its module, its parts handed by requireScript.
function load(parts) {
  const src = fs.readFileSync(FILE, 'utf8');
  const mod = { exports: {} };
  const win = { spirit: { requireScript: function (p) { return parts[p]; } } };
  new Function('window', 'module', src)(win, mod);
  return mod.exports;
}

function world() {
  const asked = [];
  const rowMaker = { create: function (r) { return r; } };
  const L = load({
    'spirit/element/search/file/script.js': { create: function (container, o) { asked.push({ container: container, o: o }); return { fileList: true }; } },
    'spirit/element/search/script/row/script.js': rowMaker,
  });
  return { L: L, asked: asked, rowMaker: rowMaker };
}
test.run('the script list is the file list given the production filter, flat on, and the script row as its row maker, the other options as they came', 0.4, function () {
  const w = world();
  const box = { box: true };
  const out = w.L.create(box, { face: 'pane', placeholder: 'p' });
  const a = w.asked[0];
  return (out.fileList === true && w.asked.length === 1 && a.container === box && a.o.accept === w.L.production && a.o.flat === true && a.o.makeRow === w.rowMaker.create && a.o.face === 'pane' && a.o.placeholder === 'p') || false;
}, test.limit.quick);
test.run('a production script is a .js outside any test folder: a .js is, a test file, a folder named test and a .md are not', 0.4, function () {
  const p = world().L.production;
  return (p({ path: 'spirit/a/script.js' }) === true && p({ path: 'spirit/a/test/script.js' }) === false && p({ path: 'test/x.js' }) === false && p({ path: 'spirit/a/script.md' }) === false && p({ path: 'spirit/a/b' }) === false && p({}) === false) || false;
}, test.limit.quick);
