'use strict';
const SPIRIT = spirit;
const TITLES = { quotes: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles, out: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').titlesOut };
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = spirit.requireScript('spirit/job/run/script.js').output({ command: 'git', args: args, cwd: opts && opts.cwd });
  if (keep) keep[key] = out;
  return out;
}
const fs = require('fs');
const path = require('path');

const HALF = 'fam';
const OLD = new RegExp(HALF + 'il', 'i');
const SOCKET_OPTION = new RegExp('(SocketAddress\\(\\{[^}]*?)\\b' + HALF + 'ily(\\s*:\\s*[\'"]ipv6[\'"])', 'g');
const CSS_PROPERTY = new RegExp('font-' + HALF + 'ily|font' + HALF.charAt(0).toUpperCase() + HALF.slice(1) + 'ily', 'gi');
function holdsOldWord(text) {
  const t = String(text);
  if (t.indexOf('\u0000') !== -1) return false;
  return OLD.test(t.replace(CSS_PROPERTY, '').replace(SOCKET_OPTION, '$1$2'));
}

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
  function rootOf() {
    try { return gitOnce(tools, ['rev-parse', '--show-toplevel'], { cwd: RUN, encoding: 'utf8' }).trim(); }
    catch (e) { return path.join(RUN, '..', '..'); }
  }
  const ROOT = rootOf();
  const runRel = path.relative(ROOT, RUN).split(path.sep).join('/');
  const RUN_PREFIX = runRel ? runRel + '/' : '';
  function spared(repoRel) { return isVendored(repoRel) || /(^|\/)node_modules\//.test(repoRel); }
  function fileHolds(abs) {
    let text = '';
    try { text = fs.readFileSync(abs, 'utf8'); } catch (e) { return false; }
    return holdsOldWord(TITLES.quotes(path.relative(ROOT, abs).split(path.sep).join('/')) ? TITLES.out(text) : text);
  }
  function repoFiles() {
    let listed = [];
    try {
      listed = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 })
        .split('\n').filter(Boolean);
    } catch (e) { listed = []; }
    return listed.filter(function (f) {
      if (spared(f)) return false;
      try { return fs.statSync(path.join(ROOT, f)).isFile(); } catch (e) { return false; }
    });
  }
  const asked = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '');
  if (asked) {
    const abs = [path.join(RUN, asked), path.join(ROOT, asked), path.resolve(asked)].filter(function (p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } })[0];
    if (!abs) return;
    const repoRel = path.relative(ROOT, abs).split(path.sep).join('/');
    if (spared(repoRel)) return;
    test.run('the file asked holds the old word for a branch nowhere, in any case', 0.4, function () { return !fileHolds(abs); }, test.limit.quick);
    return;
  }
  const ALL = { files: null };
  function all() { if (!ALL.files) ALL.files = repoFiles(); return ALL.files; }
  test.over('it holds the old word for a branch nowhere, in any case, in code, comments or documents', 0.4, function () {
    const list = all().filter(function (f) { return f.indexOf(RUN_PREFIX) === 0; }).map(function (f) { return f.slice(RUN_PREFIX.length); });
    return list.length ? list : null;
  }, function (f) { return !fileHolds(path.join(RUN, f)); }, test.limit.slow, { why: 'it reads every file of the repository' });
  test.run('no file of the repository outside spirit/run holds the old word for a branch, in any case', 0.4, function () {
    return all().filter(function (f) { return RUN_PREFIX && f.indexOf(RUN_PREFIX) !== 0; }).every(function (f) { return !fileHolds(path.join(ROOT, f)); }) || false;
  }, test.limit.slow, { why: 'it reads every file of the repository outside the run' });
}

const FORBIDS_NAMES = [HALF + 'ily', HALF + 'ilies'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
