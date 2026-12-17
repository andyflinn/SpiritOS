'use strict';
const SPIRIT = require('../../../../script.js');

const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'state', 'temp', '.git'];
function inScope(rel) {
  const p = String(rel || '');
  return /^spirit\/(.*\/)?script\.js$/.test(p) && !p.split('/').slice(0, -1).some(function (d) { return SKIP_DIRS.indexOf(d) !== -1; }) && !VENDORED.holds(p);
}
function appliesTo(scriptPath) {
  return !scriptPath || inScope(scriptPath);
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function walk(dir, rel, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const r = rel + '/' + d.name;
    if (d.isDirectory()) { if (SKIP_DIRS.indexOf(d.name) === -1 && !VENDORED.holds(r)) walk(path.join(dir, d.name), r, out); } else out.push(r);
  });
  return out;
}
const HOME = scriptPath ? path.posix.dirname(scriptPath) : '';
const besides = function () { try { return fs.readdirSync(path.join(RUN, HOME), { withFileTypes: true }).filter(function (d) { return d.isFile(); }).map(function (d) { return HOME + '/' + d.name; }); } catch (e) { return []; } };
const FILES = scriptPath ? besides() : walk(path.join(RUN, 'spirit'), 'spirit', []);
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated|claimed|received|born|seen|expires|stamp)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /execution|timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
const membersOf = function (spec) {
  if (typeof spec !== 'string') return spec;
  const p = spec.replace(/\?$/, '');
  if (!/^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js$/.test(p)) return null;
  try { const T = require(path.join(RUN, p)); return T && T.members && typeof T.members === 'object' ? T.members : null; } catch (e) { return null; }
};
function fields() {
  const out = [];
  FILES.filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
    let j = null;
    try { j = JSON.parse(read(f)); } catch (e) { return; }
    if (!j || typeof j !== 'object' || j.request === undefined) return;
    j.request = membersOf(j.request); j.reply = membersOf(j.reply);
    if (typeof j.request !== 'object' && typeof j.reply !== 'object') return;
    ['request', 'reply'].forEach(function (side) {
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
const EXPECTED = { 'spirit/app/desk/item.chat.json': ['reply.chat.created'], 'spirit/app/desk/item.checks.json': ['reply.checks.created'], 'spirit/contact/claim.json': ['reply.claimed'] };
function expected() {
  const have = {};
  fields().forEach(function (x) { have[x.key] = x.type; });
  const out = [];
  Object.keys(EXPECTED).filter(function (f) { return !scriptPath || FILES.indexOf(f) !== -1; }).forEach(function (f) { EXPECTED[f].forEach(function (p) { out.push({ key: f + ' ' + p, type: have[f + ' ' + p] || '' }); }); });
  return out;
}
let all = null;
if (!scriptPath) test.run('there are verb files to judge', 0.2, function () { all = all || fields(); return FILES.filter(function (f) { return /\.json$/.test(f); }).length > 0 || false; }, test.limit.quick);
test.over('every verb field that holds a time has the type spirit.type.number.UTC', 0.4, function () { all = all || fields(); return scriptPath || all.length ? all.map(function (x) { return x.key; }) : null; }, function (key) {
  const hit = (all || []).filter(function (x) { return x.key === key; })[0];
  return !!hit && /^spirit\/type\/number\/UTC\/script\.js\??$/.test(hit.type);
}, test.limit.quick);
if (!scriptPath || Object.keys(EXPECTED).some(function (f) { return FILES.indexOf(f) !== -1; })) test.over('every old text time of a verb has its UTC number: claimed, and created on the desk chat and checks', 0.4, function () { return expected().map(function (x) { return x.key; }); }, function (key) {
  const hit = expected().filter(function (x) { return x.key === key; })[0];
  return !!hit && /^spirit\/type\/number\/UTC\/script\.js\??$/.test(hit.type);
}, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
