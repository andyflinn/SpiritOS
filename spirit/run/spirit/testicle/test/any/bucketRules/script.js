'use strict';
// spirit/run/spirit/testicle/test/any/bucketRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.61, box v10; Andy, 2026-12-09 03:40: "every fucking search must return the fullest bucket
// possible, VERY SIMPLE ... tell me there can't be a general assertion for that???"): a row offered to a listLimiter bucket is seated.
// Nothing before the seat drops it: the words only RANK ("everything is a match, even 0.0 is a match, just the lousiest one"), so a search
// answer is filled to its limit, `more` saying the list was cut. Judged in its code, comments left out. A seat is dropped when, in the
// lines just before it, a `return;` or a `continue;` follows a test of what the words scored (score, p, probability, rank, words, q, found,
// match...), or when the seat itself stands under such a test on its line (`if (score > 0) bucket.seatFor(...)`). A row too big for its
// answer is no score and stays out of this rule. Each seat that breaks it is named by its line.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }
// (the shape spirit/testicle/test/any/searchRules/script.js says).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every path: a file is judged, a path that is no file is red ('there is a module to judge').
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

// The code without its comments, kept line for line so a seat is named by its line.
function code(file) {
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
const WORDS = '(score|\\bp\\s*[<>=!]|prob\\w*|rank|words|\\bq\\b|found|match\\w*)';
const GUARDED = new RegExp('\\bif\\s*\\((?!\\s*!\\s*\\w+\\s*\\))[^()]*' + WORDS + '[^()]*\\)\\s*\\{?\\s*[\\w.]+\\.seatFor\\(');
const DROPS = new RegExp('\\b(continue|return)\\s*;');
const ABOUT_WORDS = new RegExp('\\b' + WORDS);
// The lines (1-based) of every seat a row can be dropped before.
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

// The modules it judges: the one handed, or every module testModule.js gives it.
let reach = null;
test.run('there is a module to judge', 0.2, function () {
  if (arg && !full) return false;
  if (full) { reach = [path.relative(RUN, full).split(path.sep).join('/')]; return true; }
  reach = SPIRIT.requireScript('spirit/testicle/testModule/script.js').testsFor('').filter(function (t) { return t.test === 'spirit/testicle/run/none/script.js' && t.file; }).map(function (t) { return t.file; });
  return reach.length > 0 || false;
}, test.limit.quick);
// <file>: its searches fill the bucket, the words only ranking.
test.over('it seats every row a search offers its bucket, the words only ranking', 0.4, function () { return reach && reach.length ? reach : null; }, function (f) { return judge(path.join(RUN, f)); }, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
