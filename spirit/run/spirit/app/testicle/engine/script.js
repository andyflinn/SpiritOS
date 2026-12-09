'use strict';
require('../../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js'); // the one painter of a time (goal/G49.59, dates everywhere)

// spirit/run/spirit/app/testicle/engine/script.js
// TESTICLE'S ENGINE (goal/G47.1, the server cycle; moved out of its server by goal/G49.36: "the engine work in that server, the queue,
// the runner and the database, moves out to engine/script.js"). ./server/script.js serves its verbs, each one of the functions at the
// end of this file. Its contract and its test: ./test/script.md and ./test/script.js.
//
// The box (goal/G47.1): "This cycle builds testicle's server, which keeps the first two tables of testicle.db, file and
// suite, in sync with run:// by itself", "on any change of a product file it makes sure that file has its row, and a suite
// row for every suite that concerns it", "When a suite or a product file is changed or added, the server adjusts the two
// tables file and suite by itself", "A product file or a suite that has not changed has no row in the database yet:
// nothing is read at start", "A removed file's row is marked deleted", "Any change in files is reflected in the database
// 1 second after it occurs", "The suites that concern a file: its own test/<name>.js, and the general tests that would
// include that production file if they were run without a file argument", "The server takes a file's suites from
// testModule.js, run as its own process, ...: run with no file, it keeps the file's own test and the
// general tests' entries that name that file. testModule.js does not move.", "The testicle server will serve one first
// verb, \"busy\": it returns true if it is doing any work, false if it is idle." The columns are goal/G45.1's box.
//
// WHAT IT DOES:
//   - it follows run:// through the node's one file tree (spirit/fs/dataset/script.js, goal/G49.2), no watcher of its own;
//   - a changed .js in a test/ folder is a suite, any other .js a product file; the node's state, .git and vendored
//     code are never watched, and a file that is no script is let go;
//   - the changes of one moment are taken together: testModule.js is run once, as its own process (a test file is run,
//     never loaded: spirit/testicle/test/any/testReachRules/script.js), and the rows are written in one transaction.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile, execFileSync, spawn } = require('child_process');
const { DatabaseSync } = require('node:sqlite');
// Every status line and every result's icon, worded in one place (goal/G47.1; ./words.js).
const appServer = spirit.requireScript('spirit/server/app/script.js');
const { VENDORED_FOLDERS } = spirit.requireScript('spirit/fs/fileSystem/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
// What one search answer holds once its frame is counted (as the agent's tables count it, rowTable.js).
const SEARCH_ROOM = limits.ANSWER_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

const argv = process.argv;
function arg(name) { const at = argv.indexOf(name); return at !== -1 ? argv[at + 1] : ''; }

// ITS STATE IS THE NODE'S TO NAME (desk/G1 D5): spirit/state/testicle/data/, handed over as --state.
const STATE = arg('--state');
if (!STATE) {
  console.error('testicle: no --state; the node that starts this names its state folder');
  process.exit(2);
}
fs.mkdirSync(STATE, { recursive: true });
// run://, the tree it keeps: three folders above this one.
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const TEST_MODULE = path.join(RUN, 'spirit/testicle/testModule/script.js');

// THE TWO TABLES OF testicle.db (goal/G45.1's box), script and suite. A boolean is 0 or 1; changed is a numeric UTC timestamp.
// NO TABLE MADE BEFORE IS MENDED: none is renamed, and no column is added, dropped or renamed (Andy, goal/G47.1: "old
// files or tables should not be mended, THE SHOULD BE FUCKING KILLED AND ELIMINATED FOREVER!"). An old testicle.db is
// deleted by hand, on his word.
const db = new DatabaseSync(path.join(STATE, 'testicle.db'));
// A WRITE WAITS FOR A READER, never fails on it: a reader of testicle.db (its test, a backup) holding it for a moment made
// a job's end throw "database is locked", and that suite was never judged.
db.exec('PRAGMA busy_timeout = 5000');
db.exec('CREATE TABLE IF NOT EXISTS script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT \'\', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, ' +
  'reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)');
db.exec('CREATE TABLE IF NOT EXISTS suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, ' +
  'hash TEXT NOT NULL DEFAULT \'\', outcome TEXT NOT NULL DEFAULT \'\', changed INTEGER NOT NULL, PRIMARY KEY (script, suite))');
// THE REASON OF A RED (goal/G47.6, box point 1: "The suite table is not mended; it gains one field, reason, shown as the
// explanation of a suite's red: crashed or hung when no verdict was reached."): added to a table made before it, nothing else
// of it touched. '' when the verdict was reached.
if (!db.prepare('PRAGMA table_info(suite)').all().some(function (c) { return c.name === 'reason'; })) db.exec("ALTER TABLE suite ADD COLUMN reason TEXT NOT NULL DEFAULT ''");
// HOW LONG ITS LAST RUN TOOK (goal/G48.4, Andy: "do we time a test or a suite record the runtime?", "can those measurements
// contribute to returning more results faster?", then "go! test and build."): ms, the milliseconds a suite row's last run took
// for its script, 0 for one never timed; added to a table made before it, as reason was, nothing else of it touched.
if (!db.prepare('PRAGMA table_info(suite)').all().some(function (c) { return c.name === 'ms'; })) db.exec('ALTER TABLE suite ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
// THE DEPENDENCY TABLE (goal/G47.6, box point 3: "They are kept in a new table of testicle's, dependency, one row per script
// and each file in its chain, replaced each time the classifier classifies that script."): requires is a file the script's
// load pulled in (script.classify), or its own suite pulled in while it ran (suite.success).
db.exec('CREATE TABLE IF NOT EXISTS dependency (script TEXT NOT NULL, requires TEXT NOT NULL, PRIMARY KEY (script, requires))');
// THREE FIELDS ON THE SCRIPT TABLE (goal/G47.1, box v79, 3): reClassify "this script needs re-classification.",
// browserOnly "this script file is an ui-element and runs in the browser only", nodeOnly "this script file runs on node.js
// only"; both false, it runs on both, and classification never sets both. "a script seen for the first time starts with
// reClassify true" (Andy: "yes, of course."). "when the server (always) processes file changes, and the hash of the
// script changes, \"reClassify\" must be set to \"true\". That field can only be reset to false by classification".
// The fields are in the table as it is made, above.
const Q = {
  script: db.prepare('SELECT * FROM script WHERE name = ?'),
  allScripts: db.prepare('SELECT * FROM script WHERE deleted = 0 ORDER BY name'),
  putScript: db.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, 0, ?, 1) ON CONFLICT(name) DO UPDATE SET ' +
    'reClassify = CASE WHEN script.hash <> excluded.hash THEN 1 ELSE script.reClassify END, hash = excluded.hash, deleted = 0, changed = excluded.changed'),
  goneScript: db.prepare('INSERT INTO script (name, hash, deleted, changed) VALUES (?, \'\', 1, ?) ON CONFLICT(name) DO UPDATE SET deleted = 1, changed = excluded.changed'),
  // A suite row flagged test: the suite needs running (goal/G45.1). Its outcome is kept: nothing runs a suite yet.
  putSuite: db.prepare('INSERT INTO suite (script, suite, test, deleted, hash, outcome, changed) VALUES (?, ?, 1, 0, ?, \'\', ?) ' +
    'ON CONFLICT(script, suite) DO UPDATE SET test = 1, deleted = 0, hash = excluded.hash, changed = excluded.changed'),
  goneSuitesOfScript: db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND deleted = 0'),
  goneRowsOfSuite: db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE suite = ? AND deleted = 0'),
  suitesOfScript: db.prepare('SELECT * FROM suite WHERE script = ? ORDER BY suite'),
  redRows: db.prepare("SELECT script, suite FROM suite WHERE deleted = 0 AND test = 0 AND outcome = 'red'"),
  // EVERY SUITE, EACH ONCE (goal/G47.1, the box: "The testicle search can search by a suite alone"): flagged if any of its
  // rows is, deleted only when all of them are.
  everySuite: db.prepare("SELECT suite, MAX(test) AS test, MIN(deleted) AS deleted, MAX(changed) AS changed, CASE WHEN SUM(outcome = 'red') > 0 THEN 'red' WHEN SUM(outcome = 'green') = COUNT(*) THEN 'green' ELSE '' END AS outcome FROM suite GROUP BY suite ORDER BY suite"),
  rowsOfSuite: db.prepare('SELECT * FROM suite WHERE suite = ?'),
  suiteRow: db.prepare('SELECT * FROM suite WHERE script = ? AND suite = ?'),
};

// THE TABLE testicle (goal/G45.1's box; goal/G47.1, the test-table cycle; renamed from test in the rename cycle, the box:
// "The testicle test table is renamed \"testicle\""; Andy: "no fucking data-rescue missions!", so an older table test is
// left as it is, never moved over). One row per flip: a test's history is its rows, its
// status now its current one. The box: "If the test does not flip, the current row is only updated with the last checked
// date, and, if it exists, the hash of the product file", "If the test flips, a new active row is created; this will keep
// change history". SEVERITY IS WHAT THE SUITE SAYS NOW (goal/G49.42, box v2, Andy's green and Go: "Severity may go down, for a
// whole suite at once", retiring G45.1's "the server applies the severity to the row only if the new severity is higher"): every
// report sets the row's severity, on a flip too, so a suite whose severities are changed and run moves all its reds at once.
// "One index over the current rows, by
// verified, then severity from high to low" (G45.1): every test search reads the current rows alone.
// ONE DATE, NO FLIPPED (goal/G48.4, Andy: "FLIPPED IS KILLED NOW!!!", "the \"date\" is changed on every report, if the test
// flips a new row is made current....", "you KILL IT IN THE MOTHERFUCKING DATABASE, TOO"): tested is a row's one date, set
// by every report; a row is named by its id, a number the table gives it, since a date that changes names nothing.
db.exec('CREATE TABLE IF NOT EXISTS testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, ' +
  'current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT \'\', ' +
  'severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT \'\')');
