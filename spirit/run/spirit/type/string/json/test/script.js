'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/json/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/json/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true for an object, a list and a string as JSON, and for 22000 bytes of it', 0.4, function () {
  if (!T) return false;
  try { return [JSON.stringify({ a: 1 }), JSON.stringify([]), JSON.stringify('x'), JSON.stringify({ a: 'b'.repeat(22000) })].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for JSON that does not parse, an empty string, JSON past 22528 bytes, a number and an object', 0.4, function () {
  if (!T) return false;
  return ['{', 'nope', '', JSON.stringify({ a: 'b'.repeat(22600) }), 5, {}].every(throws) || false;
}, test.limit.quick);
