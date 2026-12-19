'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const codeOf = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf;

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
function fieldCode(file) { let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } return codeOf(t, false, true); }
const NOT_A_FIELD = /^<input\b[^>]*\btype\s*=\s*\\?["']?(checkbox|radio|button|submit|hidden)\b/i;
function inputsMade(file) {
  const c = fieldCode(file);
  const made = (c.match(/createElement\(\s*['"](input|textarea)['"]\s*\)/g) || []).length;
  const marked = (c.match(/<(input|textarea)\b[^>]*/gi) || []).filter(function (m) { return !NOT_A_FIELD.test(m); }).length;
  return made + marked;
}
function typedAttaches(file) {
  const c = fieldCode(file);
  let typed = 0, untyped = 0;
  const rules = [];
  const at = /\.attach\(/g;
  let m;
  while ((m = at.exec(c))) {
    let i = m.index + m[0].length, depth = 0, q = '';
    for (; i < c.length; i++) {
      const ch = c[i];
      if (q) { if (ch === '\\') i++; else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'" || ch === '`') q = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') { if (depth === 0) break; depth--; }
      else if (ch === ',' && depth === 0) break;
    }
    if (c[i] !== ',') continue;
    const rule = /^\s*['"]([^'"]*)['"]/.exec(c.slice(i + 1));
    if (!rule) continue;
    rules.push(rule[1]);
    if (/^spirit\/([A-Za-z][A-Za-z0-9]*\/)*type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule[1])) typed++; else untyped++;
  }
  return { typed: typed, untyped: untyped, rules: rules };
}

const RELAY_SERVED = ['spirit/script.js', 'spirit/shell/seal/script.js'];
function oneFile() {
  if (RELAY_SERVED.indexOf(rel) === -1 && /^spirit\/.+\.js$/.test(rel) && !underTest(rel) && !isVendored(rel) && inputsMade(full) > 0) {
    test.run('each input field it makes is handed to fieldInput.attach with the full path of its field\'s type file', 0.4, function () {
      const t = typedAttaches(full);
      return (t.typed >= inputsMade(full) && t.untyped === 0) || false;
    }, test.limit.quick);
    test.run('its requires list names, by its full path, the type file of every field it hands to fieldInput.attach', 0.4, function () {
      const t = typedAttaches(full);
      if (!t.rules.length) return false;
      let src = '';
      try { src = fs.readFileSync(full, 'utf8'); } catch (e) { src = ''; }
      const written = SPIRIT.requireScript('spirit/path/script.js').scriptsNamedIn(src, rel);
      return t.rules.every(function (r) {
        const p = String(r).replace(/\?$/, '');
        return /^spirit\/([A-Za-z][A-Za-z0-9]*\/)*type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(p) && written.indexOf(p) !== -1;
      }) || false;
    }, test.limit.quick);
  }
}

if (arg && full) oneFile();
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
