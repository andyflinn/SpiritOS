'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const MODULE = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js');
const codeOf = MODULE.codeOf;

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
function moduleRules(full) { return MODULE.moduleRulesAt(RUN, full); }
const NODE_NEVER_LOADED = ['spirit/server/script.js', 'spirit/server/relay/script.js'];
const TEMP_DOOR = ['spirit/tempFolder/script.js', 'spirit/tempFolder/test/script.js', 'spirit/testicle/headLessChrome/test/script.js'];
const NG_LAB = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const NODE_GLOBALS_PROBE = 'const path = require("path"); const fs = require("fs"); const g0 = Object.getOwnPropertyNames(globalThis), p0 = Object.getOwnPropertyNames(process); let err = "";' +
  'process.on("exit", function () { try { fs.writeSync(1, "\\n@@" + JSON.stringify({ err: err, g: Object.getOwnPropertyNames(globalThis).filter(function (k) { return g0.indexOf(k) === -1; }),' +
  ' p: Object.getOwnPropertyNames(process).filter(function (k) { return p0.indexOf(k) === -1; }) }) + "\\n"); } catch (e) { /* gone */ } });' +
  'try { const s = require(path.join(process.cwd(), "spirit", "script.js")); s.requireScript(process.argv[1]); } catch (e) { err = String(e && e.message || e); }' +
  'process.exit(0);';
async function nodeGlobalsOf(rel, full) {
  const n = await NG_LAB.scratchNode({ shared: true, start: false });
  try { return nodeGlobalsIn((n && n.run) || '', rel, full); } finally { if (n && !n.shared) { try { NG_LAB.freeTree(n); } catch (e) {  } } }
}
function nodeGlobalsIn(run, rel, full) {
  const NG = { run: run };
  if (!NG.run) return null;
  const there = path.join(NG.run, rel);
  try {
    const mine = fs.readFileSync(full);
    let had = null; try { had = fs.readFileSync(there); } catch (e) { had = null; }
    if (!had || !had.equals(mine)) { fs.mkdirSync(path.dirname(there), { recursive: true }); fs.writeFileSync(there, mine); }
  } catch (e) { return null; }
  const ran = require('child_process').spawnSync(process.execPath, ['-e', NODE_GLOBALS_PROBE, rel], { cwd: NG.run, encoding: 'utf8', timeout: 20000, windowsHide: true });
  const m = /\n@@(.*)\n/.exec(String(ran.stdout || ''));
  let r = null; try { r = m ? JSON.parse(m[1]) : null; } catch (e) { r = null; }
  if (!r) return null;
  let src = '';
  try { src = fs.readFileSync(full, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); } catch (e) { src = ''; }
  const esc = function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  const assigns = function (on, n) {
    const e = esc(n);
    return new RegExp('(^|[^.\\w$])(' + on + ')\\s*(\\.\\s*' + e + '(?![\\w$])|\\[\\s*[\'"]' + e + '[\'"]\\s*\\])\\s*=(?!=)').test(src) ||
      new RegExp('defineProperty\\s*\\(\\s*(' + on + ')\\s*,\\s*[\'"]' + e + '[\'"]').test(src);
  };
  const leaks = (r.g || []).filter(function (n) { return n !== 'spirit' && assigns('global|globalThis', n); }).map(function (n) { return 'globalThis.' + n; })
    .concat((r.p || []).filter(function (n) { return assigns('process', n); }).map(function (n) { return 'process.' + n; }));
  return { err: r.err, leaks: leaks };
}

function oneFile() {
  const mr = moduleRules(full);
  if (!mr.page && /^spirit\/.+\.js$/.test(rel) && !underTest(rel) && NODE_NEVER_LOADED.indexOf(rel) === -1 && !VENDORED_FOLDERS.holds(rel)) {
    test.run('loaded in a node, it adds nothing to the global object or to process but spirit', 0.7, async function () {
      const g = await nodeGlobalsOf(rel, full);
      return !!g && Array.isArray(g.leaks) && !g.leaks.length || false;
    }, test.limit.slow, { why: 'it loads the script in a node of its own' });
  }
  if (/^spirit\/.+\.js$/.test(rel) && !VENDORED_FOLDERS.holds(rel) && TEMP_DOOR.indexOf(rel) === -1) {
    test.run('it builds no temp path of its own: its temp folder comes from spirit/tempFolder/script.js', 0.4, function () {
      let src = '';
      try { src = codeOf(fs.readFileSync(full, 'utf8'), true); } catch (e) { return false; }
      return !/\btmpdir\s*\(/.test(src) || false;
    }, test.limit.quick);
  }
}

if (arg && full) oneFile();
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