// BOTH HASHES ON A TEST ROW (goal/G47.1, the box: "A testicle row carries both hashes it ran against, the script's and the
// suite's"): judged is the script's, suiteHash the suite's.
// THE TEST'S OWN HASH (goal/G49.6, box v18; Andy: "i opt for the new testHash field", "yes for testicle.set arg"): the hash of
// the test's own block, sent by the reporter with each result, so the analyze tool tells a changed test from a changed suite.
// Added as the server starts when it is not there; rows already kept stay as they are, without one.
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'testHash'; })) db.exec("ALTER TABLE testicle ADD COLUMN testHash TEXT NOT NULL DEFAULT ''");
// A RED'S HOLD (goal/G49.7, box v6): heldBy, the holder's ID (the caller's key), '' when not held; heldSince, when the hold
// began, 0 when not held. Added as the server starts when they are not there; rows already kept stay as they are, not held.
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'heldBy'; })) db.exec("ALTER TABLE testicle ADD COLUMN heldBy TEXT NOT NULL DEFAULT ''");
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'heldSince'; })) db.exec('ALTER TABLE testicle ADD COLUMN heldSince INTEGER NOT NULL DEFAULT 0');
// A TEST'S TIME AND ITS LIMIT BY HAND (goal/G49.55, box v10, points 4 and 8; Andy: "the system needs to keep track of
// single-test-performance, and once a successTime is logged, a limit should be derived from that", "let me modify the time-limit by
// hand in the testicle detail tab"): ms, the least time of a green run in ms, 0 for none; limitMs, the limit the node's owner set by
// hand, 0 for none. Added as the server starts when they are not there; every row already kept says 0, no time yet, nothing mended.
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'ms'; })) db.exec('ALTER TABLE testicle ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'limitMs'; })) db.exec('ALTER TABLE testicle ADD COLUMN limitMs INTEGER NOT NULL DEFAULT 0');
// A hold stands an hour (the box: "ownership expires after one hour").
const HOLD_MS = 60 * 60000;
db.exec('CREATE INDEX IF NOT EXISTS testicle_current ON testicle (verified, severity DESC, tested DESC) WHERE current = 1');
// A TEST'S ROWS FOUND BY ITS KEY (goal/G49.6, the box, "The index"; Andy: "index: yes"): without it each look at one test's rows
// read the whole table, 37 ms of this one thread for every report that lands on a table of 30,000 rows, and the analyze tool's
// reading held the writes 2.3 s; with it 0.1 ms. Made once as the server starts, nothing old changed.
db.exec('CREATE INDEX IF NOT EXISTS testicle_key ON testicle (script, suite, test, id)');
const COGNITIVE_SUITE = 'spirit/testicle/test/any/cognitiveRules/script.js';
const NOT_COGNITIVE = "suite <> '" + COGNITIVE_SUITE + "'";
const T = {
  current: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 1'),
  add: db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms, limitMs) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)'),
  tested: db.prepare('UPDATE testicle SET tested = ?, judged = ?, severity = ?, suiteHash = ?, testHash = ?, ms = ? WHERE id = ?'),
  limitSet: db.prepare('UPDATE testicle SET limitMs = ? WHERE id = ?'),
  // The timed tests of one suite's current rows, for the file of times a run is handed.
  timed: db.prepare('SELECT script, test, ms, limitMs FROM testicle WHERE suite = ? AND current = 1 AND (ms > 0 OR limitMs > 0)'),
  retire: db.prepare('UPDATE testicle SET current = 0 WHERE id = ?'),
  // The current rows in the index's order: the failed first, then most severe first, the newest report first among equals
  // (goal/G47.1, the box: "Every test search answers its failed tests first, then by severity").
  currents: db.prepare('SELECT * FROM testicle WHERE current = 1 ORDER BY verified, severity DESC, tested DESC'),
  reds: db.prepare('SELECT * FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC'),
  row: db.prepare('SELECT * FROM testicle WHERE id = ?'),
  // A red's hold (goal/G49.7): its holder and since when, cleared as '' and 0.
  hold: db.prepare('UPDATE testicle SET heldBy = ?, heldSince = ? WHERE id = ?'),
  // A test's history: every row of it, the newest first.
  history: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? ORDER BY id DESC'),
  // The current rows of one script and suite: what its status is judged from.
  ofSuite: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND current = 1'),
  // Every title of one script and suite, with when it was last tested, and every row of one title (eraseUnreported).
  titlesOf: db.prepare('SELECT test, MAX(tested) AS last FROM testicle WHERE script = ? AND suite = ? GROUP BY test'),
  rowsOf: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ?'),
  erase: db.prepare('DELETE FROM testicle WHERE script = ? AND suite = ? AND test = ?'),
  // Every title of one suite under every script but one, with when it was last tested (eraseUnreportedElsewhere).
  titlesElsewhere: db.prepare('SELECT script, test, MAX(tested) AS last FROM testicle WHERE suite = ? AND script <> ? GROUP BY script, test'),
  // One suite's title, of every script (testicle.title): whether a title is there, its rows, and their rename.
  titleInSuite: db.prepare('SELECT 1 AS there FROM testicle WHERE suite = ? AND test = ? LIMIT 1'),
  ofTitle: db.prepare('SELECT * FROM testicle WHERE suite = ? AND test = ?'),
  retitle: db.prepare('UPDATE testicle SET test = ? WHERE suite = ? AND test = ?'),
};
// The rule a test's title keeps (goal/G47.4: a description's byte limit): the description's type since goal/G49.13, by its
// full path: '' when it takes the title, else why.
function titleProblem(v) { try { spirit.requireScript('spirit/type/string/description/script.js').isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a valid title'; } }
// A SUITE ROW'S STATUS, THE SERVER'S ALONE (goal/G47.1, the box: "A suite row's status, for its script: \"needs running\"
// when it never ran; \"still red\" when it ran, but has failed tests in it for that script; \"green\" if all tests in the
// suite passed", "\"needs running\" clears when the server has a full, successful report from the suite in its database for
// that script", "The flag is the server's alone; no suite reports anything new and no suite touches the flag", "Full: every
// row of that script and suite in the testicle table was tested after the flag was set; then \"green\" if every one passed,
// \"still red\" if one failed"). Its outcome column holds 'green' or 'red' once judged; the flag, test, says needs running.
const judgeSuite = db.prepare('UPDATE suite SET test = 0, outcome = ?, changed = ?, reason = \'\' WHERE script = ? AND suite = ?');
const setReason = db.prepare('UPDATE suite SET reason = ? WHERE script = ? AND suite = ?');
const setMs = db.prepare('UPDATE suite SET ms = ? WHERE script = ? AND suite = ?');
const D = {
  drop: db.prepare('DELETE FROM dependency WHERE script = ?'),
  add: db.prepare('INSERT OR IGNORE INTO dependency (script, requires) VALUES (?, ?)'),
  dependents: db.prepare('SELECT DISTINCT script FROM dependency WHERE requires = ?'),
  // A FILE GONE FROM THE TREE TAKES ITS DEPENDENCY ROWS WITH IT, both ways (goal/G47.1, Andy: "classification must bring with
  // it a complete reconciliation of the dataset in its tables", then "yes. that's what i say."): every row naming a file no
  // longer on disc, as a script or as required, goes whenever the tree's shape changed, at start too (dropStale).
  named: db.prepare('SELECT script AS name FROM dependency UNION SELECT requires FROM dependency'),
  gone: db.prepare('DELETE FROM dependency WHERE script = ? OR requires = ?'),
};
// On disc, whatever the scope: in debug mode a script of the scope still requires spirit/script.js.
function dropStale() { D.named.all().forEach(function (r) { let on = false; try { on = fs.statSync(path.join(RUN, r.name)).isFile(); } catch (e) { on = false; } if (!on) D.gone.run(r.name, r.name); }); }
// The files a script requires, as sent: run paths of production scripts, each once, never the script itself.
// A list comes as JSON in a string (goal/G48.4, Q6, Andy: lists are "spirit.type.string.json").
function requiresOf(script, sent) {
  let list = null;
  try { list = typeof sent === 'string' ? JSON.parse(sent) : null; } catch (e) { list = null; }
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (p) {
    const r = posix(String(p || '')).replace(/^\.?\//, '');
    if (!/\.js$/.test(r) || r === script || r.indexOf('..') !== -1 || isSuite(r) || out.indexOf(r) !== -1) return;
    out.push(r);
  });
  return out;
}
function statusOf(test, outcome) { return test ? 'needs running' : outcome === 'red' ? 'still red' : outcome === 'green' ? 'green' : 'needs running'; }
// A test row as the verbs and the stream carry it: its key its full key, script|suite|test|id, its booleans booleans
// (goal/G47.1, the box: "the page keeps test rows by their full key ... and shows a test's current row"; the key's last part
// the row's id since goal/G48.4 killed flipped), so a flipped test's replaced row and its current row are two rows wherever
// they are kept.
function testServed(r) {
  return { key: r.script + '|' + r.suite + '|' + r.test + '|' + Number(r.id), id: Number(r.id), script: r.script, suite: r.suite, test: r.test, current: !!r.current,
    verified: !!r.verified, tested: Number(r.tested), judged: r.judged, suiteHash: String(r.suiteHash || ''), severity: Number(r.severity), ms: Number(r.ms) || 0, limitMs: Number(r.limitMs) || 0 };
}

function posix(p) { return String(p).split(path.sep).join('/'); }
function hashOf(rel) { try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(RUN, rel))).digest('hex'); } catch (e) { return ''; } }
// In debug mode a file outside its scope is not there (DEBUG, below).
function there(rel) { if (!inScope(posix(rel))) return false; try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
// Never watched: the node's state (this database among it), .git, and vendored code, as testModule.js skips them.
function ignored(full) {
  const rel = posix(path.relative(RUN, path.resolve(full)));
  if (!rel || rel.indexOf('..') === 0) return false;
  return rel.split('/').some(function (part) { return part === 'state' || part === 'app-state' || part === '.git'; }) || VENDORED_FOLDERS.holds(path.join(RUN, rel)) || !onTheWay(rel);
}
// A suite is a .js in a test/ folder; any other .js is a product file.
function isSuite(rel) { return path.posix.basename(path.posix.dirname(rel)) === 'test'; }
// A product file's own test, ./test/<name>.js, and back.
function ownTestOf(file) { return path.posix.join(path.posix.dirname(file), 'test', path.posix.basename(file)); }
function fileOfOwnTest(suite) { return path.posix.join(path.posix.dirname(path.posix.dirname(suite)), path.posix.basename(suite)); }

// THE QUEUE AND ITS ONE RUNNER (goal/G47.1, the queue cycle, the box: "The flags are the queue: every suite row flagged
// \"needs running\" is owed one run, and there is no second list, so nothing is queued twice", "One runner: one suite
// process at a time, never two. It starts 1 second after the last file change event; a new event pushes the start back",
// "A job is one suite for one script, one process each", "General tests first", "A press of 🏃‍♂️ puts its suite and script
// at the head of the queue, never a second run beside the running one", "Nobody but testicle starts runs", "Rows already
// flagged when the server starts: the runner starts 1 second after the server starts"). A suite runs as its own process in
// this checkout, so its reporter reports to this node: a general test given the script, an own test nothing, --test <title>
// when a title was asked.
const QUIET_MS = 1000;
// THE ONE JOB LIMIT, 10 MINUTES FOR EVERY RUN (goal/G49.40, Andy: "i agree that 10 minutes for any one run is plenty. that needs
// to change"; it was 120 minutes since goal/G47.1, and on his Windows node one hung suite held the queue 68 minutes while the
// slowest suite that passed took 6 minutes 21 s): past it the job is killed and its tests failed. A classifying run and a
// general test's run have the same one limit.
const JOB_LIMIT_MS = 10 * 60 * 1000;
// A GENERAL TEST, ONE MINUTE A SCRIPT (goal/G49.40, Andy: "the limit for any general test on any script should be 1 minute"; on
// his Windows node the longest took 32 s): its run of many scripts is given a minute, and a minute again each time a script
// gets its verdict, so one script that hangs is killed a minute after the last verdict, called hung, and the rest run on.
const GENERAL_SCRIPT_LIMIT_MS = 60 * 1000;
// (Re)starts a job's clock: a general test's for its next script, any other run's for the whole run.
// IN DEBUG MODE A RUN'S LIMIT IS SECONDS (goal/G49.41; Andy: "you can have one test flaking in a timeout of 1 second, not ten fucking
// fake scripts failing a timeout of 5 fucking minutes", then "GO!" to cw's two debug-mode changes): testicle's own test judges the
// kill with a fake that hangs, and its stand-ins answer in well under a second. Read at each use, as DEBUG is set further down.
// Ten seconds, above a test's own one-second limit and above the five-second fake Andy asks for ("start a fake that takes exactly 5
// seconds, make other test jump the queue"), so a hanging test is judged by that limit and its verdict is in before the run
// is killed (wsl's find: at one second both fired at once and the kill dropped the verdict); a run that never ends is still cut.
const DEBUG_LIMIT_MS = 10000;
function jobLimitMs() { return DEBUG ? DEBUG_LIMIT_MS : JOB_LIMIT_MS; }
function generalLimitMs() { return DEBUG ? DEBUG_LIMIT_MS : GENERAL_SCRIPT_LIMIT_MS; }
function armLimit(j, ms) {
  if (j.timer) clearTimeout(j.timer);
  j.limitMs = ms || (j.batch ? generalLimitMs() : jobLimitMs());
  j.timer = setTimeout(function () { j.timedOut = true; killJob(j); }, j.limitMs);
}
const flaggedRows = db.prepare('SELECT script, suite, outcome, ms FROM suite WHERE test = 1 AND deleted = 0');
let job = null;          // { script, suite, title, scriptHash, suiteHash, started, kid, timer, killed }
const front = [];        // [{ script, suite, title }], pressed: run first, the newest press first
let quiet = null;
// THE RUNNERS (goal/G49.27, step 3; the box: "testicle's server half ... starts the runners and nothing else"): the general
// tests of the tree are spirit/testicle/run/<resource>/script.js, started in the order none, node, browser (the box: "cheapest
// first: modules needing nothing, then a node, then the browser"); a -child-/-sibling- test, as testicle's own, is general too.
const RUNNER = /^spirit\/testicle\/run\/(none|node|browser)\/script\.js$/;
function isGeneral(suite) { return /-(child|sibling)-/.test(path.posix.basename(suite)) || RUNNER.test(String(suite)); }
function runnerRank(suite) { const m = RUNNER.exec(String(suite)); return m ? ['none', 'node', 'browser'].indexOf(m[1]) : 0; }
// THE PREFERENCES (goal/G47.1, box v79, 2 and 4): "spirit/state/testicle/data/preferences.json", the one preference
// interactive, "true by default": "interactive: all actions and runs are controlled by the user through the UI or through
// api calls", "auto: the default mode until now: the server auto-processes everything". Either way "the server will flag
// changed suites AND scripts always, in both modes": interactive holds back only the runner's own picks from the flags; a
// press (🏃‍♂️, or testicle.run) runs as before. A file that cannot be read, or holds no boolean, is the default.
const PREFS_FILE = path.join(STATE, 'preferences.json');
const PREFS_DEFAULT = { interactive: true };
function readPrefs() {
  try {
    const p = JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8'));
    return { interactive: typeof (p && p.interactive) === 'boolean' ? p.interactive : PREFS_DEFAULT.interactive };
  } catch (e) { return Object.assign({}, PREFS_DEFAULT); }
}
let prefs = readPrefs();
// THE WHOLE RUN'S LIMIT, AND ITS ALARM (goal/G49.55, box v10, point 9; Andy: "I'd rather see an alarm limit alerting the user that
// running-everything exceeds a fixed time limit"): runLimit, in ms, 0 for none, set by runLimit.set and kept in a file of its own; a
// whole run is from the first job after idle to idle again. Past the limit while it runs, and once it ends past it, testicle says
// "running everything took X, past its limit Y" on its face and in its stream ({testicle: {alarm}}), cleared when the next run
// starts. An alarm, not a red test.
const RUNLIMIT_FILE = path.join(STATE, 'runLimit.json');
function readRunLimit() {
  try { const n = Number(JSON.parse(fs.readFileSync(RUNLIMIT_FILE, 'utf8')).runLimit); return Number.isInteger(n) && n >= 0 ? n : 0; } catch (e) { return 0; }
}
let runLimit = readRunLimit();
let runStarted = 0;
let runAlarm = '';
let runAlarmTimer = null;
function alarmSay(text) {
  if (text === runAlarm) return;
  runAlarm = text;
  appServer.publish({ testicle: { alarm: runAlarm } });
}
function wholeRunStarts() {
  runStarted = Date.now();
  clearTimeout(runAlarmTimer);
  alarmSay('');
  if (runLimit > 0) runAlarmTimer = setTimeout(function () { alarmSay('running everything took ' + (Date.now() - runStarted) + ' ms and runs on, past its limit ' + runLimit); }, runLimit);
}
function wholeRunEnds() {
  clearTimeout(runAlarmTimer);
  const took = Date.now() - runStarted;
  alarmSay(runLimit > 0 && took > runLimit ? 'running everything took ' + took + ' ms, past its limit ' + runLimit : '');
}
function runLimitGet() { return { runLimit: runLimit }; }
function runLimitSet(a) {
  runLimit = Math.floor(Number(a.runLimit)) || 0;
  fs.writeFileSync(RUNLIMIT_FILE, JSON.stringify({ runLimit: runLimit }) + '\n');
  appServer.publish({ testicle: { runLimit: runLimit } });
  return { runLimit: runLimit };
}
// DEBUG MODE (goal/G47.1, box v143: "testicle has a debug mode, set only by ./test/testicle.js (a preference it writes on its
// scratch node, no verb): in it testicle operates as if run://spirit/app/testicle/ were ALL the testables of the whole node";
// Andy: "the testicle tests set the testicle server to \"debug\""): debug true in preferences.json, read once at start, never
// set nor answered by a verb. In it a file outside spirit/app/testicle/ is not there (there) and never watched (ignored), so
// testicle's scripts, its general suites and the classifier's scripts are only testicle's own; the classifier itself,
// spirit/testicle/scriptClassify/script.js, is still used ("still used, but in debug mode only called with scripts in
// spirit/app/testicle/"). With no debug set, as on Andy's node and an agent's, the whole tree, as before.
const DEBUG_SCOPE = 'spirit/app/testicle/';
const DEBUG = (function () { try { return JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8')).debug === true; } catch (e) { return false; } }());
function inScope(rel) { return !DEBUG || rel === CLASSIFY || String(rel).indexOf(DEBUG_SCOPE) === 0; }
// A folder on the way to the scope, or in it, is walked and watched; in debug mode nothing else.
// IN DEBUG MODE IT NEVER RECURSES (goal/G47.1, Q8, Andy: "testicle MUST not recurse... and not run it's own tests just the
// dummies..."): a suite of testicle's own, a test under its folder but not temp/, never runs; the three dumb general tests
// (test/script-sibling-*.js, so named since testicle.js became script.js, goal/G49.36; the old name left here made testicle take them for its own tests and never run them, goal/G49.41) and the planted temp/ worlds do. Its own test of testicle would otherwise run testicle's whole
// suite again, and hold the node and a lab node busy for an hour.
function ownSuite(suite) {
  const s = String(suite || '');
  // Testicle's three general tests in the tree among them since goal/G49.41: in debug mode the general tests are the stand-ins its
  // test plants under temp/ (temp/spirit/test/script-sibling-*.js), so no real general test runs in it (Andy: "GO!").
  return DEBUG && s.indexOf(DEBUG_SCOPE) === 0 && s.indexOf(DEBUG_SCOPE + 'temp/') !== 0 && /(^|\/)test\//.test(s);
}
// The classifier too, and the folders on the way to it (goal/G47.1, found by testicle.js's "when the classifier changes, a
// script classified before reads reClassify true again"): inScope counts it in, but in debug mode its change was never heard,
// spirit/test/ being off the way to the scope; nothing else of spirit/test/ is.
function onTheWay(rel) {
  return !DEBUG || !rel || DEBUG_SCOPE.indexOf(rel + '/') === 0 || String(rel).indexOf(DEBUG_SCOPE) === 0 || rel === CLASSIFY || CLASSIFY.indexOf(rel + '/') === 0;
}
if (DEBUG) console.error('testicle: debug mode, its scope ' + DEBUG_SCOPE);
// THE WHOLE-TREE RUNS (goal/G49.27, box v8; the decision, Andy's "ok" to cw's line, Desk G49.27 20:45-20:46: "testicle runs
// each runner once with nothing handed, whenever the tree changed and its queue is idle; the file runner takes 15 to 30
// seconds, so it costs little, and that run's success is what erases the old reds"): a whole-tree check runs only when its
// runner is handed nothing, and no flagged row ever hands nothing (a runner's own row hands its own path, its other rows a
// list), so once the queue is empty each runner is run once with no argument, none, node, browser, the box's order. Once per
// change of the tree: wholeAt keeps, per runner, the tree's change time (treeChangedAt) its last whole run started on, and a
// runner is owed one only when the tree changed since; a server just started knows no last run, so each is owed one.
// In debug mode the runners are stand-ins its own test plants, the same paths under a temp folder of its own.
const WHOLE_RUNNERS = ['spirit/testicle/run/none/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/browser/script.js'].map(function (p) { return (DEBUG ? DEBUG_SCOPE + 'temp/' : '') + p; });
const wholeAt = Object.create(null);
function wholeOwed() {
  for (const r of WHOLE_RUNNERS) if (wholeAt[r] !== treeChangedAt && there(r)) return { whole: true, script: r, suite: r, title: '' };
  return null;
}
// A file change, a press or the start: the runner waits for one quiet second, a new event pushing it back.
function soon() {
  if (quiet) clearTimeout(quiet);
  quiet = setTimeout(function () { quiet = null; nextJob(); }, QUIET_MS);
}
// THE CLASSIFIER (goal/G47.1, box v94, 1): "spirit/testicle/scriptClassify/script.js is a \"special\" general test under its own name,
// with its suite row, always automatically executed by the server", "the testicle server continues classifying until all
// scripts are classified before moving to actual testing", "the server will classify scripts automatically, interactive
// or not (auto)", "if after a classifying run more scripts have changed, another classifying run will start". One run takes
// every script whose reClassify is set, as a list; nothing else runs while one is owed. "a script that cannot be classified
// gets an error row in the testicle table: script the script, suite spirit/testicle/scriptClassify/script.js, test \"classifyable\",
// failed. That row prevents it from being tested in any other way: the runner starts no other suite for a script whose
// classifyable row is red. No flag on the script row."
// IN DEBUG MODE THE CLASSIFIER IS A STAND-IN (goal/G49.41, Andy: "GO!"): its test plants it under temp/ at the classifier's own
// path, as the whole-tree runners are (WHOLE_RUNNERS), so no real classifying runs in testicle's own test.
const CLASSIFY = (DEBUG ? DEBUG_SCOPE + 'temp/' : '') + 'spirit/testicle/scriptClassify/script.js';
// The classifier's one test title (spirit/testicle/scriptClassify/script.js), a plain sentence (goal/G47.1, Andy: "THE TITLE HAS TO BE
// COMPREHENSIBLE FUCKING ENGLISH").
const CLASSIFYABLE = 'it loads, so it can be classified';
// "its severity is 0.8": what a run that never classified a script fails it with.
const CLASSIFY_SEVERITY = 0.8;
// THE CLASSIFIER'S TOOL DOWN (goal/G47.6, box point 1: "The script is spared only when the test proves its tool never reached
// it"): a classifying run that ends with TOOL_DOWN could get no scratch node or no Chrome, so the scripts it judged nothing
// for stay unjudged and waiting (classifyEnded), and the next classifying run waits CLASSIFY_RETRY_MS, so a missing tool is
// not booted again and again. The exit code is spirit/testicle/scriptClassify/script.js's TOOL_DOWN.
const TOOL_DOWN = 3;
const CLASSIFY_RETRY_MS = 60000;
let classifyAfter = 0;
const toClassify = db.prepare('SELECT name, hash FROM script WHERE reClassify = 1 AND deleted = 0 ORDER BY name');
const setClass = db.prepare('UPDATE script SET browserOnly = ?, nodeOnly = ?, reClassify = ?, changed = ? WHERE name = ?');
const classified = db.prepare('UPDATE script SET reClassify = 0, changed = ? WHERE name = ? AND hash = ? AND reClassify = 1');
const reclassify = db.prepare('UPDATE script SET reClassify = 1, changed = ? WHERE name = ? AND deleted = 0');
// The scripts whose current classifyable row was judged by other bytes of the classifier than these.
const classifiedBy = db.prepare('SELECT DISTINCT script FROM testicle WHERE suite = ? AND current = 1 AND suiteHash <> ?');
function blocked(script) { const r = T.current.get(script, CLASSIFY, CLASSIFYABLE); return !!r && !r.verified; }
// WHICH KIND JUDGES WHICH SCRIPT (goal/G47.1, box v94, 2: "node only scripts are tested by -general AND -node general tests.
// browser only scripts are tested by -general and -browser general tests. if a script is NOT browser only AND NOT node only,
// it will be tested by all 3 categories."): a -node general test never runs for a browser-only script, a -browser one never
// for a node-only one, and such a suite row is never shown (Andy: "why do you display -sibling-node suites for elements?
// just so they disappear when touched?"): the moment a script is classified its unfitting rows are marked deleted, streamed,
// their test rows current no more (pruneUnfit); a write never makes one for a script whose class rules it out; at start
// every classified script is swept once; the runner, meeting one, drops it too. A script's next change brings its rows
// back, and the class then standing decides again.
const dropRow = db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND suite = ? AND deleted = 0');
function fits(script, suite) {
  const kind = (/-(?:child|sibling)-(node|browser)\.js$/.exec(path.posix.basename(suite)) || /^spirit\/testicle\/run\/(node|browser)\/script\.js$/.exec(String(suite)) || [])[1];
  if (!kind) return true;
  const sr = Q.script.get(script);
  if (!sr) return true;
  return kind === 'node' ? !sr.browserOnly : !sr.nodeOnly;
}
function unfit(script, suite) {
  if (fits(script, suite)) return false;
  if (dropRow.run(Date.now(), script, suite).changes) {
    tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'deleted');
    T.ofSuite.all(script, suite).forEach(function (t) {
      T.retire.run(t.id);
      tell('testicle', testServed(T.row.get(t.id)), 'updated');
    });
    purgeGone();
  }
  return true;
}
// NO ROW STANDS FOR WHAT IS NOT THERE (goal/G49.55; Andy, 15:02: "all rows referencing non-existent files must be auto-DELETED from all tables....
// we don't keep irrelevant information"; before, "isn't a classify run supposed to trim the script table and remove all suites, dependencies and
// testicles for files that have disappeared?"): a row marked deleted has been told to every client, so it is deleted for good, with its
// test rows and its history; run after every write that marks one, and at the start. The dependency rows go with dropStale.
function purgeGone() {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM testicle WHERE EXISTS (SELECT 1 FROM suite s WHERE s.script = testicle.script AND s.suite = testicle.suite AND s.deleted = 1) OR EXISTS (SELECT 1 FROM script c WHERE c.name = testicle.script AND c.deleted = 1)');
    db.exec('DELETE FROM suite WHERE deleted = 1 OR EXISTS (SELECT 1 FROM script c WHERE c.name = suite.script AND c.deleted = 1)');
    db.exec('DELETE FROM script WHERE deleted = 1');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeGone', e); }
}
// At the start too, the rows of files that are gone from the disc whatever their mark says (a node stopped before it could mark them).
function purgeMissing() {
  const names = new Set();
  db.prepare('SELECT script, suite FROM testicle GROUP BY script, suite').all().forEach(function (r) { names.add(r.script); names.add(r.suite); });
  db.prepare('SELECT script, suite FROM suite').all().forEach(function (r) { names.add(r.script); if (r.suite) names.add(r.suite); });
  db.prepare('SELECT name FROM script').all().forEach(function (r) { names.add(r.name); });
  const gone = Array.from(names).filter(function (n) { try { return !fs.statSync(path.join(RUN, n)).isFile(); } catch (e) { return true; } });
  if (!gone.length) return;
  db.exec('BEGIN');
  try {
    gone.forEach(function (n) {
      db.prepare('DELETE FROM testicle WHERE script = ? OR suite = ?').run(n, n);
      db.prepare('DELETE FROM suite WHERE script = ? OR suite = ?').run(n, n);
      db.prepare('DELETE FROM script WHERE name = ?').run(n);
    });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeMissing', e); }
}
// Every live suite row of one script its class rules out, dropped.
function pruneUnfit(script) { Q.suitesOfScript.all(script).forEach(function (r) { if (!r.deleted) unfit(script, r.suite); }); }
function chooseJob() {
  if (there(CLASSIFY) && Date.now() >= classifyAfter) {
    const owed = toClassify.all().filter(function (r) { return there(r.name); });
    if (owed.length) {
      const hashes = Object.create(null);
      owed.forEach(function (r) { hashes[r.name] = r.hash; });
      return { classify: true, script: '', suite: CLASSIFY, title: '', scripts: owed.map(function (r) { return r.name; }), hashes: hashes };
    }
  }
  while (front.length) {
    const f = front.shift();
    // A STOPPED BATCH RE-ASSEMBLED (box v130: "a run aborted (stopped or killed): the server RE-ASSEMBLES a new run at once, fresh
    // from the flags as they stand"): its suite's rows still flagged, the scripts that reported their success left out.
    if (f.resume) { const again = batchOf(f.suite); if (again) return again; continue; }
    if (there(f.script) && there(f.suite) && !ownSuite(f.suite) && !blocked(f.script) && !unfit(f.script, f.suite)) return f;
  }
  // Interactive: only what was pressed runs; the flagged rows wait for a press, or for auto.
  if (prefs.interactive) return null;
  const rows = flaggedRows.all().filter(function (r) { return r.suite !== CLASSIFY && there(r.script) && there(r.suite) && !ownSuite(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); });
  // General tests first, "because they tend to get most coverage fastest" (Andy); THEN THE REDS, THEN THE QUICKEST (goal/G48.4,
  // Andy: "we want fixing-work to appear as fast as possible at the top of the queue", "we want the most results as quickly as
  // possible", then "go! test and build."): a row last judged red before one that was not, then the shorter last run first, a
  // row never timed (ms 0) counting as quick, so new work is not held back; then by name, so the order is stable.
  const red = function (r) { return r.outcome === 'red' ? 1 : 0; };
  rows.sort(function (a, b) { return (isGeneral(b.suite) - isGeneral(a.suite)) || (runnerRank(a.suite) - runnerRank(b.suite)) || (red(b) - red(a)) || ((Number(a.ms) || 0) - (Number(b.ms) || 0)) || (a.suite < b.suite ? -1 : a.suite > b.suite ? 1 : 0) || (a.script < b.script ? -1 : a.script > b.script ? 1 : 0); });
  // The queue empty: a runner owed a whole-tree run (wholeOwed).
  if (!rows.length) return wholeOwed();
  // A GENERAL TEST IS HANDED A LIST (goal/G47.1, box v94, 2: "else it will process all scripts listed in the arguments that
  // fit"; Andy: "optimizing the testicle server so it gives the general tests a LIST instead of calling them one-by-one"):
  // every flagged script of that one suite, in one run, each with its hash as the run starts.
  if (isGeneral(rows[0].suite)) return batchOf(rows[0].suite);
  return { script: rows[0].script, suite: rows[0].suite, title: '' };
}
// One general test's run of every script still flagged for it, each with its hash as the run starts; null when none is.
function batchOf(suite) {
  const mine = flaggedRows.all().filter(function (r) { return r.suite === suite && there(r.script) && there(r.suite) && !ownSuite(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); })
    .sort(function (a, b) { return a.script < b.script ? -1 : a.script > b.script ? 1 : 0; });
  if (!mine.length) return null;
  const hashes = Object.create(null);
  mine.forEach(function (r) { const sr = Q.script.get(r.script); hashes[r.script] = (sr && sr.hash) || hashOf(r.script); });
  return { batch: true, script: '', suite: suite, title: '', scripts: mine.map(function (r) { return r.script; }), hashes: hashes };
}
// WHY THE RUNNER WAITS, WRITTEN DOWN (goal/G47.1; Andy saw classifying start only when he turned interactive off, and
// nothing said why): while scripts are owed a class, each time the runner does not start it says why on its stderr, a
// reason said once until it changes.
let waitedFor = '';
// NOTHING LOITERS, BEFORE AND AFTER EVERY RUN (goal/G47.1; Andy: "testicle can double ensure that no fucking lab nodes or
// headless chromes are loitering about before AND after ever fucking run.", "but noooo, it has to an elaborate design with
// as many failure points as possible!"): before every job, and when the runner has nothing left to choose, every process
// still holding or running on a node of this tree's lab (repo://lab/node/<name>.lock and .pid) is ended with all it started,
// those files go, and every headless Chrome on a profile of this tree's (headLessChrome's temp route) is ended.
// Testicle is the one run on its tree; nothing else is asked. Only the node and Chrome it hands its own runs are spared.
let idle = true;
const LAB_NODES = path.join(RUN, '..', '..', 'lab', 'node');
function sweep(when) {
  const records = [];
  try {
    fs.readdirSync(LAB_NODES).filter(function (f) { return /\.(lock|pid)$/.test(f) && f !== '.lab.lock'; }).forEach(function (f) {
      const at = path.join(LAB_NODES, f);
      let pid = 0; try { pid = Number(fs.readFileSync(at, 'utf8').trim()) || 0; } catch (e) { pid = 0; }
      records.push({ f: f, at: at, pid: pid });
    });
  } catch (e) { /* no lab on this tree */ }
  let profiles = '';
  try { profiles = spirit.requireScript('spirit/tempFolder/script.js').path('spirit/test/headLessChrome'); } catch (e) { profiles = ''; }
  const chromes = profiles ? chromesOn(profiles) : [];
  // TESTICLE'S OWN NODE AND CHROME ARE SPARED, their records too: swept before every suite (wsl's red, "while the runner stays
  // busy, a stray left on a lab node during one suite is ended before the next suite runs"), the world it hands its runs lives
  // across them, until the runner has nothing left to choose.
  const spare = (records.length || chromes.length) && world && world.kid && world.kid.pid ? treeOf(world.kid.pid) : [];
  const spared = function (pid) { return pid === process.pid || spare.indexOf(pid) !== -1; };
  let pids = [];
  records.forEach(function (r) {
    if (r.pid && spared(r.pid)) return;
    if (r.pid && pids.indexOf(r.pid) === -1) pids.push(r.pid);
    try { fs.rmSync(r.at, { force: true }); } catch (e) { logError('sweep ' + when + ': ' + r.f, e); }
  });
  chromes.forEach(function (p) { if (!spared(p) && pids.indexOf(p) === -1) pids.push(p); });
  pids = pids.filter(alive);
  if (!pids.length) return;
  logError('sweep ' + when + ': ending ' + pids.length + ' loitering process(es): ' + pids.join(' '), null);
  pids.forEach(endTree);
}
// A process and every process descending from it, by parent id.
function treeOf(root) {
  let pairs = [];
  try {
    if (process.platform === 'linux') {
      pairs = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).map(function (d) {
        try { const st = fs.readFileSync('/proc/' + d + '/stat', 'utf8'); return [Number(d), Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1])]; } catch (e) { return null; }
      }).filter(Boolean);
    } else {
      const list = process.platform === 'win32'
        ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId)" }']]
        : ['ps', ['-A', '-o', 'pid=,ppid=']];
      pairs = execFileSync(list[0], list[1], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }).split(/\r?\n/)
        .map(function (l) { const m = /^\s*(\d+)\s+(\d+)/.exec(l); return m ? [Number(m[1]), Number(m[2])] : null; }).filter(Boolean);
    }
  } catch (e) { pairs = []; }
  const out = [root];
  for (let i = 0; i < out.length; i++) pairs.forEach(function (p) { if (p[1] === out[i] && out.indexOf(p[0]) === -1) out.push(p[0]); });
  return out;
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
// A process and all it started: taskkill /T on Windows; elsewhere its descendants by parent id, then itself.
function endTree(pid) {
  if (process.platform === 'win32') { try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 30000 }); } catch (e) { /* gone */ } return; }
  let kids = [];
  try { kids = execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', timeout: 30000 }).split('\n').map(function (l) { return /^\s*(\d+)\s+(\d+)/.exec(l); }).filter(Boolean); } catch (e) { kids = []; }
  (function down(p) { kids.filter(function (m) { return Number(m[2]) === p; }).forEach(function (m) { down(Number(m[1])); try { process.kill(Number(m[1]), 'SIGKILL'); } catch (e) { /* gone */ } }); }(pid));
  try { process.kill(pid, 'SIGKILL'); } catch (e) { /* gone */ }
}
// Every process whose command line names a folder under that profile route: the Chromes of this tree's tests.
function chromesOn(profiles) {
  const want = path.resolve(profiles).toLowerCase();
  if (process.platform === 'linux') {
    try {
      return fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).filter(function (d) {
        try { return fs.readFileSync('/proc/' + d + '/cmdline', 'utf8').split('\0').join(' ').toLowerCase().indexOf(want) !== -1; } catch (e) { return false; }
      }).map(Number);
    } catch (e) { return []; }
  }
  const list = process.platform === 'win32'
    ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.CommandLine)" }']]
    : ['ps', ['-A', '-o', 'pid=,args=']];
  let out = '';
  try { out = execFileSync(list[0], list[1], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }); } catch (e) { return []; }
  return out.split(/\r?\n/).map(function (l) { const m = /^\s*(\d+)\s+(.*)$/.exec(l); return m && m[2].toLowerCase().split('/').join(path.sep).indexOf(want) !== -1 ? Number(m[1]) : 0; }).filter(Boolean);
}
function waits(why) {
  if (why === waitedFor) return;
  waitedFor = why;
  let owed = 0;
  try { owed = toClassify.all().length; } catch (e) { owed = -1; }
  if (owed) logError('runner waits, ' + owed + ' scripts owed a class: ' + why, null);
}
function nextJob() {
  if (job || quiet) { waits(job ? 'a job runs' : 'the quiet second'); return; }
  // NEVER WHILE A CHANGE IS STILL BEING WRITTEN (wsl's verify: rho killed, its row left flagged and run again): a job
  // started then takes the hashes from before the write, the write lands, and its end reads that as a change during the
  // run. The write's end calls for the quiet second again (apply), and the job starts after it.
  if (working || timer || pending.size) { waits(working ? 'a write runs' : timer ? 'a write is due' : pending.size + ' changes pending'); return; }
  const n = chooseJob();
  if (!n) { waits('nothing chosen'); dropWorld(); if (!idle) { idle = true; wholeRunEnds(); sweep('after the run'); } told(); return; }
  if (idle) wholeRunStarts();
  idle = false;
  sweep('before the run');
  if (n.classify) logError('runner: classifying ' + n.scripts.length + ' scripts (' + (prefs.interactive ? 'interactive' : 'auto') + ')', null);
  // THE TWO HASHES, TAKEN AT THE START (the box: "When a run starts, the server remembers the two hashes as they stand, and
  // until that run ends tags every result of it with them").
  const many = !!(n.classify || n.batch);
  const sr = many ? null : Q.script.get(n.script);
  const ur = many ? null : Q.suiteRow.get(n.script, n.suite);
  const j = { script: n.script, suite: n.suite, title: n.title || '', scriptHash: (sr && sr.hash) || (many ? '' : hashOf(n.script)),
    suiteHash: (ur && ur.hash) || hashOf(n.suite), started: Date.now(), kid: null, timer: null, killed: false,
    classify: !!n.classify, batch: !!n.batch, scripts: n.scripts || [], hashes: n.hashes || null, done: 0, seen: Object.create(null),
    reported: Object.create(null), whole: !!n.whole };
  // A whole-tree run (wholeOwed): its runner given nothing, and owed none again until the tree changes.
  if (j.whole) { wholeAt[j.suite] = treeChangedAt; logError('runner: ' + j.suite + ' over the whole tree', null); }
  // A classifying run and a general test's run are given their scripts; any other run its script, when it is a general
  // test, and the title asked.
  const args = [n.suite].concat(many ? j.scripts : []);
  if (!many && !j.whole && n.suite !== ownTestOf(n.script)) args.push(n.script);
  if (j.title) args.push('--test', j.title);
  if (j.batch) j.scripts.forEach(function (s) { killed.delete(s + '|' + j.suite); });
  else if (!j.classify) killed.delete(j.script + '|' + j.suite);
  job = j;
  told();
  let done = false;
  const end = function () {
    if (done) return;
    done = true;
    j.endedAt = Date.now();
    clearTimeout(j.timer);
    if (job === j) job = null;
    // The file of times it was handed is gone before its temp folder is judged (box v10, point 5).
    dropTimes(j);
    // Its temp folder judged once the run has ended (judgeStray), before the run is judged whole.
    judgeStray(j);
    judgeLeftovers(j);
    try { jobEnded(j); } catch (e) { logError('jobEnded ' + j.script + ' ' + j.suite, e); }
    // The next job at once, before busy is told: busy goes false only when nothing is left to run, never between two jobs
    // (the box: "whenever it goes back to listening for events it sets busy false").
    try { nextJob(); } catch (e) { logError('nextJob', e); }
    told();
  };
  // EVERY SUITE RUN HANDED ONE NODE AND ONE CHROME (goal/G47.1, Q10: testicle's UI tests "share one node and one Chrome that
  // testicle hands them"): named to the run in SPIRIT_MOUNT_BASE, SPIRIT_MOUNT_RUN and SPIRIT_CHROME_PORT; a test that asks
  // for it (headLessChrome's scratchNode({ shared: true }), and every chromePage) takes them in place of booting its own. THE
  // CLASSIFIER TOO (goal/G49.8; Andy: "make it smaller! make it faster!", "do it."): it plants its scripts there and switches
  // every app's server on (spirit/testicle/scriptClassify/script.js handedScratch), a one-script run 1.5 s in place of 5.8 s, every class
  // the same. A job stopped or killed before its run has started ends there.
  const launch = function (extra) {
    if (done) return;
    if (j.killed || j.stopped) { end(); return; }
    // What the run folder holds before the run (judgeLitter).
    if (!j.classify) j.runNames = runNames();
    j.mark = String(process.pid) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    j.launchedAt = Date.now();
    j.kid = spawn(process.execPath, args, { cwd: RUN, env: suiteEnv(Object.assign({}, process.env, extra || {}, { [RUN_MARK]: j.mark }, timesEnv(j))), stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true });
    j.kid.on('error', end);
    j.kid.on('exit', function (code) { j.exitCode = code; end(); });
    // A general test's minute starts when its run does, not while the world boots (armLimit).
    if (j.batch) armLimit(j);
  };
  // IN DEBUG MODE NO WORLD (goal/G49.41, wsl's find): its fakes need no node or Chrome, and booting them took longer than the
  // one-second limit, so every fake was killed before it started; launched at once.
  // A SUITE THAT SEATS THE WHOLE LAB IS HANDED NO WORLD (goal/G49.55; Andy, 22:52: no more resources, "a seventh lab node?"): the world holds one of
  // the lab's six personal nodes for as long as it stands, and publishData's measurement seats all six, so it waited for a sixth that never came
  // and its 19 tests stood red. The world is let go before that suite starts, and boots again for the next one that takes it.
  if (DEBUG) launch(null);
  else if (WHOLE_LAB.indexOf(j.suite) !== -1) { dropWorld(); launch(null); }
  else handWorld().then(function (w) { launch(w.env); }, function () { launch(null); });
  // The whole run's ten minutes from now, the world's boot inside them; a general test's clock is set again at its launch.
  armLimit(j, jobLimitMs());
}
// THE NODE AND THE CHROME TESTICLE HANDS ITS RUNS: booted at the first suite run, the two side by side, and let go when the
// runner has nothing left to choose, so a lab node is held only while testicle works.
let world = null;
let worldBoot = null;
// A RUN JUDGES THE TREE AS IT IS (goal/G49.5, wsl's red 9a7a1ea3; Andy: "could it be possible that you might fix a few of
// those 2000 bugs on linux/wsl????"): the world stands on a copy of the tree made when it boots, and was let go only when the
// runner had nothing left to choose, so while the tree changed all evening every run judged new tests against the old copy.
// A change after the world booted (onFile) lets it go at the next run's ask, and a new one is booted on the tree as it is.
// One run at a time, so no run still stands on the world let go.
let treeChangedAt = 0;
// The node and the Chrome are a test tool's, so they come as a process of it, never required (the box: "no production module
// loads or requires any test file"): spirit/testicle/headLessChrome/script.js --world, which prints where they are and holds them until
// its input closes.
const WORLD_TOOL = 'spirit/testicle/headLessChrome/script.js';
const WHOLE_LAB = ['spirit/app/publishData/measure/test/script.js'];
function handWorld() {
  if (world && treeChangedAt >= world.since) dropWorld();
  if (world) return Promise.resolve(world);
  if (!worldBoot) {
    const since = Date.now();
    worldBoot = new Promise(function (resolve) {
      const kid = spawn(process.execPath, [WORLD_TOOL, '--world'], { cwd: RUN, env: suiteEnv(Object.assign({}, process.env)), stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
      let out = '';
      let said = false;
      const say = function (env) { if (said) return; said = true; world = { kid: kid, env: env, since: since }; resolve(world); if (worldDrop) { worldDrop = false; dropWorld(); } };
      kid.stdout.on('data', function (d) {
        out += d;
        const m = /@@WORLD (.*)\r?\n/.exec(out);
        if (!m) return;
        let w = null; try { w = JSON.parse(m[1]); } catch (e) { w = null; }
        const env = {};
        if (w && w.base) { env.SPIRIT_MOUNT_BASE = w.base; env.SPIRIT_MOUNT_RUN = w.run; }
        if (w && w.chromePort) env.SPIRIT_CHROME_PORT = w.chromePort;
        say(env);
      });
      kid.on('error', function (e) { logError('runner: no node and Chrome to hand out', e); say({}); });
      kid.on('exit', function () { if (world && world.kid === kid) { world = null; worldBoot = null; } say({}); });
    });
  }
  return worldBoot;
}
// A world still booting when it is to be let go (wsl-claude, 01:30: on its node a world stood through publishData's measurement): it is let go the moment it has booted.
let worldDrop = false;
function dropWorld() {
  if (!world) { if (worldBoot) worldDrop = true; return; }
  const w = world;
  world = null;
  worldBoot = null;
  // Its input closed, it lets its node and its Chrome go and ends.
  try { if (w.kid) w.kid.stdin.end(); } catch (e) { logError('runner: ending its node and Chrome', e); }
}
// PAST THE LIMIT (the box: "A job that runs past 2 minutes is killed, and every test of that suite and script the server
// knows is failed, tagged with the run's two hashes, so it is not queued again until the script or the suite changes").
// A RESULT OF A KILLED RUN THAT COMES LATE (wsl's red, rho: its first result reached the server only after the kill) is a
// test of that run too, and failed with it: killed keeps the run's hashes per suite and script until a run of it starts
// again or a change moves them.
const killed = new Map();   // script|suite -> { scriptHash, suiteHash }
// A KILL THROWS OUT NOTHING REPORTED (goal/G47.1, box v154; Andy: "i don't understand why any kill of a run, regardless of
// cause, would throw out any results duly reported?", "A suite that succeeds against a script and it's hash, MUST remain as
// success in the suite table. otherwise the run exceeding 120 minutes will NEVER pass", "I'd agree to failing the suite
// currently running"). Once a run was one suite on one script, and its kill failed every test it knew of; a general test's
// run of many scripts then failed every one of them, those already through included. Now: a script whose success came in
// this run is left as it reported; the script the run was on is failed, in the tests that gave no answer in this run, and
// its suite row (jobEnded); a script not yet started is not judged, it stays flagged and a new run is built for it at once.
// The script the run is on: the last one a result came from, unless its success is in; else the first not through, in the
// order the run was handed them.
function scriptAt(j) {
  if (!j.batch) return j.reported[j.script] ? '' : j.script;
  if (j.last && j.last.script && !j.reported[j.last.script]) return j.last.script;
  for (const s of j.scripts) if (!j.reported[s]) return s;
  return '';
}
function killJob(j) {
  if (job !== j) { logError('killJob: the job had already ended', null); return; }
  j.killed = true;
  // A classifying run killed: its end fails every script it had not classified (jobEnded).
  if (j.classify) { if (j.kid) killTree(j, 'killJob'); return; }
  const at = scriptAt(j);
  j.killedAt = at;
  // A script removed while the run went takes no failure either (as testicle.set refuses it, wsl's red 3f6832e6).
  if (at && there(at)) {
    const scriptHash = j.batch ? j.hashes[at] : j.scriptHash;
    killed.set(at + '|' + j.suite, { scriptHash: scriptHash, suiteHash: j.suiteHash });
    // ONLY THE SUITE'S OWN TESTS FAIL BLIND (wsl's find, 2026-12-02: Andy's 45 run-folder reds were a killed run failing that check,
    // which nothing in the run had judged): the checks testicle judges itself are judged by what they look at, never failed for the
    // kill; the run folder here, as at a success, the temp folder and the processes left as the run ends (judgeStray, the leftovers).
    try {
      T.ofSuite.all(at, j.suite).filter(function (r) { return !(Number(r.tested) >= j.started) && OWN_JUDGED.indexOf(r.test) === -1; })
        .forEach(function (r) { setResult(at, j.suite, r.test, false, Number(r.severity) || 0, scriptHash, j.suiteHash); });
    } catch (e) { logError('killJob: failing ' + at + ' ' + j.suite, e); }
    judgeLitter(j, at, scriptHash);
  }
  logError('runner: killed ' + j.suite + (j.batch ? ' (' + j.scripts.length + ' scripts) at ' + (at || 'no script') : ' for ' + j.script) + ' past ' + (j.limitMs || jobLimitMs()) + ' ms', null);
  // The scripts not yet through, built into a new run from the flags (batchOf), behind what is queued.
  if (j.batch) front.push({ resume: true, script: '', suite: j.suite, title: '' });
  if (j.kid) killTree(j, 'killJob');
}
// WHAT GOES WRONG, SAID ON STDERR AND KEPT NOWHERE (goal/G47.1, Q16; Andy, of testicle.err among the unread logs: "ALL
// OF THEM. KILL THEM. NOBODY READ THAT SHIT, THEY SHOULD NOT EXIST."): every error the runner meets is said on its
// stderr, and an error nothing caught is said there before the process ends.
function logError(where, e) {
  const line = spiritTime.utc(Date.now()) + ' ' + where + (e ? ': ' + ((e && e.stack) || e) : '') + '\n';
  console.error('testicle: ' + line.trim());
}
process.on('uncaughtException', function (e) { logError('uncaught', e); process.exit(1); });
// A JOB ENDED: a whole run (no title asked) that left its suite row flagged is judged now, so the flag never queues the
// same run twice: green or still red by its rows when they are full, still red when it was killed or its report fell
// short ("a suite that hangs before any test reported fails too, with no test rows needed"). A row flagged again during
// the run (a change after it started) stays flagged and comes round again ("the running job is not killed, the suite comes
// round again behind it").
// A TITLE AS ITS SUITE WRITES IT (goal/G47.4, testicle.title): a quoted string, '...' or "...", its backslashes and its own
// quote escaped. Found exactly once among both, or the rename is refused.
function literalsOf(title) {
  const t = String(title).replace(/\\/g, '\\\\');
  return ["'" + t.replace(/'/g, "\\'") + "'", '"' + t.replace(/"/g, '\\"') + '"'];
}
function countOf(text, piece) { let n = 0; let i = text.indexOf(piece); while (i !== -1) { n += 1; i = text.indexOf(piece, i + piece.length); } return n; }
const REPO_ROOT = path.resolve(RUN, '..', '..');
function git(args) {
  return new Promise(function (resolve, reject) {
    execFile('git', args, { cwd: REPO_ROOT, windowsHide: true, maxBuffer: 1 << 24 }, function (e, out, err) { if (e) reject(new Error(String(err || e.message).trim())); else resolve(String(out)); });
  });
}
// The rename itself: the suite's literal, then its spec's mentions, committed by path and pushed; then every row of that
// suite and title, of every script, takes the new title, each told (the old key deleted, the new added).
function renameTitle(script, suite, old, title) {
  const suiteFile = path.join(RUN, suite);
  const specFile = suiteFile.replace(/\.js$/, '.md');
  const rel = function (f) { return posix(path.relative(REPO_ROOT, f)); };
  const text = fs.readFileSync(suiteFile, 'utf8');
  const olds = literalsOf(old);
  const found = olds.map(function (l) { return countOf(text, l); });
  if (found[0] + found[1] !== 1) throw refused('not-found-once');
  if (literalsOf(title).some(function (l) { return text.indexOf(l) !== -1; })) throw refused('duplicate-title');
  const form = found[0] === 1 ? 0 : 1;
  const spec = fs.existsSync(specFile) ? fs.readFileSync(specFile, 'utf8') : null;
  const files = [rel(suiteFile)].concat(spec !== null ? [rel(specFile)] : []);
  let committed = '';
  const putBack = function () {
    fs.writeFileSync(suiteFile, text);
    if (spec !== null) fs.writeFileSync(specFile, spec);
  };
  return git(['status', '--porcelain', '--'].concat(files)).then(function (dirty) {
    if (dirty.trim()) throw refused('suite-has-edits');
    fs.writeFileSync(suiteFile, text.replace(olds[form], literalsOf(title)[form]));
    if (spec !== null && spec.indexOf(old) !== -1) fs.writeFileSync(specFile, spec.split(old).join(title));
    return git(['add', '--'].concat(files))
      .then(function () { return git(['commit', '-q', '-m', 'testicle.title, ' + suite + ': "' + old + '" is now "' + title + '"', '--'].concat(files)); })
      .then(function () { return git(['rev-parse', 'HEAD']); })
      .then(function (sha) { committed = sha.trim(); return git(['rev-parse', '--abbrev-ref', 'HEAD']); })
      .then(function (b) {
        const target = b.trim() === 'HEAD' ? 'master' : b.trim();
        // Origin moved meanwhile: taken first, then pushed again; anything that still fails puts it all back.
        return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]).catch(function () {
          return git(['fetch', '-q', 'origin']).then(function () { return git(['rebase', '-q', 'origin/' + target]); })
            .then(function () { return git(['rev-parse', 'HEAD']); })
            .then(function (sha) { committed = sha.trim(); return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]); });
        });
      })
      .catch(function (e) {
        logError('testicle.title: push failed, put back', e);
        return git(['rebase', '--abort']).catch(function () {})
          .then(function () { return committed ? git(['rev-parse', 'HEAD']) : ''; })
          .then(function (head) { return committed && head.trim() === committed ? git(['reset', '-q', '--soft', 'HEAD~1']) : null; })
          .then(function () { return git(['reset', '-q', '--'].concat(files)).catch(function () {}); })
          .then(function () { putBack(); throw refused('push-failed'); });
      });
  }).then(function () {
    const rows = T.ofTitle.all(suite, old);
    db.exec('BEGIN');
    try { T.retitle.run(title, suite, old); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    rows.forEach(function (r) {
      tell('testicle', testServed(r), 'deleted');
      tell('testicle', testServed(T.row.get(Number(r.id))), 'added');
    });
    return { renamed: rows.length };
  });
}
// THE TITLES A COMPLETED RUN DID NOT REPORT (goal/G47.4, the box: "the testicle should know all tests titles that were
// actually run for this script/suite combination, and therefore kill all testicle rows that were NOT run", "no point keeping
// history for something that unstable"): every title of the script and suite not tested since the run started goes, every
// row of it, its history too, each told deleted.
function eraseUnreported(script, suite, started) {
  T.titlesOf.all(script, suite).filter(function (t) { return Number(t.last) < started; }).forEach(function (t) {
    const rows = T.rowsOf.all(script, suite, t.test);
    T.erase.run(script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', testServed(r), 'deleted'); });
  });
}
// A WHOLE-TREE RUN'S SUCCESS ERASES THE OLD REDS (goal/G49.27, box v8: "when a whole-tree run's success comes, under the
// suite's own script, testicle erases that suite's rows under every other script not reported since the run began, so a
// file that turned green loses its old red. A run handed one file erases that file's rows only, never the other files'."):
// every title of that suite under any script but the runner's own (eraseUnreported keeps that one) not tested since the run
// began goes, every row of it, each told deleted.
function eraseUnreportedElsewhere(suite, started) {
  T.titlesElsewhere.all(suite, suite).filter(function (t) { return Number(t.last) < started; }).forEach(function (t) {
    const rows = T.rowsOf.all(t.script, suite, t.test);
    T.erase.run(t.script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', testServed(r), 'deleted'); });
  });
}
function jobEnded(j) {
  // STOPPED FOR A TOP RED'S FIX (box v128): its results untouched, its rows left flagged, so it comes round again.
  if (j.stopped) return;
  if (j.classify) return classifyEnded(j);
  // A WHOLE-TREE RUN THROUGH (eraseUnreportedElsewhere): only when its success under its own script came (suite.success notes
  // it on a whole-tree run alone), none of them crashed or hung, and it was not killed. Done here, once its process has ended and every report of it has landed,
  // not as the success comes: the reporter sends a script's success again each time that script's tests come back later in
  // the run (testReport's since), so the runner's first success can come before the other files are through.
  if (j.wholeSuccess && !j.wholeBroke && !j.killed) {
    try { eraseUnreportedElsewhere(j.suite, j.started); } catch (e) { logError('eraseUnreportedElsewhere ' + j.suite, e); }
  }
  // A general test's run of several scripts: each script's row judged as its own run's would be. Killed, only the script
  // it was on is judged (killJob): the ones through are judged already, the ones not started stay flagged for the new run.
  if (j.batch) {
    j.scripts.filter(function (s) { return !j.killed || s === j.killedAt; }).forEach(function (s) {
      try { jobEnded({ script: s, suite: j.suite, title: '', scriptHash: j.hashes[s], suiteHash: j.suiteHash, killed: j.killed, timedOut: j.timedOut, started: j.started, gotVerdict: !!(j.reported && j.reported[s]) }); }
      catch (e) { logError('jobEnded ' + s + ' ' + j.suite, e); }
    });
    return;
  }
  if (j.title) return;
  const row = Q.suiteRow.get(j.script, j.suite);
  const sr = Q.script.get(j.script);
  // Changed during the run: the script's or the suite's hash is no longer the one the run started with.
  if (!row || row.deleted || !sr || row.hash !== j.suiteHash || sr.hash !== j.scriptHash) {
    if (j.killed) logError('jobEnded: killed ' + j.script + ' ' + j.suite + ' left flagged: ' + (!row ? 'no suite row' : row.deleted ? 'deleted' : !sr ? 'no script row' : 'hashes moved'), null);
    return;
  }
  // A test a whole run no longer reports is erased when its verdict comes (eraseUnreported, in suite.success), not here.
  // ITS SUCCESS CAME (testicle.suite.success, box v129-131): the row is set and its flag cleared. Still flagged, the run gave
  // none (killed, crashed, or its report fell short): still red. Never summed from its test rows (box v131: "a suite's result
  // is NEVER assembled from testicle rows, anywhere").
  // A PRESSED RUN TOO (goal/G49.41, wsl's find by the new engine test): a press does not flag its row, so a pressed run that
  // ended before saying anything kept its old outcome, green even; a run whose verdict never came is red, flagged or not.
  if (!row.test && j.gotVerdict) return;
  judgeSuite.run('red', Date.now(), j.script, j.suite);
  // No verdict reached: past the job limit it hung, else it ended before it said (goal/G47.6, box point 1).
  setReason.run(j.timedOut ? 'hung' : 'crashed', j.script, j.suite);
  tell('suite', suiteServed(Q.suiteRow.get(j.script, j.suite)), 'updated');
}
// A CLASSIFYING RUN ENDED (box v94, 1: "the classify failing: not classifyable"): every script of it whose bytes are still
// the ones it started with is classified now. One it reported nothing for (the run crashed, hung, or found no Chrome) is
// failed "classifyable" here, tagged with the run's hashes; then its reClassify is cleared, so it waits for its next change.
// A script changed during the run keeps reClassify, and the next run takes it.
// THE CLASSIFIER'S ROW IN THE SCRIPT TAB (Andy: "I LIKE SEING THAT TEST FUCKING LISTED IN THE SCRIPT TAG AND SEEING IT
// GREEN"): made, brought back, or given the classifier's bytes as they are, when a result of it comes; judged from that
// result's testicle.suite.success (or red when the run gave none), so it shows green or still red. The runner never runs it as a suite (chooseJob); a press of it asks
// a class for that script (run).
function classifierRow(script, suiteHash) {
  const was = Q.suiteRow.get(script, CLASSIFY);
  if (was && !was.deleted && was.hash === suiteHash) return;
  Q.putSuite.run(script, CLASSIFY, suiteHash, Date.now());
  tell('suite', suiteServed(Q.suiteRow.get(script, CLASSIFY)), was && !was.deleted ? 'updated' : 'added');
}
function classifyEnded(j) {
  const now = Date.now();
  const toolDown = j.exitCode === TOOL_DOWN;
  if (toolDown) { classifyAfter = now + CLASSIFY_RETRY_MS; setTimeout(function () { try { nextJob(); } catch (e) { logError('nextJob', e); } }, CLASSIFY_RETRY_MS + 100); }
  j.scripts.forEach(function (name) {
    const sr = Q.script.get(name);
    if (!sr || sr.deleted || sr.hash !== j.hashes[name]) return;
    const row = T.current.get(name, CLASSIFY, CLASSIFYABLE);
    const unjudged = !row || Number(row.tested) < j.started || row.judged !== j.hashes[name];
    // Its tool never reached it: no result, and it keeps reClassify.
    if (unjudged && toolDown) return;
    if (unjudged) {
      classifierRow(name, j.suiteHash);
      setResult(name, CLASSIFY, CLASSIFYABLE, false, CLASSIFY_SEVERITY, j.hashes[name], j.suiteHash);
      judgeSuite.run('red', now, name, CLASSIFY);
      tell('suite', suiteServed(Q.suiteRow.get(name, CLASSIFY)), 'updated');
    }
    if (classified.run(now, name, j.hashes[name]).changes) tell('script', served(Q.script.get(name)), 'updated');
  });
}
// THE RUN FOLDER HOLDS SPIRIT AND NOTHING ELSE (goal/G47.1, the box, no pollution: "The run folder holds spirit and nothing
// else. Guard: after each suite, testicle finds nothing new in the run folder; red on the suite that made it"; Andy:
// "name-space pollution is 0.7"). Its names are taken when a run starts; each time the run says a script is through
// (suite.success), what is new there since is that script's and that suite's: its test LITTER red, else green. The names
// are taken again then, so the next script of a general run is not blamed for the same folder.
// ANYWHERE IN THE RUN FOLDER, NOT ONLY AT ITS TOP (goal/G49.41; Andy: "zzLabProbe.js in my checkout????", "why the fuck is shit
// STILL planted in my checkout?????"): the Chrome tool's test wrote spirit/zzLabProbe.js into his checkout, one folder down, and
// only the names at the top were taken, so it was never red. What is taken is the top's names and every file git sees new or
// changed under the run folder (what .gitignore keeps out, the nodes' state, is no checkout file); a run folder that is no git
// clone is judged by its top alone.
const LITTER = 'it leaves nothing new in the run folder';
const LITTER_SEVERITY = 0.7;
function runNames() {
  let top = [];
  try { top = fs.readdirSync(RUN); } catch (e) { top = []; }
  let changed = [];
  try { changed = execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', '.'], { cwd: RUN, encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/).filter(Boolean); } catch (e) { changed = []; }
  return top.concat(changed).sort();
}
function judgeLitter(j, script, scriptHash) {
  if (!j || j.classify || !j.runNames) return;
  const now = runNames();
  const fresh = now.filter(function (n) { return j.runNames.indexOf(n) === -1; });
  j.runNames = now;
  try { setResult(script, j.suite, LITTER, !fresh.length, LITTER_SEVERITY, scriptHash, j.suiteHash); }
  catch (e) { logError('judgeLitter ' + script + ' ' + j.suite, e); }
}
// A TEST'S TEMP FOLDER IS GONE AFTER IT (goal/G47.1, the box, no pollution: "A temp folder is cleaned by its owner: ... a
// test's in its own after. Guard: after each suite, testicle finds its temp folder gone; red if not"; Q31, Andy: the tests
// take their temp folders from spirit/tempFolder/script.js). A suite's folder is the helper's for its route, the suite's path
// without .js, on this node. When a run of one script's suite has ended, after hooks and all, that folder still there is
// red for that script and suite: STRAY. A general suite's run over many scripts is not judged: its one folder is the
// suite's, and blaming each script it judged for it would be wrong.
const STRAY = 'it leaves no temp folder behind';
const STRAY_SEVERITY = 0.7;
function judgeStray(j) {
  if (!j || j.classify || j.batch || j.stopped || !j.script || !/\.js$/.test(j.suite)) return;
  let left = false;
  try { left = fs.existsSync(spirit.requireScript('spirit/tempFolder/script.js').path(j.suite.replace(/\.js$/, ''))); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); return; }
  try { setResult(j.script, j.suite, STRAY, !left, STRAY_SEVERITY, j.scriptHash, j.suiteHash); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); }
}
// A SUITE LEAVES NO PROCESS BEHIND (goal/G47.6; Andy: "what about having reds for proccesses that are def dangling by aborted
// suites????"; cw: "once a suite run has ended, killed or not, testicle looks for processes that run started that are still
// alive a few seconds later; if there are any, the suite is red on a test like 'it leaves no process behind', and they are
// ended", "The kill itself takes the whole tree"). A run's processes: on Linux every process whose environment carries the
// run's mark (RUN_MARK, set at its start and inherited by what it starts, a detached one too); elsewhere every process
// descending from the suite's own by parent id, which an orphan keeps on Windows. A general suite's run over many scripts is
// judged by no script, as STRAY is not; a run stopped for another is ended whole and not judged.
const RUN_MARK = 'SPIRIT_TESTICLE_RUN';
// A SUITE IS NO PART OF TESTICLE'S JOB (Andy's Windows testicle hung in publishData's test, 2026-12-02: the test ran publishData
// with the environment it was handed, and publishData's failure outside a git clone failed spirit.app.testicle's own job): the node
// hands testicle's server its job id, SPIRIT_JOB_ID, which spirit/job/processJob/script.js reports on; a suite and the world it
// starts are handed everything else, never that id, so nothing they run can end, fail or log testicle's job.
function suiteEnv(env) { delete env.SPIRIT_JOB_ID; return env; }
// THE FILE OF TIMES A RUN IS HANDED (goal/G49.55, box v10, point 5; Andy: "the system needs to keep track of single-test-performance, and
// once a successTime is logged, a limit should be derived from that"): before a suite starts, {title: ms} of its tests that have a time,
// written into a temp folder of its own (spirit/tempFolder, the one door) and named in SPIRIT_TEST_TIMES, which testReport reads to
// give each such test 1.5 times its best. A run of one script gets that script's rows; a general test's run over many, the rows of
// the scripts it was given, the greater of two times where a title repeats (never a limit the best of another script earns). A
// classifying run and a run with no timed test are handed none. Removed when the run ends, before its temp folder is judged.
let timesRuns = 0;
function timesEnv(j) {
  if (j.classify || j.whole) return {};
  const scripts = j.batch ? j.scripts : [j.script];
  const times = Object.create(null);
  const limits = Object.create(null);
  T.timed.all(j.suite).forEach(function (r) {
    if (scripts.indexOf(r.script) === -1) return;
    if (Number(r.ms) > 0) times[r.test] = Math.max(Number(times[r.test]) || 0, Number(r.ms));
    if (Number(r.limitMs) > 0) limits[r.test] = Math.max(Number(limits[r.test]) || 0, Number(r.limitMs));
  });
  if (!Object.keys(times).length && !Object.keys(limits).length) return {};
  try {
    j.timesDir = spirit.requireScript('spirit/tempFolder/script.js')('spirit/app/testicle/times/run' + (++timesRuns));
    const env = {};
    // The limits by hand (point 8) in a file of their own, SPIRIT_TEST_LIMITS: they stand before the derived ones.
    if (Object.keys(times).length) { env.SPIRIT_TEST_TIMES = path.join(j.timesDir, 'times.json'); fs.writeFileSync(env.SPIRIT_TEST_TIMES, JSON.stringify(times)); }
    if (Object.keys(limits).length) { env.SPIRIT_TEST_LIMITS = path.join(j.timesDir, 'limits.json'); fs.writeFileSync(env.SPIRIT_TEST_LIMITS, JSON.stringify(limits)); }
    return env;
  } catch (e) { logError('timesEnv ' + j.script + ' ' + j.suite, e); dropTimes(j); return {}; }
}
function dropTimes(j) {
  if (!j || !j.timesDir) return;
  try { fs.rmSync(j.timesDir, { recursive: true, force: true }); } catch (e) { logError('dropTimes ' + j.script + ' ' + j.suite, e); }
  j.timesDir = null;
}
const LEFTOVER = 'it leaves no process behind';
const LEFTOVER_SEVERITY = 0.7;
// The checks testicle judges itself, never a suite: a killed run fails none of them blind (killJob).
const OWN_JUDGED = [LITTER, STRAY, LEFTOVER];
const LEFTOVER_WAIT_MS = 3000;
function processesOf(j) {
  return new Promise(function (resolve) {
    if (!j || !j.kid || !j.kid.pid) return resolve([]);
    if (process.platform === 'linux') {
      const want = RUN_MARK + '=' + j.mark;
      let out = [];
      try {
        out = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d) && Number(d) !== process.pid; }).filter(function (d) {
          try { return fs.readFileSync('/proc/' + d + '/environ', 'utf8').split('\0').indexOf(want) !== -1; } catch (e) { return false; }
        }).map(Number);
      } catch (e) { out = []; }
      return resolve(out);
    }
    // A PROCESS ID COMES BACK ON WINDOWS (andy's node: nodeStore's suite, which starts nothing, was red on LEFTOVER): once the
    // suite has ended, a new process may get its id, and that one's children read as the suite's. So each process comes with
    // the time it was made, and only one made while the suite ran (from its start to its end) counts as its child; what
    // descends from such a child counts if made after the suite started. Elsewhere ps gives no such time here, and the mark
    // decides on Linux.
    const list = process.platform === 'win32'
      ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $(([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds())" }']]
      : ['ps', ['-A', '-o', 'pid=,ppid=']];
    execFile(list[0], list[1], { windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }, function (err, stdout) {
      if (err) return resolve([]);
      const kids = Object.create(null);
      const made = Object.create(null);
      String(stdout || '').split(/\r?\n/).forEach(function (l) {
        const m = /^\s*(\d+)\s+(\d+)(?:\s+(\d+))?\s*$/.exec(l);
        if (!m) return;
        (kids[m[2]] = kids[m[2]] || []).push(Number(m[1]));
        if (m[3]) made[m[1]] = Number(m[3]);
      });
      const from = (Number(j.launchedAt) || 0) - 1000;
      const until = (Number(j.endedAt) || Date.now()) + 1000;
      const fits = function (c, direct) { const t = made[c]; if (t === undefined) return process.platform !== 'win32'; return t >= from && (!direct || t <= until); };
      const out = [];
      (function down(pid, direct) { (kids[pid] || []).forEach(function (c) { if (out.indexOf(c) === -1 && c !== process.pid && fits(String(c), direct)) { out.push(c); down(String(c), false); } }); }(String(j.kid.pid), true));
      resolve(out);
    });
  });
}
function endPids(pids) { pids.forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) { /* gone */ } }); }
// A STOP OR A KILL TAKES THE TREE: what the run started is found while the suite still runs, then all of it ended.
// ASKED FIRST, KILLED ONLY AFTER (goal/G48.4; Andy: "WHY THE FUCK ARE TEST RUNS STILL LITTERING SHIT ALL OVER THE PLACE!!!???",
// then "step 1 for now. and we continue."): the run is sent a stop message on its channel, so its test.after cleanups run and
// it ends by itself (testReport.js); what is still alive STOP_GRACE_MS later, or once it ended, is killed. A message, never a
// signal: on Windows a process cannot catch one, and it would die with its cleanups unrun.
const STOP_GRACE_MS = 5000;
function killTree(j, who) {
  processesOf(j).then(function (pids) { askThenEnd(j, pids, who); }, function () { askThenEnd(j, [], who); });
}
function askThenEnd(j, pids, who) {
  const kid = j.kid;
  const over = function () { return kid.exitCode !== null || kid.signalCode !== null; };
  let done = false;
  const finish = function () {
    if (done) return;
    done = true;
    endPids(pids.filter(alive));
    if (!over()) { try { kid.kill('SIGKILL'); } catch (e) { logError(who + ': the kill', e); } }
  };
  if (over()) { finish(); return; }
  kid.once('exit', function () { setTimeout(finish, 500); });
  try { if (kid.connected) kid.send({ stop: true }); } catch (e) { logError(who + ': the stop message', e); }
  setTimeout(finish, STOP_GRACE_MS);
}
function judgeLeftovers(j) {
  if (!j || j.classify || j.batch || j.stopped || !j.script || !/\.js$/.test(j.suite) || !j.kid) return;
  setTimeout(function () {
    processesOf(j).then(function (pids) {
      if (pids.length) { logError('runner: ' + j.suite + ' for ' + j.script + ' left ' + pids.length + ' process(es) running: ' + pids.join(' '), null); endPids(pids); }
      // Its script or suite gone in the wait: no result is made current under a deleted row (goal/G47.1, the reconciliation:
      // "results current only under a live suite row"; wsl's red found this one written after cR.js was deleted).
      const row = Q.suiteRow.get(j.script, j.suite);
      if (!row || row.deleted) return;
      try { setResult(j.script, j.suite, LEFTOVER, !pids.length, LEFTOVER_SEVERITY, j.scriptHash, j.suiteHash); }
      catch (e) { logError('judgeLeftovers ' + j.script + ' ' + j.suite, e); }
    });
  }, LEFTOVER_WAIT_MS);
}
// ONE TEST'S RESULT WRITTEN (testicle.set's, and a killed job's failures): no flip, the current row tested again; a flip, the
// current row retired and a new one made (goal/G47.1, the test-table cycle), each tagged with the two hashes. On a flip the
// replaced row, current false now, is published too, before the new current row ("on a flip, the replaced row turning
// current false is published too, beside the new current row"). Answers the current row as served.
function setResult(script, suite, name, verified, severity, scriptHash, suiteHash, testHash, runMs) {
  const ownHash = String(testHash || '');
  const now = Date.now();
  const was = T.current.get(script, suite, name);
  const same = !!was && !!was.verified === !!verified;
  // THE LEAST TIME OF A GREEN RUN (box v10, point 4): kept from the row it replaces, the time of a green run taken when it is
  // less; it starts again when the test's own code changed (its testHash), the new run's time its first.
  const had = was && !(ownHash && was.testHash && was.testHash !== ownHash) ? Number(was.ms) || 0 : 0;
  const took = Math.floor(Number(runMs)) || 0;
  const ms = verified && took > 0 ? (had > 0 ? Math.min(had, took) : took) : had;
  const limitMs = was ? Number(was.limitMs) || 0 : 0;
  let id = 0;
  db.exec('BEGIN');
  try {
    if (same) { id = Number(was.id); T.tested.run(now, scriptHash, severity, suiteHash, ownHash, ms, id); }
    else {
      if (was) T.retire.run(Number(was.id));
      id = Number(T.add.run(script, suite, name, verified ? 1 : 0, now, scriptHash, severity, suiteHash, ownHash, ms, limitMs).lastInsertRowid);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  if (was && !same) tell('testicle', testServed(T.row.get(Number(was.id))), 'updated');
  const out = testServed(T.row.get(id));
  tell('testicle', out, same ? 'updated' : 'added');
  return out;
}
// A press of 🏃‍♂️, or an agent's testicle.run: to the head of the queue, never twice.
// A FIX OF A TOP RED RUNS FIRST (goal/G47.1, box v128: "a change to one of the 10 scripts holding the most severe current
// reds (each script counted once, not each test row) stops the running suite and runs that script's red suites first, most
// severe first (the changed script classified again first). the stopped run goes back flagged, its results untouched, never
// marked green. any other change waits its turn; the run continues."; Andy: "if the changed file is not a top 10 fix, the
// run may as well continue...."). The stop is the server's own (it started the run), never an answer the test must wait for.
// ONE SLOT PER SUITE (goal/G49.42, box v2, Andy's Go: "One slot per suite in testicle's top ten: today one new rule can fill all
// ten"): the current reds walked from the most severe down, a red taken only when neither its script nor its suite is among those
// taken already, so the ten are ten different scripts in ten different suites. THE WALK IS BOUNDED (wsl, on 85a3ee3cf: "with 200
// reds of one new rule it reads all 200 each time"; Andy: searches are bounded): it reads at most TOP_WALK reds, most severe first,
// down the current-rows index, and takes what it found by then.
const TOP_SCRIPTS = 10;
const TOP_WALK = 500;
const redsBySeverity = db.prepare('SELECT script, suite, severity FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC LIMIT ' + TOP_WALK);
const topScripts = {
  all: function () {
    const out = [];
    const scripts = Object.create(null);
    const suites = Object.create(null);
    for (const r of redsBySeverity.iterate()) {
      if (out.length >= TOP_SCRIPTS) break;
      if (scripts[r.script] || suites[r.suite]) continue;
      scripts[r.script] = true;
      suites[r.suite] = true;
      out.push({ script: r.script, suite: r.suite, worst: Number(r.severity) });
    }
    return out;
  },
};
const redSuitesOf = db.prepare('SELECT suite, MAX(severity) AS worst FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' AND script = ? GROUP BY suite ORDER BY worst DESC, suite');
function topFix(rel) {
  if (isSuite(rel) || !topScripts.all().some(function (r) { return r.script === rel; })) return;
  // Its red suites at the head of the queue, the most severe first (the classifier, owed first, runs before them all).
  const suites = redSuitesOf.all(rel).map(function (r) { return r.suite; }).filter(function (s) { return s !== CLASSIFY; });
  for (let k = suites.length - 1; k >= 0; k--) {
    for (let i = front.length - 1; i >= 0; i--) if (front[i].script === rel && front[i].suite === suites[k]) front.splice(i, 1);
    front.unshift({ script: rel, suite: suites[k], title: '' });
  }
  // The running suite stopped, unless it is that script's own run.
  if (job && job.script !== rel) stopJob(job, rel + ' holds a top red and changed');
}
// THE RUNNING JOB STOPPED (box v128, v130): its results untouched, its rows left flagged; its end (jobEnded) judges nothing, and
// the next run is assembled fresh from the flags, without the scripts that already reported their success.
function stopJob(j, why) {
  if (!j || job !== j || j.killed || j.stopped) return;
  j.stopped = true;
  clearTimeout(j.timer);
  logError('runner: stopped ' + (j.classify ? 'classifying' : j.suite + (j.batch ? ' (' + j.scripts.length + ' scripts)' : ' for ' + j.script)) + ': ' + why, null);
  // A run whose process has not started yet (it waits for its node and Chrome) has none to kill: launch sees it stopped.
  if (j.kid) killTree(j, 'stopJob');
  // QUEUED AGAIN, BEHIND WHAT STOPPED IT (box v130), in interactive as in auto: a batch to be assembled fresh from its flags, a
  // single run as it was; a classifying run needs none, its scripts still owe their class.
  // A whole-tree run stopped is owed again (wholeOwed), never queued as a run handed its own path.
  if (j.whole) delete wholeAt[j.suite];
  else if (j.batch) front.push({ resume: true, script: '', suite: j.suite, title: '' });
  else if (!j.classify) front.push({ script: j.script, suite: j.suite, title: j.title || '' });
}
function press(script, suite, title) {
  for (let i = front.length - 1; i >= 0; i--) if (front[i].script === script && front[i].suite === suite) front.splice(i, 1);
  front.unshift({ script: script, suite: suite, title: title || '' });
  // A PRESS RUNS FIRST, AS A TOP-10 FIX DOES (goal/G47.1, box v130: "a press stops the running suite and runs it first"): the
  // running job stopped, unless it is this very run.
  if (job && !(job.script === script && job.suite === suite)) stopJob(job, 'a press of ' + suite + ' for ' + script);
  if (!job && !quiet) nextJob();
}

// THE PAIRS testModule.js NAMES, run as its own process with no file: "<test> <file>" for a general test and the file it
// judges, "<test>" for a test that is no general one.
function pairs() {
  return new Promise(function (resolve, reject) {
    execFile(process.execPath, [TEST_MODULE], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }, function (err, out) {
      if (err) return reject(err);
      const byFile = Object.create(null);
      const bySuite = Object.create(null);
      const tests = Object.create(null);
      String(out).split('\n').filter(Boolean).forEach(function (l) {
        const p = l.split(' ');
        // In debug mode only the pairs inside its scope: its general tests testicle's own three and the planted worlds'.
        if (!inScope(p[0]) || (p[1] && !inScope(p[1]))) return;
        // Nor a test of its own, the tree's three general tests among them, nor the classifier stand-in judged as a script (goal/G49.41,
        // wsl's find: they got suite rows needing running forever, and the stand-in a result row of its own).
        if (DEBUG && (ownSuite(p[0]) || p[1] === CLASSIFY)) return;
        tests[p[0]] = true;
        if (!p[1]) return;
        (byFile[p[1]] = byFile[p[1]] || []).push(p[0]);
        (bySuite[p[0]] = bySuite[p[0]] || []).push(p[1]);
      });
      resolve({ byFile: byFile, bySuite: bySuite, tests: tests });
    });
  });
}

// ONE MOMENT'S CHANGES, WRITTEN TOGETHER.
function apply(changed, P) {
  const now = Date.now();
  const hashes = Object.create(null);
  const hash = function (rel) { if (!(rel in hashes)) hashes[rel] = hashOf(rel); return hashes[rel]; };
  // A file's row made or brought up to date, as it stands on disc.
  // What it wrote, published once the transaction stands (goal/G47.1, the UI cycle: "the server, of course, publishes
  // changes"): every file row and every suite row it touched, as they then stand.
  const files = new Set();
  const written = new Map();
  // The test rows this write retires, streamed once it stands.
  const retired = [];
  // A write that owes a class (the classifier changed) wakes the runner too, with no suite row written.
  let wake = false;
  // Whether each row was there before this write, so its publish says added or updated (deleted, by its own flag).
  const had = Object.create(null);
  const before = function (k, get) { if (!(k in had)) had[k] = !!get(); };
  const touched = function (file, suite) { before('suite|' + file + '|' + suite, function () { return Q.suiteRow.get(file, suite); }); written.set(file + '|' + suite, [file, suite]); };
  const fileUp = function (file) { before('script|' + file, function () { return Q.script.get(file); }); Q.putScript.run(file, hash(file), now); files.add(file); };
  // A row its script's class rules out is never made (box v94, 2; pruneUnfit).
  const suiteUp = function (file, suite) { if (!fits(file, suite)) return; touched(file, suite); Q.putSuite.run(file, suite, hash(suite), now); };
  // A SUITE'S OWN EVENT flags a row only when it is new, was deleted, or the suite's bytes changed: an event with the same
  // bytes (one a run's own reading can cause) never flags it again (wsl's verify: rho's row "flagged again DURING its run,
  // rho.js not touched then", so a killed suite was owed another run, forever). A script's change flags its suites always.
  const suiteChanged = function (file, suite) { const was = Q.suiteRow.get(file, suite); return !was || !!was.deleted || was.hash !== hash(suite); };
  // A SCRIPT'S ROW AND EVERY SUITE ROW IT IS OWED: its own test and each general test that judges it, then its classifier row.
  const scriptUp = function (rel) {
    fileUp(rel);
    const suites = (P.byFile[rel] || []).slice();
    const own = ownTestOf(rel);
    if (there(own) && suites.indexOf(own) === -1) suites.push(own);
    suites.forEach(function (suite) { suiteUp(rel, suite); });
    // ITS CLASSIFIER ROW, AT ONCE (box v94, 1: "a \"special\" general test under its own name, with its suite row"; the
    // box: the rows stand one second after a change): made with the script's own rows, not when the class comes back
    // (classifierRow then only judges it). Never run as a suite (chooseJob).
    if (there(CLASSIFY)) { touched(rel, CLASSIFY); Q.putSuite.run(rel, CLASSIFY, hash(CLASSIFY), now); }
  };
  // A FILE ADDED TO THE TREE OR TAKEN FROM IT (goal/G47.1; Andy, of a general test's red that stood after its cause was
  // fixed in three other files: "AND? WHAT THE FUCK ARE YOU DOING NOTHING FOR???"): a general test judges the whole tree
  // too ("every production script has its own test"), and files that answer under each script it is handed. So when the
  // tree's files change, every general test's red row runs again; a changed file's contents run its own rows as before.
  let shaped = false;
  db.exec('BEGIN');
  try {
    changed.forEach(function (rel) {
      // A file that is no script, added or taken away (the watcher passes no other event of it): only the tree changed.
      if (!/\.js$/.test(rel)) { shaped = true; return; }
      // THE CLASSIFIER CHANGED (goal/G47.1; Andy: "THIS FUCKING HAPPENS ANDY-FUCKING-TIME a script or the Classifier
      // changes."): every script whose classifyable row was judged by other bytes of it (the suiteHash it carries), or
      // whose classifier row in the script tab holds other bytes, is classified again, its row there flagged with the
      // bytes as they are now; so a class or a red from an older classifier never stands. Unchanged, nothing moves, at
      // start too. That row is shown (Andy: "I LIKE SEING THAT TEST FUCKING LISTED IN THE SCRIPT TAG AND SEEING IT
      // GREEN"), never run as a suite (chooseJob, run).
      // OUTSIDE THE SUITE BRANCH (goal/G49.41, wsl's find: after a restart with the classifier changed, no live script was classified again):
      // the classifier lives at spirit/testicle/scriptClassify/script.js since its move, in no test/ folder, so inside the suite branch
      // this never ran. Then on to its rows as a script, as any other script (none in debug mode, below).
      if (rel === CLASSIFY && there(rel)) {
        const stale = new Set(classifiedBy.all(rel, hash(rel)).map(function (r) { return r.script; }));
        Q.rowsOfSuite.all(rel).forEach(function (r) { if (!r.deleted && r.hash !== hash(rel)) stale.add(r.script); });
        stale.forEach(function (name) {
          if (!Q.script.get(name)) return;
          touched(name, rel);
          Q.putSuite.run(name, rel, hash(rel), now);
          before('script|' + name, function () { return Q.script.get(name); });
          if (reclassify.run(now, name).changes) files.add(name);
        });
        if (stale.size) wake = true;
      }
      if (isSuite(rel)) {
        if (!there(rel) || !Q.rowsOfSuite.all(rel).length) shaped = true;
        if (!there(rel)) {
          Q.rowsOfSuite.all(rel).forEach(function (r) { touched(r.script, r.suite); });
          Q.goneRowsOfSuite.run(now, rel);
          // A row of the script table under a suite's name (a test file once judged as a script), gone with it.
          const asScript = Q.script.get(rel);
          if (asScript && !asScript.deleted) { before('script|' + rel, function () { return asScript; }); Q.goneScript.run(rel, now); files.add(rel); }
          return;
        }
        // The files it concerns: the one it is the own test of, and every file a general test judges. (Named apart from
        // the write's own files: one name for both made every use of files above this line in the block throw, and the
        // whole write roll back, at every start with a changed classifier or a removed test.)
        const concerned = (P.bySuite[rel] || []).slice();
        const own = fileOfOwnTest(rel);
        if (there(own) && concerned.indexOf(own) === -1) concerned.push(own);
        // A SCRIPT WITH NO ROW YET GETS ALL ITS ROWS HERE (goal/G47.1, found by testicle.js's "at once after it is classified"):
        // its own test written before it made its row with that one suite, and the script's own change then found the same
        // bytes and stopped, so it never got its general suites until it changed again.
        concerned.forEach(function (file) { if (!Q.script.get(file)) scriptUp(file); if (suiteChanged(file, rel)) suiteUp(file, rel); });
        return;
      }
      // IN DEBUG MODE THE CLASSIFIER IS USED, NEVER JUDGED (box v143: "still used, but in debug mode only called with scripts in
      // spirit/app/testicle/"; wsl's red, goal/G49.36): it is there for its suite's sake (inScope), and gets no script row of its own.
      if (DEBUG && rel === CLASSIFY) return;
      const known = Q.script.get(rel);
      if (!there(rel) || !known || known.deleted) shaped = true;
      if (!there(rel)) { before('script|' + rel, function () { return Q.script.get(rel); }); Q.goneScript.run(rel, now); files.add(rel); Q.suitesOfScript.all(rel).forEach(function (r) { touched(r.script, r.suite); }); Q.goneSuitesOfScript.run(now, rel); return; }
      const row = Q.script.get(rel);
      if (row && !row.deleted && row.hash === hash(rel)) return; // the same bytes: nothing changed
      scriptUp(rel);
      // WHAT DEPENDS ON IT RUNS AGAIN (goal/G47.6, box point 3: "a changed file re-runs the own suites of every script that
      // depends on it, at any depth"; "Who re-runs when a file changes is one lookup, every script whose rows name it, with no
      // walk"): each such script's own suite flagged. "A change to spirit.js, which all 255 depend on, goes to a quiet-hours
      // sweep instead of running everything": it flags none here.
      if (rel !== 'spirit/script.js') D.dependents.all(rel).forEach(function (d) { const own = ownTestOf(d.script); if (d.script !== rel && there(d.script) && there(own)) suiteUp(d.script, own); });
    });
    if (shaped) Q.redRows.all().forEach(function (r) { if (isGeneral(r.suite) && there(r.script) && there(r.suite)) suiteUp(r.script, r.suite); });
    if (shaped) dropStale();
    // A SUITE THAT NO LONGER EXISTS, WITH ALL ITS TEST RESULTS (goal/G47.1, box v95, 5: "prune suites that no longer exist
    // (mark as deleted, and not show them again), including all their test results"): every current test row of a suite row
    // now deleted is current no more, so no search shows it. IN THE SAME WRITE AS THE DELETE (goal/G48.5): retired after the
    // commit, a node stopped between the two kept a deleted script's reds current, counted and shown, for good.
    written.forEach(function (p) {
      const r = Q.suiteRow.get(p[0], p[1]);
      if (!r || !r.deleted) return;
      T.ofSuite.all(p[0], p[1]).forEach(function (t) { T.retire.run(t.id); retired.push(t.id); });
    });
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  files.forEach(function (file) { const r = Q.script.get(file); if (r) tell('script', served(r), r.deleted ? 'deleted' : had['script|' + file] ? 'updated' : 'added'); });
  written.forEach(function (p) { const r = Q.suiteRow.get(p[0], p[1]); if (r) tell('suite', suiteServed(r), r.deleted ? 'deleted' : had['suite|' + p[0] + '|' + p[1]] ? 'updated' : 'added'); });
  retired.forEach(function (id) { tell('testicle', testServed(T.row.get(id)), 'updated'); });
  purgeGone();
  // Whatever wrote it, a file change, a script.get or a testicle.set, a flag written wakes the runner (wsl's gap).
  if (written.size || wake) soon();
}

// WHAT IT STREAMS (goal/G47.1, the box: "busy is streamed by the server: whenever it wakes it sets busy true and streams it;
// whenever it goes back to listening for events it sets busy false and streams it", "busy stays the one answer it is today
// ..., streamed each time it changes; the page never asks testicle.busy", and the monitor row's "last change: a row added,
// deleted or updated in any of its three tables"):
//   { testicle: { table, row, change, busy } }   a row written, change 'added', 'updated' or 'deleted', busy as it stands
//   { testicle: { busy } }                       busy turned, true on waking, false back to listening
// Every row carries busy too, so a page that opens late finds it in the last thing the job published.
function busyNow() { return working || !!timer || pending.size > 0 || getting > 0 || !!job; }
// WHAT RUNS, AS THE STATUS BAR SHOWS IT (goal/G47.4, the box, ### status bar: row 1 "<suites owed>: <suite file name>", row 2
// "<tests reported>: <script file name>"; during classification row 1 the classifier's file name and row 2 "<n> of <total>"
// and the script; "the doing text goes: nothing reads it"), carried on every message beside busy, as JSON; '' when no run
// is active, so the bar's rows are empty then.
//   { suite, scripts, started, tested, script }       a suite runs: its scripts, the tests it reported, the script it last reported for
//   { classifier, total, classified, script }         the classifier runs: its file, how many it classifies, how many it said, the last
function runningNow() {
  if (!job) return '';
  if (job.classify) return JSON.stringify({ classifier: job.suite, total: job.scripts.length, classified: job.done || 0, script: job.lastClassified || '' });
  return JSON.stringify({ suite: job.suite, scripts: job.batch ? job.scripts.slice() : [job.script], started: job.started, tested: job.tested || 0, script: (job.last && job.last.script) || (job.batch ? job.scripts[0] : job.script) || '' });
}
// WHAT IS OWED (goal/G47.4, the box, ### status bar: "suites owed is the number of suites marked needs running, in the current
// run or not ... a general suite counts once"; wsl's shape, a message of its own, { testicle: { owed: { suites,
// classifications } } }, "sent when either changes"; box v55: "a page that connects to testicle's stream is sent the current
// suites-owed and classifications-owed numbers once"). Sent only when a number moved, never riding the other messages. The
// last one is kept in testicle's job's data too, which the node hands a page in the snapshot it connects with (job.js keeps
// a job's data merged, its app object replaced by the next publish): that is the once on connect.
const owedSuites = db.prepare('SELECT COUNT(DISTINCT suite) AS n FROM suite WHERE test = 1 AND deleted = 0');
const owedClassifications = db.prepare('SELECT COUNT(*) AS n FROM script WHERE reClassify = 1 AND deleted = 0');
// THE NUMBER OF REDS (goal/G48.4, Andy: "what's the cost of streaming the number of reds, and displaying it in a large, RED box
// at the right windows edge of the status bar????", then "NOW! including test."): the current test rows that failed, counted
// by the reds index, sent beside owed, the same way: when it moved, and kept in the job's data for a page that connects.
// THE ERROR COUNT IS THE PLAIN COUNT of failed current rows, one index read, pending or not (Andy, 07:53: pending was about what the red verb answers,
// "NOT about changing the error-count"); only the red search leaves pending rows out.
const redCount = db.prepare('SELECT COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE);
// THE TWO LEADERS OF THE REDS (goal/G48.4, Andy: "would knowledge of the largest contributors to the reds help in prioritizing
// a fixing strategy?", "when idle, the status bar could show the most relevant information regarding these priorities", then
// "agreed on the how of streaming the info... then go!"): the test, a title in its suite, red for the most scripts, and the
// script with the most reds, each with its count; counted from the current reds when their number moves, sent beside it.
const topTest = db.prepare('SELECT suite, test, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY suite, test ORDER BY n DESC, MAX(severity) DESC LIMIT 1');
const topScript = db.prepare('SELECT script, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY script ORDER BY n DESC, MAX(severity) DESC LIMIT 1');
function leadersNow() {
  const t = topTest.get();
  const s = topScript.get();
  return { test: t ? { suite: t.suite, test: t.test, n: Number(t.n) } : null, script: s ? { script: s.script, n: Number(s.n) } : null };
}
let owedTold = '';
let leadersAt = -1;
let leaders = { test: null, script: null };
function owedNow() { return { suites: Number(owedSuites.get().n) || 0, classifications: Number(owedClassifications.get().n) || 0 }; }
function toldOwed() {
  let o = null;
  let reds = 0;
  try {
    o = owedNow();
    reds = Number(redCount.get().n) || 0;
    if (reds !== leadersAt) { leaders = leadersNow(); leadersAt = reds; }
  } catch (e) { return; }
  const top = leaders;
  const s = JSON.stringify([o, reds, top]);
  if (s === owedTold) return;
  owedTold = s;
  // The job's data first, then the message: every job event after carries the new numbers, none the old.
  // BUSY AND RUNNING RIDE IT TOO (goal/G49.6; Andy: "cw, change that message."): a page that connects is handed the last
  // message only, and in a run that is this one, sent after each test; without them it drew idle while a run went on.
  const say = function () { if (owedTold === s) appServer.publish({ testicle: { owed: o, reds: reds, leaders: top, busy: busyNow(), running: runningNow() } }); };
  Promise.resolve(spirit.requireScript('spirit/job/processJob/script.js').report({ data: { owed: o, reds: reds, leaders: top } })).then(say, say);
}
let busyTold = false;
let runningTold = '';
function told() {
  const b = busyNow();
  const r = runningNow();
  if (b !== busyTold || r !== runningTold) {
    busyTold = b;
    runningTold = r;
    appServer.publish({ testicle: { busy: b, running: r } });
  }
  toldOwed();
}
function tell(table, row, change) { appServer.publish({ testicle: { table: table, row: row, change: change, busy: busyNow(), running: runningNow() } }); toldOwed(); }

// THE QUEUE: what changed since the last write, and whether a write is under way. busy is either, or a script.get making
// rows.
const pending = new Set();
let working = false;
let timer = null;
let getting = 0;
function kick() {
  if (working || timer || !pending.size) { told(); return; }
  // The changes of one moment taken together: a save is often several events.
  timer = setTimeout(function () {
    timer = null;
    working = true;
    const changed = Array.from(pending);
    pending.clear();
    pairs().then(function (P) { apply(changed, P); }).then(null, function (e) {
      logError('the write of a moment', e);
    }).then(function () { working = false; kick(); if (!working && !timer && !pending.size) soon(); });
  }, 50);
  told();
}

// THE NODE'S ONE TREE, NO WATCHER OF ITS OWN (goal/G49.2; Andy: "go on the five!", "the shared dataset needs to be complete,
// period."): every change of the run folder comes from spirit/fs/dataset/script.js, the node's file tree as this process receives it, and
// is passed on as the watcher passed it: add, change or unlink of a file, a path the server does not ignore.
const tree = spirit.requireScript('spirit/fs/dataset/script.js');
const held = new Set();
function onFile(event, rel) {
  if (!rel || ignored(path.join(RUN, rel))) return;
  // The world handed to the runs is a copy of the tree as it stood when it booted (handWorld): a change makes it old.
  treeChangedAt = Date.now();
  // Any other file counts only by being added or taken away: the tree changed, so the general tests' reds run again (apply).
  const script = /\.js$/.test(rel);
  if (!script && event === 'change') return;
  pending.add(rel);
  if (script) { try { topFix(rel); } catch (e) { logError('topFix ' + rel, e); } }
  kick();
  // The runner waits for a quiet second after the last change (the box: "a new event pushes the start back").
  soon();
}
let scanned = false;
function whole() {
  if (!tree.ready()) return;
  const files = tree.files();
  Object.keys(files).forEach(function (p) { if (files[p].kind === 'file') held.add(p); });
  if (!scanned) { scanned = true; startScan(); }
}
tree.watch(function (rel, row) {
  // The tree whole (or forgotten and whole again): the start scan once, then every file it holds is known.
  if (!rel) {
    whole();
    return;
  }
  if (!scanned) return;
  if (row && row.kind !== 'file') return;
  if (!row) { if (held.delete(rel)) onFile('unlink', rel); return; }
  const event = held.has(rel) ? 'change' : 'add';
  held.add(rel);
  onFile(event, rel);
});
// THE TABLES NEVER STALE (goal/G47.1, box v95, 5): "the testicle server is non-intrinsic: it is NOT always on", "the server
// MUST do everything it can to reflect the current state of the tree", "the server, when starting up, must prune suites
// that no longer exist ... including all their test results", "must of course, add new suites!", "on start, before even
// classifying, must make sure that script, suite and testicle tables reflect the current state", "all these adjustments
// streamed". At start every script of the tree, every name its script table holds and every suite its suite table holds
// is taken as changed, once, through the same write a change makes: a script or suite new or changed while the server was
// down gets its rows, flagged; one gone is marked deleted, its test rows current no more. Nothing runs before that write
// (nextJob waits for it), so classifying comes after.
function treeScripts() {
  const files = tree.files();
  return Object.keys(files).filter(function (p) { return files[p].kind === 'file' && /\.js$/.test(p) && !ignored(path.join(RUN, p)); }).sort();
}
// Every script already classified, swept once: its rows that its class rules out leave the tables (pruneUnfit).
db.prepare('SELECT name FROM script WHERE deleted = 0 AND reClassify = 0 AND (browserOnly = 1 OR nodeOnly = 1)').all().forEach(function (r) { pruneUnfit(r.name); });
// Run once the node's tree has come whole (tree.watch above), so the scan sees every script.
function startScan() {
  // A SCRIPT LEFT NOT CLASSIFYABLE IS TRIED AGAIN AT EVERY START (a fault of the classifier or of the server, since fixed,
  // reaches it so, without the script itself changing; Andy's node kept three such reds after their fix): few, cheap.
  db.prepare('UPDATE script SET reClassify = 1 WHERE deleted = 0 AND name IN (SELECT script FROM testicle WHERE suite = ? AND current = 1 AND verified = 0)').run(CLASSIFY);
  const names = new Set(treeScripts());
  db.prepare('SELECT name FROM script WHERE deleted = 0').all().forEach(function (r) { names.add(r.name); });
  db.prepare('SELECT DISTINCT suite FROM suite WHERE deleted = 0').all().forEach(function (r) { names.add(r.suite); });
  names.forEach(function (n) { pending.add(n); });
  // Dependency rows of files already gone before this start (goal/G47.1, the reconciliation): no change event names them.
  dropStale();
  // TEST ROWS OF A SUITE ROW ALREADY DELETED ARE CURRENT NO MORE (goal/G48.5; box v95, 5): a node stopped between the
  // delete and the retire, before the two shared one write, left a deleted script's reds current; each start retires them.
  db.prepare('UPDATE testicle SET current = 0 WHERE current = 1 AND EXISTS (SELECT 1 FROM suite s WHERE s.script = testicle.script AND s.suite = testicle.suite AND s.deleted = 1)').run();
  purgeMissing();
  purgeGone();
  kick();
}
whole();
// Rows already flagged at the start: the runner starts 1 second after the server starts.
soon();

// A script row as a verb answers it: its deleted a boolean.
function served(row) {
  return { name: row.name, hash: row.hash, deleted: !!row.deleted, changed: Number(row.changed), reClassify: !!row.reClassify,
    browserOnly: !!row.browserOnly, nodeOnly: !!row.nodeOnly };
}
// A suite row as a search and the stream carry it: its key script|suite, its status "needs running" while it is flagged.
function suiteServed(r) { return { key: r.script + '|' + r.suite, script: r.script, suite: r.suite, test: !!r.test, status: statusOf(r.test, r.outcome), deleted: !!r.deleted, outcome: r.outcome, reason: r.reason || '', changed: Number(r.changed) }; }
// Test rows, already in the order they are answered in, as one search answer: the bucket keeps that order (a row's seat
// falls with its place), cut to what one answer holds, more saying it was cut.
// ONE ANSWER, NEVER IN PARTS (Andy: no paging; goal/G47.1, Q17): the most severe first, as many as one answer holds,
// more saying some were left out; the asker narrows its search to see the rest.
// A LIST'S ROW IS WHAT THE TABLE DRAWS AND THE KEY (goal/G49.55; Andy, 10:41: "ALL UI SEARCHES ONLY GET the info (keys) to load details AND THE FUCKING FIELDS IT DRAWS"):
// a test's row in a list answer carries its key outside, and in its label the fields the table draws and the ones that tell it apart (id, current, tested), not its
// hashes, its times nor its key again; a test's own history (asked with its test) is whole, since the analyze tool reads its hashes. The key is the item's, never repeated.
// What the key already says (script|suite|test|id) is not said again: the reader takes script, suite, test and id from it.
function leanRow(row) { return { current: row.current, verified: row.verified, tested: row.tested, severity: row.severity }; }
function mostSevereFirst(rows, lean) {
  const bucket = createProbabilityBucket(Infinity);
  rows.forEach(function (row, i) { bucket.seatFor(1 - i / (rows.length + 1), { key: row.key, label: JSON.stringify(lean ? leanRow(row) : row) }); });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function refused(code) { return Object.assign(new Error(code), { refusal: code }); }


// ── WHAT THE SERVER CALLS (goal/G49.36, box v11: "the engine work in that server, the queue, the runner and the database, moves out
// to engine/script.js"; Andy: "yes to engine/script.js") ── Each verb of ./server/script.js is one of these, its state all here.
// one suite run for one script, at the head of the queue (run).
function run(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(script) || isSuite(script) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  // A GENERAL SUITE IS ONE TOO (goal/G49.55; wsl: "is there a way to rerun a general rule's rows other than a full run?"): a file that is no
  // test/ folder's own, such as spirit/testicle/run/none/script.js, has suite rows of its own for the scripts it judges; asked for one
  // of them it runs for that script.
  if (!/\.js$/.test(suite) || suite.indexOf('..') !== -1 || !(isSuite(suite) || Q.suiteRow.get(script, suite))) throw refused('not-a-suite');
  if (!there(script) || !there(suite)) throw refused('no-such-file');
  // THE CLASSIFIER IS NO SUITE TO PRESS (Andy: "scriptClassify NEVER runs as a normal, general TEST."): asked for, the
  // script is owed a class, and the runner classifies it next, as it would after a change.
  if (suite === CLASSIFY) {
    if (reclassify.run(Date.now(), script).changes) tell('script', served(Q.script.get(script)), 'updated');
    soon();
    return { started: true };
  }
  press(script, suite, String(a.testicle || ''));
  return { started: true };
}
// ONE TEST'S LIMIT BY HAND (testicle.timeLimit; goal/G49.55, box v10, point 8): kept on its current row as limitMs, 0 for none, and the
// suite run again for that script so the test takes it. The caller is the owner of the node: every verb is, until granted.
function timeLimit(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const row = T.current.get(script, suite, String(a.test || ''));
  if (!row) throw refused('no-such-test');
  T.limitSet.run(Math.floor(Number(a.ms)) || 0, Number(row.id));
  const out = testServed(T.row.get(Number(row.id)));
  tell('testicle', out, 'updated');
  if (there(script) && there(suite) && isSuite(suite) && suite !== CLASSIFY) press(script, suite, '');
  return out;
}
// the preferences, got and set (preferences).
function setPreferences(a) {
  if (typeof a.interactive === 'boolean' && a.interactive !== prefs.interactive) {
    const next = Object.assign({}, prefs, { interactive: a.interactive });
    // Debug mode, set in the file by its test, stays there; no verb answers it.
    fs.writeFileSync(PREFS_FILE, JSON.stringify(Object.assign(DEBUG ? { debug: true } : {}, next), null, 2) + '\n');
    prefs = next;
    appServer.publish({ testicle: { preferences: Object.assign({}, prefs), busy: busyNow() } });
    if (!prefs.interactive) soon();
  }
  return Object.assign({}, prefs);
}
// a production script's class and what it requires (script.set).
function classify(a) {
  const name = posix(String(a.script || '')).replace(/^\.?\//, '');
  // Any script with a row of its own, a tool of the test system in a test folder among them (testReport.js and
  // testModule.js have tests of their own, so rows): refused, those stayed not classifyable on Andy's node for ever.
  if (!/\.js$/.test(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (a.browserOnly === true && a.nodeOnly === true) throw refused('bad-request');
  const row = Q.script.get(name);
  if (!row || row.deleted) throw refused('no-such-file');
  const stale = !!(job && job.classify && job.hashes && job.hashes[name] !== undefined && job.hashes[name] !== row.hash);
  setClass.run(a.browserOnly === true ? 1 : 0, a.nodeOnly === true ? 1 : 0, stale ? 1 : 0, Date.now(), name);
  // WHAT ITS LOAD PULLED IN, its rows replaced (goal/G47.6, box point 3); a classifier that sends none leaves them.
  if (typeof a.requires === 'string') { D.drop.run(name); requiresOf(name, a.requires).forEach(function (r) { D.add.run(name, r); }); }
  const now = served(Q.script.get(name));
  tell('script', now, 'updated');
  // Classified: the rows its class rules out leave at once, never shown (Andy: "why do you display -sibling-node suites
  // for elements?").
  pruneUnfit(name);
  return now;
}
// whether testicle is doing any work (busy).
function busy() { return busyNow(); }
// a production script's row, made with its suite rows when it has none (script.get).
function scriptGet(a) {
  const name = posix(String(a.name || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || isSuite(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (!there(name)) throw refused('no-such-file');
  const row = Q.script.get(name);
  // ITS OWN SUITE'S ROW, MADE IF MISSING (the box: "If the file does not have its file and suite rows, they are created
  // automatically"; wsl's verify: after script.get of lambda.js its own suite row was not there): flagged, and the runner
  // told.
  const own = ownTestOf(name);
  if (row && there(own) && !Q.suiteRow.get(name, own)) {
    Q.putSuite.run(name, own, hashOf(own), Date.now());
    tell('suite', suiteServed(Q.suiteRow.get(name, own)), 'added');
    soon();
  }
  if (row) return served(row);
  getting += 1;
  told();
  return pairs().then(function (P) { apply([name], P); return served(Q.script.get(name)); })
    .finally(function () { getting -= 1; told(); });
}
// the suite rows, of one script or all, the words narrowing them (suite.search).
function suiteSearch(a) {
  const words = String(a.text || '').trim();
  const bucket = createProbabilityBucket(Infinity);
  const script = String(a.script || '');
  let n = 0;
  (script ? Q.suitesOfScript.all(script) : Q.everySuite.all().map(function (r) { return Object.assign({ script: '', outcome: '' }, r); })).forEach(function (r) {
    // A DELETED ROW IS NOT SHOWN (goal/G47.1, Andy: "MAKE SURE SUITES DON'T SHOW UP WHEN THEY'RE NO APPLICATBLE TO A
    // SCRIPT"; pruneUnfit: "never shown"): a suite its script's class rules out, or one gone from disc, stays deleted
    // in the table and out of every answer.
    if (r.deleted) return;
    const row = suiteServed(r);
    // RED OR GREEN, AS A SEARCH (box v11): the rows of that outcome, asked here so the label need not carry the outcome.
    if (a.result !== undefined && row.outcome !== (a.result === 'red' ? 'red' : 'green')) return;
    const score = words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1;
    n += 1;
    // A LIST'S ROW IS THE KEY AND WHAT THE SUITE LIST DRAWS (goal/G49.55; Andy, 10:41): no outcome, reason nor time in the label.
    const lean = { key: row.key, script: row.script, suite: row.suite, test: row.test, status: row.status, deleted: row.deleted };
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.key, label: JSON.stringify(lean) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
// THE SCRIPT TABLE AS A SEARCH (goal/G49.58, box v54; Andy, 2026-12-09: "the script search is over testicle's script table"): script.search, the rows of
// the script table, the words narrowing them as an object, a full path typed ranking that script first. One bounded answer, the first payload when the words
// are empty and nothing more until the asker types; more says it was cut. A list's row is its key and what it draws: no hash, no deleted (a gone script's
// row is purged, purgeGone), so a page learns the name of a script the node never serves it, never its content.
function scriptSearch(a) {
  const words = String((a && a.text) || '').trim();
  const bucket = createProbabilityBucket(Infinity);
  let n = 0;
  Q.allScripts.all().forEach(function (r) {
    const row = served(r);
    const lean = { name: row.name, changed: row.changed, reClassify: row.reClassify, browserOnly: row.browserOnly, nodeOnly: row.nodeOnly };
    const score = words ? Number(probabilityStringObjectMatch(words, lean)) || 0 : 1;
    n += 1;
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.name, label: JSON.stringify(lean) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
// one suite's success or failure for one script (suite.set).
function suiteSuccess(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const toolWithRow = isSuite(script) && !!Q.script.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || typeof a.success !== 'boolean') throw refused('bad-request');
  if (!there(script)) throw refused('no-such-file');
  // The hash the run took at its start, when this comes from the run going.
  const ran = job && job.batch && job.suite === suite && job.hashes && job.hashes[script] !== undefined ? job.hashes[script]
    : job && job.script === script && job.suite === suite ? job.scriptHash : null;
  const sr = Q.script.get(script);
  if (ran && sr && sr.hash !== ran) return { script: script, suite: suite, success: a.success };
  if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : hashOf(suite));
  else if (there(suite) && !Q.suiteRow.get(script, suite)) Q.putSuite.run(script, suite, hashOf(suite), Date.now());
  if (!Q.suiteRow.get(script, suite)) throw refused('no-such-file');
  // Said by the run going: a kill of it leaves this script as it reported (killJob).
  // A general test's verdict on one script starts its next script's minute (armLimit).
  if (ran && job && job.suite === suite && job.reported) { job.reported[script] = true; if (job.batch && job.timer) armLimit(job); }
  // What the run left in the run folder, judged for this script (judgeLitter).
  if (ran && job && job.suite === suite) judgeLitter(job, script, ran);
  judgeSuite.run(a.success ? 'green' : 'red', Date.now(), script, suite);
  // ITS RUN TIMED (goal/G48.4): from the run's start, or in a general test's run of many scripts from the verdict of the
  // script before it, to this verdict; only a verdict of the run going is timed.
  if (ran && job && job.suite === suite) {
    const now = Date.now();
    setMs.run(Math.max(0, now - (job.lastVerdict || job.started || now)), script, suite);
    job.lastVerdict = now;
    // Its verdict came (jobEnded): a run that ends without one is judged, flagged or pressed alike.
    if (job.script === script) job.gotVerdict = true;
  }
  // WHY A RED REACHED NO VERDICT (goal/G47.6, box point 1): crashed or hung, as the reporter knows it; '' otherwise.
  const broke = !a.success && (a.reason === 'crashed' || a.reason === 'hung');
  if (broke) setReason.run(a.reason, script, suite);
  // A SUITE THAT SAID ONE TITLE TWICE IS RED AS SUCH (goal/G49.6; Andy: "a new status for suites \"duplicate titles\""): its
  // run reached its verdict, so it sheds no reported row; its reason says why it is red.
  if (!a.success && a.reason === 'duplicateTitles') setReason.run('duplicate titles', script, suite);
  // A COMPLETED RUN SHEDS THE TITLES IT DID NOT REPORT (goal/G47.4, the box: "titles that did not report for a completed
  // run of a script/suite combination, will be completely erased from the data base", "killed or crashed run of a
  // script/suite deletes no testicle rows"): the verdict of the run testicle started, not crashed or hung.
  if (ran && job && job.suite === suite && job.started && !job.killed && !broke && suite !== CLASSIFY) eraseUnreported(script, suite, job.started);
  // A WHOLE-TREE RUN'S SUCCESS UNDER ITS RUNNER'S OWN SCRIPT (goal/G49.27, box v8): noted on the run, its erase under every
  // other script made when the run ends (jobEnded). Only a run the server started with nothing handed (wholeOwed); a run
  // handed files, or its own path, erases nothing under other scripts.
  if (job && job.whole && job.suite === suite && script === suite) { if (broke) job.wholeBroke = true; else job.wholeSuccess = true; }
  // WHAT ITS OWN SUITE PULLED IN WHILE IT RAN (goal/G47.6, box point 3: a require made only later, inside a function; wsl:
  // "must count only for a script's own suite"): added to its rows; a general test's are never counted.
  if (suite === ownTestOf(script)) requiresOf(script, a.requires).forEach(function (r) { D.add.run(script, r); });
  tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'updated');
  return { script: script, suite: suite, success: a.success };
}
// one test's title changed in its suite file and its rows (testicle.rename).
function testTitle(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const old = String(a.oldTitle || '');
  if (!script || !suite || !old || script.indexOf('..') !== -1 || suite.indexOf('..') !== -1 || !/\.js$/.test(suite) || !isSuite(suite)) throw refused('bad-request');
  if (!T.rowsOf.all(script, suite, old).length) throw refused('no-such-test');
  const bad = titleProblem(a.title);
  if (bad) throw Object.assign(refused('bad-title'), { extra: { why: bad } });
  const title = spirit.normalizeString(a.title);
  if (title === old) throw refused('same-title');
  if (T.titleInSuite.get(suite, title)) throw refused('duplicate-title');
  if (!there(suite)) throw refused('no-such-file');
  return renameTitle(script, suite, old, title);
}
// one test's result (testicle.result).
function testSet(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  // A script in a test folder with a row of its own (a tool of the test system with a test of its own: testReport.js,
  // testModule.js) takes results as any script does; refused, its classifier result and its own tests' went nowhere.
  const toolWithRow = isSuite(script) && !!Q.script.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || !name) throw refused('bad-request');
  // A RESULT OF A SUITE THAT DOES NOT APPLY TO THE SCRIPT IS REFUSED (goal/G47.1, Andy: "MAKE SURE SUITES DON'T SHOW UP WHEN
  // THEY'RE NO APPLICATBLE TO A SCRIPT"; wsl's red cac1e222): a -browser suite's for a node-only script, a -node suite's for
  // a browser-only one, refused before any row is made, so neither a test row nor a suite row of it stands.
  if (!fits(script, suite)) throw refused('not-applicable');
  const severity = Math.max(0, Math.min(1, Number(a.severity) || 0));
  // A result of the running suite is what it is running now (runningNow: tested, script), told at once.
  if (job && !job.classify && job.suite === suite && (job.batch ? job.scripts.indexOf(script) !== -1 : job.script === script)) { job.tested = (job.tested || 0) + 1; job.last = { script: script, test: name, ok: a.verified === true }; told(); }
  const row = Q.script.get(script);
  // A FILE NOT ON DISC TAKES NO RESULT, its row deleted or never made (wsl's red, 3f6832e6: a classifier run begun before
  // two files were removed reported 2 s after, and their rows stood live and red for hours; the box: "A removed file's
  // row is marked deleted").
  if (!there(script)) throw refused('no-such-file');
  const stale = !row || (there(script) && row.hash !== hashOf(script));
  getting += 1;
  told();
  return Promise.resolve(stale && there(script) ? pairs().then(function (P) { apply([script], P); }) : null).then(function () {
    // ITS SUITE ROW, MADE IF MISSING (goal/G47.1, the box: "When a test row is set, and a script row is missing, the server
    // needs to auto-create the script/suite rows for that test"): a suite on disc whose row for this script is not there
    // gets it, flagged, so its status can be judged from the tests that follow.
    // The classifier gets none (Andy: "scriptClassify NEVER runs as a normal, general TEST."): its result is its
    // classifyable test row alone.
    if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : hashOf(suite));
    else if (there(suite) && !Q.suiteRow.get(script, suite)) {
      Q.putSuite.run(script, suite, hashOf(suite), Date.now());
      tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'added');
      // A flag written here wakes the runner as a file change does (wsl's gap: "every flagged row is owed one run").
      soon();
    }
    // THE TWO HASHES IT IS TAGGED WITH (the box: "until that run ends tags every result of it with them"): the running job's
    // for its own script and suite; any other result, the script and suite rows' hashes as they stand.
    // A classifying run's result: tagged with that script's hash as the run started, and the classifier's.
    const asClassified = job && job.classify && suite === CLASSIFY && job.hashes && job.hashes[script] !== undefined ? job : null;
    // A general test's run of several scripts: tagged with that script's hash as the run started, and the suite's.
    const inBatch = job && job.batch && job.suite === suite && job.hashes[script] !== undefined ? job : null;
    const listed = asClassified || inBatch;
    const own = listed || (job && job.script === script && job.suite === suite ? job : null);
    let scriptHash = listed ? listed.hashes[script] : own ? own.scriptHash : ((Q.script.get(script) || {}).hash || hashOf(script));
    let suiteHash = own ? own.suiteHash : ((Q.suiteRow.get(script, suite) || {}).hash || hashOf(suite));
    // Late from a killed run, its hashes still standing: failed, as every test of that run is.
    const late = own ? null : killed.get(script + '|' + suite);
    const isLate = !!late && late.scriptHash === scriptHash && late.suiteHash === suiteHash;
    if (late && !isLate) killed.delete(script + '|' + suite);
    const out = setResult(script, suite, name, isLate ? false : !!a.verified, severity, scriptHash, suiteHash, String(a.testHash || ''), a.ms);
    // A classifying run's count moves with each script it has said its class of (runningNow), and is told.
    if (asClassified && !asClassified.seen[script]) { asClassified.seen[script] = true; asClassified.done += 1; asClassified.lastClassified = script; told(); }
    return out;
  }).finally(function () { getting -= 1; told(); });
}
// the current test rows, or one test's history (testicle.search).
function testSearch(a) {
  const words = String(a.text || '').trim();
  const kept = function (row) {
    // THE WORDS ONLY RANK (goal/G49.61; Andy: "everything is a match, even 0.0 is a match"): a row the words do not touch is not left out, it takes the lowest place.
    return a.result === undefined || row.verified === (a.result === 'green');
  };
  if (a.test !== undefined) return mostSevereFirst(T.history.all(a.script, a.suite, a.test).map(testServed).filter(kept));
  const rows = T.currents.all().filter(function (r) { return (a.script === undefined || r.script === a.script) && (a.suite === undefined || r.suite === a.suite); })
    .map(testServed).filter(kept);
  // WITH WORDS, THE BEST MATCH FIRST (goal/G47.1; testicle.js: "cut and full: of the rows that match, as many as the answer
  // holds are in it"): an answer cut by its room held the most severe of the rows the words touched at all, so a test
  // matching every word fell below ones matching one. The match orders them, the most severe first among equals.
  if (words) {
    const score = new Map(rows.map(function (r) { return [r, Number(probabilityStringObjectMatch(words, r)) || 0]; }));
    rows.sort(function (x, y) { return score.get(y) - score.get(x); });
  }
  return mostSevereFirst(rows, true);
}
// every failed current test, most severe first (testicle.search with result red).
function reds() { return mostSevereFirst(T.reds.all().map(testServed), true); }
// THE RED VERB (goal/G49.55, box v15; Andy, 09:01: "the first few errors to fix that are DEFINITELY red, and don't have a change not judged yet"): the first
// RED_FIRST failed current rows, most severe first, left out when their suite row for the script is flagged to run again.
const RED_FIRST = 10;
function redVerb() {
  const sure = T.reds.all().filter(function (r) { const sr = Q.suiteRow.get(r.script, r.suite); return !(sr && sr.test && !sr.deleted); });
  return mostSevereFirst(sure.slice(0, RED_FIRST).map(testServed), true);
}
// a red held by the one fixing it (testicle.hold).
function hold(a, caller) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  if (!script || !suite || !name) throw refused('key-missing');
  const asker = String((caller && caller.key) || '');
  const row = T.current.get(script, suite, name);
  if (!row || row.verified) throw refused('no-current-red');
  const now = Date.now();
  const by = String(row.heldBy || '');
  const standing = !!by && now - Number(row.heldSince || 0) < HOLD_MS;
  if (by && !standing) T.hold.run('', 0, Number(row.id));
  if (a.holder === undefined) {
    if (!standing) return { holder: '' };
    if (by === asker) { T.hold.run('', 0, Number(row.id)); return { holder: '' }; }
    return { holder: by };
  }
  if (String(a.holder) !== asker) throw refused('not-the-asker');
  if (standing) throw Object.assign(refused('held'), { extra: { heldBy: by, heldSince: Number(row.heldSince) } });
  T.hold.run(asker, now, Number(row.id));
  return { holder: asker };
}
// The refusals the server declares, each its status and words.
const CODES = {
  'not-a-production-script': { status: 400, text: 'not a production script' },
  // run's refusal of a suite that is none (goal/G49.52: it was raised and not declared, so a handler failed answered it, a 5xx).
  'not-a-suite': { status: 400, text: 'not a suite' },
  'no-such-file': { status: 404, text: 'no such file' },
  // A -browser suite's result for a node-only script, a -node suite's for a browser-only one (testicle.set, above).
  'not-applicable': { status: 409, text: 'this suite does not apply to this script' },
  // testicle.title's refusals (goal/G47.4, the box: "else the request is refused").
  'no-such-test': { status: 404, text: 'no row of that script, suite and title' },
  'bad-title': { status: 400, text: 'the title breaks the description rule' },
  'same-title': { status: 400, text: 'the new title is the old one' },
  'duplicate-title': { status: 409, text: 'that title is already in the suite' },
  'not-found-once': { status: 409, text: 'the title is not written exactly once in its suite file' },
  'suite-has-edits': { status: 409, text: 'the suite file or its spec has edits of its own' },
  'push-failed': { status: 409, text: 'the change could not be pushed, and was put back' },
  // testicle.hold's refusals (goal/G49.7, box v6).
  'key-missing': { status: 400, text: 'key argument missing' },
  'no-current-red': { status: 404, text: 'no current red row for that key' },
  'not-the-asker': { status: 400, text: 'holder must be the asker\'s own ID' },
  'held': { status: 409, text: 'the red is held, and the hold has not expired' },
};

module.exports = { scriptSearch: scriptSearch, redVerb: redVerb, run: run, timeLimit: timeLimit, runLimitGet: runLimitGet, runLimitSet: runLimitSet, setPreferences: setPreferences, classify: classify, busy: busy, scriptGet: scriptGet, suiteSearch: suiteSearch,
  suiteSuccess: suiteSuccess, testTitle: testTitle, testSet: testSet, testSearch: testSearch, reds: reds, hold: hold, refused: refused, CODES: CODES };
