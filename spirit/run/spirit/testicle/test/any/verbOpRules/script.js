'use strict';
// spirit/run/spirit/testicle/test/any/verbOpRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.49): NO VERB TAKES AN OP. A new action is a verb of its own, its arguments and
// answer in its own verb file, never one more value of an op on a verb that multiplexes (Andy: "multiplexing is shit compared
// to the table shapes in bundle etc... just because we didn't fix the fucked up ones yet, doesn't mean you have to ADD MORE
// FUCKED UP MULTIPLEXERS....", "WSL, ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO MOTHERFUCKING FIX THEM ALL....."). The
// verbs that still do are red under their branch's script until each is taken apart.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. What a rule module hands out is said by
// spirit/testicle/test/any/typeRules/script.js.
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

// Every path: given no file, the tree; given a file, that file.
function appliesTo(scriptPath) { return true; }

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

  // The request of a verb file, a json holding a request object; null for any other file.
  function requestOf(rel) {
    let held = null;
    try { held = JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return null; }
    const r = held && held.request;
    return r && typeof r === 'object' && !Array.isArray(r) ? r : null;
  }
  const takesOp = function (rel) { const r = requestOf(rel); return !!r && Object.prototype.hasOwnProperty.call(r, 'op'); };
  // GET AND SET IN ONE VERB (Andy, 2026-12-07: "do the tests identify those remaining cases? if no, fix the test"): a request
  // that is wholly optional, every field of it a type ending in ?, an object of such fields counting as one, whose reply holds
  // a field the request names, reads when none is given and sets when one is, so it is a multiplexer as an op is, without the
  // name. preferences and debug are such; each is red under its branch's script until taken apart into a verb to read and one
  // to set.
  function optional(v) {
    if (typeof v === 'string') return /\?$/.test(v);
    return !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(function (k) { return optional(v[k]); });
  }
  const getsAndSets = function (rel) {
    const q = requestOf(rel);
    let held = null;
    try { held = JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return false; }
    const r = held && held.reply;
    if (!q || !r || typeof r !== 'object' || Array.isArray(r)) return false;
    const names = Object.keys(q);
    return names.length > 0 && names.every(function (k) { return optional(q[k]); }) && names.some(function (k) { return Object.prototype.hasOwnProperty.call(r, k); });
  };
  // The verb files of the tree, by the script of the branch each stands beside: what git tracks under spirit/, tests and
  // vendored code left out.
  function branches() {
    const out = new Map();
    require('child_process').execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').forEach(function (f) {
      if (!/^spirit\/.*\.json$/.test(f) || /(^|\/)test\//.test(f) || VENDORED_FOLDERS.holds(f)) return;
      const script = path.posix.dirname(f) + '/script.js';
      if (!requestOf(f) || !fs.existsSync(path.join(RUN, script))) return;
      if (!out.has(script)) out.set(script, []);
      out.get(script).push(f);
    });
    return out;
  }

  const rel = String(scriptPath || '').replace(/^spirit\/run\//, '');
  if (!rel) {
    let held = null;
    const all = function () { if (!held) held = branches(); return held; };
    // A list of none judges nothing, and is red.
    test.over('no verb takes an op: each action is a verb of its own, with its own verb file', 0.4, function () {
      return all().size ? Array.from(all().keys()) : null;
    }, function (script) { return !all().get(script).some(takesOp); }, test.limit.quick);
    test.over('no verb gets and sets in one: a whole-optional request its reply echoes is a read verb and a set verb', 0.4, function () {
      return all().size ? Array.from(all().keys()) : null;
    }, function (script) { return !all().get(script).some(getsAndSets); }, test.limit.quick);
    return;
  }
  // One file: a branch's script, judged by its verb files, or a verb file itself.
  let mine = [];
  if (/\.json$/.test(rel)) { if (requestOf(rel)) mine = [rel]; }
  else if (/(^|\/)script\.js$/.test(rel) && !/(^|\/)test\//.test(rel)) mine = branches().get(rel) || [];
  if (mine.length) test.run('none of its verbs takes an op: each action is a verb of its own', 0.4, function () { return !mine.some(takesOp); }, test.limit.quick);
  if (mine.length) test.run('none of its verbs gets and sets in one: a read verb and a set verb are two', 0.4, function () { return !mine.some(getsAndSets); }, test.limit.quick);
}

// The names its checks look for (goal/G49.27, Andy: "All, cw's way"): none that a name rule would find.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
