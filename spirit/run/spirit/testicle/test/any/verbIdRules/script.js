'use strict';
// spirit/run/spirit/testicle/test/any/verbIdRules/script.js
// A RULE MODULE OF THE GENERAL TEST: NO VERB FILE DECLARES AN ID AS A 32-BYTE WORD (goal/G49.58, step 5; Andy, 2026-12-08 21:13, 21:16: "AN APP ID IS A
// MOTHERFUCKING SPIRIT-PATH", "app id is a fucking spirit path - branch id is fucking spirit path - a type is a fucking spirit path ... box it, assert it").
// The box (5c): an app id, a branch id and a type are spirit paths; a verb file never declares one as a word; a general test asserts it; whatever declares
// one as a word is fixed. Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// WHAT IT JUDGES. A verb file is a .json file outside any test, state or vendored folder whose "request" names its arguments, each a type path (a trailing ?
// makes it optional). An argument NAMED app, branch or path is an id, and its type must not be spirit/type/string/word/script.js. A word named anything else
// (type, name, owner, command) is not judged. Given a file, that file; given none, every verb file of the tree.
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every file: the one handed, or given none every verb file of the tree.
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
  // A verb file: a .json outside any test folder and outside the vendored libraries, whose request names its arguments.
  const requestOf = function (rel) {
    if (!/\.json$/.test(rel) || /(^|\/)(test|state)\//.test(rel) || VENDORED.holds(rel)) return null;
    let v = null;
    try { v = JSON.parse(fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8')); } catch (e) { return null; }
    return v && typeof v === 'object' && v.request && typeof v.request === 'object' && !Array.isArray(v.request) ? v.request : null;
  };
  // Whether a verb file declares an id as a word.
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
