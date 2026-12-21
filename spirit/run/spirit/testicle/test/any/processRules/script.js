'use strict';
const SPIRIT = spirit;

function appliesTo(scriptPath) {
  return true;
}

const SPINS = /\brequire\s*\(\s*(['"])(node:)?child_process\1\s*\)/;
const TITLE = 'only the job system spins processes: no script outside spirit/job requires child_process, test files included, with no list and no exception';

function checks(scriptPath, tools) {
  const fs = require('fs');
  const path = require('path');
  const test = tools.test;
  const RUN = tools.run;
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  const listed = function () { return tools.files ? tools.files() : SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN); };
  const arg = String(scriptPath || '');
  const handed = arg ? path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/') : '';
  const WHOLE = !handed || handed === 'spirit/script.js';
  const judged = function () {
    const all = WHOLE ? listed().all : [handed];
    if (!all.length) return null;
    return all.filter(function (rel) { return /\.js$/.test(rel) && !PATH.isVendored(rel) && rel.indexOf('spirit/job/') !== 0 && fs.existsSync(path.join(RUN, rel)); });
  };
  test.over(TITLE, 0.9, judged, function (rel) {
    let code = '';
    try { code = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return false; }
    return !SPINS.test(code);
  }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
