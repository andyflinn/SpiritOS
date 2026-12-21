'use strict';
const SPIRIT = spirit;

function appliesTo(scriptPath) {
  return true;
}

const codeOf = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf;
const TITLES = { quotes: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles, out: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').titlesOut };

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
const fs = tools.fs || require('fs');
const path = require('path');
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
function gitIn(cwd, args) { return spirit.requireScript('spirit/job/run/script.js').output({ command: 'git', args: args, cwd: cwd }).split('\n').filter(Boolean); }
function grepped(cwd, args) { try { return new Set(gitIn(cwd, ['grep', '-l', '-I'].concat(args))); } catch (e) { return new Set(); } }
const OLD_NODE_MODULES = /spirit\/run\/node_modules/;
const NODE_MODULES_ON_PURPOSE = /^spirit\/run\/spirit\/(job\/engine|fs\/server)\/test\/script\.(js|md|json)$/;
function codeLinesMatching(rel, re, bare) {
  if (!/\.(js|html)$/.test(rel)) return [];
  let src = '';
  try { src = unforbidden(rel, readSource(rel)); } catch (e) { return []; }
  const hits = [];
  const lines = bare ? src.split('\n').map(function (l) {
    return l.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\\n]|\\.)*`/g, "''").replace(/\/\/.*$/, '').replace(/(^|[=(,:\[!&|?{};]\s*|\breturn\s+)\/(?:[^\/\\\n]|\\.)+\/[gimsuy]*/g, '$1RE').replace(/^\s*\*.*$/, '');
  }) : codeOf(src, false).split('\n');
  lines.forEach(function (line, i) { if (re.test(line)) hits.push(i + 1); });
  return hits;
}
const OWN_NODE_MODULES_SKIP = /['"]node_modules['"]/;
function elementRuleFiles() {
  return gitIn(RUN, ['ls-files']).filter(function (f) {
    return /^spirit\//.test(f) && /\.(js|html|md|css|txt|json)$/.test(f) && !isVendored(f) && fs.existsSync(path.join(RUN, f));
  });
}
function unquoted(rel, src) {
  const blank = function (q) { return q.replace(/[^\n]/g, ' '); };
  if (!/\.(js|html)$/.test(rel)) return /\.(md|txt)$/.test(rel) ? src.replace(/"[^"]*"/g, blank) : src;
  const code = codeOf(src, false);
  let comments = '';
  for (let i = 0; i < src.length; i++) comments += (code[i] === src[i] || src[i] === '\n') ? (src[i] === '\n' ? '\n' : ' ') : src[i];
  const blocks = [];
  comments.split('\n').forEach(function (line, i, all) {
    if (i > 0 && /\S/.test(line) && /\S/.test(all[i - 1])) blocks[blocks.length - 1] += '\n' + line;
    else blocks.push(line);
  });
  const said = blocks.map(function (block) { return block.replace(/"[^"]*"/g, blank); }).join('\n');
  let out = '';
  for (let i = 0; i < src.length; i++) out += said[i] !== ' ' && said[i] !== '\n' ? said[i] : code[i];
  return out;
}
function linesMatching(rel, re) {
  let src = '';
  try { src = unforbidden(rel, readSource(rel)); } catch (e) { return []; }
  const hits = [];
  unquoted(rel, src).split('\n').forEach(function (line, i) { if (re.test(line)) hits.push(i + 1); });
  return hits;
}
function every() {
  const E = {};
  let ELEMENT_FILES = null;
  Object.defineProperty(E, 'elementFiles', { get: function () { if (ELEMENT_FILES === null) { try { ELEMENT_FILES = elementRuleFiles(); } catch (e) { ELEMENT_FILES = undefined; } } return ELEMENT_FILES; } });
  const asRun = function (f) { return f.indexOf('spirit/run/') === 0 ? f.slice('spirit/run/'.length) : f; };
  const inRepo = {};
  test.over('no tracked file of the repository names spirit/run/node_modules', 0.4, function () {
    const gone = new Set(gitIn(REPO, ['ls-files', '-d']));
    return gitIn(REPO, ['ls-files']).filter(function (f) { return !NODE_MODULES_ON_PURPOSE.test(f) && !/^platform\/[^/]+\/testState\.(json|md)$/.test(f) && !/\.(png|jpe?g|gif|ico|woff2?|ttf|zip|db)$/i.test(f) && !gone.has(f); })
      .map(function (f) { inRepo[asRun(f)] = f; return asRun(f); });
  }, function (f) {
    if (!E.namedInRepo) E.namedInRepo = grepped(REPO, ['-F', 'spirit/run/node_modules']);
    if (!E.namedInRepo.has(inRepo[f])) return true;
    const text = fs.readFileSync(path.join(REPO, inRepo[f]), 'utf8');
    return !OLD_NODE_MODULES.test(unforbidden(inRepo[f], TITLES.quotes(inRepo[f]) ? TITLES.out(text) : text));
  }, test.limit.quick);
  test.run('.gitignore holds no exception for spirit/run/node_modules', 0.4, function () {
    return !/run\/node_modules/.test(fs.readFileSync(path.join(REPO, '.gitignore'), 'utf8')) || false;
  }, test.limit.quick);
  test.over('no code skips node_modules by its own name: every walker reads spirit/path\'s VENDORED_FOLDERS', 0.4, function () {
    const all = E.elementFiles;
    return all && all.length > 100 ? all : null;
  }, function (f) {
    if (!E.skipping) E.skipping = grepped(RUN, ['-E', '[\'"]node_modules[\'"]']);
    return !E.skipping.has(f) || !codeLinesMatching(f, OWN_NODE_MODULES_SKIP).length;
  }, test.limit.quick);
}

function oneFile() {
    if (!NODE_MODULES_ON_PURPOSE.test('spirit/run/' + rel)) test.run('it names no spirit/run/node_modules', 0.4, function () {
      const hits = linesMatching(rel, OLD_NODE_MODULES);
      return !hits.length || false;
    }, test.limit.quick);
  if (/\.(js|html)$/.test(rel)) {
      test.run('its code skips no node_modules by its own name', 0.4, function () {
        const hits = codeLinesMatching(rel, OWN_NODE_MODULES_SKIP);
        return !hits.length || false;
      }, test.limit.quick);
  }
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = ['spirit/run/node_modules'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
