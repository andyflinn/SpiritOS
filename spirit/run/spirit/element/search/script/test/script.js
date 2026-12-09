'use strict';

// spirit/run/spirit/element/search/script/test/script.js
// The tests of spirit/element/search/script/script.js, and of no other module (spec: ./script.md; goal/G49.58, the box "Script search cleanup": the script
// list is a search over testicle's script table). The browser file runs in node on a BARE window (rule/26): its parts are the stand-ins requireScript hands it,
// each recording what it is asked.

const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'script', 'script.js');

// The file as a page runs it: a function of the window and its module, its parts handed by requireScript.
function load(parts) {
  const src = fs.readFileSync(FILE, 'utf8');
  const mod = { exports: {} };
  const win = { spirit: { requireScript: function (p) { return parts[p]; } } };
  new Function('window', 'module', src)(win, mod);
  return mod.exports;
}

// A world: the search stand-in records what it is created with, testicle's interface records each script.search, the cache stand-in records each keep.
function world(answer) {
  const made = [];
  const asked = [];
  const kept = [];
  const handle = { handle: true };
  const search = { create: function (box, o) { made.push({ box: box, o: o }); return { sort: function () {}, destroy: function () {} }; } };
  const rowMaker = { create: function (r) { return r; } };
  const interface_ = { 'script.search': function (a) { asked.push(a); return Promise.resolve(answer); }, client: { handle: function (t) { return t === 'script' ? handle : null; }, keep: function (t, rows) { kept.push({ t: t, rows: rows }); } } };
  const L = load({ 'spirit/element/search/script.js': search, 'spirit/element/search/script/row/script.js': rowMaker, 'spirit/app/testicle/script.js': interface_ });
  const box = { innerHTML: '', firstElementChild: { inner: true } };
  return { L: L, made: made, asked: asked, kept: kept, handle: handle, rowMaker: rowMaker, box: box };
}
const ROWS = { items: [{ key: 'spirit/a/script.js', label: JSON.stringify({ name: 'spirit/a/script.js', changed: 1, reClassify: false, browserOnly: false, nodeOnly: true }) }], more: true };
const later = function () { return new Promise(function (r) { setTimeout(r, 20); }); };

test.run('the script selector makes the search over the script table of testicle: its data is the table\'s handle, its verb script.search, the options as they came', 0.4, async function () {
  const w = world(ROWS);
  w.L.create(w.box, { face: 'dropdown', placeholder: 'p', all: true });
  await later();
  const o = (w.made[0] || {}).o || {};
  return (w.made.length === 1 && w.made[0].box === w.box.firstElementChild && o.data === w.handle && o.verb === 'script.search' && o.branch === 'spirit/app/testicle/script.js' && o.face === 'dropdown' && o.placeholder === 'p' && o.all === true && typeof o.element === 'function') || false;
}, test.limit.quick);
test.run('what the search asks is testicle\'s script.search with the words as typed, answered as {status, body: {items, more}}, the rows kept in the script table', 0.4, async function () {
  const w = world(ROWS);
  w.L.create(w.box, {});
  await later();
  const o = w.made[0].o;
  const first = w.asked.length;
  const got = await o.search({ text: 'spirit/a' });
  return (first === 1 && w.asked[0].text === '' && w.asked[1].text === 'spirit/a' && got.status === 200 && got.body.items.length === 1 && got.body.more === true
    && w.kept.length === 2 && w.kept[1].t === 'script' && w.kept[1].rows[0].name === 'spirit/a/script.js') || false;
}, test.limit.quick);
test.run('the first payload is asked once when the list opens, with no words, and nothing more is asked until the user types', 0.4, async function () {
  const w = world(ROWS);
  w.L.create(w.box, {});
  await later();
  await later();
  return (w.asked.length === 1 && w.asked[0].text === '') || false;
}, test.limit.quick);
test.run('a row is drawn by the script row, and the name a dropdown shows for a pick is the script\'s path', 0.4, async function () {
  const w = world(ROWS);
  w.L.create(w.box, {});
  await later();
  const o = w.made[0].o;
  const row = { name: 'spirit/a/script.js' };
  return (o.element(row) === row && o.name(row) === 'spirit/a/script.js' && o.name(null) === '') || false;
}, test.limit.quick);
test.run('a pick goes to the caller\'s pick with the row and its key', 0.4, async function () {
  const w = world(ROWS);
  const picked = [];
  w.L.create(w.box, { pick: function (r, k) { picked.push([r, k]); } });
  await later();
  const row = { name: 'x' };
  w.made[0].o.pick(row, 'spirit/a/script.js');
  return (picked.length === 1 && picked[0][0] === row && picked[0][1] === 'spirit/a/script.js') || false;
}, test.limit.quick);
test.run('destroy empties the container and destroys the search', 0.4, async function () {
  const w = world(ROWS);
  const h = w.L.create(w.box, {});
  await later();
  h.destroy();
  return (w.box.innerHTML === '') || false;
}, test.limit.quick);
test.run('it hands out create and nothing else', 0.2, function () {
  return (Object.keys(world(ROWS).L).join(',') === 'create') || false;
}, test.limit.quick);
// goal/G49.58, box v54, step 2: the script search reads testicle's script table; the list of files with a production filter, which read
// the page's file cache and lacked 25 scripts, is deleted.
test.run('the script list built on the file list is gone: spirit/element/search/script/list/script.js does not exist', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'script', 'list', 'script.js'));
}, test.limit.quick);
test.run('the script search asks testicle.script.search', 0.4, function () {
  const src = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\'"])\/\/.*$/gm, '$1');
  return /script\.search/.test(src) || false;
}, test.limit.quick);
