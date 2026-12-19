'use strict';


const SP = require('../../../../../../script.js');
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const { spawnSync, spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = SP.requireScript('spirit/testicle/testReport/script.js');
const STARTS = SP.requireScript('spirit/path/script.js');
const tempFolder = SP.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/testicle/job/publishdata/test/publishdata/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/testicle/job/publishdata/test/publishdata'), { recursive: true, force: true }); } catch (e) {  } });

function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return ''; } }
const HERE = path.join(RUN, 'spirit', 'app', 'testicle', 'job', 'publishdata');
const FILE = path.join(HERE, 'cgi', 'script.js');
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }


const W = {};

test.run('run with no argument, publishdata does not stop at its usage', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  const port = await freePort();
  const tmp = ownTemp('spirit-publishdata');
  try {
    const env = Object.assign({}, process.env, { SPIRIT_CALLBACK_URL: 'http://localhost:' + port + '/spirit' });
    delete env.SPIRIT_JOB_ID;
    const r = spawnSync(process.execPath, [path.join(RUN, PD_STARTED[0])].concat(PD_STARTED.slice(1)), { cwd: tmp, env: env, encoding: 'utf8', timeout: 30000 });
    W.said = String(r.stdout || '') + String(r.stderr || '');
    W.status = r.status;
    return (r.status !== 2 && !/usage:/.test(W.said)) ? true : false;
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {  } }
}, test.limit.quick);
test.run('run with no argument, publishdata goes on past its arguments to its first step', 0.2, function () {
  if (typeof W.said !== 'string') return false;
  return (W.status === 1) ? true : false;
}, test.limit.quick);

let line, at, want, readme;

const TESTICLE_DB = path.join(RUN, 'spirit', 'state', 'app', 'testicle', 'data', 'testicle.db');
function testicleCounts() {
  if (!fs.existsSync(PLANTED_DB)) return null;
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(PLANTED_DB, { readOnly: true });
  try { db.exec('PRAGMA busy_timeout = 5000'); return { all: db.prepare('SELECT COUNT(*) n FROM testicle WHERE current = 1 AND suite NOT LIKE \'%/cognitive/job/%.json\'').get().n, red: db.prepare('SELECT COUNT(*) n FROM testicle WHERE current = 1 AND verified = 0 AND suite NOT LIKE \'%/cognitive/job/%.json\'').get().n }; } finally { db.close(); }
}
test.run('publishdata reads testicle\'s testicle.db where testicle keeps it, in its state folder spirit/state/app/testicle/data/', 0.2, function () {
  const lines = code(FILE).split('\n').filter(function (l) { return /const\s+\w+\s*=\s*path\.join\(__dirname[^;]*testicle\.db/.test(l); });
  line = (/=\s*([^;]+);/.exec(lines[0] || '') || [])[1];
  at = '';
  try { at = line ? new Function('path', '__dirname', 'return ' + line)(path, path.dirname(FILE)) : ''; } catch (e) { at = ''; }
  return (path.resolve(String(at)) === TESTICLE_DB && !/verify\.db/.test(code(FILE))) ? true : false;
}, test.limit.quick);
test.run('agentReadme.js stands beside publishdata.js and loads', 0.2, function () {
  readme = null;
  try { readme = require(path.join(HERE, 'agentReadme', 'script.js')); } catch (e) { readme = null; }
  return (!!readme && typeof readme.write === 'function') ? true : false;
}, test.limit.quick);


function codeNoHtml(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, ''); } catch (e) { return ''; } }

test.run('publishdata posts nothing to the desk', 0.2, function () {
  const pub = codeNoHtml(path.join(RUN, 'spirit', 'app', 'testicle', 'job', 'publishdata', 'cgi', 'script.js'));
  return (!!pub && !/chat\.add/.test(pub)) ? true : false;
}, test.limit.quick);

const { DatabaseSync } = require('node:sqlite');
const TMP = ownTemp('run');
const PRELOAD = path.join(TMP, 'spiritStub.js');
const LOG = path.join(TMP, 'asks.jsonl');
const ORIGIN = path.join(TMP, 'origin.git');
const CLONE = path.join(TMP, 'clone');
const BARE_CLONE = path.join(TMP, 'nolog');
const TREE = path.join(TMP, 'tree');
const TREE_RUN = path.join(TREE, 'spirit', 'run');
const MODE_FILE = path.join(TREE_RUN, 'spirit', 'state', 'job', 'publishdata', 'mode.json');
const PD_FILE = path.join(TREE_RUN, 'spirit', 'app', 'testicle', 'job', 'publishdata', 'cgi', 'script.js');
const PLANTED_SPIRIT = path.join(TREE_RUN, 'spirit', 'script.js');
const PD_STARTED = STARTS.startArgs('spirit/app/testicle/job/publishdata/cgi/script.js');
const PLANTED_STARTER = path.join(TREE_RUN, PD_STARTED[0]);
const PLANTED_DB = path.join(TREE_RUN, 'spirit', 'state', 'app', 'testicle', 'data', 'testicle.db');
const NODE_RUN = 'spirit/testicle/run/node/script.js', NONE_RUN = 'spirit/testicle/run/none/script.js';
const ZA = 'spirit/zzA/script.js', ZB = 'spirit/zzB/script.js';
const COG_SUITE = 'spirit/app/zzjob/cognitive/job/zzjob.json';
const isCog = function (suite) { return suite === COG_SUITE; };
const PLANTED_TESTS = [
  [ZA, COG_SUITE, 'zz gap title', 0, 0.9, 3], [ZB, COG_SUITE, 'zz gap title', 0, 0.456],
  [ZA, 'spirit/zzA/test/script.js', 'zz a red', 0, 0.8], [ZA, 'spirit/zzA/test/script.js', 'zz a green', 1, 0.4],
  [ZA, NODE_RUN, 'zz node rule', 0, 0.4], [ZB, NODE_RUN, 'zz node rule', 1, 0.4],
  [ZB, 'spirit/zzB/test/script.js', 'zz b red', 0, 0.5], [ZB, 'spirit/zzB/test/script.js', 'zz b second red', 0, 0.2], [ZB, 'spirit/zzB/test/script.js', 'zz b third red', 0, 0.1234567],
  [ZA, NONE_RUN, 'zz none rule', 1, 0.4], [ZB, NONE_RUN, 'zz none rule', 1, 0.4],
];
for (let i = 1; i <= 10; i++) { const n = (i < 10 ? '0' : '') + i; PLANTED_TESTS.push(['spirit/zzC' + n + '/script.js', 'spirit/zzC' + n + '/test/script.js', 'zz c' + n + ' red', 0, i / 100]); }
const PLANTED_SUITES = [[ZA, NODE_RUN, 1200], [ZB, NODE_RUN, 15000], [ZA, NONE_RUN, 300], [ZB, NONE_RUN, 500],
  [ZA, 'spirit/zzA/test/script.js', 900], [ZB, 'spirit/zzB/test/script.js', 700]];
const gapOf = function (severity, confidence) { return { severity: severity, confidence: confidence, quote: 'zz', sentence: 'zz' }; };
const PLANTED_GAPS = [[ZA, [[gapOf(0.9, 0.4), gapOf(0.2, 0.95)], [gapOf(1, 1)]]], [ZB, [[gapOf(0.456, 0.8123)]]]];
function plantTree() {
  PLANTED_GAPS.forEach(function (g) {
    const file = path.join(TREE_RUN, path.dirname(g[0]), 'test', 'script.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', hash: 'h', head: {}, gaps: g[1][0] } }));
  });
  fs.mkdirSync(path.dirname(PD_FILE), { recursive: true });
  fs.copyFileSync(FILE, PD_FILE);
  fs.mkdirSync(path.dirname(IDENTITY_FILE), { recursive: true });
  fs.writeFileSync(IDENTITY_FILE, JSON.stringify({ publicKey: OWNER_KEY }));
  const TIMES_REL = path.join('spirit', 'app', 'testicle', 'job', 'publishdata', 'times', 'script.js');
  if (fs.existsSync(path.join(RUN, TIMES_REL))) { fs.mkdirSync(path.dirname(path.join(TREE_RUN, TIMES_REL)), { recursive: true }); fs.copyFileSync(path.join(RUN, TIMES_REL), path.join(TREE_RUN, TIMES_REL)); }
  fs.writeFileSync(PLANTED_SPIRIT, "'use strict';\nmodule.exports = require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");\n");
  fs.mkdirSync(path.dirname(PLANTED_STARTER), { recursive: true });
  fs.writeFileSync(PLANTED_STARTER, "'use strict';\nrequire(" + JSON.stringify(PLANTED_SPIRIT) + ");\nprocess.argv.splice(1, 2);\nrequire(require('path').join(" + JSON.stringify(TREE_RUN) + ", process.argv[1]));\n");
  fs.mkdirSync(path.dirname(PLANTED_DB), { recursive: true });
  const db = new DatabaseSync(PLANTED_DB);
  db.exec("CREATE TABLE suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, hash TEXT NOT NULL DEFAULT '', outcome TEXT NOT NULL DEFAULT '', changed INTEGER NOT NULL, reason TEXT NOT NULL DEFAULT '', ms INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (script, suite))");
  db.exec("CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '', testHash TEXT NOT NULL DEFAULT '', heldBy TEXT NOT NULL DEFAULT '', heldSince INTEGER NOT NULL DEFAULT 0)");
  db.exec("CREATE TABLE script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT '', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)");
  const now = Date.now();
  const t = db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, severity) VALUES (?, ?, ?, 1, ?, ?, ?)');
  PLANTED_TESTS.forEach(function (r) { t.run(r[0], r[1], r[2], r[3], now - (r[5] || 0) * 86400000, r[4]); });
  const s = db.prepare('INSERT INTO suite (script, suite, changed, ms) VALUES (?, ?, ?, ?)');
  PLANTED_SUITES.forEach(function (r) { s.run(r[0], r[1], now, r[2]); });
  db.close();
  git(TREE, ['init', '-q', '-b', 'master']);
  git(TREE, ['config', 'user.name', 'publishdata test']); git(TREE, ['config', 'user.email', 'publishdata@test.invalid']); git(TREE, ['config', 'commit.gpgsign', 'false']);
  fs.writeFileSync(path.join(TREE, '.gitignore'), 'spirit/run/spirit/state/\n');
  git(TREE, ['add', '.gitignore', 'spirit']);
  git(TREE, ['commit', '-q', '-m', 'the tree publishdata runs from']);
}
const PLATFORM = SP.requireScript('spirit/limits/script.js').platformName();
const SPIRIT = path.join(RUN, 'spirit', 'script.js');
const gitEnv = function () { const e = Object.assign({}, process.env); Object.keys(e).forEach(function (k) { if (/^GIT_/.test(k)) delete e[k]; }); return e; };
function git(cwd, args) { const r = spawnSync('git', args, { cwd: cwd, encoding: 'utf8', windowsHide: true, env: gitEnv() }); return { status: r.status, out: String(r.stdout || '').trim() }; }

