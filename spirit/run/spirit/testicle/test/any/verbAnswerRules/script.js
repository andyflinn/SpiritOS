'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const TYPE = /^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js$/;
const HOME = path.resolve(__dirname, '..', '..', '..', '..', '..');

function verbIn(RUN, rel) {
  if (!/\.json$/.test(rel) || /(^|\/)(test|state)\//.test(rel) || VENDORED.holds(rel)) return null;
  let v = null;
  try { v = JSON.parse(fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8')); } catch (e) { return null; }
  return v && typeof v === 'object' && !Array.isArray(v) && v.request && (typeof v.request === 'string' || (typeof v.request === 'object' && !Array.isArray(v.request))) ? v : null;
}
function besideOf(RUN, script) {
  const dir = path.posix.dirname(script);
  try { return fs.readdirSync(path.join(RUN, ...dir.split('/'))).map(function (n) { return dir + '/' + n; }).filter(function (rel) { return !!verbIn(RUN, rel); }); } catch (e) { return []; }
}
function appliesTo(scriptPath) {
  const p = String(scriptPath || '');
  return !p || (/^spirit\/.+\.js$/.test(p) && besideOf(HOME, p).length > 0);
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const verbOf = function (rel) { return verbIn(RUN, rel); };
  const isType = function (at) { return typeof at === 'string' && TYPE.test(at) && fs.existsSync(path.join(RUN, ...at.split('/'))); };
  const answersAType = function (rel) {
    const v = verbOf(rel);
    if (!v) return true;
    return isType(v.reply);
  };
  const asksAType = function (rel) {
    const v = verbOf(rel);
    if (!v) return true;
    return isType(v.request);
  };
  const files = function () {
    const out = (asked ? besideOf(RUN, asked) : tools.files().all.filter(function (rel) { return !!verbOf(rel); })).sort();
    return out.length ? out : null;
  };
  test.over('every verb file asks one defined type: its request is the path of a spirit/type script that is there, never a list of fields', 0.6, files, asksAType, test.limit.quick);
  test.over('every verb file answers one defined type: its reply is the path of a type script that is there, under spirit/type/ or the type/ folder of a branch, never a list of fields', 0.6, files, answersAType, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
