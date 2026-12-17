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
  const HEX = 'spirit/type/string/hex/script.js';
  const isHash = function (name) { return /hash/i.test(String(name)); };
  const typedHex = function (t) { return typeof t === 'string' && t.replace(/\?$/, '') === HEX; };
  const walk = function (accept) {
    const out = [];
    (function down(dir) {
      let names = [];
      try { names = fs.readdirSync(path.join(RUN, ...dir.split('/')), { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const rel = dir + '/' + d.name;
        if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.' && !VENDORED.holds(rel)) down(rel); }
        else if (accept(rel)) out.push(rel);
      });
    }('spirit'));
    return out.sort();
  };
  const verbFields = function (rel) {
    if (/(^|\/)(test|state)\//.test(rel) || VENDORED.holds(rel)) return null;
    let v = null;
    try { v = JSON.parse(fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8')); } catch (e) { return null; }
    if (!v || typeof v !== 'object') return null;
    const found = [];
    ['request', 'reply'].forEach(function (side) {
      const o = typeof v[side] === 'string' ? membersOf(v[side].replace(/\?$/, '')) : v[side];
      if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(function (k) { if (isHash(k)) found.push(o[k]); });
    });
    return found.length ? found : null;
  };
  const membersOf = function (rel) {
    if (!/^spirit\/[\w/.-]+\/script\.js$/.test(rel)) return null;
    let m = null;
    try { delete require.cache[require.resolve(path.join(RUN, ...rel.split('/')))]; m = require(path.join(RUN, ...rel.split('/'))); } catch (e) { return null; }
    const o = m && m.members;
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  };
  const memberFields = function (rel) {
    const o = membersOf(rel);
    if (!o) return null;
    const found = [];
    Object.keys(o).forEach(function (k) { if (isHash(k)) found.push(o[k]); });
    return found.length ? found : null;
  };
  const verbFiles = function () {
    if (asked) return verbFields(asked) ? [asked] : [];
    const out = walk(function (rel) { return /\.json$/.test(rel) && !!verbFields(rel); });
    return out.length ? out : null;
  };
  const typeFiles = function () {
    const under = function (rel) { return /(^|\/)type\//.test(rel) && /\/script\.js$/.test(rel); };
    if (asked) return under(asked) && memberFields(asked) ? [asked] : [];
    const out = walk(function (rel) { return under(rel) && !!memberFields(rel); });
    return out.length ? out : null;
  };
  test.over('every hash field of a verb file, request or reply, is typed spirit.type.string.hex', 0.5, verbFiles, function (rel) { return (verbFields(rel) || []).every(typedHex); }, test.limit.quick);
  test.over('every hash member of a type is typed spirit.type.string.hex', 0.5, typeFiles, function (rel) { return (memberFields(rel) || []).every(typedHex); }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
