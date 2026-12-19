'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');

const THE_SPIRIT_OBJECT = 'spirit/script.js';
const KEY = "([A-Za-z_$][\\w$.]*|'[^'\\n]*'|\"[^\"\\n]*\")";
const SPACE = '\\s*';

function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function code(text) {
  return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}

function storedUnder(src, key, value) {
  const re = new RegExp('[A-Za-z_$][\\w$]*' + SPACE + '\\[' + SPACE + escapeRe(key) + SPACE + '\\]' + SPACE + '=(?!=)' + SPACE + escapeRe(value) + '\\b');
  return re.test(src);
}

function keeps(text) {
  const src = code(text);
  const found = [];
  const direct = new RegExp('[A-Za-z_$][\\w$]*' + SPACE + '\\[' + SPACE + KEY + SPACE + '\\]' + SPACE + '=(?!=)' + SPACE + '(?:[\\w$]+\\.)*requireScript\\(' + SPACE + '([^,)]+)', 'g');
  let m;
  while ((m = direct.exec(src))) { if (m[1].trim() === m[2].trim()) found.push(m[0]); }
  const viaThen = new RegExp('requireScript\\(' + SPACE + KEY + SPACE + '\\)' + SPACE + '\\)?' + SPACE + '\\.then\\(' + SPACE + 'function' + SPACE + '\\(' + SPACE + '([A-Za-z_$][\\w$]*)', 'g');
  while ((m = viaThen.exec(src))) {
    const body = src.slice(m.index, m.index + 600);
    if (storedUnder(body, m[1], m[2])) found.push(m[0]);
  }
  const held = new RegExp('(?:var|let|const)\\s+([A-Za-z_$][\\w$]*)' + SPACE + '=' + SPACE + '(?:[\\w$]+\\.)*requireScript\\(' + SPACE + KEY + SPACE + '\\)', 'g');
  while ((m = held.exec(src))) {
    const body = src.slice(m.index, m.index + 600);
    const name = m[1];
    const key = m[2];
    if (storedUnder(body, key, name)) { found.push(m[0]); continue; }
    const then = new RegExp(escapeRe(name) + SPACE + '\\.then\\(' + SPACE + 'function' + SPACE + '\\(' + SPACE + '([A-Za-z_$][\\w$]*)').exec(body);
    if (then && storedUnder(body, key, then[1])) found.push(m[0]);
  }
  return found;
}

function appliesTo(scriptPath) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel || !/\.js$/.test(rel) || rel === THE_SPIRIT_OBJECT) return false;
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  if (PATH.isUnderTest(rel)) return false;
  return !PATH.isVendored(rel);
}

function read(run, rel) {
  try { return fs.readFileSync(path.join(run, rel), 'utf8'); } catch (e) { return null; }
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel) return;
  const test = tools.test;
  test.run('it keeps no loaded script by its path in an object of its own: the spirit object is the one place a loaded script is kept', 0.6, function () {
    const text = read(tools.run, rel);
    return text === null || keeps(text).length === 0;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, keeps: keeps };
