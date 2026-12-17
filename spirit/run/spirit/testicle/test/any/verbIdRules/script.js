'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const WORD = 'spirit/type/string/word/script.js';
const IDS = ['app', 'branch', 'path'];

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  const requestOf = function (rel) {
    if (!/\.json$/.test(rel) || /(^|\/)(test|state)\//.test(rel) || VENDORED.holds(rel)) return null;
    let v = null;
    try { v = JSON.parse(fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8')); } catch (e) { return null; }
    return v && typeof v === 'object' && !Array.isArray(v) ? SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').fieldsOf(RUN, v.request) : null;
  };
  const ok = function (rel) {
    const request = requestOf(rel);
    if (!request) return true;
    return !IDS.some(function (name) { return typeof request[name] === 'string' && request[name].replace(/\?$/, '') === WORD; });
  };
  const files = function () {
    if (asked) return [asked];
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
  test.over('no verb file declares an app id, a branch id or an api path as a 32-byte word', 0.5, files, ok, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
