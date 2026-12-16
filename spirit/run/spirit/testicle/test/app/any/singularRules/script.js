'use strict';
const SPIRIT = require('../../../../../script.js');
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const RUN = tools.run;
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
function code(rel) { let t = ''; try { t = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }

const TREE = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);


function verbFiles(dir) {
  try { return fs.readdirSync(path.join(RUN, dir)).filter(function (f) { return f !== path.basename(dir) + '.json'; }).filter(function (n) { if (!/\.json$/.test(n)) return false; try { const j = JSON.parse(fs.readFileSync(path.join(RUN, dir, n), 'utf8')); return !!j && typeof j.description === 'string'; } catch (e) { return false; } }).map(function (f) { return f.slice(0, -5); }).sort(); } catch (e) { return null; }
}
function verbsOf(file, want) {
  const verbs = verbFiles(path.dirname(file));
  const same = !!verbs && want.every(function (v) { return verbs.indexOf(v) !== -1; }) && verbs.length === want.length;
  return same ? true : false;
}
const OLD_NAME_CALL = /['"`](jobs|events)\.(search|get|create|cancel|delete|subscribe|publish|list|update)\b|\bspirit\.(jobs|events)\b|\bS\.(jobs|events)\b|\bs\.(jobs|events)\b/;
function rule0() {
  test.over('no file or folder is named jobs or events', 0.4, function () { return TREE; }, function (f) { return !/(^|\/)(jobs|events)(\/|[-.])/.test(f); }, test.limit.quick);
  test.run('the job branch, spirit/job/, holds api.js and data.js', 0.4, function () {
    return (isFile('spirit/job/script.js') && isFile('spirit/job/client/script.js')) ? true : false;
  }, test.limit.quick);
  test.run('the event branch\'s verbs stand in the spirit branch: spirit/script.js, spirit/subscribe.json and spirit/publish.json', 0.4, function () {
    return (isFile('spirit/script.js') && isFile('spirit/subscribe.json') && isFile('spirit/publish.json')) ? true : false;
  }, test.limit.quick);
  test.run('the job branch\'s face is spirit/app/job/', 0.4, function () { return isFile('spirit/app/job/manifest.json') ? true : false; }, test.limit.quick);
  test.run('spirit/job/script.js holds the verbs search, get, create, cancel and delete, their words unchanged', 0.4, function () {
    return verbsOf('spirit/job/script.js', ['search', 'get', 'create', 'cancel', 'delete']);
  }, test.limit.quick);
  test.run('spirit/script.js holds the verbs subscribe and publish, their words unchanged, beside card, debug, setName, setDescription, rotateCipher, branch and verb', 0.4, function () {
    return verbsOf('spirit/script.js', ['card', 'debug', 'set.name', 'set.description', 'rotate.cipher', 'publish', 'subscribe', 'branch', 'verb']);
  }, test.limit.quick);
  test.over('no product file calls a verb by its old name, jobs.* or events.*, nor spirit.jobs or spirit.events', 0.4, function () {
    return TREE.filter(function (f) { return /\.(js|html)$/.test(f) && !/\/test\//.test(f) && !/\/(chokidar|readdirp)\//.test(f); });
  }, function (f) { return !OLD_NAME_CALL.test(unforbidden(f, code(f))); }, test.limit.quick);
}
rule0();
}

const FORBIDS_NAMES = ['spirit.jobs', 'spirit.events'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
