'use strict';
// spirit/run/spirit/testicle/test/any/typeRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.27, step 2a; box v5, Andy's Go: "spirit/testicle/ is the faceless test system",
// the general rules become modules, one rule set one module). Its checks are the part typeRules(ARGS) of
// the old -general runner of spirit/test/, moved here unchanged in what they check and in their titles; its runner now,
// which loads this module and calls it, is spirit/testicle/run/none/script.js (goal/G49.27, step 3). Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }:
//   appliesTo(scriptPath)      whether a path handed may be one this module judges (the runner asks it before checks)
//   resource                   'none' | 'node' | 'browser' | 'relay': what its checks stand on
//   own                        true when its checks change their node, which then is one of its own
//   forbids                    the names its checks look for, which the name rules skip in its own files (Andy: "All, cw's way")
//   checks(scriptPath, tools)  says its tests, each a test.run with its title; scriptPath '' judges every script it
//                              applies to. tools: { test, run, spirit, node, forbids }, the reporter, the run root judged, its
//                              spirit object, the run's one shared scratch node ({ node }) and every module's forbids by folder.
const SPIRIT = require('../../../../script.js');

// A TYPE FILE IS UNDER spirit/type/, OR UNDER AN APP'S OWN type/ (goal/G49.30; Andy: "non intrinsic app ... must keep their own types in
// <app>/type/", "the new rules implicitly widen where types may (must) live, and the tests must adapt accordingly").
// Andy: "i think of an app as a subset of spirit ... every node in the file tree will be, in the abstract, a subset of" spirit: a type
// folder may stand under any folder of spirit/, as the core takes it.
function isTypeTree(rel) { return /^spirit\/([^/]+\/)*type\//.test(rel) && !/(^|\/)test\//.test(rel); }
function appliesTo(scriptPath) {
  // Given no path, every one.
  return !scriptPath || isTypeTree(String(scriptPath).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, ''));
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
// A MODULE'S OWN FORBIDDEN NAMES ARE NOT ITS FAULT (goal/G49.27; Andy: "All, cw's way"): a rule module names what it forbids,
// in its titles, its patterns and its comments. A name rule skips exactly the names a module hands out as forbids, and only
// in that module's own files (its script.js and its test/): each such name is blanked, its length kept, before the file is
// read; every other name in those files, and every other file, is judged as any product file. tools.forbids maps each
// module's folder (spirit/testicle/test/<rule>) to its forbids; the runner hands it.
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
  // The loader of the run judged (the runner hands its spirit object).
  const LOADER = tools.spirit;
  const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
  if (asked && !isTypeTree(asked)) return;
  const TYPE = path.join(RUN, 'spirit', 'type');
  // Every type file: a script.js under spirit/type/, at any depth, its test folders left out.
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
// And every other type/ folder of spirit/, at any depth (goal/G49.30), its test folders left out.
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
  // A type by its run-root path, through the one loader (goal/G49.9).
  const load = function (rel) { try { return LOADER.requireScript(rel); } catch (e) { return null; } };
  const throws = function (T, v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
  const nameOf = function (rel) { return rel.split('/').slice(-2)[0]; };
  // EACH A CHECK OVER THE TYPE FILES (goal/G49.27, testReport's test.over; Andy: "why cannot a "whole-tree-red" set a testicle
  // row for the failing script and itself as the suite?"): a red row under each type file that breaks the rule, the one asked
  // when asked one; none to judge is no list, a red under the runner, as before. A type that does not load breaks every rule.
  const targets = function () { return TARGETS.length > 0 ? TARGETS : null; };
  const eachType = function (fn) { return function (rel) { const T = load(rel); return !!T && fn(T) === true; }; };

  test.over('every type file, under spirit/type/ or any folder\'s own type/, is an object holding defaultValue, isValid and ruleDescription', 0.4, targets, eachType(function (T) { return typeof T === 'object' && typeof T.defaultValue === 'function' && typeof T.isValid === 'function' && typeof T.ruleDescription === 'function'; }), test.limit.quick);
  test.over('for every type file, isValid answers true for its own defaultValue()', 0.4, targets, eachType(function (T) { try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; } }), test.limit.quick);
  test.over('for every type file, isValid throws an error for null and for undefined', 0.4, targets, eachType(function (T) { return throws(T, null) && throws(T, undefined); }), test.limit.quick);
  // A TYPE'S FACE IS AN ELEMENT THAT EXISTS (goal/G49.58, step 5; Andy, 2026-12-08 13:41: "optional on any type", "test assert that any element script
  // specified actually exists?"): a type may name the element that draws a value of it, face, the path of an element script; one that names none
  // keeps the rule, one that names a path with no file there is red.
  test.over('for every type file that names a face, the face is an element script that exists', 0.4, targets, eachType(function (T) {
    if (T.face === undefined) return true;
    return typeof T.face === 'string' && /^spirit\/([A-Za-z][A-Za-z0-9]*\/)+script\.js$/.test(T.face) && at(T.face);
  }), test.limit.quick);
  // Box v23 (goal/G48.4): "the third filed is ruleDesription(), it returns a short description if what the isValid() checks."
  const D = load('spirit/type/string/description/script.js');
  test.over('for every type file, ruleDescription() answers a short description of what isValid checks: a description of 1 to 128 bytes', 0.4, function () {
    return D ? targets() : null;
  }, eachType(function (T) {
    if (typeof T.ruleDescription !== 'function') return false;
    let d = null;
    try { d = T.ruleDescription(); } catch (e) { return false; }
    try { return typeof d === 'string' && D.isValid(d) === true; } catch (e) { return false; }
  }), test.limit.quick);

  // A <type>Select, EVERY ONE (goal/G48.4; Andy: "every <type>Select.js requires its <type>.js and takes \"\" plus whatever
  // <type>.js"): spirit/type/.../<type>Select/script.js, its sibling spirit/type/.../<type>/script.js beside it.
  const SELECTS = TARGETS.filter(function (rel) { return /Select$/.test(nameOf(rel)); });
  // Its folder's name less the end, the rest of its path as it is: .../<type>Select/script.js -> .../<type>/script.js.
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
    // Q22 (Andy: "get rid of spirit.type.string.line", "description, 128 bytes for a search string is plenty").
    test.run('the search and file filters are selects: spirit/type/string/descriptionSelect/script.js and fileSelect/script.js are there', 0.4, function () {
      return (at('spirit/type/string/descriptionSelect/script.js') && at('spirit/type/string/fileSelect/script.js')) || false;
    }, test.limit.quick);
    // Asked by its old name and its new one, so a gone type is never found only by the name nobody uses any more.
    test.run('spirit/type/string/line.js and lineSelect.js are gone', 0.4, function () {
      return !(at('spirit/type/string/line.js') || at('spirit/type/string/line/script.js') || at('spirit/type/string/lineSelect.js') || at('spirit/type/string/lineSelect/script.js')) || false;
    }, test.limit.quick);
    test.over('no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect', 0.4, function () {
      const files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (f) { return /^spirit\/.+\.(js|json)$/.test(f) && !/(^|\/)test\//.test(f); });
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

  // A <type>New, EVERY ONE (goal/G48.4, Q12; Andy: "similar to <type>Select.js <type>New.js expands to allowable values.").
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

// The names its checks look for (goal/G49.27, Andy: "All, cw's way"): the name rules skip exactly these, in this module's own files.
const FORBIDS_NAMES = ['spirit.type.string.line'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
