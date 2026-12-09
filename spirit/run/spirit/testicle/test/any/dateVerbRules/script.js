'use strict';
// spirit/run/spirit/testicle/test/any/dateVerbRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.59, box v21, "dates, everywhere"; Andy, 2026-12-09: "dates are always stored as UTC integer, and always
// painted as local time, and generated as utc string when in docs like the ones in publishData", "we clean up dates everywhere, at the end of THIS item").
// RULE (1): every verb field that holds a time has the type spirit.type.number.UTC.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }
// (the shape spirit/testicle/test/any/searchRules/script.js says).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every path: the tree is judged whole, whatever file is handed.
  return true;
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'node_modules', 'state', 'temp', '.git'];
// Every file of the run's spirit/ that is production: no test/ folder, no vendored folder, no state, no temp.
function walk(dir, rel, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const r = rel + '/' + d.name;
    if (d.isDirectory()) { if (SKIP_DIRS.indexOf(d.name) === -1 && !VENDORED.holds(r)) walk(path.join(dir, d.name), r, out); } else out.push(r);
  });
  return out;
}
const FILES = walk(path.join(RUN, 'spirit'), 'spirit', []);
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
// The code without its comments, kept line for line.
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
// A NAME THAT HOLDS A TIME: at, time, date, when, until, modified, created, updated, or ending At, Time, Date, Ms, Modified. A name that says a
// length of time, not a moment (timeout, interval, duration, delay, elapsed, ttl, age, wait, limit, granted, patience), is none.
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated|claimed|received|born|seen|expires|stamp)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /execution|timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
// THE OLD TEXT TIME FIELDS ARE MIGRATED ONCE AND GONE (Andy, 2026-12-09 12:18: "no code ever references the strings anymore"): no field is left alone.
// Every verb file (a json with a request or a reply of fields) of the run, each field of it that holds a time: its name, the field, its type path.
function fields() {
  const out = [];
  FILES.filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
    let j = null;
    try { j = JSON.parse(read(f)); } catch (e) { return; }
    if (!j || typeof j !== 'object' || (typeof j.request !== 'object' && typeof j.reply !== 'object')) return;
    ['request', 'reply'].forEach(function (side) {
      // Each field, nested ones too (an array's element is its one shape): its path, and the type it names.
      (function walkType(o, at) {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { o.forEach(function (e) { walkType(e, at); }); return; }
        Object.keys(o).forEach(function (k) {
          const p = at + '.' + k;
          if (typeof o[k] === 'string') { if (holdsTime(k)) out.push({ key: f + ' ' + p, type: o[k] }); } else walkType(o[k], p);
        });
      })(j[side], side);
    });
  });
  return out;
}
// THE NEW NUMBERS EACH OLD TEXT FIELD BECOMES (Andy, 2026-12-09 12:15, 12:16 and 12:29, box v22): the verb field that must be there, the UTC number.
const EXPECTED = { 'spirit/app/desk/item.chat.json': ['reply.chat.created'], 'spirit/app/desk/item.checks.json': ['reply.checks.created'], 'spirit/contact/claim.json': ['reply.claimed'] };
function expected() {
  const have = {};
  fields().forEach(function (x) { have[x.key] = x.type; });
  const out = [];
  Object.keys(EXPECTED).forEach(function (f) { EXPECTED[f].forEach(function (p) { out.push({ key: f + ' ' + p, type: have[f + ' ' + p] || '' }); }); });
  return out;
}
let all = null;
test.run('there are verb files to judge', 0.2, function () { all = all || fields(); return FILES.filter(function (f) { return /\.json$/.test(f); }).length > 0 || false; }, test.limit.quick);
// <verb file> <side>.<field>: a field that holds a time has the type spirit.type.number.UTC (Andy: "(1) every verb field that holds a time has the type spirit.type.number.UTC").
test.over('every verb field that holds a time has the type spirit.type.number.UTC', 0.4, function () { all = all || fields(); return all.length ? all.map(function (x) { return x.key; }) : null; }, function (key) {
  const hit = (all || []).filter(function (x) { return x.key === key; })[0];
  return !!hit && /^spirit\/type\/number\/UTC\/script\.js\??$/.test(hit.type);
}, test.limit.quick);
// <verb file> <side>.<field>: the number an old text time becomes is there, and is the UTC type.
test.over('every old text time of a verb has its UTC number: claimed, and created on the desk chat and checks', 0.4, function () { return expected().map(function (x) { return x.key; }); }, function (key) {
  const hit = expected().filter(function (x) { return x.key === key; })[0];
  return !!hit && /^spirit\/type\/number\/UTC\/script\.js\??$/.test(hit.type);
}, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
