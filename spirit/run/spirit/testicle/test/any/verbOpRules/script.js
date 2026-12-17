'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

function appliesTo(scriptPath) { return true; }

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

  function requestOf(rel) {
    let held = null;
    try { held = JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return null; }
    return held && typeof held === 'object' ? SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').fieldsOf(RUN, held.request) : null;
  }
  const takesOp = function (rel) { const r = requestOf(rel); return !!r && Object.prototype.hasOwnProperty.call(r, 'op'); };
  function branches() {
    const out = new Map();
    tools.files().all.forEach(function (f) {
      if (!/^spirit\/.*\.json$/.test(f) || underTest(f) || VENDORED_FOLDERS.holds(f)) return;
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
    test.over('no verb takes an op: each action is a verb of its own, with its own verb file', 0.4, function () {
      return all().size ? Array.from(all().keys()) : null;
    }, function (script) { return !all().get(script).some(takesOp); }, test.limit.quick);
    return;
  }
  let mine = [];
  if (/\.json$/.test(rel)) { if (requestOf(rel)) mine = [rel]; }
  else if (/(^|\/)script\.js$/.test(rel) && !underTest(rel)) mine = branches().get(rel) || [];
  if (mine.length) test.run('none of its verbs takes an op: each action is a verb of its own', 0.4, function () { return !mine.some(takesOp); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
