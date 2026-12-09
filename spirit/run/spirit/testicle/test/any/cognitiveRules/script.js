'use strict';
// spirit/run/spirit/testicle/test/any/cognitiveRules/script.js
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const FIELD = 'documentationJudged';
const JUDGED = 'spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js';
const SEVERITY = 0.5;
const SUITE = { suite: 'spirit/testicle/test/any/cognitiveRules/script.js' };

function appliesTo(scriptPath) {
  return !!String(scriptPath || '');
}

function testFile(run, scriptRel, name) {
  return path.join(run, path.dirname(String(scriptRel)), 'test', name);
}

function judgement(run, scriptRel) {
  let value = null;
  try { value = JSON.parse(fs.readFileSync(testFile(run, scriptRel, 'script.json'), 'utf8')); } catch (e) { return null; }
  const said = value && typeof value === 'object' ? value[FIELD] : null;
  return said && typeof said === 'object' && !Array.isArray(said) ? said : null;
}

function gapsOf(said) {
  const once = {};
  const order = [];
  (Array.isArray(said.gaps) ? said.gaps : []).forEach(function (g) {
    const sentence = g && typeof g.sentence === 'string' ? g.sentence : '';
    if (!sentence) return;
    const severity = Number(g.severity);
    const level = isFinite(severity) ? Math.max(0, Math.min(1, severity)) : SEVERITY;
    if (!(sentence in once)) { once[sentence] = level; order.push(sentence); } else if (level > once[sentence]) once[sentence] = level;
  });
  return order.map(function (sentence) { return { sentence: sentence, severity: once[sentence] }; });
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '');
  if (!rel) return;
  const test = tools.test;
  const run = tools.run;
  const P = 'cognitive: ';
  if (!fs.existsSync(testFile(run, rel, 'script.md'))) {
    test.run(P + 'no spec', SEVERITY, function () { return false; }, test.limit.quick, SUITE);
  }
  const said = judgement(run, rel);
  if (!said) return;
  const hash = SPIRIT.requireScript(JUDGED).judgedHash(rel, run);
  if (said.hash !== hash) {
    test.run(P + 'to be re-judged', SEVERITY, function () { return false; }, test.limit.quick, SUITE);
    return;
  }
  const gaps = gapsOf(said);
  if (!gaps.length) {
    test.run(P + 'judged, nothing wrong', SEVERITY, function () { return true; }, test.limit.quick, SUITE);
    return;
  }
  gaps.forEach(function (g) {
    test.run(P + g.sentence, g.severity, function () { return false; }, test.limit.quick, SUITE);
  });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