const STUB = [
  "'use strict';",
  "const fs = require('fs');",
  "const path = require('path');",
  "const Module = require('module');",
  "const log = function (x) { fs.appendFileSync(process.env.PD_LOG, JSON.stringify(x) + '\\n'); };",
  "let interactive = process.env.PD_INTERACTIVE === 'true';",
  "let busyLeft = Number(process.env.PD_BUSY_N) || 0;",
  "const PLANTED = " + JSON.stringify(PLANTED_DB) + ";",
  "const { DatabaseSync } = require('node:sqlite');",
  "const owedN = Number(process.env.PD_OWED) || 0;",
  "try { const d = new DatabaseSync(PLANTED); d.exec('PRAGMA busy_timeout = 30000'); d.exec('DELETE FROM script'); if (owedN) { const ins = d.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, ?, 1, ?)'); for (let i = 0; i < owedN; i++) ins.run('spirit/zzOwed' + i + '/script.js', 'h', 0, 1); ins.run('spirit/zzGone/script.js', 'h', 1, 1); ins.run('spirit/zzDone/script.js', 'h', 0, 0); } d.close(); } catch (e) {  }",
  "let settler = null;",
  "const startEngine = function () {",
  "  if (!owedN || settler || process.env.PD_CLASSIFY_NEVER) return;",
  "  settler = setInterval(function () {",
  "    if (interactive) return;",
  "    const d = new DatabaseSync(PLANTED);",
  "    let left = -1;",
  "    try { d.exec('PRAGMA busy_timeout = 5000'); d.exec('UPDATE script SET reClassify = 0 WHERE name = (SELECT name FROM script WHERE reClassify = 1 AND deleted = 0 ORDER BY name LIMIT 1)'); left = Number(d.prepare('SELECT COUNT(*) AS n FROM script WHERE reClassify = 1 AND deleted = 0').get().n); } finally { d.close(); }",
  "    log({ classified: { left: left } });",
  "    if (left === 0) { clearInterval(settler); settler = null; }",
  "  }, 1500);",
  "};",
  "if (!interactive) startEngine();",
  "const branch = { busy: function (a) {",
  "  const b = busyLeft > 0; if (b) busyLeft -= 1;",
  "  log({ verb: 'busy', args: a, answer: b });",
  "  return Promise.resolve(b);",
  "}, 'run.all.cancel': function (a) {",
  "  log({ verb: 'run.all.cancel', args: a, answer: { cancelled: false } });",
  "  return Promise.resolve({ cancelled: false });",
  "}, preferences: function (a) {",
  "  const modeNow = function () { try { return JSON.parse(fs.readFileSync(" + JSON.stringify(MODE_FILE) + ", 'utf8')); } catch (e) { return null; } };",
  "  if (a && a.preferences && typeof a.preferences.interactive === 'boolean') log({ modeFileAtSet: modeNow() });",
  "  if (a && a.preferences && typeof a.preferences.interactive === 'boolean') interactive = a.preferences.interactive;",
  "  if (!interactive) startEngine();",
  "  log({ verb: 'preferences', args: a, answer: { preferences: { interactive: interactive, scriptJson: false } } });",
  "  return Promise.resolve({ preferences: { interactive: interactive, scriptJson: false } });",
  "} };",
  "const SPIRIT_JS = path.join(" + JSON.stringify(RUN) + ", 'spirit', 'script.js');",
  "const realLoad = Module._load;",
  "let laid = false;",
  "Module._load = function (request, parent) {",
  "  const got = realLoad.apply(this, arguments);",
  "  let file = ''; try { file = Module._resolveFilename(request, parent); } catch (e) { file = ''; }",
  "  if (!laid && (file === SPIRIT_JS || file === " + JSON.stringify(PLANTED_SPIRIT) + ") && globalThis.spirit) {",
  "    laid = true;",
  "    const s = globalThis.spirit;",
  "    const real = s.requireScript;",
  "    s.requireScript = function (p) {",
  "      if (p === 'spirit/app/testicle/script.js') { log({ require: p }); return Promise.resolve(branch); }",
  "      if (p === 'spirit/app/testicle/job/publishdata/measure/script.js' && process.env.PD_MEASURED) { const m = JSON.parse(process.env.PD_MEASURED); return { measure: function (say) { log({ measure: true }); if (process.env.PD_MEASURE_FAIL) return Promise.reject(new Error('the lab broke')); if (process.env.PD_MEASURE_THROW === 'sync') throw new Error('zz crashed at once'); if (process.env.PD_MEASURE_THROW === 'timer') { setTimeout(function () { throw new Error('zz crashed in a timer'); }, 10); return new Promise(function () {}); } if (process.env.PD_MEASURE_THROW === 'reject') { Promise.reject(new Error('zz rejected unhandled')); return new Promise(function () {}); } if (process.env.PD_MEASURE_THROW === 'hang') return new Promise(function () {}); if (process.env.PD_MEASURE_SILENT_MS) return new Promise(function (r) { setTimeout(function () { r(m); }, Number(process.env.PD_MEASURE_SILENT_MS)); }); const tells = process.env.PD_TELL ? JSON.parse(process.env.PD_TELL) : []; return tells.reduce(function (p, t) { return p.then(function () { return typeof say === 'function' ? say(t) : null; }); }, Promise.resolve()).then(function () { return m; }); } }; }",
  "      if (p === 'spirit/app/testicle/job/publishdata/times/script.js') return require(" + JSON.stringify(path.join(TREE_RUN, 'spirit', 'app', 'testicle', 'job', 'publishdata', 'times', 'script.js')) + ");",
  "      if (p === 'spirit/job/processjob/script.js') return { watch: function () {}, settled: function () { return Promise.resolve(); }, progress: function (done, total, text, eta) { log({ progress: { done: done, total: total, text: String(text), eta: eta, at: Date.now() } }); return Promise.resolve(true); },",
  "        log: function (m) { log({ joblog: String(m) }); return Promise.resolve(true); },",
  "fail: function (e) { log({ job: { status: 'failed', error: String(e) } }); return Promise.resolve(true); },",
  "        report: function (p) { if (p && p.status) log({ job: { status: p.status, error: String((p.data && p.data.error) || '') } }); return Promise.resolve(true); } };",
  "      return real.apply(this, arguments);",
  "    };",
  "    s.callOutcome = function (c) { return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; }, function () { return { status: 0, body: null }; }); };",
  "  }",
  "  return got;",
  "};",
].join('\n');

async function publish(cwd, args, extraEnv) {
  try { fs.unlinkSync(LOG); } catch (e) {  }
  const ownWorld = function () { const e = Object.assign({}, process.env, { PD_LOG: LOG }, extraEnv || {}); delete e.DEBUG; delete e.SPIRIT_CALLBACK_URL; delete e.SPIRIT_JOB_ID; return e; };
  const r = await new Promise(function (resolve) { const kid = spawn(process.execPath, ['-r', PRELOAD, PLANTED_STARTER].concat(PD_STARTED.slice(1), args), { cwd: cwd, windowsHide: true, env: ownWorld() }); let out = ''; let err = ''; let killed = false; kid.stdout.setEncoding('utf8'); kid.stderr.setEncoding('utf8'); kid.stdout.on('data', function (d) { out += d; }); kid.stderr.on('data', function (d) { err += d; }); const cap = setTimeout(function () { killed = true; try { kid.kill('SIGTERM'); } catch (e) {  } }, 280000); kid.on('error', function () {  }); kid.on('close', function (code) { clearTimeout(cap); resolve({ status: killed ? null : code, stdout: out, stderr: err }); }); });
  let asks = [];
  try { asks = fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map(function (l) { return JSON.parse(l); }); } catch (e) { asks = []; }
  return { status: r.status, out: String(r.stdout || '').trim(), err: String(r.stderr || '').trim(), all: asks, asks: asks.filter(function (a) { return a.verb; }), required: asks.filter(function (a) { return a.require; }), progress: asks.filter(function (a) { return a.progress; }).map(function (a) { return a.progress; }), jobs: asks.filter(function (a) { return a.job; }).map(function (a) { return a.job; }), joblogs: asks.filter(function (a) { return typeof a.joblog === 'string'; }).map(function (a) { return a.joblog; }) };
}

function trafficLog(clone, rows) {
  const dir = path.join(clone, 'spirit', 'run', 'spirit', 'state');
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'node.db'));
  db.exec('CREATE TABLE traffic (at INTEGER, dir TEXT, kind TEXT, outcome TEXT, code TEXT, ms INTEGER, extra TEXT)');
  const add = db.prepare('INSERT INTO traffic (at, dir, kind, outcome, code, ms, extra) VALUES (?, ?, ?, ?, ?, ?, ?)');
  rows.forEach(function (r) { add.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6] === null ? null : JSON.stringify(r[6])); });
  db.close();
}
const NEW = Date.UTC(2999, 0, 1);
const ROWS = [
  [NEW, 'in', 'reply', 'receipted', '', 30, { waitMs: 10, attempts: 1 }],
  [NEW, 'in', 'reply', 'receipted', '', 50, { waitMs: 20, attempts: 2 }],
  [NEW, 'in', 'reply', 'refused', 'not-granted', 40, { waitMs: 5 }],
  [NEW, 'out', 'request', 'no-answer', '', 0, null],
  [NEW, 'out', 'request', 'receipted', '', 9, { waitMs: 1 }],
  [NEW, 'in', 'request', 'receipted', '', 9, { waitMs: 1 }],
  [Date.UTC(2000, 0, 1), 'in', 'reply', 'receipted', '', 99, { waitMs: 99 }],
];

function setup() {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });
  fs.writeFileSync(PRELOAD, STUB);
  git(TMP, ['init', '-q', '--bare', '-b', 'master', ORIGIN]);
  [CLONE, BARE_CLONE].forEach(function (c) {
    git(TMP, ['clone', '-q', ORIGIN, c]);
    if (!fs.existsSync(path.join(c, '.git'))) throw new Error('the scratch clone was not made: ' + c);
    git(c, ['config', 'user.name', 'publishdata test']); git(c, ['config', 'user.email', 'publishdata@test.invalid']); git(c, ['config', 'commit.gpgsign', 'false']);
  });
  fs.writeFileSync(path.join(CLONE, 'README.md'), 'scratch\n');
  fs.mkdirSync(path.dirname(path.join(CLONE, LIMITS_REL)), { recursive: true });
  fs.writeFileSync(path.join(CLONE, LIMITS_REL), REAL_LIMITS);
  fs.writeFileSync(path.join(CLONE, '.gitignore'), 'spirit/run/spirit/state/\n');
  fs.mkdirSync(path.dirname(path.join(CLONE, OWNER_REL)), { recursive: true });
  fs.writeFileSync(path.join(CLONE, OWNER_REL), JSON.stringify({ key: OWNER_KEY }) + '\n');
  git(CLONE, ['add', 'README.md', '.gitignore', LIMITS_REL, OWNER_REL]);
  git(CLONE, ['commit', '-q', '-m', 'the first']);
  git(CLONE, ['push', '-q', '-u', 'origin', 'master']);
  git(BARE_CLONE, ['pull', '-q', 'origin', 'master']);
  trafficLog(CLONE, ROWS);
  plantTree();
}
const LIMITS_REL = 'spirit/run/spirit/limits/script.js';
const OWNER_REL = 'spirit/run/spirit/repo/owner.json';
const OWNER_KEY = 'zz-the-owners-public-key';
const IDENTITY_FILE = path.join(TREE_RUN, 'spirit', 'state', 'identity.json');
const REAL_LIMITS_FILE = path.join(RUN, 'spirit', 'limits', 'script.js');
const REAL_LIMITS = fs.readFileSync(REAL_LIMITS_FILE);
const WR = {};
test.after(function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {  } });

test.run('a scratch clone is made with a bare origin beside it and a traffic log', 0.2, function () {
  WR.BRANCH = 'spirit/app/testicle/script.js';
  setup();
  WR.COMMIT = git(TREE, ['rev-parse', '--short', 'HEAD']).out;
  WR.ready = fs.existsSync(PRELOAD) && fs.existsSync(path.join(CLONE, 'README.md')) && fs.existsSync(PD_FILE) && fs.existsSync(PLANTED_DB) && !!WR.COMMIT;
  return WR.ready || false;
}, test.limit.slow, { why: 'it makes a bare origin and two clones with git, and commits and pushes in one' });

const TIMES_FILE = path.join(TREE_RUN, 'spirit', 'state', 'app', 'testicle', 'job', 'publishdata', 'data', 'times.json');
const WHEN = { start: 0, end: 0 };
let u, nogit, nolog, OUT, headBefore, r, pg, p, pmd, plat, ts, tsmd, readmeMd, origDb, rowsNow, before, w, head, files, post;

test.run('with no port given or handed by its node, publishdata exits 2, prints nothing and asks nothing', 0.2, async function () {
  if (!WR.ready) return false;
  u = await publish(CLONE, []);
  return (u.status === 2 && u.out === '' && u.err === '' && u.asks.length === 0) ? true : false;
}, test.limit.quick);
test.run('with no port and --debug true, publishdata exits 2 with its usage', 0.2, async function () {
  if (!WR.ready) return false;
  const d = await publish(CLONE, ['--debug', 'true']);
  return (d.status === 2 && /^usage: node spirit\/run\/spirit\/app\/testicle\/job\/publishdata\/cgi\/script\.js \[<port of its node>\]/.test(d.err)) ? true : false;
}, test.limit.quick);
test.run('run outside a git clone, publishdata exits 1 saying so and asks nothing', 0.2, async function () {
  if (!WR.ready) return false;
  nogit = await publish(ownTemp('nogit'), ['45440', '--only', 'packets', '--out', path.join(TMP, 'x')]);
  return (nogit.status === 1 && onJob(nogit, 'not in a git clone') && nogit.asks.length === 0) ? true : false;
}, test.limit.quick);
test.run('a failed run prints nothing: run outside a git clone, nothing on its stdout or its stderr', 0.4, function () {
  if (!nogit) return false;
  return silent(nogit) || false;
}, test.limit.quick);
test.run('a run that fails ends its job failed: run outside a git clone, its job ends status failed', 0.4, function () {
  if (!nogit) return false;
  return nogit.jobs.some(function (j) { return j.status === 'failed'; }) || false;
}, test.limit.quick);
test.run('a failed run\'s job holds the reason: run outside a git clone, its error says not in a git clone', 0.4, function () {
  if (!nogit) return false;
  return nogit.jobs.some(function (j) { return j.status === 'failed' && /not in a git clone/.test(j.error); }) || false;
}, test.limit.quick);
test.run('a run that fails before any step finished stores no times: run outside a git clone, no times.json', 0.4, function () {
  if (!nogit) return false;
  return (nogit.status === 1 && !fs.existsSync(TIMES_FILE)) || false;
}, test.limit.quick);
test.run('in a clone with no traffic log, publishdata exits 1 naming where it looked', 0.2, async function () {
  if (!WR.ready) return false;
  nolog = await publish(BARE_CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'y'), '--asks', '1']);
  return (nolog.status === 1 && onJob(nolog, 'no traffic log at ' + path.join(BARE_CLONE, 'spirit', 'run', 'spirit', 'state', 'node.db'))) ? true : false;
}, test.limit.slow, { why: 'it runs publishdata as a process' });

const MEASURED = { member: { perStream: 20000, n: 100, steps: 4 }, nodeAtRestMB: 80, relayAtRestRss: 90000000,
  loop: { median: 1, max: 2 }, relayed: { median: 10, max: 20, crypto: 1 },
  atOnce: { pairs: { posts: 200, ms: 30000, refused: 0 }, three: { posts: 300, ms: 31000, refused: 0 } } };
