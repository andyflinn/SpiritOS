'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/time/script.js';

let T = null;
const MS = Date.UTC(2026, 11, 9, 11, 22, 33);
const D = new Date(MS);

test.run('spirit/time/script.js exists and hands out local and utc', 0.2, function () {
  if (!fs.existsSync(path.join(RUN, SUBJECT))) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.local === 'function' && typeof T.utc === 'function') || false;
}, test.limit.quick);
test.run('local(ms) answers a string holding the local year and the local day of the month of that moment', 0.4, function () {
  if (!T) return false;
  const s = T.local(MS);
  return (typeof s === 'string' && s.indexOf(String(D.getFullYear())) !== -1 && s.indexOf(String(D.getDate())) !== -1) || false;
}, test.limit.quick);
test.run('local(ms) tells two moments apart, a day and a half between them', 0.4, function () {
  if (!T) return false;
  return (T.local(MS) !== T.local(MS + 36 * 3600 * 1000)) || false;
}, test.limit.quick);
test.run('local(ms) paints no UTC string: it holds neither a T between date and time nor a trailing Z', 0.4, function () {
  if (!T) return false;
  const s = T.local(MS);
  return (typeof s === 'string' && s.length > 0 && !/\dT\d/.test(s) && !/Z$/.test(s)) || false;
}, test.limit.quick);
test.run('utc(ms) answers a string that reads back as that very moment', 0.4, function () {
  if (!T) return false;
  const s = T.utc(MS);
  return (typeof s === 'string' && Date.parse(s) === MS) || false;
}, test.limit.quick);
test.run('utc(ms) says it is UTC: it holds the UTC year and day, in a Z, UTC or GMT string', 0.4, function () {
  if (!T) return false;
  const s = T.utc(MS);
  return (typeof s === 'string' && /Z$|UTC|GMT/.test(s) && s.indexOf(String(D.getUTCFullYear())) !== -1) || false;
}, test.limit.quick);
test.run('the helper holds no state: the same moment asked twice is the same string, local and utc', 0.4, function () {
  if (!T) return false;
  return (T.local(MS) === T.local(MS) && T.utc(MS) === T.utc(MS)) || false;
}, test.limit.quick);
