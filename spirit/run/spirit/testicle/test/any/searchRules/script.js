'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;


const fs = require('fs');
const path = require('path');

const RUN = tools.run;
const REPO = path.join(RUN, '..', '..');
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}

function code(file) {
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
function picked(file) {
  const src = code(file);
  const out = [];
  const re = /\bprobabilityStringObjectMatch\s*\(/g;
  let m;
  while ((m = re.exec(src))) {
    let depth = 0; let i = re.lastIndex; let comma = -1;
    for (; i < src.length; i++) {
      const c = src[i];
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') { if (depth === 0) break; depth--; }
      else if (c === ',' && depth === 0) { comma = i; break; }
    }
    if (comma === -1) continue;
    const rest = src.slice(comma + 1).replace(/^\s+/, '');
    if (rest[0] === '{') out.push(src.slice(0, m.index).split('\n').length);
  }
  return out;
}
function judge(file) {
  return !picked(file).length;
}

let reach = null;
test.run('there is a module to judge for its searches', 0.2, function () {
  if (arg && !full) return false;
  if (full) { reach = [path.relative(RUN, full).split(path.sep).join('/')]; return true; }
  reach = SPIRIT.requireScript('spirit/testicle/testModule/script.js').testsFor('').filter(function (t) { return t.test === 'spirit/testicle/run/none/script.js' && t.file; }).map(function (t) { return t.file; });
  return reach.length > 0 || false;
}, test.limit.quick);
test.over('it hands every search the row whole', 0.4, function () { return reach && reach.length ? reach : null; }, function (f) { return judge(path.join(RUN, f)); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
