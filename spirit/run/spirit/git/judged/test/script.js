'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const JUDGED = S.requireScript('spirit/git/judged/script.js');
const HOOK = S.requireScript('spirit/git/hook/script.js');
const DATABASE = S.requireScript('spirit/app/testicle/database/script.js');
const TESTS = S.requireScript('spirit/app/testicle/testicle/script.js');
const SUITES = S.requireScript('spirit/app/testicle/suite/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const ROUTE = 'spirit/git/judged/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
Object.keys(process.env).forEach(function (k) { if (/^GIT_/.test(k)) delete process.env[k]; });

const SPIRIT_URL = 'https://github.com/andyflinn/SpiritOS.git';
const SCRIPT = 'spirit/zz/script.js';
const SUITE = 'spirit/zz/test/script.js';
const OTHER = 'spirit/testicle/run/none/script.js';
const COG = 'spirit/zz/cognitive/job/gaps.json';
const ROW = { verified: 1, tested: 1, judged: '', severity: 0.4, suiteHash: '', testHash: '', ms: 0, limitMs: 0 };
const sha = function (text) { return crypto.createHash('sha256').update(text).digest('hex'); };

function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr }; }
function clone(name, url) {
  const work = path.join(ROOT, name);
  fs.mkdirSync(work, { recursive: true });
  git(['init', '-q', '-b', 'master', work], ROOT);
  if (!fs.existsSync(path.join(work, '.git'))) return '';
  git(['config', 'user.email', 'test@example.invalid'], work); git(['config', 'user.name', 'test'], work); git(['config', 'commit.gpgsign', 'false'], work);
  git(['remote', 'add', 'origin', url || SPIRIT_URL], work);
  return work;
}
function stage(work, rel, text) {
  const at = path.join(work, 'spirit', 'run', rel);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, text);
  git(['add', 'spirit/run/' + rel], work);
}
function tables(work) {
  const dir = path.join(work, 'spirit', 'run', ...S.statePath('spirit/app/testicle').split('/'), 'data');
  fs.mkdirSync(dir, { recursive: true });
  const db = DATABASE.open({ dir: dir });
  return { db: db, tests: TESTS.open(db), suites: SUITES.open(db) };
}
function memory() { const db = new DatabaseSync(':memory:'); return { db: db, tests: TESTS.open(db), suites: SUITES.open(db) }; }
function judge(t, script, suite, title, o) { t.suites.put(script, suite, 'h', 1); t.suites.judge(script, suite, 'green', 2); return t.tests.add(script, suite, title, Object.assign({}, ROW, o || {})); }
function started(work) {
  const args = S.requireScript('spirit/path/script.js').startArgs('spirit/git/judged/script.js', []);
  args[0] = path.join(S.runRoot, args[0]);
  const r = childNode.run({ args: args, cwd: work, limitMs: 60000 });
  return { status: r.exitCode, stderr: String(r.stderr || '') };
}

