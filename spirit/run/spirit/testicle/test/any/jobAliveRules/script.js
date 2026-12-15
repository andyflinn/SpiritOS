'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const EXCEPT = ['spirit/element/monitor/task/script.js', 'spirit/element/search/job/row/script.js', 'spirit/element/search/job/detail/script.js'];
const WORDS = ['completed', 'failed', 'cancelled', 'stopped'];
const LIST = /\[[^\[\]]*\]/g;

function statusLists(text) {
  const found = [];
  String(text).replace(LIST, function (m) {
    const words = WORDS.filter(function (w) { return m.indexOf("'" + w + "'") !== -1 || m.indexOf('"' + w + '"') !== -1; });
    if (words.length >= 2) found.push(m);
    return m;
  });
  return found;
}

function appliesTo(scriptPath) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel || !/\.js$/.test(rel)) return false;
  if (/(^|\/)test\//.test(rel)) return false;
  if (!/(^|\/)element\//.test(rel)) return false;
  if (EXCEPT.indexOf(rel) !== -1) return false;
  return !SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS.holds(rel);
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel) return;
  const test = tools.test;
  test.run('a face keeps no list of a job\'s ending words to tell whether the job is alive: the job client\'s running and aliveFor say it', 0.6, function () {
    let text = null;
    try { text = fs.readFileSync(path.join(tools.run, rel), 'utf8'); } catch (e) { return true; }
    return statusLists(text).length === 0;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, statusLists: statusLists, EXCEPT: EXCEPT };
