'use strict';

const DOORS = ['spirit/script.js', 'spirit/shell/boot/script.js'];
const TOOL = 'spirit/testicle/headLessChrome/script.js';
const CALL = 'labCall';
const STREAMS = {
  'spirit/testicle/jobStream/script.js': ['spirit.subscribe'],
  'spirit/app/testicle/job/publishdata/measure/script.js': ['spirit.subscribe', 'spirit.relay.stream'],
};

function appliesTo(scriptPath) {
  return /\.js$/.test(String(scriptPath || '')) && !spirit.requireScript('spirit/path/script.js').isSuite(String(scriptPath));
}

function argumentsAt(text, open) {
  let depth = 0, quote = '', out = '';
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (quote) { out += ch; if (ch === '\\') { out += text[++i] || ''; } else if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; out += ch; continue; }
    if (ch === '(') { depth += 1; if (depth === 1) continue; }
    if (ch === ')') { depth -= 1; if (depth === 0) return out; }
    out += ch;
  }
  return out;
}

function codeOf(text) {
  return spirit.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf(String(text), true);
}

function streamOf(args, verbs) {
  return verbs.some(function (v) { return new RegExp('call\\s*:\\s*[\'"`]' + v.replace(/\./g, '\\.') + '[\'"`]').test(args); });
}

function callBody(rel, code) {
  if (rel !== TOOL) return null;
  const start = code.search(new RegExp('(?<![\\w$.])function\\s+' + CALL + '\\s*\\('));
  if (start === -1) return null;
  const next = code.slice(start + 1).search(/\n(?:async\s+)?function\s/);
  return { from: start, to: next === -1 ? code.length : start + 1 + next };
}

function ownCalls(rel, text) {
  if (DOORS.indexOf(rel) !== -1) return [];
  const raw = String(text);
  const code = codeOf(raw);
  const own = callBody(rel, code);
  const re = /(?<![\w$.])fetch\s*\(/g;
  const out = [];
  let m;
  while ((m = re.exec(code))) {
    const args = argumentsAt(raw, m.index + m[0].length - 1);
    if (!/['"`][^'"`]*\/spirit['"`]/.test(args.split(',')[0])) continue;
    if (STREAMS[rel] && streamOf(args, STREAMS[rel])) continue;
    if (own && m.index > own.from && m.index < own.to) continue;
    out.push(m.index);
  }
  return out;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const P = spirit.requireScript('spirit/path/script.js');
  const read = function (rel) { try { return fs.readFileSync(path.join(tools.run, rel), 'utf8'); } catch (e) { return null; } };
  const scripts = function () {
    const out = [];
    (function walk(dir, rel) {
      let names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const r = rel ? rel + '/' + d.name : d.name;
        if (d.isDirectory()) { if (!P.isStateFolder(d.name) && !P.isVendored(r) && r.indexOf(P.STAND_IN) !== 0) walk(path.join(dir, d.name), r); return; }
        if (/\.js$/.test(d.name) && !P.isVendored(r) && !P.isSuite(r)) out.push(r);
      });
    }(path.join(tools.run, 'spirit'), 'spirit'));
    return out;
  };
  const files = function () {
    if (!scriptPath) { const all = scripts(); return all.length ? all : null; }
    const rel = String(scriptPath);
    return read(rel) === null ? null : [rel];
  };
  test.over('no product script posts to a node itself: it asks through headLessChrome\'s labCall, the core\'s own door and the three stream reads apart', 0.8, files, function (rel) {
    const text = read(rel);
    return text !== null && ownCalls(rel, text).length === 0;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, ownCalls: ownCalls };
