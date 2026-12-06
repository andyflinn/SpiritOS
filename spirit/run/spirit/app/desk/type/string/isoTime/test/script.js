'use strict';

// spirit/run/spirit/app/desk/type/string/isoTime/test/script.js
// The tests of spirit/app/desk/type/string/isoTime/script.js, and of no other module (spec: ./script.md). goal/G49.51: spirit.type.string.isoTime, a time as ISO 8601 text, with its zone, such as 2026-12-06T04:00:00.000Z.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/app/desk/type/string/isoTime/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/app/desk/type/string/isoTime/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "2026-12-06T04:00:00.000Z", "2026-12-06T04:00:00+01:00"', 0.4, function () {
  if (!T) return false;
  try { return ['2026-12-06T04:00:00.000Z', '2026-12-06T04:00:00+01:00'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "yesterday", "2026-12-06", "2026-13-45T04:00:00.000Z", "", 5', 0.4, function () {
  if (!T) return false;
  return ['yesterday', '2026-12-06', '2026-13-45T04:00:00.000Z', '', 5].every(throws) || false;
}, test.limit.quick);
