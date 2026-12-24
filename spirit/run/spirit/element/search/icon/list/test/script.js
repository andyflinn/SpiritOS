'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const REPO = path.resolve(RUN, '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const SET = 'spirit/iconSet.json';
const OWN = 'spirit/state/app/icons/data/iconSet.json';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function source(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } }

let tracked = [], set = {}, glyphs = [], PLANTED = '';

test.run('spirit/iconSet.json is in git', 0.2, function () {
  tracked = jobRun.output({ command: 'git', args: ['ls-files', '--', 'spirit/run/' + SET], cwd: REPO }).split('\n').filter(Boolean);
  return tracked.indexOf('spirit/run/' + SET) !== -1 ? true : false;
}, test.limit.quick);
test.run('spirit/iconSet.json is a set of glyphs, each with its keywords', 0.2, function () {
  set = parsed(source(SET)) || {};
  glyphs = Object.keys(set);
  return glyphs.length > 0 && glyphs.every(function (g) { return Array.isArray(set[g]); }) ? true : false;
}, test.limit.quick);

test.run('there is a glyph the set does not have', 0.2, function () {
  for (let c = 0x1F980; c < 0x1FB00 && !PLANTED; c++) { const g = String.fromCodePoint(c); if (!glyphs.includes(g)) PLANTED = g; }
  return !!PLANTED ? true : false;
}, test.limit.quick);

test.run('the list does not name the Icons app\'s file', 0.2, function () {
  return source('spirit/element/search/icon/list/script.js').indexOf(OWN) === -1 ? true : false;
}, test.limit.quick);
test.run('the row element does not name the Icons app\'s file either, comments included', 0.2, function () {
  return source('spirit/element/search/icon/row/script.js').indexOf(OWN) === -1 ? true : false;
}, test.limit.quick);
