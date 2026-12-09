'use strict';

// spirit/run/spirit/element/search/script/test/script.js
// The tests of spirit/element/search/script/script.js, and of no other module (spec: ./script.md; goal/G49.55, Andy 13:04: the script
// a search of its own). The browser file runs in node on a BARE window (rule/26): its parts are the stand-ins requireScript hands it, each
// recording what it is asked.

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

test.run('the script selector is its list: the container and the options go to spirit/element/search/script/list/script.js and its answer comes back', 0.4, function () {
  const asked = [];
  const answer = { list: true };
  const S = load({ 'spirit/element/search/script/list/script.js': { create: function (c, o) { asked.push({ c: c, o: o }); return answer; } } });
  const box = { box: true };
  const o = { face: 'dropdown' };
  return (S.create(box, o) === answer && asked.length === 1 && asked[0].c === box && asked[0].o === o) || false;
}, test.limit.quick);
test.run('it hands out create and nothing else', 0.2, function () {
  const S = load({ 'spirit/element/search/script/list/script.js': { create: function () { return null; } } });
  return (Object.keys(S).join(',') === 'create') || false;
}, test.limit.quick);
// goal/G49.58, box v54, step 2: the script search reads testicle's script table; the list of files with a production filter, which read
// the page's file cache and lacked 25 scripts, is deleted.
test.run('the script list built on the file list is gone: spirit/element/search/script/list/script.js does not exist', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'script', 'list', 'script.js'));
}, test.limit.quick);
test.run('the script search asks testicle.script.search', 0.4, function () {
  const src = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return /script\.search/.test(src) || false;
}, test.limit.quick);
