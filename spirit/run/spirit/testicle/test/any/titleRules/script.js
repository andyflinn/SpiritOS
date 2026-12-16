'use strict';
const SPIRIT = require('../../../../script.js');
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = tools.run;
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

const TOOLS = ['spirit/testicle/testReport/script.js', 'spirit/testicle/testModule/script.js', 'spirit/testicle/headLessChrome/script.js'];

function blankComments(src) {
  let out = '', i = 0, str = '', regex = false, cls = false, last = '';
  while (i < src.length) {
    const ch = src[i], nx = src[i + 1];
    if (str) {
      out += ch;
      if (ch === '\\') { out += nx || ''; i += 2; continue; }
      if (ch === str) str = '';
      i += 1; continue;
    }
    if (regex) {
      if (ch === '\\') { out += 'xx'; i += 2; continue; }
      if (ch === '[') cls = true; else if (ch === ']') cls = false; else if (ch === '/' && !cls) { regex = false; out += ch; i += 1; continue; }
      out += ch === '\n' ? '\n' : 'x';
      i += 1; continue;
    }
    if (ch === '/' && nx === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i += 1; } continue; }
    if (ch === '/' && nx === '*') { const end = src.indexOf('*/', i + 2); const stop = end === -1 ? src.length : end + 2; out += src.slice(i, stop).replace(/[^\n]/g, ' '); i = stop; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { str = ch; out += ch; i += 1; last = ch; continue; }
    if (ch === '/' && (/[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || last === '' || /\b(return|typeof|case|in|of)$/.test(out.replace(/\s+$/, "").slice(-8)))) { regex = true; cls = false; out += ch; i += 1; last = ch; continue; }
    out += ch;
    if (!/\s/.test(ch)) last = ch;
    i += 1;
  }
  return out;
}
function argsAt(code, open) {
  const args = [];
  let depth = 0, i = open, start = open + 1, str = '', tpl = [];
  for (; i < code.length; i++) {
    const ch = code[i];
    if (str) {
      if (ch === '\\') { i += 1; continue; }
      if (str === '`' && ch === '$' && code[i + 1] === '{') { tpl.push(depth); depth += 1; str = ''; i += 1; continue; }
      if (ch === str) str = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { str = ch; continue; }
    if (ch === '(' || ch === '[' || ch === '{') { depth += 1; continue; }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth -= 1;
      if (ch === '}' && tpl.length && depth === tpl[tpl.length - 1]) { tpl.pop(); str = '`'; continue; }
      if (depth === 0) { args.push(code.slice(start, i).trim()); return args; }
      continue;
    }
    if (ch === ',' && depth === 1) { args.push(code.slice(start, i).trim()); start = i + 1; }
  }
  return args;
}
function plainValue(arg) {
  const a = String(arg || '').trim();
  if (/^'(?:[^'\\\n]|\\.)*'$/.test(a) || /^"(?:[^"\\\n]|\\.)*"$/.test(a)) { try { return JSON.parse('"' + a.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"') + '"'); } catch (e) { return a.slice(1, -1); } }
  if (/^`[^`]*`$/.test(a) && a.indexOf('${') === -1) return a.slice(1, -1);
  return null;
}
function blankStrings(code) {
  let out = '', str = '';
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (str) {
      if (ch === '\\') { out += '  '; i += 1; continue; }
      if (ch === str) { str = ''; out += ch; continue; }
      out += ch === '\n' ? '\n' : ' ';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') str = ch;
    out += ch;
  }
  return out;
}
function namedLimit(arg) { const m = /^test\.limit\.(quick|slow|long)$/.exec(String(arg || '').trim()); return m ? m[1] : null; }
function plainNumber(arg) { const a = String(arg || '').trim(); return /^\d+(\.\d+)?$|^\.\d+$/.test(a) ? Number(a) : null; }
const PAGE_LOADS = /Page\.navigate|Page\.reload|chromePage\(|pageSpirit\(|startPage\(|readyPromise/;
const DRIVES_CHROME = /\.evaluate\(|\.send\(|chromePage\(/;
function loadsPage(body) { const b = String(body || ''); return PAGE_LOADS.test(b) && DRIVES_CHROME.test(b); }
function testsOf(src) {
  const code = blankComments(src);
  const bare = blankStrings(code);
  const out = [];
  const re = /\btest\.(run|over)\s*\(/g;
  let m;
  while ((m = re.exec(bare))) {
    const at = m.index + m[0].length - 1;
    const args = argsAt(code, at);
    if (args[0] === undefined) continue;
    out.push({ line: code.slice(0, at).split('\n').length, text: args[0].slice(0, 120), value: plainValue(args[0]), severity: plainNumber(args[1]), limit: namedLimit(args[m[1] === 'over' ? 4 : 3]), loadsPage: m[1] === 'run' && loadsPage(args[2]) });
  }
  return out;
}
function oldCallsOf(src) {
  const bare = blankStrings(blankComments(src));
  const out = [];
  const re = /\bfunction\s+ok\s*\(|\btest\.(check|fail|reportSuccessFailureCount)\s*\(/g;
  let m;
  while ((m = re.exec(bare))) out.push({ line: bare.slice(0, m.index).split('\n').length, text: m[0].replace(/\s*\($/, '') });
  return out;
}
const FROM_LIST = /^'cognitive: '\s*\+\s*[A-Za-z_$][\w$]*\.title$/;
function handsOutFields(src) { return /module\.exports\s*=\s*\{[^}]*\bfields\s*:/.test(String(src || '')); }
function judge(src) {
  const titles = testsOf(src);
  const listed = handsOutFields(src);
  const built = titles.filter(function (t) { return t.value === null && !(listed && FROM_LIST.test(String(t.text || '').trim())); });
  const seen = Object.create(null);
  const twice = [];
  titles.forEach(function (t) { if (t.value === null) return; if (seen[t.value]) twice.push(t); else seen[t.value] = true; });
  const severity = titles.filter(function (t) { return t.severity === null || t.severity < 0 || t.severity > 1; });
  const limit = titles.filter(function (t) { return t.limit === null; });
  const quickPage = titles.filter(function (t) { return t.loadsPage && t.limit === 'quick'; });
  return { titles: titles, built: built, twice: twice, old: oldCallsOf(src), severity: severity, limit: limit, quickPage: quickPage };
}

function tree() {
  return gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
    .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); })
    .filter(function (f) { try { return fs.statSync(path.join(RUN, f)).isFile(); } catch (e) { return false; } });
}
function isSuite(f) { return /\.js$/.test(f) && f.split('/').slice(0, -1).indexOf('test') !== -1 && TOOLS.indexOf(f) === -1 && !VENDORED_FOLDERS.holds(path.join(RUN, f)); }
function suitesFor(asked, files) {
  const all = files.filter(isSuite);
  if (!asked) return all;
  if (isSuite(asked)) return all.filter(function (f) { return f === asked; });
  if (/\.js$/.test(asked)) { const own = asked.replace(/([^/]+)$/, 'test/$1'); return all.filter(function (f) { return f === own; }); }
  const dir = asked.replace(/\/$/, '') + '/';
  return all.filter(function (f) { return f.indexOf(dir) === 0; });
}

const PLANTED = [
  "test" + ".run('the count is one', 0.2, function () { return a === 1; }, test.limit.quick);",
  "test" + ".run(\"the field is shown\", 0.4, function () { return b; }, test.limit.quick);",
  "test" + ".run(`the row is drawn`, 0.8, async function () { return c; }, test.limit.quick);",
  "test" + ".run('the world: ' + n + ' scripts', 0.2, function () { return true; }, test.limit.quick);",
  "test" + ".run(`found ${n} rows`, 0.2, function () { return true; }, test.limit.quick);",
  "test" + ".run(words, 0.2, function () { return true; }, test.limit.quick);",
  "test" + ".run('a call with commas inside its body', 0.2, function () { return g(x, [1, 2]); }, test.limit.quick);",
  "test" + ".run('a regular expression with a comma', 0.2, function () { return /a,b/.test(s); }, test.limit.quick);",
  "test" + ".run('a severity that is no number', high, function () { return true; }, test.limit.quick);",
  "test" + ".run('a severity past one', 2, function () { return true; }, test.limit.quick);",
  "test" + ".run('no time limit', 0.2, function () { return true; });",
  "test" + ".run('a limit of its own number', 0.2, function () { return true; }, 1000);",
  "// test" + ".run('a comment is no test', 0.2, function () { return true; }, test.limit.quick);",
  "test" + ".run('the count is one', 0.2, function () { return true; }, test.limit.quick);",
  "test" + ".over('a check over files', 0.2, files, function (f) { return f.length > 0; }, test.limit.slow, { why: 'it walks files' });",
  "function ok(cond, good, bad) { if (cond) test.check(good); else test.fail(bad); }",
  "test.reportSuccessFailureCount();",
  "test" + ".run('a page awaited on the quick limit', 0.4, async function () { return await chrome.evaluate(\"window.spirit.readyPromise.then(function () { return true; })\"); }, test.limit.quick);",
  "test" + ".run('a page awaited on the slow limit', 0.4, async function () { return await chrome.evaluate(\"window.spirit.readyPromise.then(function () { return true; })\"); }, test.limit.slow, { why: 'it waits on a page' });",
  "test" + ".run('a vm page on the quick limit', 0.4, function () { const w = { spirit: { readyPromise: null } }; return !!H.runAsPage(f, w); }, test.limit.quick);",
].join('\n');
const P = judge(PLANTED);
const values = P.titles.map(function (t) { return t.value; });
test.run('it finds every test of a planted suite, and none in a comment', 0.2, function () {
  return P.titles.length === 17 || false;
}, test.limit.quick);
test.run('a test.over is read as a test, its time limit the one after its judge', 0.2, function () {
  const over = P.titles.filter(function (t) { return t.value === 'a check over files'; })[0];
  return (!!over && over.severity === 0.2 && over.limit === 'slow') || false;
}, test.limit.quick);
test.run('a quoted string and a plain template are plain titles', 0.2, function () {
  return (values[0] === 'the count is one' && values[1] === 'the field is shown' && values[2] === 'the row is drawn') || false;
}, test.limit.quick);
test.run('a joined string, a template with ${} and a bare name are built titles', 0.2, function () {
  return (P.built.length === 3 && P.built.every(function (t) { return /scripts|\$\{n\}|^words$/.test(t.text); })) || false;
}, test.limit.quick);
test.run('commas inside a body or a regular expression do not split its arguments', 0.2, function () {
  return (values.indexOf('a call with commas inside its body') !== -1 && values.indexOf('a regular expression with a comma') !== -1) || false;
}, test.limit.quick);
test.run('a title said twice in one suite is found', 0.2, function () {
  return (P.twice.length === 1 && P.twice[0].value === 'the count is one') || false;
}, test.limit.quick);
test.run('a severity that is no number from 0.0 to 1.0 is found', 0.2, function () {
  return (P.severity.length === 2 && P.severity.every(function (t) { return /a severity that is no number|a severity past one/.test(t.text); })) || false;
}, test.limit.quick);
test.run('a test with no time limit, or a number of its own, is found', 0.2, function () {
  return (P.limit.length === 2 && /no time limit/.test(P.limit[0].text) && /its own number/.test(P.limit[1].text)) || false;
}, test.limit.quick);
test.run('a check awaiting a Chrome page on the quick limit is found; on the slow limit, or a vm page, it is not', 0.4, function () {
  return (P.quickPage.length === 1 && P.quickPage[0].value === 'a page awaited on the quick limit') || false;
}, test.limit.quick);
test.run('a helper ok of its own, test.check, test.fail and reportSuccessFailureCount are found as old calls', 0.2, function () {
  return JSON.stringify(P.old.map(function (o) { return o.text; })) === JSON.stringify(['function ok', 'test.check', 'test.fail', 'test.reportSuccessFailureCount']) || false;
}, test.limit.quick);

const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
const SUITES = suitesFor(asked, tree());
const results = SUITES.map(function (f) { let src = ''; try { src = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { src = ''; } return { file: f, r: judge(src) }; });
test.run('there are suites to judge', 0.2, function () {
  return SUITES.length > 0 || false;
}, test.limit.quick);
const breaks = {
  noTest: function (r) { return !r.titles.length; },
  oldCall: function (r) { return r.old.length > 0; },
  built: function (r) { return r.built.length > 0; },
  twice: function (r) { return r.twice.length > 0; },
  badSeverity: function (r) { return r.severity.length > 0; },
  badLimit: function (r) { return r.limit.length > 0; },
  quickPage: function (r) { return r.quickPage.length > 0; },
};
const resultOf = {};
results.forEach(function (x) { resultOf[x.file] = x.r; });
const suitesJudged = function () { return asked ? results.map(function (x) { return x.file; }) : SUITES; };
test.over('every suite says its tests through test.run', 0.2, suitesJudged, function (f) { return !breaks.noTest(resultOf[f]); }, test.limit.quick);
test.over('no suite keeps an old way of saying a check', 0.2, suitesJudged, function (f) { return !breaks.oldCall(resultOf[f]); }, test.limit.quick);
test.over('every title is one plain string, nothing built into it', 0.2, suitesJudged, function (f) { return !breaks.built(resultOf[f]); }, test.limit.quick);
test.over('no suite says one title twice', 0.2, suitesJudged, function (f) { return !breaks.twice(resultOf[f]); }, test.limit.quick);
test.over('every test gives its severity, a number from 0.0 to 1.0', 0.2, suitesJudged, function (f) { return !breaks.badSeverity(resultOf[f]); }, test.limit.quick);
test.over('every test gives its time limit, one of the reporter\'s named limits', 0.2, suitesJudged, function (f) { return !breaks.badLimit(resultOf[f]); }, test.limit.quick);
test.over('no check that loads a Chrome page has the quick limit', 0.4, suitesJudged, function (f) { return !breaks.quickPage(resultOf[f]); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
