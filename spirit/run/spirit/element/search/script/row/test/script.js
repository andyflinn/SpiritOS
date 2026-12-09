'use strict';

// spirit/run/spirit/element/search/script/row/test/script.js
// The tests of spirit/element/search/script/row/script.js, and of no other module (spec: ./script.md; goal/G49.58, the box "Script search cleanup": a row of
// testicle's script table). The browser file runs in node on a BARE window (rule/26): its parts are the stand-ins requireScript hands it, each recording what it is asked.

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'script', 'row', 'script.js');

// The file as a page runs it: a function of the window and its module, its parts handed by requireScript; escapeHtml as the page's spirit has it.
function load(parts) {
  const src = fs.readFileSync(FILE, 'utf8');
  const mod = { exports: {} };
  const win = { spirit: { requireScript: function (p) { return parts[p]; }, escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); } } };
  new Function('window', 'module', src)(win, mod);
  return mod.exports;
}
// The shared row stand-in records the spec it is made with.
function world() {
  const made = [];
  const rowElement = { index: function () { return { index: true }; }, create: function (spec) { made.push(spec); return { el: true, spec: spec }; } };
  return { R: load({ 'spirit/element/row/script.js': rowElement }), made: made };
}

test.run('a script row is made on the shared row, of kind script, keyed by the path of the script, holding the row it was handed', 0.4, function () {
  const w = world();
  const row = { name: 'spirit/a/script.js', nodeOnly: true };
  const el = w.R.create(row);
  return (el.el === true && w.made.length === 1 && w.made[0].kind === 'script' && w.made[0].key === 'spirit/a/script.js' && w.made[0].row === row) || false;
}, test.limit.quick);
test.run('its fields are the path and the class: browser, node, or empty for a script that runs on both', 0.4, function () {
  const w = world();
  const paint = function (row, name) { w.made.length = 0; w.R.create(row); return w.made[0].fields.filter(function (f) { return f.name === name; })[0].paint(row); };
  return (w.R.create({ name: 'a' }) && paint({ name: 'a/b.js' }, 'name') === 'a/b.js'
    && paint({ name: 'a', browserOnly: true }, 'class').indexOf('browser') !== -1 && paint({ name: 'a', nodeOnly: true }, 'class').indexOf('node') !== -1 && paint({ name: 'a' }, 'class') === '') || false;
}, test.limit.quick);
test.run('it draws a script by its name only: no content of the script and no hash is a field', 0.4, function () {
  const w = world();
  w.R.create({ name: 'a' });
  const names = w.made[0].fields.map(function (f) { return f.name; });
  return (names.join(',') === 'name,class') || false;
}, test.limit.quick);
test.run('it hands out create and classOf and nothing else', 0.2, function () {
  return (Object.keys(world().R).sort().join(',') === 'classOf,create') || false;
}, test.limit.quick);
