'use strict';
// spirit/run/spirit/testicle/test/any/codeReadRules/script.js
// A RULE MODULE OF THE GENERAL TEST: NO PRODUCTION CODE READS PRODUCTION CODE (goal/G49.58, step 5; Andy, 2026-12-08 20:28 to 20:35: "ALL, NO FUCKING
// PRODUCTION CODE READS FUCKING PRODUCTION CODE!", "ALL, A PRODUCTION SCRIPT READING A FUCKING PRODUCTION SCRIPT HAS FUCKING BEEN FORBIDDEN FOREVER FUCKING
// ASSERT IT!!!!! INCLUDING FIXING ANYTHING THAT DOES IT.", "ALL, EXCEPTION moveScript"). The box: "no production code reads production code (never opens a
// production .js file as text to search or parse it; loading and serving stay). Forbidden forever: the test asserts it, whatever does it is fixed.
// Exception: spirit/devtool/moveScript." Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// WHAT IT JUDGES. Given a script, that script; given none, every production script the repository tracks, one row under each that reads production code.
// A production script is a .js file outside any test folder and outside the vendored libraries. It reads code when its code, comments left out, opens a .js
// file as text (readFileSync, readFile, createReadStream, openSync, or the page's loadFile) whose file is named as a .js file: by a literal, by its parts
// ('cgi', 'script.js'), by a variable it set to one, or as an app's cgi, element, server, script or client file. Loading (require, requireScript) and
// serving are not reading it as text; a json, markdown or data file read is not code.
const SPIRIT = require('../../../../script.js');

// The one exception: the tool that moves a script reads it to rewrite the references to it.
const EXCEPTION = 'spirit/devtool/moveScript/';
const READS = /\b(?:readFileSync|readFile|createReadStream|openSync|loadFile)\s*\(/g;
// An app's own script files, named as the app parts: p.cgi, parts.face, app.server ...
const APP_PART = /\.\s*(?:cgi|face|server|script|client|element)\b/;

function appliesTo(scriptPath) {
  // Every script: the one handed, or given none every production script the repository tracks.
  return true;
}

// The code of a script with its comments left out (a comment that names a read is not a read).
function codeOf(text) {
  return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}
// The text of the first argument of the call whose open parenthesis ends at index i: up to the first comma or close at depth 0.
function firstArgument(code, i) {
  let depth = 0;
  let quote = '';
  let j = i;
  for (; j < code.length; j += 1) {
    const ch = code[j];
    if (quote) { if (ch === '\\') j += 1; else if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') { if (depth === 0) break; depth -= 1; }
    else if (ch === ',' && depth === 0) break;
  }
  return code.slice(i, j);
}
// Whether a script's code opens a .js file as text.
function readsCode(text) {
  const code = codeOf(text);
  let m;
  READS.lastIndex = 0;
  while ((m = READS.exec(code))) {
    const arg = firstArgument(code, READS.lastIndex);
    if (/\.js\s*['"`]/.test(arg)) return true;
    // the file is a variable the script set to a .js file
    const name = /^\s*([A-Za-z_$][\w$]*)\s*$/.exec(arg);
    if (name && new RegExp('\\b' + name[1].replace(/\$/g, '\\$') + '\\s*=\\s*[\'"`][^\'"`]*\\.js[\'"`]').test(code)) return true;
    // the page's loadFile of an app's own script file
    if (/loadFile\s*\($/.test(code.slice(0, READS.lastIndex)) && APP_PART.test(arg)) return true;
    // the file named by the parts of a path: join(app, 'cgi', 'script.js') is in the arguments after the first
    const rest = code.slice(READS.lastIndex, READS.lastIndex + 400);
    const whole = firstArgument(code, READS.lastIndex);
    if (/\.js['"`]/.test(whole)) return true;
    if (/\bjoin\s*\(/.test(whole) && /\.js['"`]/.test(rest.slice(0, whole.length + 1))) return true;
  }
  return false;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  // A production script: a .js file outside any test folder, outside the vendored libraries, and not the exception.
  const production = function (rel) {
    return /\.js$/.test(rel) && !/(^|\/)test\//.test(rel) && !VENDORED.holds(rel) && rel.indexOf(EXCEPTION) !== 0;
  };
  const reads = function (rel) {
    let text = '';
    try { text = fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8'); } catch (e) { return false; }
    return readsCode(text);
  };
  // THE WHOLE TREE: every production script the repository tracks, from git run in the run folder, so each path is the run's own; or the one handed.
  const scripts = function () {
    if (asked) return [asked];
    let out = '';
    try { out = require('child_process').execFileSync('git', ['ls-files', '--', '*.js'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 28 }); } catch (e) { return null; }
    const list = out.split(String.fromCharCode(10)).filter(Boolean).filter(production);
    return list.length ? list : null;
  };
  test.over('no production code reads production code', 0.5, scripts, function (rel) { return !production(rel) || !reads(rel); }, test.limit.slow, { why: 'it reads every production script the repository tracks' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, readsCode: readsCode };
