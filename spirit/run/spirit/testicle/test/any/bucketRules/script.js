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
const WORDS = '(score|\\bp\\s*[<>=!]|prob\\w*|rank|words|\\bq\\b|found|match\\w*)';
const GUARDED = new RegExp('\\bif\\s*\\((?!\\s*!\\s*\\w+\\s*\\))[^()]*' + WORDS + '[^()]*\\)\\s*\\{?\\s*[\\w.]+\\.seatFor\\(');
const DROPS = new RegExp('\\b(continue|return)\\s*;');
const ABOUT_WORDS = new RegExp('\\b' + WORDS);
function dropped(file) {
  const lines = code(file).split('\n');
  const out = [];
  lines.forEach(function (line, i) {
    if (!/\.seatFor\(/.test(line)) return;
    let drop = GUARDED.test(line);
    for (let k = Math.max(0, i - 6); k < i && !drop; k++) {
      if (DROPS.test(lines[k]) && ABOUT_WORDS.test(lines[k]) && !/\.seatFor\(/.test(lines[k])) drop = true;
    }
    if (drop) out.push(i + 1);
  });
  return out;
}
function judge(file) { return !dropped(file).length; }

let reach = null;
test.run('there is a module to judge for its buckets', 0.2, function () {
  if (arg && !full) return false;
  if (full) { reach = [path.relative(RUN, full).split(path.sep).join('/')]; return true; }
  reach = SPIRIT.requireScript('spirit/testicle/testModule/script.js').testsFor('').filter(function (t) { return t.test === 'spirit/testicle/run/none/script.js' && t.file; }).map(function (t) { return t.file; });
  return reach.length > 0 || false;
}, test.limit.quick);
test.over('it seats every row a search offers its bucket, the words only ranking', 0.4, function () { return reach && reach.length ? reach : null; }, function (f) { return judge(path.join(RUN, f)); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