test.run('it hands out refusals, verdict, suiteVerdict and staged, functions', 0.4, function () {
  return ['refusals', 'verdict', 'suiteVerdict', 'staged'].every(function (k) { return typeof JUDGED[k] === 'function'; }) || false;
}, test.limit.quick);
test.run('the repository\'s hook folder holds pre-commit, which git can run and which starts this script through the server script: every commit passes it', 0.9, function () {
  const file = path.join(S.runRoot, ...HOOK.HOOKS_AT.replace(/^spirit\/run\//, '').split('/'), 'pre-commit');
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return false; }
  const runnable = process.platform === 'win32' || (fs.statSync(file).mode & 0o111) !== 0;
  return (runnable && /^#!\/bin\/sh/.test(text) && text.indexOf('spirit/run/spirit/server/script.js') !== -1 && text.indexOf('--run spirit/git/judged/script.js') !== -1) || false;
}, test.limit.quick);
test.run('verdict passes a script whose every current row is green and judged on its hash, and refuses one no test has judged', 0.8, function () {
  const t = memory();
  const none = JUDGED.verdict(SCRIPT, sha('a'), t.tests, t.suites);
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  judge(t, SCRIPT, OTHER, 'two', { judged: sha('a') });
  return (none !== '' && JUDGED.verdict(SCRIPT, sha('a'), t.tests, t.suites) === '') || false;
}, test.limit.quick);
test.run('verdict refuses a script with one row judged on other code, though every row is green', 0.9, function () {
  const t = memory();
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  judge(t, SCRIPT, OTHER, 'two', { judged: sha('old') });
  return /other code/.test(JUDGED.verdict(SCRIPT, sha('a'), t.tests, t.suites)) || false;
}, test.limit.quick);
test.run('verdict refuses a script with one red row on its hash, and is not moved by a red cognitive row', 0.9, function () {
  const t = memory();
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  const blue = memory();
  judge(blue, SCRIPT, SUITE, 'one', { judged: sha('a') });
  blue.tests.add(SCRIPT, COG, 'gap', Object.assign({}, ROW, { verified: 0, judged: sha('a') }));
  judge(t, SCRIPT, OTHER, 'two', { judged: sha('a'), verified: 0 });
  return (/red/.test(JUDGED.verdict(SCRIPT, sha('a'), t.tests, t.suites)) && JUDGED.verdict(SCRIPT, sha('a'), blue.tests, blue.suites) === '') || false;
}, test.limit.quick);
test.run('verdict refuses a script that still owes a suite, though its rows are green on its hash', 0.9, function () {
  const t = memory();
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  t.suites.put(SCRIPT, OTHER, 'h', 3);
  return /owes/.test(JUDGED.verdict(SCRIPT, sha('a'), t.tests, t.suites)) || false;
}, test.limit.quick);
test.run('staged lists every .js under spirit/run that is staged, a production script, a suite and a rule alike, and no json, nothing vendored, nothing outside spirit/run', 0.6, function () {
  const work = clone('staged'); if (!work) return false;
  const RULE = 'spirit/testicle/test/any/zzRules/script.js';
  stage(work, SCRIPT, 'a'); stage(work, SUITE, 't'); stage(work, RULE, 'r'); stage(work, 'spirit/zz/test/script.json', '{}'); stage(work, 'spirit/element/codeMirror/lib/zz.js', 'v');
  fs.mkdirSync(path.join(work, 'lab'), { recursive: true }); fs.writeFileSync(path.join(work, 'lab', 'x.js'), 'x'); git(['add', 'lab/x.js'], work);
  return JSON.stringify(JUDGED.staged(work).sort()) === JSON.stringify([SCRIPT, RULE, SUITE].sort()) || false;
}, test.limit.slow, { why: 'it makes a git repository' });
test.run('refusals, in a clone of SpiritOS, refuses a staged script its node never judged, passes it once judged all green on that content, and refuses it again once changed after staging', 0.9, function () {
  const work = clone('refusals'); if (!work) return false;
  stage(work, SCRIPT, 'a');
  const before = JUDGED.refusals(work);
  const t = tables(work);
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  t.db.close();
  const judged = JUDGED.refusals(work);
  fs.writeFileSync(path.join(work, 'spirit', 'run', SCRIPT), 'b');
  const changed = JUDGED.refusals(work);
  return (before.length === 1 && before[0].indexOf(SCRIPT) === 0 && judged.length === 0 && changed.length === 1 && /changed since/.test(changed[0])) || false;
}, test.limit.slow, { why: 'it makes a git repository and a testicle database' });
test.run('refusals in a clone whose origin is not SpiritOS refuses nothing: labs are free', 0.8, function () {
  const work = clone('lab', path.join(ROOT, 'elsewhere.git')); if (!work) return false;
  stage(work, SCRIPT, 'a');
  return JUDGED.refusals(work).length === 0 || false;
}, test.limit.slow, { why: 'it makes a git repository' });
test.run('started as pre-commit, a commit of a script its node never judged is refused, ending 1 and naming it; once judged green on that content it passes', 0.9, function () {
  const work = clone('started'); if (!work) return false;
  stage(work, SCRIPT, 'a');
  const refused = started(work);
  const t = tables(work);
  judge(t, SCRIPT, SUITE, 'one', { judged: sha('a') });
  t.db.close();
  const passed = started(work);
  return (refused.status === 1 && refused.stderr.indexOf(SCRIPT) !== -1 && passed.status === 0) || false;
}, test.limit.slow, { why: 'it makes a git repository and starts the hook as a process twice' });
const suiteRow = function (t, script, title, o) { t.suites.put(script, SUITE, 'h', 1); t.suites.judge(script, SUITE, 'green', 2); return t.tests.add(script, SUITE, title, Object.assign({}, ROW, o || {})); };
test.run('suiteVerdict passes a suite whose every current row, on every script it judges, is green and judged as its own bytes, and refuses one that has judged nothing', 0.8, function () {
  const t = memory();
  const none = JUDGED.suiteVerdict(SUITE, sha('t'), t.tests, t.suites);
  suiteRow(t, SCRIPT, 'one', { suiteHash: sha('t') });
  suiteRow(t, 'spirit/zz/other.js', 'two', { suiteHash: sha('t') });
  return (none !== '' && JUDGED.suiteVerdict(SUITE, sha('t'), t.tests, t.suites) === '') || false;
}, test.limit.quick);
test.run('suiteVerdict refuses a suite with one row judged as other code, one with a red row, and one still owed a run', 0.9, function () {
  const other = memory(); suiteRow(other, SCRIPT, 'one', { suiteHash: sha('t') }); suiteRow(other, 'spirit/zz/other.js', 'two', { suiteHash: sha('old') });
  const red = memory(); suiteRow(red, SCRIPT, 'one', { suiteHash: sha('t'), verified: 0 });
  const owed = memory(); suiteRow(owed, SCRIPT, 'one', { suiteHash: sha('t') }); owed.suites.put('spirit/zz/other.js', SUITE, 'h', 3);
  return (/other code/.test(JUDGED.suiteVerdict(SUITE, sha('t'), other.tests, other.suites)) && /red/.test(JUDGED.suiteVerdict(SUITE, sha('t'), red.tests, red.suites)) && /owes/.test(JUDGED.suiteVerdict(SUITE, sha('t'), owed.tests, owed.suites))) || false;
}, test.limit.quick);
test.run('refusals, in a clone of SpiritOS, refuses a staged suite its node never ran, and passes it once its run judged all green as that content', 0.9, function () {
  const work = clone('suites'); if (!work) return false;
  stage(work, SUITE, 't');
  const before = JUDGED.refusals(work);
  const t = tables(work);
  suiteRow(t, SCRIPT, 'one', { suiteHash: sha('t') });
  t.db.close();
  const after = JUDGED.refusals(work);
  return (before.length === 1 && before[0].indexOf(SUITE) === 0 && after.length === 0) || false;
}, test.limit.slow, { why: 'it makes a git repository and a testicle database' });
