'use strict';

// spirit/run/spirit/time/test/script.js
// The tests of spirit/time/script.js, and of no other module (spec: ./script.md; goal/G49.59, box v21, "dates, everywhere"). Andy, 2026-12-09: "dates are
// always stored as UTC integer, and always painted as local time, and generated as utc string when in docs like the ones in publishData"; the box: "a new
// helper spirit/time/script.js: local(ms) for a person ... and written through utc(ms) of the same helper".

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/time/script.js';

let T = null;
// A moment on a whole second, so a string that drops the milliseconds still reads back as it.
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
// It is the one place that calls the platform's own string makers (goal/G49.59 rules 3 and 4): the helper is where toLocale and toISOString may stand.
test.run('the helper holds no state: the same moment asked twice is the same string, local and utc', 0.4, function () {
  if (!T) return false;
  return (T.local(MS) === T.local(MS) && T.utc(MS) === T.utc(MS)) || false;
}, test.limit.quick);
test.run('iso gives what toISOString gives, for the same time', 0.2, function () {
  const ms = Date.UTC(2026, 11, 9, 11, 2, 3, 456);
  return T.iso(ms) === '2026-12-09T11:02:03.456Z' && T.iso(0) === new Date(0).toISOString();
}, test.limit.quick);
test.run('fromTexts turns each text to its milliseconds, an empty text to 0', 0.2, function () {
  const r = T.fromTexts(['2026-12-09T11:02:03.456Z', '', '1970-01-01T00:00:01.000Z']);
  return r[0] === Date.UTC(2026, 11, 9, 11, 2, 3, 456) && r[1] === 0 && r[2] === 1000;
}, test.limit.quick);
test.run('fromTexts gives a text that does not parse its neighbour\'s number: the one before it, else the one after, else 0 (Andy 12:19)', 0.2, function () {
  const a = Date.UTC(2026, 0, 1), b = Date.UTC(2026, 0, 2);
  const r = T.fromTexts(['garbage', '2026-01-01T00:00:00.000Z', 'nope', '2026-01-02T00:00:00.000Z', 'x']);
  const lone = T.fromTexts(['not a time']);
  return r[0] === a && r[1] === a && r[2] === a && r[3] === b && r[4] === b && lone[0] === 0 && T.fromTexts().length === 0;
}, test.limit.quick);
