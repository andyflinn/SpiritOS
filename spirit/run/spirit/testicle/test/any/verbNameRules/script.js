'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  const WORD = SPIRIT.requireScript('spirit/type/string/word/script.js');
  const requestOf = function (rel) {
    if (!/\.json$/.test(rel) || /(^|\/)(test|state)\//.test(rel) || VENDORED.holds(rel)) return null;
    let v = null;
    try { v = JSON.parse(fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8')); } catch (e) { return null; }
    return v && typeof v === 'object' && v.request && typeof v.request === 'object' && !Array.isArray(v.request) ? v.request : null;
  };
  const files = function () {
    if (asked) return requestOf(asked) ? [asked] : [];
    const out = [];
    (function walk(dir) {
      let names = [];
      try { names = fs.readdirSync(path.join(RUN, ...(dir ? dir.split('/') : [])), { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const rel = dir ? dir + '/' + d.name : d.name;
        if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.' && d.name !== 'lab') walk(rel); }
        else if (/\.json$/.test(d.name) && requestOf(rel)) out.push(rel);
      });
    }('spirit'));
    return out.length ? out.sort() : null;
  };
  const named = function (rel) {
    const base = rel.split('/').pop().replace(/\.json$/, '');
    return base.split('.').every(function (step) { try { return WORD.isValid(step) === true; } catch (e) { return false; } });
  };
  const ownerRoute = function (rel) {
    const request = requestOf(rel);
    if (!request) return true;
    return !(typeof request.owner === 'string' && request.owner.replace(/\?$/, '') === 'spirit/type/string/word/script.js');
  };
  test.over('every verb file is named by a route: each step of its name, split at the dots, is a word, a to z', 0.5, files, named, test.limit.quick);
  test.over('no verb file types its owner argument as a word: an owner is a route', 0.5, files, ownerRoute, test.limit.quick);
  if (!asked) {
    const retired = ['spirit/type/string/', 'verb', 'Name'].join('');
    test.run('the verb name type is gone, its folder and every tracked file naming its path', 0.5, function () {
      if (fs.existsSync(path.join(RUN, ...retired.split('/')))) return false;
      let hits = '';
      try { hits = require('child_process').execFileSync('git', ['grep', '-l', '-I', '-F', retired], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { hits = String((e && e.stdout) || ''); }
      return hits.split('\n').filter(Boolean).length === 0;
    }, test.limit.quick);
  }
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
