'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
function underTest(p) { return spirit.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = spirit;

function appliesTo(scriptPath) {
  return !underTest(String(scriptPath || '').replace(/\\/g, '/'));
}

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
if (underTest(arg.replace(/\\/g, '/'))) return;

function production(rel) {
  return /\.js$/.test(rel) && !underTest(rel) && !isVendored(rel);
}
const PATH = SPIRIT.requireScript('spirit/path/script.js');
function reaches(rel) {
  return PATH.scriptsNamedIn(readSource(rel), rel).filter(PATH.isUnderTest);
}

let judged = null;
function read() {
  let files = [];
  if (arg) {
    const rel = path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/');
    files = [rel];
  } else {
    files = jobRun.output({ command: 'git', args: ['ls-files', '--', '.'], cwd: RUN }).split('\n').filter(Boolean)
      .filter(function (f) { return production(f) && fs.existsSync(path.join(RUN, f)); });
  }
  judged = files;
  return judged;
}
if (!arg) {
  test.run('the scan read every production module, more than a hundred files', 0.2, function () {
    return read().length > 100 || false;
  }, test.limit.quick);
}
test.over('no production module names or loads a test file or a suite: its requires list holds none', 0.4, function () {
  if (!judged) read();
  return judged;
}, function (rel) { return reaches(rel).length === 0; }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
