'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const MODULE_RULES = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js');
const DECLARED = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g;
const MEMBER = /(^|[^.\w$])((?:[A-Za-z_$][\w$]*\.)+)([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*(?=[;,\n)])/g;
const EXPORTS = /\bmodule\.exports\s*=\s*\{([^{}]*)\}/g;
const ENTRY = /^\s*(?:([A-Za-z_$][\w$]*)|'([^']+)'|"([^"]+)")\s*:\s*([A-Za-z_$][\w$]*)\s*$/;

function aliasesIn(src) {
  const code = MODULE_RULES.codeOf(String(src || ''), true);
  const declared = new Set();
  let m;
  DECLARED.lastIndex = 0;
  while ((m = DECLARED.exec(code))) declared.add(m[1]);
  const out = [];
  MEMBER.lastIndex = 0;
  while ((m = MEMBER.exec(code))) { if (m[3] !== m[4] && declared.has(m[4])) out.push(m[3] + ' = ' + m[4]); }
  EXPORTS.lastIndex = 0;
  while ((m = EXPORTS.exec(code))) {
    m[1].split(',').forEach(function (part) {
      const e = ENTRY.exec(part);
      if (!e) return;
      const name = e[1] || e[2] || e[3];
      if (name !== e[4] && declared.has(e[4])) out.push(name + ': ' + e[4]);
    });
  }
  return out;
}

function appliesTo(scriptPath) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!/^spirit\/.+\.js$/.test(rel)) return false;
  return !SPIRIT.requireScript('spirit/path/script.js').isVendored(rel);
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel) return;
  const test = tools.test;
  test.run('it hands out every function under the name it is declared with', 0.5, function () {
    let text = null;
    try { text = fs.readFileSync(path.join(tools.run, rel), 'utf8'); } catch (e) { text = null; }
    return text === null || !aliasesIn(text).length;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, aliasesIn: aliasesIn };
