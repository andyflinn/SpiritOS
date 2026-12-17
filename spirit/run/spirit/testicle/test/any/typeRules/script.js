'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function isTypeTree(rel) { return /^spirit\/([^/]+\/)*type\//.test(rel) && !underTest(rel); }
function appliesTo(scriptPath) {
  return !scriptPath || isTypeTree(String(scriptPath).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, ''));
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
  const fs = require('fs');
  const path = require('path');
  const RUN = tools.run;
  const LOADER = tools.spirit;
  const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
  if (asked && !isTypeTree(asked)) return;
  const TYPE = path.join(RUN, 'spirit', 'type');
  const walk = function (dir) {
    let out = [];
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
    names.forEach(function (d) {
      if (d.isDirectory()) { if (d.name !== 'test') out = out.concat(walk(path.join(dir, d.name))); }
      else if (d.name === 'script.js') out.push(path.relative(RUN, path.join(dir, d.name)).split(path.sep).join('/'));
    });
    return out;
  };
  const typeDirs = function (dir, rel) {
    let out = [];
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
    names.forEach(function (d) {
      if (!d.isDirectory() || d.name === 'test' || d.name === 'state' || d.name.charAt(0) === '.') return;
      const here = path.join(dir, d.name);
      if (d.name === 'type' && rel !== '') out.push(here); else out = out.concat(typeDirs(here, rel + '/' + d.name));
    });
    return out;
  };
  const ALL = typeDirs(path.join(RUN, 'spirit'), '').filter(function (d) { return d !== TYPE; }).reduce(function (all, dir) { return all.concat(walk(dir)); }, walk(TYPE)).sort();
  const TARGETS = asked ? ALL.filter(function (f) { return f === asked; }) : ALL;
  const at = function (rel) { return fs.existsSync(path.join(RUN, rel)); };
  const load = function (rel) { try { return LOADER.requireScript(rel); } catch (e) { return null; } };
  const throws = function (T, v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
  const nameOf = function (rel) { return rel.split('/').slice(-2)[0]; };
  const targets = function () { return TARGETS.length > 0 ? TARGETS : null; };
  const eachType = function (fn) { return function (rel) { const T = load(rel); return !!T && fn(T) === true; }; };

  const ownerOf = function (rel) {
    const steps = rel.split('/');
    for (let i = steps.length - 1; i > 1; i--) {
      const dir = steps.slice(0, i).join('/');
      if (at(dir + '/manifest.json')) { let m = null; try { m = JSON.parse(fs.readFileSync(path.join(RUN, dir, 'manifest.json'), 'utf8')); } catch (e) { m = null; } return { branch: dir, intrinsic: !!m && m.intrinsic === true }; }
    }
    return { branch: 'spirit', intrinsic: true };
  };
  const branchTypeOwner = function (rel) { const i = rel.indexOf('/type/'); return i > 0 && rel.indexOf('spirit/type/') !== 0 ? ownerOf(rel.slice(0, i) + '/script.js') : null; };
  let usersOf = null;
  const users = function () {
    if (usersOf) return usersOf;
    usersOf = Object.create(null);
    const note = function (type, user) { const k = String(type).replace(/\?$/, ''); (usersOf[k] = usersOf[k] || []).push(user); };
    const scan = function (v, user) { if (typeof v === 'string') { if (/^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js\??$/.test(v)) note(v, user); } else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { scan(v[k], user); }); };
    (function each(dir) {
      let names = [];
      try { names = fs.readdirSync(path.join(RUN, dir), { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const rel = dir + '/' + d.name;
        if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.' && !SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS.holds(rel)) each(rel); return; }
        if (/\.js$/.test(d.name) && !underTest(rel) && rel.indexOf('/type/') === -1) { let text = ''; try { text = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { text = ''; } (text.match(/spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js/g) || []).forEach(function (p) { note(p, ownerOf(rel)); }); return; }
        if (/\.json$/.test(d.name) && d.name !== 'manifest.json') { let v = null; try { v = JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { v = null; } if (v && v.request !== undefined) scan([v.request, v.reply], ownerOf(rel)); }
      });
    }('spirit'));
    ALL.forEach(function (rel) { const T = load(rel); if (T && T.members) scan(T.members, rel.indexOf('spirit/type/') === 0 ? { branch: 'spirit', intrinsic: true } : (branchTypeOwner(rel) || { branch: 'spirit', intrinsic: true })); });
    return usersOf;
  };
  const OWN_TYPES = TARGETS.filter(function (rel) { return !!branchTypeOwner(rel); });
  const TOP_TYPES = TARGETS.filter(function (rel) { return rel.indexOf('spirit/type/') === 0; });
  if (OWN_TYPES.length) test.over('a type under a branch\'s own type/ folder belongs to a branch that is not intrinsic: the types of an intrinsic branch stand under spirit/type/', 0.6, function () { return OWN_TYPES; }, function (rel) { return branchTypeOwner(rel).intrinsic === false; }, test.limit.quick);
  if (TOP_TYPES.length) test.over('a type under spirit/type/ is not used by one non-intrinsic branch alone, in its verb files, its code or its types: such a type stands in that branch\'s own type/ folder', 0.6, function () { return TOP_TYPES; }, function (rel) {
    const u = users()[rel] || [];
    if (!u.length) return true;
    const branches = u.map(function (x) { return x.intrinsic ? '' : x.branch; });
    return !(branches.every(function (b) { return b !== '' && b === branches[0]; }));
  }, test.limit.slow, { why: 'it reads every verb file and every type of the tree' });
  test.over('every type file, under spirit/type/ or any folder\'s own type/, is an object holding defaultValue, isValid and ruleDescription', 0.4, targets, eachType(function (T) { return typeof T === 'object' && typeof T.defaultValue === 'function' && typeof T.isValid === 'function' && typeof T.ruleDescription === 'function'; }), test.limit.quick);
  test.over('for every type file, isValid answers true for its own defaultValue()', 0.4, targets, eachType(function (T) { try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; } }), test.limit.quick);
  test.over('for every type file, isValid throws an error for null and for undefined', 0.4, targets, eachType(function (T) { return throws(T, null) && throws(T, undefined); }), test.limit.quick);
  test.over('for every type file that names a face, the face is an element script that exists', 0.4, targets, eachType(function (T) {
    if (T.face === undefined) return true;
    return typeof T.face === 'string' && /^spirit\/([A-Za-z][A-Za-z0-9]*\/)+script\.js$/.test(T.face) && at(T.face);
  }), test.limit.quick);
  const D = load('spirit/type/string/description/script.js');
  test.over('for every type file, ruleDescription() answers a short description of what isValid checks: a description of 1 to 128 bytes', 0.4, function () {
    return D ? targets() : null;
  }, eachType(function (T) {
    if (typeof T.ruleDescription !== 'function') return false;
    let d = null;
    try { d = T.ruleDescription(); } catch (e) { return false; }
    try { return typeof d === 'string' && D.isValid(d) === true; } catch (e) { return false; }
  }), test.limit.quick);

  const SELECTS = TARGETS.filter(function (rel) { return /Select$/.test(nameOf(rel)); });
  const siblingOf = function (rel, end) { return rel.replace(new RegExp(end + '(/script\\.js)$'), '$1'); };
  const selects = function () { return SELECTS.length > 0 ? SELECTS : null; };
  const eachSelect = function (fn) { return function (rel) { const T = load(rel), B = load(siblingOf(rel, 'Select')); return !!T && !!B && fn(T, B, rel) === true; }; };
  const requiresSibling = function (rel, end) {
    const sib = siblingOf(rel, end);
    let code = '';
    try { code = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return false; }
    return at(sib) && code.indexOf(sib) !== -1 && /(?:require|requireScript)\(/.test(code);
  };
  if (!asked || /Select$/.test(nameOf(asked))) {
    test.run('the search and file filters are selects: spirit/type/string/descriptionSelect/script.js and fileSelect/script.js are there', 0.4, function () {
      return (at('spirit/type/string/descriptionSelect/script.js') && at('spirit/type/string/fileSelect/script.js')) || false;
    }, test.limit.quick);
    test.run('spirit/type/string/line.js and lineSelect.js are gone', 0.4, function () {
      return !(at('spirit/type/string/line.js') || at('spirit/type/string/line/script.js') || at('spirit/type/string/lineSelect.js') || at('spirit/type/string/lineSelect/script.js')) || false;
    }, test.limit.quick);
    test.over('no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect', 0.4, function () {
      const files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (f) { return /^spirit\/.+\.(js|json)$/.test(f) && !underTest(f); });
      return files.length ? files : null;
    }, function (f) { let c = ''; try { c = unforbidden(f, fs.readFileSync(path.join(RUN, f), 'utf8')); } catch (e) { return true; } return !/spirit\.type\.string\.line(Select)?\b/.test(c); }, test.limit.quick);
    test.over('every <type>Select.js has its <type>.js beside it and requires it', 0.4, selects, eachSelect(function (T, B, rel) { return requiresSibling(rel, 'Select'); }), test.limit.quick);
    test.over('every <type>Select.js takes "", and its defaultValue() is ""', 0.4, selects, eachSelect(function (T) { try { return T.isValid('') === true && T.defaultValue() === ''; } catch (e) { return false; } }), test.limit.quick);
    test.over('every <type>Select.js takes what its <type>.js takes, and throws where it throws', 0.4, selects, eachSelect(function (T, B) {
        let ok = false;
        try { ok = B.isValid(B.defaultValue()) === true && T.isValid(B.defaultValue()) === true; } catch (e) { return false; }
        return ok && [5, {}, true].every(function (v) { return throws(B, v) && throws(T, v); });
      }), test.limit.quick);
    test.over('every <type>Select.js has a ruleDescription() of its own, not its <type>.js\'s', 0.4, selects, eachSelect(function (T, B) { try { return typeof T.ruleDescription() === 'string' && T.ruleDescription() !== B.ruleDescription(); } catch (e) { return false; } }), test.limit.quick);
  }

  const NEWS = TARGETS.filter(function (rel) { return /New$/.test(nameOf(rel)); });
  const news = function () { return NEWS.length > 0 ? NEWS : null; };
  const eachNew = function (fn) { return function (rel) { const T = load(rel), B = load(siblingOf(rel, 'New')); return !!T && !!B && fn(T, B, rel) === true; }; };
  if (!asked || /New$/.test(nameOf(asked))) {
    test.run('the key type for adding is a New: spirit/type/string/IDNew/script.js is there', 0.4, function () {
      return at('spirit/type/string/IDNew/script.js') || false;
    }, test.limit.quick);
    test.over('every <type>New.js has its <type>.js beside it and requires it', 0.4, news, eachNew(function (T, B, rel) { return requiresSibling(rel, 'New'); }), test.limit.quick);
    test.over('every <type>New.js takes what its <type>.js takes, and throws for a number, an object and true', 0.4, news, eachNew(function (T, B) {
        let ok = false;
        try { ok = B.isValid(B.defaultValue()) === true && T.isValid(B.defaultValue()) === true; } catch (e) { return false; }
        return ok && [5, {}, true].every(function (v) { return throws(T, v); });
      }), test.limit.quick);
    test.over('every <type>New.js has a ruleDescription() of its own, not its <type>.js\'s', 0.4, news, eachNew(function (T, B) { try { return typeof T.ruleDescription() === 'string' && T.ruleDescription() !== B.ruleDescription(); } catch (e) { return false; } }), test.limit.quick);
  }
}

const FORBIDS_NAMES = ['spirit.type.string.line'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
