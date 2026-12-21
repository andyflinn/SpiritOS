'use strict';

const CORE = 'spirit/script.js';

function appliesTo(scriptPath) {
  return /\.js$/.test(String(scriptPath || ''));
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

function loadsCore(rel, text) {
  const posix = require('path').posix;
  const re = /(?<![\w$.])require\s*\(/g;
  const code = codeOf(text);
  let m;
  while ((m = re.exec(code))) {
    const arg = argumentsAt(text, m.index + m[0].length - 1).trim();
    const literal = /^(['"`])([^'"`$]+)\1$/.exec(arg);
    if (literal && /^\.\.?\//.test(literal[2]) && posix.normalize(posix.join(posix.dirname(rel), literal[2])) === CORE) return true;
    if (/['"`]\/?spirit\/script\.js['"`]/.test(arg) || /['"`]spirit['"`]\s*,\s*['"`]script\.js['"`]/.test(arg)) return true;
  }
  return false;
}

function climbs(text, coreFrom) {
  const posix = require('path').posix;
  const code = codeOf(text);
  const re = /__dirname\s*,\s*['"`]|(?<![\w$.])require\s*\(\s*['"`]/g;
  let m;
  while ((m = re.exec(code))) {
    const at = m.index + m[0].length;
    const up = m[0].indexOf('__dirname') === 0 ? /^\.\.['"`]/ : /^\.\.\//;
    if (!up.test(text.slice(at, at + 3))) continue;
    const literal = m[0].indexOf('__dirname') === 0 ? null : /^([^'"`$]+)['"`]\s*\)/.exec(text.slice(at));
    if (coreFrom && literal && posix.normalize(posix.join(posix.dirname(coreFrom), literal[1])) === CORE) continue;
    return true;
  }
  return false;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = tools.fs || require('fs');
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
        if (/\.js$/.test(d.name) && !P.isVendored(r)) out.push(r);
      });
    }(path.join(tools.run, 'spirit'), 'spirit'));
    return out;
  };
  const files = function () {
    if (!scriptPath) { const all = scripts(); return all.length ? all : null; }
    const rel = String(scriptPath);
    return read(rel) === null ? null : [rel];
  };
  test.over('no script but spirit/server/script.js and spirit/console/script.js loads spirit/script.js itself', 0.8, files, function (rel) {
    const text = read(rel);
    return text !== null && (P.isStarter(rel) || !loadsCore(rel, text));
  }, test.limit.quick);
  test.over('no script but spirit/script.js climbs from its own folder to the run folder', 0.8, files, function (rel) {
    const text = read(rel);
    return text !== null && (rel === CORE || !climbs(text, P.isStarter(rel) ? rel : ''));
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, loadsCore: loadsCore, climbs: climbs };
