'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const FIELD = 'documentationJudged';
const STATE = 'test/general/identifyDocStaleness/state.json';
const JUDGED = 'spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js';
const SEVERITY = 0.5;
const SUITE = { suite: 'spirit/testicle/test/any/cognitiveRules/script.js' };

function appliesTo(scriptPath) {
  return !!String(scriptPath || '');
}

function testFile(run, scriptRel, name) {
  return path.join(run, path.dirname(String(scriptRel)), 'test', name);
}

function runsOf(run, scriptRel) {
  let value = null;
  try { value = JSON.parse(fs.readFileSync(path.join(run, path.dirname(String(scriptRel)), STATE), 'utf8')); } catch (e) { return []; }
  const said = value && typeof value === 'object' ? value[FIELD] : null;
  if (!said || typeof said !== 'object' || Array.isArray(said) || !Array.isArray(said.runs)) return [];
  return said.runs.filter(function (r) { return r && typeof r === 'object'; });
}

function level(g) {
  const severity = Number(g.severity);
  const confidence = Number(g.confidence);
  const s = isFinite(severity) ? Math.max(0, Math.min(1, severity)) : SEVERITY;
  const c = isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 1;
  return Math.round(s * c * 100) / 100;
}

function gapsOf(r) {
  const once = {};
  const order = [];
  (Array.isArray(r.gaps) ? r.gaps : []).forEach(function (g) {
    const sentence = g && typeof g.sentence === 'string' ? g.sentence : '';
    if (!sentence) return;
    const severity = Number(g.severity);
    if (!(sentence in once)) { once[sentence] = g; order.push(sentence); } else if (isFinite(severity) && severity > Number(once[sentence].severity)) once[sentence] = g;
  });
  return order.map(function (sentence) { return { sentence: sentence, severity: level(once[sentence]) }; });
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
  const runs = runsOf(run, rel);
  if (!runs.length) return;
  const hash = SPIRIT.requireScript(JUDGED).judgedHash(rel, run);
  const mine = runs.filter(function (r) { return r.hash === hash; })[0];
  if (!mine) {
    test.run(P + 'to be re-judged', SEVERITY, function () { return false; }, test.limit.quick, SUITE);
    return;
  }
  const gaps = gapsOf(mine);
  if (!gaps.length) {
    test.run(P + 'judged, nothing wrong', SEVERITY, function () { return true; }, test.limit.quick, SUITE);
    return;
  }
  gaps.forEach(function (g) {
    test.run(P + g.sentence, g.severity, function () { return false; }, test.limit.quick, SUITE);
  });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
