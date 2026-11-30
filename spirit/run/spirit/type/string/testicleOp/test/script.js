'use strict';
const LOADER = require('../../../../script.js');

// spirit/run/spirit/type/string/testicleOp/test/script.js
// The tests of spirit/type/string/testicleOp/script.js, and of no other module (spec: ./script.md). goal/G49.36, box v11: "the op of
// the three tables by testicleOp, in spirit.type, taking get, set and search: by precedent, as agent's providerOp is tableOp's words
// plus ask, a type with exactly the words its verbs take, named after what it serves (Andy: "box it according to \"precedent\""),
// so no verb advertises a word it refuses"; and "the server writes the rows from the tree, so no caller adds or deletes one".
// What every type file keeps (defaultValue, null and undefined refused) the general type rules judge; here, its choices.

const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/type/string/testicleOp/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/testicleOp/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('its OPTIONS are get, set and search, and nothing else', 0.4, function () {
  if (!T || !Array.isArray(T.OPTIONS)) return false;
  return JSON.stringify(T.OPTIONS.slice().sort()) === JSON.stringify(['get', 'search', 'set']) || false;
}, test.limit.quick);
test.run('isValid answers true for get, for set and for search', 0.4, function () {
  if (!T) return false;
  try { return ['get', 'set', 'search'].every(function (o) { return T.isValid(o) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for add and for delete: no caller adds or deletes a row', 0.4, function () {
  if (!T) return false;
  return ['add', 'delete'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for an empty string, for GET in other case and for a word of none of them', 0.4, function () {
  if (!T) return false;
  return ['', 'GET', 'zz-none-of-them'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a value that is no string: 5, true, a list of its choices', 0.4, function () {
  if (!T) return false;
  return [5, true, ['get', 'set']].every(throws) || false;
}, test.limit.quick);
