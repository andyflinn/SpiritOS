'use strict';
const SPIRIT = require('../../../../script.js');

const COMMON = 'spirit/element/oneShotJobElement/script.js';

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8'); } catch (e) { return null; } };
  const json = function (rel) { const t = read(rel); if (t === null) return null; try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
  const appOf = function (rel) {
    let dir = rel.slice(0, rel.lastIndexOf('/'));
    while (dir.indexOf('spirit/app/') === 0) {
      if (fs.existsSync(path.join(RUN, ...dir.split('/'), 'manifest.json'))) return dir;
      if (dir.lastIndexOf('/') < 0) break;
      dir = dir.slice(0, dir.lastIndexOf('/'));
    }
    return '';
  };
  const allApps = function () {
    const out = [];
    (function walk(dir) {
      let names = [];
      try { names = fs.readdirSync(path.join(RUN, ...dir.split('/')), { withFileTypes: true }); } catch (e) { return; }
      if (names.some(function (d) { return d.isFile() && d.name === 'manifest.json'; })) out.push(dir);
      names.forEach(function (d) { if (d.isDirectory() && d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.') walk(dir + '/' + d.name); });
    }('spirit/app'));
    return out.sort();
  };
  const asks = function (dir) { const r = json(dir + '/run.json'); const f = r && typeof r === 'object' ? SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').fieldsOf(RUN, r.request) : null; return !!(f && Object.keys(f).length > 0); };
  const says = function (dir) { const m = json(dir + '/manifest.json'); return !!m && m.runArguments === true; };
  const SAYS_OK = function (dir) { return says(dir) === asks(dir); };
  const OWN = /createElement\(\s*['"](button|input|textarea|select|form)['"]\s*\)|<\s*(button|input|textarea|select|form)\b/i;
  const REQUIRES = new RegExp('requireScript\\(\\s*[\'"]' + COMMON.replace(/[./]/g, '\\$&') + '[\'"]\\s*\\)');
  const ELEMENT_OK = function (dir) {
    if (!says(dir)) return true;
    const t = read(dir + '/element/script.js');
    if (t === null) return false;
    const code = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
    return REQUIRES.test(code) && /\.create\(/.test(code) && !OWN.test(code);
  };
  const files = function () { if (asked) return [asked]; const l = allApps().map(function (d) { return d + '/script.js'; }); return l.length ? l : null; };
  const of = function (ok) { return function (rel) { const dir = appOf(rel); return dir === '' || !fs.existsSync(path.join(RUN, ...dir.split('/'), 'cgi', 'script.js')) ? true : ok(dir); }; };
  test.over('its manifest says runArguments exactly when its run.json asks for arguments', 0.4, files, of(SAYS_OK), test.limit.quick);
  test.over('an app that takes run arguments has an element built on the common part, drawing nothing of its own', 0.4, files, of(ELEMENT_OK), test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