const STOOD_IN = { PD_MEASURED: JSON.stringify(MEASURED) };
function jobLines(run) { return !run ? [] : (run.joblogs || []).concat((run.progress || []).map(function (p) { return p.text; }), (run.jobs || []).map(function (j) { return j.error || ''; })); }
function onJob(run, words) { return jobLines(run).some(function (l) { return String(l).indexOf(words) !== -1; }); }
function silent(run) { return !!run && run.out === '' && run.err === ''; }
test.run('run with --only packets and --out, publishdata exits 0 saying it wrote to the out folder', 0.2, async function () {
  if (!WR.ready) return false;
  OUT = path.join(TMP, 'look');
  headBefore = git(CLONE, ['rev-parse', 'HEAD']).out;
  WR.before = testicleCounts();
  r = await publish(CLONE, ['45440', '--only', 'packets', '--out', OUT, '--asks', '3'], STOOD_IN);
  return (r.status === 0 && onJob(r, 'written to ' + OUT)) ? true : false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('publishdata names its platform, and its commit by the tree it runs from', 0.2, function () {
  if (!WR.ready) return false;
  return onJob(r, 'platform ' + PLATFORM + ', commit ' + WR.COMMIT + ', into ' + OUT) || false;
}, test.limit.quick);
test.run('publishdata asks testicle busy at least 3 times, read-only, and nothing but busy, run.all.cancel and preferences', 0.2, function () {
  if (!WR.ready) return false;
  pg = r.asks.filter(function (a) { return a.verb === 'busy'; });
  return (pg.length >= 3 && pg.every(function (a) { return JSON.stringify(a.args) === '{}'; }) && r.asks.every(function (a) { return a.verb === 'busy' || a.verb === 'run.all.cancel' || a.verb === 'preferences'; })) ? true : false;
}, test.limit.quick);
test.run('every ask goes through the testicle branch, on the spirit object', 0.2, function () {
  if (!WR.ready) return false;
  return (r.required.length > 0 && r.required.every(function (a) { return a.require === WR.BRANCH; })) ? true : false;
}, test.limit.quick);
test.run('packets.json names the platform, no agent, the commit, the asks and when', 0.2, function () {
  if (!WR.ready) return false;
  p = null;
  try { p = JSON.parse(fs.readFileSync(path.join(OUT, 'packets.json'), 'utf8')); } catch (e) { p = null; }
  return (p && p.platform === PLATFORM && !('agent' in p) && p.commit === WR.COMMIT && p.asks === 3 && Number.isInteger(p.measuredAt) && p.measuredAt > 0) ? true : false;
}, test.limit.quick);
test.run('packets.json counts as posts the closing rows since it began: replies in, and requests out refused or unanswered', 0.2, function () {
  if (!WR.ready) return false;
  return (p && p.posts === 4) ? true : false;
}, test.limit.quick);
test.run('packets.json gives the queue wait as the median and worst of the rows that carry waitMs', 0.2, function () {
  if (!WR.ready) return false;
  return (p && p.waitMs.median === 10 && p.waitMs.max === 20) ? true : false;
}, test.limit.quick);
test.run('packets.json gives each row\'s flight as its ms less its wait', 0.2, function () {
  if (!WR.ready) return false;
  return (p && p.flight.median === 30 && p.flight.max === 35) ? true : false;
}, test.limit.quick);
test.run('packets.json counts as retried the rows that took more than one attempt', 0.2, function () {
  if (!WR.ready) return false;
  return (p && p.retried === 1) ? true : false;
}, test.limit.quick);
test.run('packets.json counts refusals by code, else by outcome', 0.2, function () {
  if (!WR.ready) return false;
  return (p && JSON.stringify(p.refusals) === JSON.stringify({ 'not-granted': 1, 'no-answer': 1 })) ? true : false;
}, test.limit.quick);
test.run('packets.md says the same as packets.json', 0.2, function () {
  if (!WR.ready) return false;
  pmd = fs.existsSync(path.join(OUT, 'packets.md')) ? fs.readFileSync(path.join(OUT, 'packets.md'), 'utf8') : '';
  return (pmd.indexOf('# Packets: ' + PLATFORM) === 0 && pmd.indexOf('| queue wait (ms) | 10 | 20 |') !== -1 && pmd.indexOf('| flight (ms) | 30 | 35 |') !== -1 && pmd.indexOf('4 posts, 1 needed more than one try, refusals: {"not-granted":1,"no-answer":1}.') !== -1) ? true : false;
}, test.limit.quick);
test.run('platform.md names the platform, no agent, the commit and the box', 0.2, function () {
  if (!WR.ready) return false;
  plat = fs.existsSync(path.join(OUT, 'platform.md')) ? fs.readFileSync(path.join(OUT, 'platform.md'), 'utf8') : '';
  return (plat.indexOf('# ' + PLATFORM) === 0 && plat.indexOf('| agent |') === -1 && plat.indexOf('`' + WR.COMMIT + '`') !== -1 && plat.indexOf('| node | ' + process.version + ' |') !== -1) ? true : false;
}, test.limit.quick);
test.run('testState.json holds testicle\'s current tests, read only, with no suite run', 0.2, function () {
  if (!WR.ready) return false;
  ts = null;
  try { ts = JSON.parse(fs.readFileSync(path.join(OUT, 'testState.json'), 'utf8')); } catch (e) { ts = null; }
  return (ts && ts.platform === PLATFORM && !('agent' in ts) && ts.commit === WR.COMMIT && ts.tests === ts.green + ts.red && Array.isArray(ts.suites) && Array.isArray(ts.reds) && ts.reds.length === ts.red && /no suite was run/.test(ts.from) && /testicle/.test(ts.from) && !/verify/i.test(ts.from)) ? true : false;
}, test.limit.quick);
test.run('testState.json\'s test and red counts match testicle\'s current rows, and every red names its script, suite and test', 0.2, function () {
  if (!ts) return false;
  const now = testicleCounts();
  if (!now) return false;
  const fits = function (c) { return !!c && ts.tests === c.all && ts.red === c.red; };
  const named = (ts.reds || []).every(function (x) { return !!x.script && !!x.suite && !!(x.test || x.title); });
  return ((fits(WR.before) || fits(now)) && named) ? true : false;
}, test.limit.quick);
test.run('testState.md is titled for its platform and holds the reds under "## Red"', 0.2, function () {
  if (!WR.ready) return false;
  tsmd = fs.existsSync(path.join(OUT, 'testState.md')) ? fs.readFileSync(path.join(OUT, 'testState.md'), 'utf8') : '';
  return (tsmd.indexOf('# Test state: ' + PLATFORM) === 0 && tsmd.indexOf('\n## Red\n') !== -1) ? true : false;
}, test.limit.quick);
test.run('cognitive reds are out of testState.json\'s tests and reds, and stand in a list of their own, cognitive', 0.8, function () {
  if (!ts) return false;
  const list = Array.isArray(ts.cognitive) ? ts.cognitive : [];
  const code = PLANTED_TESTS.filter(function (r) { return !isCog(r[1]); });
  return (ts.tests === code.length && ts.red === code.filter(function (r) { return r[3] === 0; }).length && (ts.reds || []).every(function (x) { return !isCog(x.suite); }) && list.length === 2 && list.every(function (x) { return (x.script === ZA || x.script === ZB) && isCog(x.suite) && /^zz gap/.test(x.title || x.test || ''); })) || false;
}, test.limit.quick);
const cognitiveSection = function () { return (tsmd.split('\n## Cognitive\n')[1] || '').split('\n## ')[0].split('\n'); };
const cognitiveRows = function () { return cognitiveSection().filter(function (l) { return /^\|/.test(l) && l.indexOf('🔵') !== -1; }); };
const rowOfScript = function (script) { return cognitiveRows().filter(function (l) { return l.indexOf(script) !== -1; })[0] || ''; };
test.run('testState.md tells them apart: under "## Cognitive" a table, one 🔵 row for each file, and none under "## Red"', 0.8, function () {
  if (!tsmd) return false;
  const red = (tsmd.split('\n## Red\n')[1] || '').split('\n## ')[0];
  return (cognitiveRows().length === 2 && !!rowOfScript(ZA) && !!rowOfScript(ZB) && red.indexOf('zz gap') === -1 && red.indexOf('🔵') === -1) || false;
}, test.limit.quick);
test.run('the cognitive table lists the newest checked first', 0.6, function () {
  if (!tsmd) return false;
  const rows = cognitiveRows();
  return (rows.length === 2 && rows[0].indexOf(ZB) !== -1 && rows[1].indexOf(ZA) !== -1) || false;
}, test.limit.quick);
test.run('what every row would repeat titles the table, said once, and no row carries it or a time', 0.8, function () {
  if (!tsmd) return false;
  const said = cognitiveSection().join('\n').split('zz gap title').length - 1;
  return (said === 1 && cognitiveRows().length === 2 && cognitiveRows().every(function (l) { return l.indexOf('zz gap title') === -1 && !/\d{10}/.test(l); })) || false;
}, test.limit.quick);
test.run('a row gives the file, then its highest confidence, then its highest severity, from the latest run of its gaps, two decimals at most', 0.8, function () {
  if (!tsmd) return false;
  const cells = function (script) { const all = rowOfScript(script).split('|').map(function (c) { return c.trim(); }).filter(Boolean); const i = all.findIndex(function (c) { return c.indexOf(script) !== -1; }); return all.slice(i + 1, i + 3).map(Number); };
  return (String(cells(ZA)) === '0.95,0.9' && String(cells(ZB)) === '0.81,0.46') || false;
}, test.limit.quick);
test.run('testState.md holds no raw millisecond time and no number with more than two decimals', 0.6, function () {
  return (!!tsmd && tsmd.indexOf('zz b third red') !== -1 && !/\b\d{13}\b/.test(tsmd) && !/\d\.\d{3,}/.test(tsmd)) || false;
}, test.limit.quick);
let RL = [];
const bulletsUnder = function (heading) {
  const i = RL.indexOf(heading);
  if (i === -1) return null;
  const out = [];
  for (let k = i + 1; k < RL.length && !/^#/.test(RL[k]); k++) if (/^- /.test(RL[k])) out.push(RL[k]);
  return out;
};
const numberIn = function (x) { return Number(String(x).replace(/,/g, '')); };
test.run('the README is written beside them, titled "# Info and Measurements on <platform-name>"', 0.2, function () {
  if (!WR.ready) return false;
  readmeMd = fs.existsSync(path.join(OUT, 'README.md')) ? fs.readFileSync(path.join(OUT, 'README.md'), 'utf8') : '';
  RL = readmeMd.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
  return RL[0] === '# Info and Measurements on ' + PLATFORM || false;
}, test.limit.quick);
test.run('the README\'s second line says, in bold, the day and the UTC time the measurements were taken, and for which commit', 0.2, function () {
  if (!RL.length) return false;
  const stamp = function (d) {
    const day = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    return day + ', ' + d.toISOString().slice(11, 16) + ' UTC';
  };
  const now = Date.now();
  const want = [0, 1, 2].map(function (m) { return 'Measurements were taken on **' + stamp(new Date(now - m * 60000)) + '** for repository commit **' + WR.COMMIT + '**'; });
  return want.indexOf(RL[1]) !== -1 || false;
}, test.limit.quick);
test.run('the README\'s line after that is the heading "## The Machine the Measurements come from"', 0.2, function () {
  if (!RL.length) return false;
  return RL[2] === '## The Machine the Measurements come from' || false;
}, test.limit.quick);
let MACH = null;
test.run('under the machine heading come six bullets: OS, OS version, Node.js version, total RAM, CPU and architecture, in order', 0.2, function () {
  if (!RL.length) return false;
  const b = bulletsUnder('## The Machine the Measurements come from') || [];
  const labels = ['OS/Platform', 'OS Version', 'Node.js Version', 'Total RAM', 'CPU', 'Architecture'];
  MACH = {};
  b.forEach(function (l) { const m = /^- \*\*([^*]+)\*\*: (.+)$/.exec(l); if (m) MACH[m[1]] = m[2]; });
  const got = b.map(function (l) { return (/^- \*\*([^*]+)\*\*:/.exec(l) || [])[1] || l; });
  return JSON.stringify(got) === JSON.stringify(labels) || false;
}, test.limit.quick);
test.run('OS/Platform is node.js\'s name of this system', 0.2, function () {
  if (!MACH) return false;
  const v = String(MACH['OS/Platform'] || '');
  return (v.indexOf(os.type()) !== -1 || v.indexOf(os.platform()) !== -1) || false;
}, test.limit.quick);
test.run('OS Version is node.js\'s release of this system', 0.2, function () {
  if (!MACH) return false;
  const v = String(MACH['OS Version'] || '');
  return (v.indexOf(os.release()) !== -1 || (typeof os.version === 'function' && v.indexOf(os.version()) !== -1)) || false;
}, test.limit.quick);
test.run('Node.js Version is this node.js\'s', 0.2, function () {
  if (!MACH) return false;
  return String(MACH['Node.js Version'] || '').indexOf(process.version) !== -1 || false;
}, test.limit.quick);
test.run('Total RAM is this machine\'s, in MB or GB', 0.2, function () {
  if (!MACH) return false;
  const m = /([\d.,]+)\s*(MB|GB)/.exec(String(MACH['Total RAM'] || ''));
  const bytes = m ? numberIn(m[1]) * (m[2] === 'GB' ? 1073741824 : 1048576) : 0;
  return (bytes > 0 && Math.abs(bytes - os.totalmem()) / os.totalmem() < 0.05) || false;
}, test.limit.quick);
test.run('CPU is its model and its number of cores', 0.2, function () {
  if (!MACH) return false;
  const v = String(MACH.CPU || '');
  const cpus = os.cpus();
  const model = String((cpus[0] && cpus[0].model) || '').trim().replace(/\s+/g, ' ');
  return (!!model && v.replace(/\s+/g, ' ').indexOf(model) !== -1 && new RegExp('\\b' + cpus.length + '\\b').test(v.replace(model, ''))) || false;
}, test.limit.quick);
test.run('Architecture is node.js\'s (x64, arm64)', 0.2, function () {
  if (!MACH) return false;
  return String(MACH.Architecture || '').trim() === os.arch() || false;
}, test.limit.quick);
let SUM = null;
const ISSUES_AT = 4;
const issuesIn = function (b) { const m = /^- The product tree, right now, has (\d[\d,]*) outstanding issues in the test database\.$/.exec(b || ''); return m ? Number(m[1].replace(/,/g, '')) : null; };
test.run('the README\'s "## Summary" comes after the machine, with seven bullets, five when nothing is red', 0.2, function () {
  if (!RL.length) return false;
  SUM = bulletsUnder('## Summary');
  const n = SUM ? issuesIn(SUM[ISSUES_AT]) : null;
  return (!!SUM && RL.indexOf('## Summary') > RL.indexOf('## The Machine the Measurements come from') && n !== null && SUM.length === (n > 0 ? 7 : 5)) || false;
}, test.limit.quick);
test.run('the first summary bullet gives the members a 512 MB relay serves with every stream full, and idle, within the relay\'s own rule', 0.2, function () {
  if (!SUM) return false;
  const m = /^- A SpiritOS relay given 512 MB of RAM serves at least ([\d,]+) members with every stream full, and up to ([\d,]+) idle ones\.$/.exec(SUM[0] || '');
  const limits = SP.requireScript('spirit/limits/script.js');
  const most = Math.floor(512 * 1048576 / (limits.SEAT_STREAMS * limits.STREAM_BACKLOG_MAX));
  return (!!m && numberIn(m[1]) > 0 && numberIn(m[1]) <= most && numberIn(m[2]) > numberIn(m[1])) || false;
}, test.limit.quick);
test.run('the second Summary bullet is "A SpiritOS node at rest uses <MB> MB of RAM."', 0.2, function () {
  if (!SUM) return false;
  const m = /^- A SpiritOS node at rest uses ([\d.,]+) MB of RAM\.$/.exec(SUM[1] || '');
  return (!!m && numberIn(m[1]) > 0 && numberIn(m[1]) < os.totalmem() / 1048576) || false;
}, test.limit.quick);
test.run('the third Summary bullet is "A call to a node on its own machine answers in <ms> ms, the slowest in <ms> ms."', 0.2, function () {
  if (!SUM) return false;
  const m = /^- A call to a node on its own machine answers in ([\d.]+) ms, the slowest in ([\d.]+) ms\.$/.exec(SUM[2] || '');
  return (!!m && Number(m[1]) > 0 && Number(m[1]) <= Number(m[2])) || false;
}, test.limit.quick);
test.run('the fourth summary bullet gives a card request\'s time through a relay, its slowest, and the sealing and signing within it', 0.2, function () {
  if (!SUM) return false;
  const m = /^- A card request through a relay takes ([\d.]+) ms, the slowest ([\d.]+) ms; sealing and signing take ([\d.]+) ms of it\.$/.exec(SUM[3] || '');
  return (!!m && Number(m[1]) > 0 && Number(m[1]) <= Number(m[2]) && Number(m[3]) > 0 && Number(m[3]) <= Number(m[1])) || false;
}, test.limit.quick);
const tracked = function (rel) { return /^spirit\/[\w./-]+\.js$/.test(rel) && PLANTED_TESTS.some(function (r) { return r[0] === rel || r[1] === rel; }); };
const leads = function (rel, n, at) {
  const count = Object.create(null);
  PLANTED_TESTS.filter(function (r) { return r[3] === 0 && !isCog(r[1]); }).forEach(function (r) { count[r[at]] = (count[r[at]] || 0) + 1; });
  const most = Math.max.apply(null, Object.keys(count).map(function (k) { return count[k]; }));
  return count[rel] === n && n === most;
};
test.run('the fifth Summary bullet is "The product tree, right now, has <number> outstanding issues in the test database."', 0.4, function () {
  if (!SUM) return false;
  return /^- The product tree, right now, has \d[\d,]* outstanding issues in the test database\.$/.test(SUM[ISSUES_AT] || '') || false;
}, test.limit.quick);
test.run('the outstanding issues the README counts leave the cognitive reds out', 0.6, function () {
  if (!SUM) return false;
  return issuesIn(SUM[ISSUES_AT]) === PLANTED_TESTS.filter(function (r) { return r[3] === 0 && !isCog(r[1]); }).length || false;
}, test.limit.quick);
test.run('the README says a sentence about cognitive gaps', 0.6, function () {
  return /cognitive[^\n]*\./i.test(readmeMd) || false;
}, test.limit.quick);
test.run('the sixth Summary bullet names the leading module, a script of the tree, with its count of the issues', 0.4, function () {
  if (!SUM) return false;
  if (issuesIn(SUM[ISSUES_AT]) === 0) return SUM.length === 5 || false;
  const m = /^- The leading module responsible for that count is (\S+), with (\d[\d,]*) of them\.$/.exec(SUM[ISSUES_AT + 1] || '');
  const n = m ? Number(m[2].replace(/,/g, '')) : 0;
  return (!!m && tracked(m[1]) && leads(m[1], n, 0) && n <= issuesIn(SUM[ISSUES_AT])) || false;
}, test.limit.quick);
test.run('the seventh Summary bullet names the leading test suite, a suite of the tree, with its count of the issues', 0.4, function () {
  if (!SUM) return false;
  if (issuesIn(SUM[ISSUES_AT]) === 0) return SUM.length === 5 || false;
  const m = /^- The leading test suite contributing to the error count is (\S+), with (\d[\d,]*) of them\.$/.exec(SUM[ISSUES_AT + 2] || '');
  const n = m ? Number(m[2].replace(/,/g, '')) : 0;
  return (!!m && tracked(m[1]) && (/(^|\/)test\//.test(m[1]) || /^spirit\/testicle\/run\/[^/]+\/script\.js$/.test(m[1])) && leads(m[1], n, 1) && n <= issuesIn(SUM[ISSUES_AT])) || false;
}, test.limit.quick);
test.run('no file publishdata wrote holds the raw iterations of a measurement', 0.2, function () {
  if (!WR.ready) return false;
  const long = function (v) { return Array.isArray(v) ? (v.length >= 100 && v.every(function (x) { return typeof x === 'number'; })) || v.some(long) : (!!v && typeof v === 'object' && Object.keys(v).some(function (k) { return long(v[k]); })); };
  const json = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(function (f) { return /\.json$/.test(f); }) : [];
  const holding = json.filter(function (f) { try { return long(JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'))); } catch (e) { return false; } });
  return (json.length > 0 && !holding.length) || false;
}, test.limit.quick);
let LINKS = null;
test.run('the README\'s "## Details" comes after Summary, its bullets links to documents beside the README, the first testState.md', 0.2, function () {
  if (!RL.length) return false;
  const b = bulletsUnder('## Details');
  LINKS = (b || []).map(function (l) { return (/^- .*\]\(([^)]+)\)/.exec(l) || [])[1] || ''; });
  const missing = LINKS.filter(function (f) { return !f || !fs.existsSync(path.join(OUT, f)); });
  return (!!b && RL.indexOf('## Details') > RL.indexOf('## Summary') && LINKS.length >= 3 && LINKS[0] === 'testState.md' && !missing.length) || false;
}, test.limit.quick);
const GENERAL_SUITE = /spirit\/testicle\/run\/[^/]+\/script\.js\b/;
const linkedDoc = function (f) { try { return fs.readFileSync(path.join(OUT, f), 'utf8').split('\n'); } catch (e) { return []; } };
const firstDocWith = function (pick) { for (let i = 1; i < (LINKS || []).length; i++) if (linkedDoc(LINKS[i]).some(pick)) return i; return -1; };
const generalLine = function (l) { return GENERAL_SUITE.test(l) && (l.match(/\b\d+\b/g) || []).length >= 3; };
const ownLine = function (l) { return /\/test\/[\w.-]+\.js\b/.test(l) && !GENERAL_SUITE.test(l) && (l.match(/\b\d+\b/g) || []).length >= 2; };
test.run('a linked document lists the general suites, each with the production files it judges and its green and red counts', 0.2, function () {
  if (!LINKS) return false;
  const i = firstDocWith(generalLine);
  return i > 0 || false;
}, test.limit.quick);
test.run('a second linked document, after that one, lists each production script\'s own suite with its green and red counts', 0.2, function () {
  if (!LINKS) return false;
  const g = firstDocWith(generalLine);
  const o = firstDocWith(ownLine);
  return (g > 0 && o > g) || false;
}, test.limit.quick);
const GT = { suites: null, ms: null };
const generalDocLines = function () { return linkedDoc('generalTests.md'); };
const COLS = ['test', 'reach', 'slowest', 'fastest', 'average', 'green', 'red', 'probability of failure'];
const cellsOf = function (l) { return String(l).replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); }); };
const headerOk = function () { return generalDocLines().some(function (l) { return /^\|/.test(l) && cellsOf(l).join('|') === COLS.join('|'); }); };
const lineOf = function (suite) { return headerOk() ? (generalDocLines().filter(function (l) { return /^\|/.test(l) && /(^|\s)`([^`]+)`$/.test(cellsOf(l)[0]) && /`([^`]+)`$/.exec(cellsOf(l)[0])[1] === suite; })[0] || '') : ''; };
const cellOf = function (l, col) { return cellsOf(l)[COLS.indexOf(col)]; };
const countIn = function (l, col) { const m = /(?:^|\s)(\d[\d,]*)$/.exec(String(cellOf(l, col) || '')); return m ? Number(m[1].replace(/,/g, '')) : NaN; };
const secondsIn = function (l, col) { const m = /^(\d+(?:\.\d+)?) s$/.exec(String(cellOf(l, col) || '')); return m ? Number(m[1]) : NaN; };
function generalSuites() {
  if (GT.suites) return GT.suites;
  if (!ts || !Array.isArray(ts.suites)) return null;
  const by = Object.create(null);
  ts.suites.filter(function (s) { return GENERAL_SUITE.test(s.suite); }).forEach(function (s) {
    const g = by[s.suite] || (by[s.suite] = { suite: s.suite, scripts: [], green: 0, red: 0 });
    g.scripts.push(s.script); g.green += s.green; g.red += s.red;
  });
  let ms = Object.create(null);
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(PLANTED_DB, { readOnly: true });
    try { db.exec('PRAGMA busy_timeout = 5000'); db.prepare('SELECT script, suite, ms FROM suite WHERE deleted = 0').all().forEach(function (r) { ms[r.script + '|' + r.suite] = Number(r.ms) || 0; }); } finally { db.close(); }
  } catch (e) { ms = Object.create(null); }
  Object.keys(by).forEach(function (k) { const g = by[k]; g.times = g.scripts.map(function (s) { return ms[s + '|' + g.suite] || 0; }).filter(function (n) { return n > 0; }); });
  GT.suites = Object.keys(by).map(function (k) { return by[k]; });
  return GT.suites;
}
const sec = function (msv) { return msv >= 10000 ? Math.round(msv / 1000) : Math.round(msv / 100) / 10; };
const listed = function () { return (generalSuites() || []).filter(function (g) { return !!lineOf(g.suite); }); };
const eachGeneral = function (judge) { const all = listed(); return (all.length > 0 && all.every(function (g) { return judge(g, lineOf(g.suite)); })) || false; };
const eachTimed = function (judge) { const all = listed().filter(function (g) { return g.times.length > 0; }); return (all.length > 0 && all.every(function (g) { return judge(g, lineOf(g.suite)); })) || false; };
test.run('generalTests.md gives each general test its reach, the number of script files it tested', 0.2, function () {
  return eachGeneral(function (g, l) { return countIn(l, 'reach') === g.scripts.length; });
}, test.limit.quick);
test.run("below generalTests.md's table, each heading has a line of fine print saying what it means", 0.2, function () {
  const lines = generalDocLines();
  const h = lines.findIndex(function (l) { return /^\|/.test(l) && cellsOf(l).join('|') === COLS.join('|'); });
  if (h < 0) return false;
  let end = h + 1;
  while (end < lines.length && /^\s*\|/.test(lines[end])) end += 1;
  const below = lines.slice(end).map(function (l) { return String(l).replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').replace(/^[-•·\s]+/, '').trim(); });
  return COLS.every(function (word) {
    return below.some(function (p) { const head = p.split(':')[0].toLowerCase(); return p.indexOf(':') !== -1 && head.split(/\s*,\s*/).indexOf(word.toLowerCase()) !== -1 && p.length > head.length + 3; });
  }) || false;
}, test.limit.quick);
test.run('generalTests.md gives each timed general test its slowest run on one script, in seconds', 0.2, function () {
  return eachTimed(function (g, l) { return secondsIn(l, 'slowest') === sec(Math.max.apply(null, g.times)); });
}, test.limit.quick);
test.run('generalTests.md gives each timed general test its fastest run on one script, in seconds', 0.2, function () {
  return eachTimed(function (g, l) { return secondsIn(l, 'fastest') === sec(Math.min.apply(null, g.times)); });
}, test.limit.quick);
test.run('generalTests.md gives each timed general test its average run per script, in seconds', 0.2, function () {
  return eachTimed(function (g, l) { return secondsIn(l, 'average') === sec(g.times.reduce(function (a, b) { return a + b; }, 0) / g.times.length); });
}, test.limit.quick);
test.run('generalTests.md gives each general test its green count', 0.2, function () {
  return eachGeneral(function (g, l) { return countIn(l, 'green') === g.green; });
}, test.limit.quick);
test.run('generalTests.md gives each general test its red count', 0.2, function () {
  return eachGeneral(function (g, l) { return countIn(l, 'red') === g.red; });
}, test.limit.quick);
test.run('generalTests.md gives each general test its probability of failure, reds over reds and greens', 0.2, function () {
  return eachGeneral(function (g, l) {
    const m = /^(\d+(?:\.\d+)?)\s*(%?)$/.exec(String(cellOf(l, 'probability of failure') || ''));
    if (!m || !(g.green + g.red > 0)) return false;
    const shown = Number(m[1]) / (m[2] ? 100 : 1);
    const places = (m[1].split('.')[1] || '').length + (m[2] ? 2 : 0);
    return Math.abs(shown - g.red / (g.green + g.red)) <= 0.5 * Math.pow(10, -places) + 1e-12;
  });
}, test.limit.quick);
const withReds = function () { return listed().filter(function (g) { return g.red > 0; }); };
const withoutReds = function () { return listed().filter(function (g) { return g.red === 0; }); };
test.run('generalTests.md starts the row of a general test with reds with ❌', 0.2, function () {
  const all = withReds();
  return (all.length > 0 && all.every(function (g) { return /^❌ /.test(cellsOf(lineOf(g.suite))[0]); })) || false;
}, test.limit.quick);
test.run('generalTests.md shows a general test\'s red count as ❌ <n> when it has reds', 0.2, function () {
  const all = withReds();
  return (all.length > 0 && all.every(function (g) { return cellOf(lineOf(g.suite), 'red') === '❌ ' + g.red; })) || false;
}, test.limit.quick);
test.run('generalTests.md starts the row of a general test with no red with ✅', 0.2, function () {
  const all = withoutReds();
  return (all.length > 0 && all.every(function (g) { return /^✅ /.test(cellsOf(lineOf(g.suite))[0]); })) || false;
}, test.limit.quick);
const redFiles = function () {
  const by = {};
  ((ts && ts.reds) || []).forEach(function (x) { const b = by[x.script] || (by[x.script] = { script: x.script, max: -1, count: 0, reds: [] }); b.count += 1; b.reds.push(x); if (Number(x.severity) > b.max) b.max = Number(x.severity); });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.max - a.max; });
};
const redRowsIn = function (text) { return String(text || '').split('\n').filter(function (l) { return /^\| *❌ *\|/.test(l); }); };
const topRows = function () { return redRowsIn(tsmd.split('\n## Cognitive\n')[0]); };
const restRows = function () { return redRowsIn((tsmd.split('\n## Red\n')[1] || '').split('\n## ')[0]); };
const cellsIn = function (l) { return l.split('|').slice(1, -1).map(function (c) { return c.trim(); }); };
const fileIn = function (l) { return String(cellsIn(l)[1] || '').replace(/`/g, ''); };
const rightRow = function (l) {
  const b = redFiles().filter(function (x) { return x.script === fileIn(l); })[0];
  if (!b) return false;
  const c = cellsIn(l);
  const rest = c.slice(4).join(' ');
  return Number(c[2]) === b.count && Number(c[3]) === Number(b.max.toFixed(2)) && b.reds.some(function (x) { return Number(x.severity) === b.max && rest.indexOf(x.suite) !== -1 && rest.indexOf(x.title) !== -1; });
};
const bySeverity = function (rows) { return rows.every(function (l, i) { return i === 0 || Number(cellsIn(rows[i - 1])[3]) >= Number(cellsIn(l)[3]); }); };
test.run('testState.md starts with a table of the ten files with the most severe reds, the most severe first', 0.4, function () {
  if (!ts || !tsmd) return false;
  const want = redFiles().slice(0, 10).map(function (b) { return b.script; }).sort();
  return (redFiles().length > 10 && String(topRows().map(fileIn).sort()) === String(want) && bySeverity(topRows())) || false;
}, test.limit.quick);
const redsNotOnTop = function () {
  return redFiles().reduce(function (all, b, i) {
    const worst = i < 10 ? b.reds.filter(function (x) { return Number(x.severity) === b.max; })[0] : null;
    return all.concat(b.reds.filter(function (x) { return x !== worst; }));
  }, []);
};
const redKeyOf = function (l) {
  const c = cellsIn(l);
  const rest = c.slice(3).join(' ');
  const got = ((ts && ts.reds) || []).filter(function (x) { return x.script === fileIn(l) && Number(c[2]) === Number(Number(x.severity).toFixed(2)) && rest.indexOf(x.suite) !== -1 && rest.indexOf(x.title) !== -1; })[0];
  return got ? got.script + '|' + got.suite + '|' + got.title : '';
};
test.run('a row of the top table reads ❌, file, reds, highest severity, then its worst check by suite and title', 0.4, function () {
  if (!ts || !tsmd) return false;
  return (topRows().length === 10 && topRows().every(rightRow)) || false;
}, test.limit.quick);
test.run('the table under "## Red" has one row for every red but the ten shown on top: ❌, file, severity, suite and title', 0.6, function () {
  if (!ts || !tsmd) return false;
  const want = redsNotOnTop().map(function (x) { return x.script + '|' + x.suite + '|' + x.title; }).sort();
  return (want.length > 0 && String(restRows().map(redKeyOf).sort()) === String(want)) || false;
}, test.limit.quick);
test.run('the table under "## Red" lists the most severe first', 0.4, function () {
  const rows = restRows();
  return (rows.length > 1 && rows.every(function (l, i) { return i === 0 || Number(cellsIn(rows[i - 1])[2]) >= Number(cellsIn(l)[2]); })) || false;
}, test.limit.quick);
test.run('run with --only packets, publishdata runs no harness', 0.2, function () {
  if (!WR.ready) return false;
  return (!!r && !onJob(r, 'measurePlatform') && !onJob(r, 'harness and capacity')) ? true : false;
}, test.limit.quick);
test.run('run with --out, publishdata commits nothing and posts nothing', 0.2, function () {
  if (!WR.ready) return false;
  return (git(CLONE, ['rev-parse', 'HEAD']).out === headBefore && r.asks.every(function (a) { return a.args.name !== 'chat.add'; })) ? true : false;
}, test.limit.quick);
test.run('the node\'s own traffic log is read from a copy, untouched', 0.2, function () {
  if (!WR.ready) return false;
  origDb = new DatabaseSync(path.join(CLONE, 'spirit', 'run', 'spirit', 'state', 'node.db'), { readOnly: true });
  rowsNow = origDb.prepare('SELECT COUNT(*) AS n FROM traffic').get().n;
  origDb.close();
  return (rowsNow === ROWS.length) ? true : false;
}, test.limit.quick);

const OTHER = ['windows', 'wsl', 'ubuntu'].filter(function (x) { return x !== PLATFORM; })[0];
test.run('the whole run exits 0 saying it published platform/<platform>/', 0.2, async function () {
  if (!WR.ready) return false;
  fs.rmSync(path.join(CLONE, 'spirit', 'run', 'spirit', 'state'), { recursive: true, force: true });
  trafficLog(CLONE, [ROWS[6]]);
  fs.mkdirSync(path.join(CLONE, 'spirit', 'run', 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(CLONE, 'his-staged.txt'), 'his work in progress\n');
  git(CLONE, ['add', 'his-staged.txt']);
  fs.mkdirSync(path.join(CLONE, 'platform', PLATFORM), { recursive: true });
  fs.writeFileSync(path.join(CLONE, 'platform', PLATFORM, 'his-tool.txt'), 'his tool\n');
  git(CLONE, ['add', 'platform/' + PLATFORM + '/his-tool.txt']);
  git(CLONE, ['commit', '-q', '--only', '-m', 'his tool', '--', 'platform/' + PLATFORM + '/his-tool.txt']);
  fs.appendFileSync(path.join(CLONE, 'platform', PLATFORM, 'his-tool.txt'), 'his edit\n');
  fs.mkdirSync(path.join(CLONE, 'platform', OTHER), { recursive: true });
  fs.writeFileSync(path.join(CLONE, 'platform', OTHER, 'README.md'), '# Info and Measurements on ' + OTHER + '\n');
  git(CLONE, ['add', 'platform/' + OTHER + '/README.md']);
  git(CLONE, ['commit', '-q', '--only', '-m', 'the other platform', '--', 'platform/' + OTHER + '/README.md']);
  before = git(CLONE, ['rev-parse', 'HEAD']).out;
  WHEN.start = Date.now();
  w = await publish(CLONE, ['45440', '--asks', '2'], STOOD_IN);
  WHEN.end = Date.now();
  return (w.status === 0 && onJob(w, 'published platform/' + PLATFORM + '/')) ? true : false;
}, test.limit.slow, { why: 'it runs publishdata and git as processes, its measurement stood in' });
test.run('a finished full run writes times.json: its ms a positive number and its steps five numbers, one for each step of the job', 0.4, function () {
  if (!w || w.status !== 0) return false;
  let f = null;
  try { f = JSON.parse(fs.readFileSync(TIMES_FILE, 'utf8')); } catch (e) { f = null; }
  return (!!f && typeof f.ms === 'number' && f.ms > 0 && Array.isArray(f.steps) && f.steps.length === 5 && f.steps.every(function (x) { return typeof x === 'number' && x >= 0; })) || false;
}, test.limit.quick);
function dayOf(at) { return at.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) + ', ' + at.toISOString().slice(11, 16) + ' UTC'; }
function saysWhen(name) {
  if (!WR.ready || !w || !(WHEN.end >= WHEN.start) || !WHEN.start) return false;
  let text = '';
  try { text = fs.readFileSync(path.join(CLONE, 'platform', PLATFORM, name), 'utf8'); } catch (e) { return false; }
  for (let t = Math.floor(WHEN.start / 60000) * 60000; t <= WHEN.end; t += 60000) { if (text.indexOf(dayOf(new Date(t))) !== -1) return true; }
  return false;
}
test.run('README.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('README.md'); }, test.limit.quick);
test.run('packets.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('packets.md'); }, test.limit.quick);
test.run('platform.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('platform.md'); }, test.limit.quick);
test.run('testState.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('testState.md'); }, test.limit.quick);
test.run('generalTests.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('generalTests.md'); }, test.limit.quick);
test.run('ownSuites.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('ownSuites.md'); }, test.limit.quick);
test.run('relayMemory.md says the day and the UTC time it was made, a minute within the run', 0.2, function () { return saysWhen('relayMemory.md'); }, test.limit.quick);
test.run('the whole run has no harness step, so nothing runs measurePlatform', 0.2, function () {
  if (!WR.ready) return false;
  return (!!w && !onJob(w, 'measurePlatform') && !onJob(w, 'harness and capacity')) ? true : false;
}, test.limit.quick);
test.run('the whole run leaves no worktree behind', 0.2, function () {
  if (!WR.ready) return false;
  return (git(CLONE, ['worktree', 'list', '--porcelain']).out.split('\n').filter(function (l) { return /^worktree /.test(l); }).length === 1) ? true : false;
}, test.limit.quick);
test.run('a count of zero posts is published, and said aloud', 0.2, function () {
  if (!WR.ready) return false;
  return onJob(w, 'the testicle asks counted 0 posts; published as measured') || false;
}, test.limit.quick);
test.run('the whole run makes one commit on its clone', 0.2, function () {
  if (!WR.ready) return false;
  head = git(CLONE, ['rev-parse', 'HEAD']).out;
  return (head !== before && git(CLONE, ['rev-parse', head + '^']).out === before) ? true : false;
}, test.limit.quick);
test.run('the commit carries the standing grant\'s message', 0.2, function () {
  if (!WR.ready) return false;
  return (git(CLONE, ['log', '-1', '--format=%s', head]).out.indexOf('publish: ' + PLATFORM + ' at ' + WR.COMMIT + ' (platform/' + PLATFORM + '/') === 0) ? true : false;
}, test.limit.quick);
test.run('the commit\'s files all lie in platform/<platform>/, but for platform/README.md and the limits file, and none in a folder named after the agent', 0.2, function () {
  if (!WR.ready) return false;
  files = git(CLONE, ['diff-tree', '--no-commit-id', '--name-only', '-r', head]).out.split('\n').filter(Boolean);
  return (files.length > 0 && files.every(function (f) { return f.indexOf('platform/' + PLATFORM + '/') === 0 || f === 'platform/README.md' || f === LIMITS_REL; })) ? true : false;
}, test.limit.quick);
test.run('a whole run leaves the limits file of the tree it runs from as it was, byte for byte', 0.4, function () {
  if (!WR.ready || !w) return false;
  return fs.readFileSync(REAL_LIMITS_FILE).equals(REAL_LIMITS) || false;
}, test.limit.quick);
test.run('a whole run writes this platform\'s member figure into the limits file of the clone it publishes', 0.4, function () {
  if (!WR.ready || !w) return false;
  const want = MEASURED.member.perStream * SP.requireScript('spirit/limits/script.js').SEAT_STREAMS;
  const line = /^var MEMBER_IDLE_BYTES = \{([^}\n]*)\};$/m.exec(fs.readFileSync(path.join(CLONE, LIMITS_REL), 'utf8'));
  return (!!line && new RegExp('(^|[\\s,{])[\'"]?' + PLATFORM.replace(/[.-]/g, '\\$&') + '[\'"]?:\\s*' + want + '\\b').test(line[1])) || false;
}, test.limit.quick);
test.run('the clone\'s limits file is committed with the run', 0.4, function () {
  if (!WR.ready || !files) return false;
  return files.indexOf(LIMITS_REL) !== -1 || false;
}, test.limit.quick);
test.run('the commit\'s files include packets, platform and README', 0.2, function () {
  if (!WR.ready) return false;
  return (['packets.json', 'packets.md', 'platform.md', 'README.md'].every(function (f) { return files.indexOf('platform/' + PLATFORM + '/' + f) !== -1; })) ? true : false;
}, test.limit.quick);
let PR = null;
test.run('platform/README.md is committed with the platform\'s files', 0.2, function () {
  if (!WR.ready) return false;
  PR = fs.existsSync(path.join(CLONE, 'platform', 'README.md')) ? fs.readFileSync(path.join(CLONE, 'platform', 'README.md'), 'utf8').split('\n').map(function (l) { return l.trim(); }).filter(Boolean) : null;
  return (files.indexOf('platform/README.md') !== -1 && !!PR) || false;
}, test.limit.quick);
test.run('platform/README.md is titled "Measurements exists for the following platforms"', 0.2, function () {
  if (!PR) return false;
  return /^(#+\s*)?Measurements exists for the following platforms$/.test(PR[0] || '') || false;
}, test.limit.quick);
test.run('platform/README.md then links each platform folder\'s README.md, this machine\'s and the other\'s, one bullet each, nothing else', 0.2, function () {
  if (!PR) return false;
  const rest = PR.slice(1);
  const named = rest.map(function (l) { const m = /^- \[([a-z0-9._-]+)\]\(([a-z0-9._-]+)\/README\.md\)$/.exec(l); return m && m[1] === m[2] ? m[1] : null; });
  const want = [PLATFORM, OTHER].sort();
  return (named.every(Boolean) && JSON.stringify(named.slice().sort()) === JSON.stringify(want)) || false;
}, test.limit.quick);
test.run('only the files publishdata wrote are committed: his tool in the platform folder is not, and his edit is still there', 0.2, function () {
  if (!WR.ready) return false;
  const edited = fs.readFileSync(path.join(CLONE, 'platform', PLATFORM, 'his-tool.txt'), 'utf8');
  return (files.indexOf('platform/' + PLATFORM + '/his-tool.txt') === -1 && /his edit/.test(edited)) ? true : false;
}, test.limit.quick);
test.run('what he had staged stays staged, and uncommitted', 0.2, function () {
  if (!WR.ready) return false;
  return (git(CLONE, ['diff', '--cached', '--name-only']).out === 'his-staged.txt') ? true : false;
}, test.limit.quick);
test.run('the commit is pushed, so the origin is at it', 0.2, function () {
  if (!WR.ready) return false;
  return (git(ORIGIN, ['rev-parse', 'refs/heads/master']).out === head) ? true : false;
}, test.limit.quick);
let moved = '', w2 = null;
test.run('another clone pushes a commit of its own to the origin', 0.2, function () {
  if (!WR.ready) return false;
  git(BARE_CLONE, ['pull', '-q', 'origin', 'master']);
  fs.writeFileSync(path.join(BARE_CLONE, 'someone-else.txt'), 'pushed meanwhile\n');
  git(BARE_CLONE, ['add', 'someone-else.txt']);
  git(BARE_CLONE, ['commit', '-q', '-m', 'someone else']);
  git(BARE_CLONE, ['push', '-q', 'origin', 'master']);
  moved = git(ORIGIN, ['rev-parse', 'refs/heads/master']).out;
  return (!!moved && moved !== head) || false;
}, test.limit.slow, { why: 'it pulls, commits and pushes with git' });
test.run('published again, publishdata exits 0 though the origin moved on', 0.2, async function () {
  if (!moved) return false;
  w2 = await publish(CLONE, ['45440', '--asks', '1'], STOOD_IN);
  return (w2.status === 0) ? true : false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('the origin then holds the new commit on top of the other clone\'s', 0.2, function () {
  if (!w2) return false;
  const top = git(ORIGIN, ['rev-parse', 'refs/heads/master']).out;
  const ancestor = git(ORIGIN, ['merge-base', '--is-ancestor', moved, top]).status === 0;
  return (top !== moved && ancestor && git(ORIGIN, ['log', '-1', '--format=%s', top]).out.indexOf('platform/' + PLATFORM + '/') !== -1) ? true : false;
}, test.limit.quick);
const THIRD = ['windows', 'wsl', 'ubuntu'].filter(function (x) { return x !== PLATFORM && x !== OTHER; })[0];
const listOnOrigin = function () {
  const s = git(ORIGIN, ['show', 'refs/heads/master:platform/README.md']).out;
  return s.split('\n').map(function (l) { const m = /^- \[([a-z0-9._-]+)\]\(([a-z0-9._-]+)\/README\.md\)$/.exec(l.trim()); return m && m[1] === m[2] ? m[1] : null; }).filter(Boolean).sort();
};
const foldersOnOrigin = function () {
  return git(ORIGIN, ['ls-tree', '--name-only', 'refs/heads/master', 'platform/']).out.split('\n').map(function (l) { return l.replace(/^platform\//, ''); })
    .filter(function (p) { return /^[a-z0-9][a-z0-9._-]*$/.test(p) && git(ORIGIN, ['cat-file', '-e', 'refs/heads/master:platform/' + p + '/README.md']).status === 0; }).sort();
};
let w3 = null;
test.run('published while another machine pushed its platform\'s line to platform/README.md, publishdata exits 0', 0.2, async function () {
  if (!w2) return false;
  git(BARE_CLONE, ['pull', '-q', 'origin', 'master']);
  fs.writeFileSync(path.join(BARE_CLONE, 'platform', 'README.md'), '# Measurements exists for the following platforms\n\n- [' + OTHER + '](' + OTHER + '/README.md)\n');
  git(BARE_CLONE, ['commit', '-q', '-m', 'a list without this platform', '--', 'platform/README.md']);
  git(BARE_CLONE, ['push', '-q', 'origin', 'master']);
  git(CLONE, ['pull', '-q', '--rebase', '--autostash', 'origin', 'master']);
  fs.mkdirSync(path.join(BARE_CLONE, 'platform', THIRD), { recursive: true });
  fs.writeFileSync(path.join(BARE_CLONE, 'platform', THIRD, 'README.md'), '# Info and Measurements on ' + THIRD + '\n');
  fs.writeFileSync(path.join(BARE_CLONE, 'platform', 'README.md'), '# Measurements exists for the following platforms\n\n- [' + OTHER + '](' + OTHER + '/README.md)\n- [' + THIRD + '](' + THIRD + '/README.md)\n');
  git(BARE_CLONE, ['add', 'platform/' + THIRD + '/README.md', 'platform/README.md']);
  git(BARE_CLONE, ['commit', '-q', '-m', 'publish: ' + THIRD]);
  git(BARE_CLONE, ['push', '-q', 'origin', 'master']);
  w3 = await publish(CLONE, ['45440', '--asks', '1'], STOOD_IN);
  return (w3.status === 0) ? true : false;
}, test.limit.slow, { why: 'it pushes with git and runs publishdata, its measurement stood in' });
test.run('the origin\'s platform/README.md then lists every platform folder the origin holds', 0.2, function () {
  if (!w3) return false;
  const want = foldersOnOrigin();
  return (want.length === 3 && JSON.stringify(listOnOrigin()) === JSON.stringify(want)) ? true : false;
}, test.limit.quick);

let ws = null;
const SIDE = { before: '' };
test.run('published from a clone on another branch, publishdata exits 0', 0.2, async function () {
  if (!w3) return false;
  git(CLONE, ['pull', '-q', '--rebase', '--autostash', 'origin', 'master']);
  SIDE.before = git(ORIGIN, ['rev-parse', 'refs/heads/master']).out;
  if (git(CLONE, ['checkout', '-q', '-b', 'side']).status !== 0) return false;
  try { ws = await publish(CLONE, ['45440', '--asks', '1'], STOOD_IN); }
  finally { SIDE.branch = git(CLONE, ['rev-parse', '--abbrev-ref', 'HEAD']).out; git(CLONE, ['checkout', '-q', 'master']); }
  return (ws.status === 0) ? true : false;
}, test.limit.slow, { why: 'it runs publishdata from a branch, its measurement stood in' });
test.run('the origin\'s master then holds the publish commit made on the other branch', 0.2, function () {
  if (!ws || !SIDE.before) return false;
  const now = git(ORIGIN, ['rev-parse', 'refs/heads/master']).out;
  const subject = git(ORIGIN, ['log', '-1', '--format=%s', 'refs/heads/master']).out;
  return (now !== SIDE.before && /^publish:/.test(subject)) ? true : false;
}, test.limit.quick);
test.run('the origin holds no branch named after the clone\'s other branch', 0.2, function () {
  if (!ws || ws.status !== 0) return false;
  return (git(ORIGIN, ['rev-parse', '--verify', '--quiet', 'refs/heads/side']).status !== 0) ? true : false;
}, test.limit.quick);
test.run('the clone is still on its other branch when the run ends', 0.2, function () {
  if (!ws || ws.status !== 0) return false;
  return (SIDE.branch === 'side') ? true : false;
}, test.limit.quick);

test.run('the whole run publishes its five steps as its job\'s progress, in order, each with words', 0.2, function () {
  if (!WR.ready || !w) return false;
  const pr = w.progress || [];
  const steps = pr.map(function (x) { return x.done; });
  return (pr.length >= 5 && pr.every(function (x, i) { return x.total === 5 && x.text.trim().length > 0 && (i === 0 || x.done >= pr[i - 1].done); }) && [1, 2, 3, 4, 5].every(function (n) { return steps.indexOf(n) !== -1; }) && steps[0] === 1) ? true : false;
}, test.limit.quick);
test.run('a look publishes the steps it takes, and not the commit', 0.2, function () {
  if (!WR.ready || !r) return false;
  const pr = r.progress || [];
  const steps = pr.map(function (x) { return x.done; });
  return (pr.length >= 4 && pr.every(function (x, i) { return x.total === 5 && (i === 0 || x.done >= pr[i - 1].done); }) && [1, 2, 3, 4].every(function (n) { return steps.indexOf(n) !== -1; }) && steps.indexOf(5) === -1) ? true : false;
}, test.limit.quick);
test.run('a whole run prints nothing: nothing on its stdout or its stderr', 0.2, function () {
  if (!WR.ready || !w) return false;
  return silent(w) || false;
}, test.limit.quick);
test.run('a look prints nothing: nothing on its stdout or its stderr', 0.2, function () {
  if (!WR.ready || !r) return false;
  return silent(r) || false;
}, test.limit.quick);
test.run('no summary line is posted to Desk', 0.2, function () {
  if (!WR.ready) return false;
  post = w.asks.filter(function (a) { return a.verb !== 'busy' && a.verb !== 'run.all.cancel' && a.verb !== 'preferences'; });
  return (w.asks.length > 0 && post.length === 0) ? true : false;
}, test.limit.quick);

const TELLS = ['a lab node at rest, 30 s', 'the lab relay', 'six lab nodes on the lab relay']
  .concat([1, 2, 3].map(function (k) { return 'round ' + k + ' of 7: ' + k + (k === 1 ? ' pair' : ' pairs') + ' at once, 180 requests a sender, ' + (180 * k) + ' in all'; }))
  .concat([3, 4, 5, 6].map(function (n) { return 'round ' + (n + 1) + ' of 7: ' + n + ' nodes each to all the others, 180 requests a sender, ' + (180 * n) + ' in all'; }))
  .concat(['what a member costs: a lab relay of its own, 100 members more at a time, up to 400']);
const ROUND_IS = [/\b1 pair\b/, /\b2 pairs\b/, /\b3 pairs\b/, /\b3 nodes\b/, /\b4 nodes\b/, /\b5 nodes\b/, /\b6 nodes\b/];
const TOLD = {};
const roundUpdates = function () {
  const pr = (TOLD.run && TOLD.run.progress) || [];
  let from = 0;
  return ROUND_IS.map(function (re) {
    for (let i = from; i < pr.length; i++) if (re.test(pr[i].text) && /\b180 requests a sender\b/.test(pr[i].text)) { from = i + 1; return pr[i]; }
    return null;
  });
};
test.run('the job\'s progress names each of the seven rounds in order, with its pairs or nodes and its 180 requests a sender', 0.4, async function () {
  TOLD.run = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'told'), '--asks', '1'], Object.assign({}, STOOD_IN, { PD_TELL: JSON.stringify(TELLS) }));
  return roundUpdates().every(Boolean) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('the job\'s progress names the member cost', 0.2, function () {
  const pr = (TOLD.run && TOLD.run.progress) || [];
  return pr.some(function (x) { return /\bmember costs?\b/.test(x.text); }) || false;
}, test.limit.quick);
test.run('the rounds come under step 4 of 5, measuring', 0.2, function () {
  const ups = roundUpdates();
  return (ups.every(Boolean) && ups.every(function (x) { return x.done === 4 && x.total === 5; })) || false;
}, test.limit.quick);
test.run('a run publishes at most 40 progress updates, never one a second', 0.2, function () {
  const pr = (TOLD.run && TOLD.run.progress) || [];
  return (roundUpdates().every(Boolean) && pr.length <= 40) || false;
}, test.limit.quick);
const PAUSE = {};
const look = async function (name, env) {
  return await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'pause-' + name), '--asks', '1'], Object.assign({}, STOOD_IN, env));
};
const firstAt = function (all, pick) { for (let i = 0; i < all.length; i++) if (pick(all[i])) return i; return -1; };
const lastAt = function (all, pick) { for (let i = all.length - 1; i >= 0; i--) if (pick(all[i])) return i; return -1; };
const setsInteractive = function (v) { return function (x) { return x.verb === 'preferences' && !!x.args && !!x.args.preferences && x.args.preferences.interactive === v; }; };
const isMeasure = function (x) { return !!x.measure; };
test.run('found in auto with nothing running, a look asks testicle to go interactive before it measures', 0.4, async function () {
  if (!WR.ready) return false;
  PAUSE.auto = await look('auto', {});
  const all = PAUSE.auto.all || [];
  const set = firstAt(all, setsInteractive(true)), m = firstAt(all, isMeasure);
  return (set !== -1 && m !== -1 && set < m) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('found in auto, it sets testicle back to auto after it has measured', 0.4, function () {
  if (!PAUSE.auto) return false;
  const all = PAUSE.auto.all || [];
  const back = lastAt(all, setsInteractive(false)), m = firstAt(all, isMeasure);
  return (m !== -1 && back > m && lastAt(all, function (x) { return x.verb === 'preferences' && !!x.args && !!x.args.preferences && typeof x.args.preferences.interactive === 'boolean'; }) === back) || false;
}, test.limit.quick);
test.run('with a run in progress, it measures only once testicle has stopped being busy', 0.4, async function () {
  if (!WR.ready) return false;
  PAUSE.busy = await look('busy', { PD_BUSY_N: '3' });
  const all = PAUSE.busy.all || [];
  const set = firstAt(all, setsInteractive(true)), m = firstAt(all, isMeasure);
  const between = all.slice(set + 1, m).filter(function (x) { return x.verb === 'busy'; });
  return (set !== -1 && m > set && between.some(function (x) { return x.answer === true; }) && between.length > 0 && between[between.length - 1].answer === false) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('with a run in progress, publishdata cancels it and holds the labs in one ask: run.all.cancel, then preferences interactive true with labsHeld true, both before it measures', 0.9, function () {
  if (!PAUSE.busy) return false;
  const all = PAUSE.busy.all || [];
  const cancel = firstAt(all, function (x) { return x.verb === 'run.all.cancel'; });
  const hold = firstAt(all, function (x) { return setsInteractive(true)(x) && x.args.preferences.labsHeld === true; });
  const m = firstAt(all, isMeasure);
  return (cancel !== -1 && hold > cancel && m > hold) || false;
}, test.limit.quick);
test.run('with a run in progress, its job says it waits for testicle, after the pause and before it measures', 0.4, function () {
  if (!PAUSE.busy) return false;
  const all = PAUSE.busy.all || [];
  const set = firstAt(all, setsInteractive(true)), m = firstAt(all, isMeasure);
  const says = firstAt(all, function (x) { return !!x.progress && /testicle/i.test(x.progress.text) && /wait/i.test(x.progress.text); });
  return (set !== -1 && m !== -1 && says > set && says < m) || false;
}, test.limit.quick);
test.run('a run whose measuring fails still sets testicle back to auto, as it found it', 0.4, async function () {
  if (!WR.ready) return false;
  PAUSE.fail = await look('fail', { PD_MEASURE_FAIL: '1' });
  const all = PAUSE.fail.all || [];
  const m = firstAt(all, isMeasure), back = lastAt(all, setsInteractive(false));
  return (PAUSE.fail.status !== 0 && firstAt(all, setsInteractive(true)) !== -1 && m !== -1 && back > m) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
const CRASH = {};
const crashed = async function (kind) { return CRASH[kind] || (CRASH[kind] = await look('crash-' + kind, { PD_MEASURE_THROW: kind })); };
const failedWith = function (r, text) { return !!r && (r.jobs || []).some(function (j) { return j.status === 'failed' && String(j.error).indexOf(text) !== -1; }); };
const setBack = function (r) { const all = (r && r.all) || []; const m = firstAt(all, isMeasure); return firstAt(all, setsInteractive(true)) !== -1 && m !== -1 && lastAt(all, setsInteractive(false)) > m; };
test.run('a throw at once in the measuring ends the job failed with its message', 0.4, async function () {
  if (!WR.ready) return false;
  return failedWith(await crashed('sync'), 'zz crashed at once') || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement crashing' });
test.run('a throw in a timer during the measuring ends the job failed with its message', 0.4, async function () {
  if (!WR.ready) return false;
  return failedWith(await crashed('timer'), 'zz crashed in a timer') || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement crashing' });
test.run('a rejection no one handles during the measuring ends the job failed with its message', 0.4, async function () {
  if (!WR.ready) return false;
  return failedWith(await crashed('reject'), 'zz rejected unhandled') || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement crashing' });
test.run('after a throw at once, testicle is set back to auto as it was found', 0.4, function () { return (!!CRASH.sync && setBack(CRASH.sync)) || false; }, test.limit.quick);
test.run('after a throw in a timer, testicle is set back to auto as it was found', 0.4, function () { return (!!CRASH.timer && setBack(CRASH.timer)) || false; }, test.limit.quick);
test.run('after a rejection no one handles, testicle is set back to auto as it was found', 0.4, function () { return (!!CRASH.reject && setBack(CRASH.reject)) || false; }, test.limit.quick);
const STALL = {};
const stalled = async function () {
  if (!STALL.r) STALL.r = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'pause-hang'), '--asks', '1', '--stall', '10'], Object.assign({}, STOOD_IN, { PD_MEASURE_THROW: 'hang' }));
  return STALL.r;
};
test.run('a run whose measuring never answers does not end as a success: it exits failed', 0.4, async function () {
  if (!WR.ready) return false;
  const r = await stalled();
  return (!!r && r.status !== 0 && r.status !== null) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process until its stall limit, shortened to 10 s' });
test.run('a run whose measuring never answers ends its job failed, the error naming the last line the run said', 0.4, function () {
  if (!STALL.r) return false;
  const last = (STALL.r.progress || []).map(function (p) { return p.text; }).filter(Boolean).pop() || '';
  return (!!last && failedWith(STALL.r, last)) || false;
}, test.limit.quick);
test.run('after a run that gave up on a measuring that never answers, testicle is set back to auto as it was found', 0.6, function () { return (!!STALL.r && setBack(STALL.r)) || false; }, test.limit.quick);
test.run('in debug mode, a run whose measuring is silent for 15 s and then answers finishes, its job not failed', 0.4, async function () {
  if (!WR.ready) return false;
  const r = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'pause-silent'), '--asks', '1', '--debug', 'true'], Object.assign({}, STOOD_IN, { PD_MEASURE_SILENT_MS: '15000' }));
  return (r.status === 0 && !(r.jobs || []).some(function (j) { return j.status === 'failed'; })) || false;
}, test.limit.long, { why: 'it runs publishdata as a process, its measuring silent 15 s, which alone fills the limit of a slow test' });
const modeSets = function (all) { return all.filter(function (x) { return x.verb === 'preferences' && !!x.args && !!x.args.preferences && typeof x.args.preferences.interactive === 'boolean'; }); };
const modeReads = function (all) { return all.filter(function (x) { return x.verb === 'preferences' && !(x.args && x.args.preferences); }); };
const lastModeIs = function (all, v) { const sets = modeSets(all); return sets.length > 0 && sets[sets.length - 1].args.preferences.interactive === v; };
const CLASSIFY = {};
test.run('found interactive with scripts owed a classification, it sets testicle to auto before it measures', 0.5, async function () {
  if (!WR.ready) return false;
  CLASSIFY.kept = await look('kept', { PD_INTERACTIVE: 'true', PD_OWED: '3' });
  const all = CLASSIFY.kept.all || [];
  const set = firstAt(all, setsInteractive(false)), m = firstAt(all, isMeasure);
  return (CLASSIFY.kept.status === 0 && set !== -1 && m !== -1 && set < m) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in, three scripts owed a classification' });
test.run('it measures only once no script is owed a classification, the deleted and the settled ones not counted', 0.5, function () {
  if (!CLASSIFY.kept) return false;
  const all = CLASSIFY.kept.all || [];
  const done = firstAt(all, function (x) { return !!x.classified && x.classified.left === 0; }), m = firstAt(all, isMeasure);
  return (done !== -1 && m !== -1 && done < m) || false;
}, test.limit.quick);
test.run('found interactive, it puts testicle back to interactive after it has measured, its last mode set', 0.5, function () {
  if (!CLASSIFY.kept) return false;
  const all = CLASSIFY.kept.all || [];
  const m = firstAt(all, isMeasure);
  return (m !== -1 && lastModeIs(all, true) && lastAt(all, setsInteractive(true)) > m) || false;
}, test.limit.quick);
test.run('it reads testicle\'s mode once, before it sets any', 0.5, function () {
  if (!CLASSIFY.kept) return false;
  const all = CLASSIFY.kept.all || [];
  const reads = modeReads(all);
  const firstSet = firstAt(all, function (x) { return x.verb === 'preferences' && !!x.args && !!x.args.preferences && typeof x.args.preferences.interactive === 'boolean'; });
  return (reads.length === 1 && firstSet !== -1 && all.indexOf(reads[0]) < firstSet) || false;
}, test.limit.quick);
test.run('found in auto with scripts owed a classification, it measures only once none is owed', 0.5, async function () {
  if (!WR.ready) return false;
  CLASSIFY.auto = await look('owedauto', { PD_OWED: '2' });
  const all = CLASSIFY.auto.all || [];
  const done = firstAt(all, function (x) { return !!x.classified && x.classified.left === 0; }), m = firstAt(all, isMeasure);
  return (CLASSIFY.auto.status === 0 && done !== -1 && m !== -1 && done < m) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in, two scripts owed a classification' });
test.run('found in auto with scripts owed a classification, it puts testicle back to auto after it has measured', 0.5, function () {
  if (!CLASSIFY.auto) return false;
  const all = CLASSIFY.auto.all || [];
  const m = firstAt(all, isMeasure);
  return (m !== -1 && lastModeIs(all, false) && lastAt(all, setsInteractive(false)) > m) || false;
}, test.limit.quick);
const NEVER = {};
const neverClassified = async function () {
  if (!NEVER.r) NEVER.r = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'pause-never'), '--asks', '1', '--stall', '6'], Object.assign({}, STOOD_IN, { PD_INTERACTIVE: 'true', PD_OWED: '2', PD_CLASSIFY_NEVER: '1' }));
  return NEVER.r;
};
test.run('when the classification never falls, the run ends failed and measures nothing', 0.5, async function () {
  if (!WR.ready) return false;
  const r = await neverClassified();
  const all = r.all || [];
  return (r.status !== 0 && r.status !== null && (r.jobs || []).some(function (j) { return j.status === 'failed'; }) && firstAt(all, isMeasure) === -1) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process until its stall limit, shortened to 6 s, with nothing ever classified' });
test.run('when the classification never falls, testicle is put back to interactive as it was found', 0.5, function () {
  if (!NEVER.r) return false;
  const all = NEVER.r.all || [];
  return (firstAt(all, setsInteractive(false)) !== -1 && lastModeIs(all, true)) || false;
}, test.limit.quick);

const filesAtSet = function (all) { return all.filter(function (x) { return Object.prototype.hasOwnProperty.call(x, 'modeFileAtSet'); }).map(function (x) { return x.modeFileAtSet; }); };
test.run('found interactive, publishdata has written spirit/state/job/publishdata/mode.json {interactive: true} before it first sets the mode, and the file is gone after a run that put the mode back itself', 0.7, function () {
  if (!CLASSIFY.kept) return false;
  const seen = filesAtSet(CLASSIFY.kept.all || []);
  return (seen.length > 0 && JSON.stringify(seen[0]) === '{"interactive":true}' && !fs.existsSync(MODE_FILE)) || false;
}, test.limit.quick);
test.run('found in auto, the file holds {interactive: false} at its first mode set, whatever the later sets', 0.7, function () {
  if (!CLASSIFY.auto) return false;
  const seen = filesAtSet(CLASSIFY.auto.all || []);
  return (seen.length > 0 && JSON.stringify(seen[0]) === '{"interactive":false}' && !fs.existsSync(MODE_FILE)) || false;
}, test.limit.quick);
test.run('a run that ends failed after it put the mode back itself leaves no mode.json', 0.7, function () {
  if (!NEVER.r) return false;
  const seen = filesAtSet(NEVER.r.all || []);
  return (seen.length > 0 && JSON.stringify(seen[0]) === '{"interactive":true}' && !fs.existsSync(MODE_FILE)) || false;
}, test.limit.quick);
test.run('the mode is read once and the file keeps what was read: every set that follows sees the same file', 0.7, function () {
  if (!CLASSIFY.kept) return false;
  const seen = filesAtSet(CLASSIFY.kept.all || []);
  return (seen.length >= 2 && !!seen[0] && seen.slice(0, -1).every(function (x) { return JSON.stringify(x) === JSON.stringify(seen[0]); })) || false;
}, test.limit.quick);
test.run('its first act towards testicle is to clear the lab hold, labsHeld false, before it asks busy or reads or sets the mode: a run killed before it left the hold on', 0.9, function () {
  if (!CLASSIFY.kept) return false;
  const first = (CLASSIFY.kept.all || []).filter(function (x) { return !!x.verb; })[0];
  return (!!first && first.verb === 'preferences' && !!first.args && !!first.args.preferences && first.args.preferences.labsHeld === false && !('interactive' in first.args.preferences)) || false;
}, test.limit.quick);
test.run('the same when it finds testicle in auto: the clear of the hold is its first act', 0.9, function () {
  if (!CLASSIFY.auto) return false;
  const first = (CLASSIFY.auto.all || []).filter(function (x) { return !!x.verb; })[0];
  return (!!first && first.verb === 'preferences' && !!first.args && !!first.args.preferences && first.args.preferences.labsHeld === false && !('interactive' in first.args.preferences)) || false;
}, test.limit.quick);
const STOP = {};
const platformFiles = function () {
  const dir = path.join(CLONE, 'platform', PLATFORM);
  const out = {};
  (function walk(d, rel) {
    let names = [];
    try { names = fs.readdirSync(d); } catch (e) { return; }
    names.forEach(function (n) { const p = path.join(d, n); const r = rel ? rel + '/' + n : n; try { if (fs.statSync(p).isDirectory()) walk(p, r); else out[r] = fs.readFileSync(p).toString('base64'); } catch (e) {  } });
  })(dir, '');
  return out;
};
const treeNow = function () {
  const st = git(CLONE, ['status', '--porcelain', '--untracked-files=all']).out;
  const bytes = st.split('\n').filter(Boolean).map(function (l) { const p = l.slice(3); let b = ''; try { b = fs.readFileSync(path.join(CLONE, p)).toString('base64'); } catch (e) { b = '-'; } return p + '=' + b; });
  return st + '\n' + bytes.join('\n');
};
test.run('a whole run whose measuring fails exits failed', 0.4, async function () {
  if (!WR.ready) return false;
  STOP.status = treeNow();
  STOP.files = JSON.stringify(platformFiles());
  STOP.head = git(CLONE, ['rev-parse', 'HEAD']).out;
  STOP.run = await publish(CLONE, ['45440', '--asks', '1'], Object.assign({}, STOOD_IN, { PD_MEASURE_FAIL: '1' }));
  return (STOP.run.status !== 0 && STOP.run.status !== null) || false;
}, test.limit.slow, { why: 'it runs publishdata and git as processes, its measurement stood in and failing' });
test.run('a run that stops leaves the clone working tree as it was, untracked files and their bytes included', 0.4, function () {
  if (!STOP.run) return false;
  return (treeNow() === STOP.status) || false;
}, test.limit.quick);
test.run('a run that stops writes and changes no file in platform/<platform>/', 0.4, function () {
  if (!STOP.run) return false;
  return (JSON.stringify(platformFiles()) === STOP.files) || false;
}, test.limit.quick);
test.run('a run that stops makes no commit', 0.4, function () {
  if (!STOP.run) return false;
  return (git(CLONE, ['rev-parse', 'HEAD']).out === STOP.head) || false;
}, test.limit.quick);

const FWD = path.join(TMP, 'forward');
const AHEAD = 'scratch.txt';
const FF = {};
test.run('a clean clone, behind origin by another clone commit outside platform/, publishes and exits 0', 0.2, async function () {
  if (!WR.ready) return false;
  git(TMP, ['clone', '-q', ORIGIN, FWD]);
  if (!fs.existsSync(path.join(FWD, '.git'))) return false;
  git(FWD, ['config', 'user.name', 'publishdata test']); git(FWD, ['config', 'user.email', 'publishdata@test.invalid']); git(FWD, ['config', 'commit.gpgsign', 'false']);
  trafficLog(FWD, ROWS);
  if (git(FWD, ['status', '--porcelain']).out !== '') return false;
  git(BARE_CLONE, ['pull', '-q', 'origin', 'master']);
  fs.writeFileSync(path.join(BARE_CLONE, AHEAD), 'from the other clone, ' + Date.now() + '\n');
  git(BARE_CLONE, ['add', AHEAD]);
  git(BARE_CLONE, ['commit', '-q', '-m', 'the other clone, outside platform']);
  if (git(BARE_CLONE, ['push', '-q', 'origin', 'master']).status !== 0) return false;
  FF.run = await publish(FWD, ['45440', '--asks', '1'], STOOD_IN);
  return (FF.run.status === 0) || false;
}, test.limit.slow, { why: 'it clones, pushes from another clone and runs publishdata, its measurement stood in' });
test.run("after the publish, the clone's working tree is clean", 0.2, function () {
  if (!FF.run || FF.run.status !== 0) return false;
  return (git(FWD, ['status', '--porcelain', '--untracked-files=all']).out === '') || false;
}, test.limit.quick);
test.run("after the publish, the other clone's file holds origin's version in the clone", 0.2, function () {
  if (!FF.run || FF.run.status !== 0) return false;
  const theirs = git(ORIGIN, ['show', 'refs/heads/master:' + AHEAD]).out;
  let mine = null; try { mine = fs.readFileSync(path.join(FWD, AHEAD), 'utf8').trim(); } catch (e) { mine = null; }
  return (!!theirs && mine === theirs) || false;
}, test.limit.quick);

test.run('the real tree\'s limits file is as it was when the suite loaded: no run wrote into it', 0.6, function () {
  let now = null;
  try { now = fs.readFileSync(REAL_LIMITS_FILE); } catch (e) { return false; }
  return now.equals(REAL_LIMITS) || false;
}, test.limit.quick);
test.run('started as the node starts it, through the launcher with --pipe, its server stays up and answers on its pipe', 0.8, async function () {
  const pipe = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/app/adapter/script.js').pipePathFor(TMP, 'spirit/app/testicle/job/publishdata', process.platform);
  fs.mkdirSync(path.join(TMP, 'served'), { recursive: true });
  const env = Object.assign({}, process.env, { SPIRIT_CALLBACK_URL: 'http://localhost:1/spirit' });
  delete env.SPIRIT_JOB_ID;
  const kid = require('child_process').spawn(process.execPath, [path.join(RUN, 'spirit', 'server', 'script.js'), '--app', 'spirit/app/testicle/job/publishdata/cgi/script.js', '{}', '--pipe', pipe, '--state', path.join(TMP, 'served'), '--node', JSON.stringify({ name: 'zz', publicKey: 'zz', ownerKey: '' })], { cwd: RUN, env: env, stdio: 'ignore', windowsHide: true });
  const reached = function () { return new Promise(function (done) { const s = require('net').connect(pipe, function () { s.destroy(); done(true); }); s.on('error', function () { done(false); }); }); };
  let up = false;
  for (let i = 0; i < 200 && !up && kid.exitCode === null; i++) { await new Promise(function (r) { setTimeout(r, 50); }); up = await reached(); }
  const alive = kid.exitCode === null;
  kid.kill();
  return (up && alive) || false;
}, test.limit.slow, { why: 'it starts publishdata as a process and waits for its pipe' });
test.run('with testicle writing its database as it reads, the test state is still written', 0.8, async function () {
  if (!WR.ready) return false;
  const holder = require('child_process').spawn(process.execPath, ['-e', "const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(process.argv[1]); db.exec('BEGIN EXCLUSIVE'); process.stdout.write('held'); setTimeout(function () { db.exec('COMMIT'); db.close(); }, 4000);", PLANTED_DB], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  const held = await new Promise(function (done) { holder.stdout.once('data', function () { done(true); }); holder.once('exit', function () { done(false); }); });
  const dir = path.join(TMP, 'locked');
  const run = held ? await publish(CLONE, ['45440', '--only', 'packets', '--out', dir, '--asks', '1'], STOOD_IN) : null;
  holder.kill();
  return (!!run && run.status === 0 && fs.existsSync(path.join(dir, 'testState.json'))) || false;
}, test.limit.slow, { why: 'it holds the database locked and runs publishdata as a process' });
const heldOf = function (a) { return !!a && a.verb === 'preferences' && !!a.args && !!a.args.preferences && 'labsHeld' in a.args.preferences ? a.args.preferences.labsHeld : null; };
test.run('publishdata sets labsHeld true through testicle\'s preferences before it measures, and false after it ended (Andy: testicle keeps publishdata and its test processes off the lab nodes)', 0.9, async function () {
  if (!WR.ready) return false;
  const run = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'held'), '--asks', '1'], STOOD_IN);
  const all = run.all;
  const at = all.findIndex(function (a) { return a.measure === true; });
  const took = all.findIndex(function (a) { return heldOf(a) === true; });
  const gave = all.length - 1 - all.slice().reverse().findIndex(function (a) { return heldOf(a) === false; });
  return (run.status === 0 && at !== -1 && took !== -1 && took < at && gave > at) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('publishdata sets labsHeld false when its measurement fails, so testicle is never held for good', 0.9, async function () {
  if (!WR.ready) return false;
  const run = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'heldfail'), '--asks', '1'], Object.assign({}, STOOD_IN, { PD_MEASURE_FAIL: '1' }));
  const held = run.all.map(heldOf).filter(function (v) { return v !== null; });
  return (held.length >= 3 && held[0] === false && held.indexOf(true) > 0 && held[held.length - 1] === false) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement failing' });

const ETA_STEPS = [20000, 30000, 40000, 50000, 60000];
const planTimes = function (steps) { fs.mkdirSync(path.dirname(TIMES_FILE), { recursive: true }); fs.writeFileSync(TIMES_FILE, JSON.stringify({ ms: 1, steps: steps })); };
const noTimes = function () { try { fs.unlinkSync(TIMES_FILE); } catch (e) {  } };
const etaLook = async function (name) { return await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'eta-' + name), '--asks', '1'], STOOD_IN); };
const ETA = {};
test.run('a run keeps what it measured: the steps it finished are stored as it goes, the steps it did not reach keep their earlier values, and its stored total stays', 0.6, async function () {
  if (!WR.ready) return false;
  planTimes([111111, 111111, 111111, 111111, 111111]);
  const q = await etaLook('kept');
  let f = null;
  try { f = JSON.parse(fs.readFileSync(TIMES_FILE, 'utf8')); } catch (e) { f = null; }
  return (q.status === 0 && !!f && f.ms === 1 && Array.isArray(f.steps) && f.steps.length === 5 && f.steps[0] !== 111111 && f.steps[4] === 111111) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('with no times.json saved, no progress of the job carries an eta', 0.6, async function () {
  if (!WR.ready) return false;
  noTimes();
  ETA.none = await etaLook('none');
  return (ETA.none.status === 0 && ETA.none.progress.length >= 4 && ETA.none.progress.every(function (x) { return !('eta' in x); })) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('with a times.json of another number of steps, no progress of the job carries an eta', 0.6, async function () {
  if (!WR.ready) return false;
  planTimes([1000, 2000, 3000, 4000]);
  ETA.wrong = await etaLook('wrong');
  return (ETA.wrong.status === 0 && ETA.wrong.progress.length >= 4 && ETA.wrong.progress.every(function (x) { return !('eta' in x); })) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('with a times.json of its five steps saved, every progress carries an eta in ms, the time still to go', 0.6, async function () {
  if (!WR.ready) return false;
  planTimes(ETA_STEPS);
  ETA.five = await etaLook('five');
  return (ETA.five.status === 0 && ETA.five.progress.length >= 4 && ETA.five.progress.every(function (x) { return typeof x.eta === 'number' && isFinite(x.eta) && x.eta >= 0; })) || false;
}, test.limit.slow, { why: 'it runs publishdata as a process, its measurement stood in' });
test.run('the eta of step k is the saved times from step k on, less the time already gone in it: at most that sum and near it', 0.6, function () {
  if (!ETA.five) return false;
  return ETA.five.progress.every(function (x) {
    if (typeof x.eta !== 'number') return false;
    const left = ETA_STEPS.slice(x.done - 1).reduce(function (a, b) { return a + b; }, 0);
    return x.eta <= left && x.eta >= left - 60000;
  }) || false;
}, test.limit.quick);
test.run('the eta falls along the run: no progress has a later eta than an earlier one', 0.6, function () {
  if (!ETA.five) return false;
  const etas = ETA.five.progress.map(function (x) { return x.eta; });
  return (etas.length >= 4 && etas.every(function (x, i) { return i === 0 || x <= etas[i - 1]; })) || false;
}, test.limit.quick);
test.run('the first step of a run with its five steps saved is told with an eta near the whole of them', 0.6, function () {
  if (!ETA.five) return false;
  const first = ETA.five.progress[0];
  const whole = ETA_STEPS.reduce(function (a, b) { return a + b; }, 0);
  noTimes();
  return (!!first && first.done === 1 && first.eta <= whole && first.eta >= whole - 60000) || false;
}, test.limit.quick);
test.run('while it waits for the classification, the job speaks again as a progress of step 1 at every fall of the number owed: three owed, at least three of them', 0.7, function () {
  if (!CLASSIFY.kept) return false;
  const first = (CLASSIFY.kept.progress || []).filter(function (x) { return x.done === 1; });
  return first.length >= 3 || false;
}, test.limit.quick);
test.run('what those progress of step 1 say is not all the same: it tells how many scripts are still owed', 0.7, function () {
  if (!CLASSIFY.kept) return false;
  const texts = (CLASSIFY.kept.progress || []).filter(function (x) { return x.done === 1; }).map(function (x) { return x.text; });
  const different = texts.filter(function (t, i) { return texts.indexOf(t) === i; });
  return (different.length >= 3 && different.some(function (t) { return /\b[0-2]\b/.test(t); })) || false;
}, test.limit.quick);
const QUIET = {};
test.run('while the classification never falls, a job that waits speaks at least every 10 seconds: no two progress of step 1 are further apart', 0.7, async function () {
  if (!WR.ready) return false;
  QUIET.r = await publish(CLONE, ['45440', '--only', 'packets', '--out', path.join(TMP, 'quiet'), '--asks', '1', '--stall', '25'], Object.assign({}, STOOD_IN, { PD_INTERACTIVE: 'true', PD_OWED: '2', PD_CLASSIFY_NEVER: '1' }));
  const at = (QUIET.r.progress || []).filter(function (x) { return x.done === 1 && typeof x.at === 'number'; }).map(function (x) { return x.at; });
  let widest = 0;
  for (let i = 1; i < at.length; i++) widest = Math.max(widest, at[i] - at[i - 1]);
  return (at.length >= 3 && widest <= 12000) || false;
}, test.limit.long, { why: 'it runs publishdata as a process for 25 seconds, nothing ever classified' });

test.run('a node whose key is not the repo owner\'s publishes its platform\'s data all the same: it commits and pushes platform files and files no script record', 0.9, async function () {
  if (!WR.ready) return false;
  const was = fs.readFileSync(IDENTITY_FILE, 'utf8');
  const before = git(TMP, ['--git-dir', ORIGIN, 'rev-parse', 'master']).out;
  fs.writeFileSync(IDENTITY_FILE, JSON.stringify({ publicKey: 'zz-somebody-elses-key' }));
  let run = null;
  try { run = await publish(CLONE, ['45440', '--asks', '2'], STOOD_IN); } finally { fs.writeFileSync(IDENTITY_FILE, was); }
  const after = git(TMP, ['--git-dir', ORIGIN, 'rev-parse', 'master']).out;
  const files = after && after !== before ? git(TMP, ['--git-dir', ORIGIN, 'diff', '--name-only', before, after]).out.split('\n').filter(Boolean) : [];
  return (run.status === 0 && files.length > 0 && files.every(function (f) { return f.indexOf('platform/') === 0; }) && /script records: not filed/.test(run.out + run.err + JSON.stringify(run.all))) || false;
}, test.limit.slow, { why: 'it runs publishdata and git as processes, its measurement stood in, with a node key that is not the owner\'s' });
