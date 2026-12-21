'use strict';
const SPIRIT = spirit;

const LAUNCH = /\bcommand\s*:\s*process\.execPath\b/;

function judgedSuite(rel) {
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  return /\.js$/.test(rel) && PATH.isSuite(rel) && !PATH.isVendored(rel) && rel.indexOf('spirit/job/') !== 0;
}

function suiteOf(rel) {
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  if (rel === '' || rel === 'spirit/script.js') return '';
  if (PATH.isSuite(rel)) return rel;
  return rel.replace(/[^/]+$/, 'test/script.js');
}

function appliesTo(scriptPath) {
  const p = String(scriptPath || '');
  const s = suiteOf(p);
  return /\.js$/.test(p) || p === '' ? s === '' || judgedSuite(s) : false;
}

function launches(text) {
  const code = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf(String(text), true);
  return LAUNCH.test(code);
}

function checks(scriptPath, tools) {
  const fs = require('fs');
  const path = require('path');
  const test = tools.test;
  const RUN = tools.run;
  const read = function (rel) { try { return (tools.read || function (at) { return fs.readFileSync(at, 'utf8'); })(path.join(RUN, rel)); } catch (e) { return null; } };
  const listed = function () { return tools.files ? tools.files() : SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN); };
  const arg = String(scriptPath || '');
  const handed = arg ? path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/') : '';
  const suite = suiteOf(handed);
  const judged = function () {
    const all = (suite ? [suite] : listed().all).filter(judgedSuite).filter(function (rel) { return read(rel) !== null; });
    return all.length ? all : null;
  };
  test.over('a suite starts a child node only through spirit/testicle/child, never writing command: process.execPath itself, the job system\'s own suites apart', 0.8, judged, function (rel) {
    const text = read(rel);
    return text !== null && !launches(text);
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, launches: launches };
