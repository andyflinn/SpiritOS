'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/desk/type/string/checkState/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/app/desk/type/string/checkState/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('it holds its choices as OPTIONS, a list of distinct non-empty strings', 0.4, function () {
  if (!T || !Array.isArray(T.OPTIONS) || !T.OPTIONS.length) return false;
  return (T.OPTIONS.every(function (o) { return typeof o === 'string' && o.length > 0; }) && new Set(T.OPTIONS).size === T.OPTIONS.length) || false;
}, test.limit.quick);
test.run('isValid answers true for each of its OPTIONS', 0.4, function () {
  if (!T || !Array.isArray(T.OPTIONS)) return false;
  try { return T.OPTIONS.every(function (o) { return T.isValid(o) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for a string that is none of its OPTIONS, for an empty one and for one choice in other case', 0.4, function () {
  if (!T || !Array.isArray(T.OPTIONS) || !T.OPTIONS.length) return false;
  const first = T.OPTIONS[0];
  const flipped = first === first.toUpperCase() ? first.toLowerCase() : first.toUpperCase();
  const outside = ['zz-none-of-them', ''].concat(T.OPTIONS.indexOf(flipped) === -1 ? [flipped] : []);
  return outside.every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a value that is no string: 5, true, a list of its choices', 0.4, function () {
  if (!T || !Array.isArray(T.OPTIONS)) return false;
  return [5, true, T.OPTIONS.slice()].every(throws) || false;
}, test.limit.quick);
