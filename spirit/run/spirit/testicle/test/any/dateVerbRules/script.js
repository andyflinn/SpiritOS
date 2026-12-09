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
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
// THE DEPRECATED TIME FIELDS, LEFT AS THEY ARE (Andy, 2026-12-09 12:11 and 12:13: "leave the text based fields there, but start using new numeric integer fields from now on,
// everywhere, including the wire"): an old field of a verb that is a string stays; a new time field is judged and must be the UTC type.
const DEPRECATED = { 'spirit/contact/claim.json': ['reply.claimedAt'] };
const deprecated = function (f, side, k) { return (DEPRECATED[f] || []).indexOf(side + '.' + k) !== -1; };
// Every verb file (a json with a request or a reply of fields) of the run, each field of it that holds a time: its name, the field, its type path.
function fields() {
  const out = [];
  FILES.filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
    let j = null;
    try { j = JSON.parse(read(f)); } catch (e) { return; }
    if (!j || typeof j !== 'object' || (typeof j.request !== 'object' && typeof j.reply !== 'object')) return;
    ['request', 'reply'].forEach(function (side) {
      const o = j[side];
      if (!o || typeof o !== 'object' || Array.isArray(o)) return;
      Object.keys(o).forEach(function (k) {
        if (holdsTime(k) && typeof o[k] === 'string' && !deprecated(f, side, k)) out.push({ key: f + ' ' + side + '.' + k, type: o[k] });
        // THE NUMBER BESIDE THE OLD TEXT (Andy, 12:15: "claimedAt becomes claimed, use that pattern"): the old name without its At, a UTC number.
        if (deprecated(f, side, k)) out.push({ key: f + ' ' + side + '.' + k.replace(/At$/, ''), type: typeof o[k.replace(/At$/, '')] === 'string' ? o[k.replace(/At$/, '')] : '' });
      });
    });
  });
  return out;
}
let all = null;
test.run('there are verb files to judge', 0.2, function () { all = all || fields(); return FILES.filter(function (f) { return /\.json$/.test(f); }).length > 0 || false; }, test.limit.quick);
// <verb file> <side>.<field>: a field that holds a time has the type spirit.type.number.UTC (Andy: "(1) every verb field that holds a time has the type spirit.type.number.UTC").
test.over('every verb field that holds a time has the type spirit.type.number.UTC', 0.4, function () { all = all || fields(); return all.length ? all.map(function (x) { return x.key; }) : null; }, function (key) {
  const hit = (all || []).filter(function (x) { return x.key === key; })[0];
  return !!hit && /^spirit\/type\/number\/UTC\/script\.js\??$/.test(hit.type);
}, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
