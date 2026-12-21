'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
function underTest(p) { return spirit.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = spirit;

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
if (!String(ARGS[0] || '')) {
  const SH = { run: tools.run };
  const shFs = tools.fs || require('fs');
  const shPath = require('path');
  const productCode = function () {
    const vendored = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
    return jobRun.output({ command: 'git', args: ['ls-files', '--', '.'], cwd: SH.run }).split('\n').filter(Boolean)
      .filter(function (f) { return /\.js$/.test(f) && !underTest(f) && !(vendored && isVendored(f)) && shFs.existsSync(shPath.join(SH.run, f)); });
  };
  const codeText = function (f) {
    let t = '';
    try { t = shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; }
    return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  };
  const productJson = function () {
    const vendored = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
    return jobRun.output({ command: 'git', args: ['ls-files', '--', '.'], cwd: SH.run }).split('\n').filter(Boolean)
      .filter(function (f) { return /\.json$/.test(f) && !underTest(f) && !(vendored && isVendored(f)) && shFs.existsSync(shPath.join(SH.run, f)); });
  };
  const rawText = function (f) { try { return shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; } };
  test.over('no product script or .json names a type by a dotted name, spirit.type.<...>', 0.6, function () {
    const files = productCode().concat(productJson());
    return files.length < 100 ? null : files;
  }, function (f) { return !/['"`]spirit\.type\.[A-Za-z]/.test(unforbidden(f, /\.json$/.test(f) ? rawText(f) : codeText(f))); }, test.limit.quick);
  const requestOf = function (f) {
    let j = null;
    try { j = JSON.parse(rawText(f)); } catch (e) { return null; }
    return !j || typeof j !== 'object' ? null : SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').fieldsOf(j.request);
  };
  test.over('every argument of a verb\'s .json names its type file by its full path, spirit/type/<...>/script.js, and that file is there', 0.6, function () {
    const verbs = productJson().filter(function (f) { return requestOf(f) !== null; });
    return verbs.length >= 20 ? verbs : null;
  }, function (f) {
    const request = requestOf(f);
    const leafOk = function (d) {
      if (Array.isArray(d)) return d.length === 1 && leafOk(d[0]);
      if (d !== null && typeof d === 'object') return Object.keys(d).every(function (k) { return leafOk(d[k]); });
      const rule = String(d).replace(/\?$/, '');
      return /^spirit\/([A-Za-z][A-Za-z0-9]*\/)*type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule) && shFs.existsSync(shPath.join(SH.run, rule));
    };
    return Object.keys(request).every(function (a) { return leafOk(request[a]); });
  }, test.limit.quick);
  test.over('every argument of every branch\'s verbs is a type script by its path', 0.4, function () {
    const files = productCode().filter(function (f) { return /\/script\.js$/.test(f) && f !== 'spirit/script.js' && shFs.existsSync(shPath.join(SH.run, f.replace(/script\.js$/, 'client/script.js'))); });
    return files.length < 3 ? null : files;
  }, function (f) {
    let m = null;
    try { m = require(shPath.join(SH.run, f)); } catch (e) { return false; }
    const verbs = m && m.verbs;
    if (!verbs || typeof verbs !== 'object') return false;
    if (Array.isArray(verbs)) return true;
    const typePath = function (t) { return /^spirit\/(.+\/)?type\/.+\/script\.js\??$/.test(String(t)); };
    const typed = function (d) {
      if (Array.isArray(d)) return d.length === 1 && typed(d[0]);
      if (d !== null && typeof d === 'object') return Object.keys(d).every(function (k) { return typed(d[k]); });
      return typePath(d);
    };
    return Object.keys(verbs).every(function (v) {
      const asked = verbs[v];
      if (typeof asked !== 'string') return Object.keys(asked || {}).every(function (a) { return typePath(asked[a]); });
      const rel = asked.replace(/\?$/, '');
      if (!typePath(rel) || !shFs.existsSync(shPath.join(SH.run, rel))) return false;
      let T = null;
      try { T = require(shPath.join(SH.run, rel)); } catch (e) { return false; }
      const members = T && T.members;
      return !members || typeof members !== 'object' || typed(members);
    });
  }, test.limit.quick);
}
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
