'use strict';

// spirit/run/spirit/app/pullOrigin/cgi/test/script.js
// pullOrigin AS A CGI APP, ONE PULL PER CALL OF ITS VERB run (goal/G49.32, box v7: the one-shot jobs "become cgi apps with a verb run"
// as backup is (G49.31): "cgi/script.js serving run (it answers started and works on, its prints and publishings on the app's job)";
// "run works on the clone the app stands in"; spec: ./script.md). The real cgi/script.js of this tree, on a scratch node with
// pullOrigin switched on. NO REAL CLONE IS TOUCHED: a lab node's tree is a worktree of repo://lab/repo, so the clone it stands in
// would be that one; before the node starts, the app's own folder in the tree is made a clone of its own, the nearest one its
// cgi/script.js finds, every file in it ignored, with a bare origin in this suite's temp folder; run is asked only once the clone
// the app stands in is that one, and the planted .git goes after.
// One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/app/pullOrigin/cgi/test/script';
const APP = 'spirit.app.pullOrigin';
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, { LC_ALL: 'C' }) }); }
function head(dir) { return (git(['rev-parse', 'HEAD'], dir).stdout || '').trim(); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const real = function (p) { try { return fs.realpathSync(p); } catch (e) { return path.resolve(p); } };

const W = { node: null, tmp: tempFolder(ROUTE + '/git') };
W.origin = path.join(W.tmp, 'origin.git');
W.other = path.join(W.tmp, 'other');
test.after(async function () {
  if (W.node) { try { await W.node.release(); } catch (e) { /* freed when this process ends */ } }
  // The lab node's tree is the lab's: the clone planted in it goes, so the next test handed that node finds none.
  if (W.root) { try { fs.rmSync(path.join(W.root, '.git'), { recursive: true, force: true }); } catch (e) { /* the lab resets it */ } }
  try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});
// The tree made a clone of its own: everything in it ignored, one commit origin holds; then what this suite needs of it.
function cloneOf(root) {
  git(['init', '-q', '--bare', '-b', 'master', W.origin], W.tmp);
  git(['init', '-q', '-b', 'master'], root);
  fs.writeFileSync(path.join(root, '.git', 'info', 'exclude'), '*\n');
  git(['config', 'user.email', 'test@example.invalid'], root); git(['config', 'user.name', 'test'], root);
  git(['commit', '-q', '--allow-empty', '-m', 'base'], root);
  git(['remote', 'add', 'origin', W.origin], root);
  git(['push', '-q', 'origin', 'master'], root);
  git(['clone', '-q', W.origin, W.other], W.tmp);
  git(['config', 'user.email', 'test@example.invalid'], W.other); git(['config', 'user.name', 'other'], W.other);
  git(['commit', '-q', '--allow-empty', '-m', 'theirs, on origin only'], W.other);
  git(['push', '-q', 'origin', 'master'], W.other);
  W.theirs = head(W.other);
}
function post(call, args) {
  return fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.text().then(function (t) { let b = null; try { b = JSON.parse(t); } catch (e) { b = null; } return { status: r.status, body: b }; }); },
      function () { return { status: 0, body: null }; });
}
// THE JOB AS THE NODE'S STREAM CARRIES IT, data and app included (goal/G49.52: job get no longer gives them; goal/G49.55: spirit/testicle/jobStream).
function theJob() { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobOf(W.node.base, APP, { ms: 800 }); }

test.run('a scratch node with pullOrigin on, its folder in the tree a clone of its own with a bare origin in the temp folder', 0.2, async function () {
  fs.mkdirSync(W.tmp, { recursive: true });
  W.node = await H.scratchNode({ servers: [APP], before: function (run) { W.nodeRoot = path.resolve(run, '..', '..'); W.root = path.join(run, 'spirit', 'app', 'pullOrigin'); cloneOf(W.root); } });
  return (!!W.node && W.node.up && real(W.node.root) === real(W.nodeRoot) && !!head(W.root)) || false;
}, test.limit.long, { why: 'it starts a scratch node with pullOrigin on' });
test.run('the clone its cgi script stands in is that scratch clone, not the repo', 0.8, function () {
  if (!W.root) return false;
  const top = (git(['rev-parse', '--show-toplevel'], path.join(W.root, 'cgi')).stdout || '').trim();
  W.safe = !!top && real(top) === real(W.root) && real(top) !== real(path.resolve(RUN, '..', '..'));
  return W.safe || false;
}, test.limit.quick);
test.run('run answers started at once', 0.4, async function () {
  if (!W.safe || !W.node || !W.node.up) return false;
  const t0 = Date.now();
  W.answer = await post(APP + '.run', {});
  W.answerMs = Date.now() - t0;
  return (W.answer.status === 200 && !!W.answer.body && W.answer.body.started === true && W.answerMs < 5000) || false;
}, test.limit.slow, { why: 'it calls run on the scratch node' });
// What it printed, on its job's log (its Jobs console), the job's own "job created" left out.
function printed(job) { return ((job && job.log) || []).map(function (l) { return String(l.message || ''); }).filter(function (m) { return m !== 'job created'; }); }
test.run('it prints one line on its job\'s log, saying pullOrigin: ok', 0.4, async function () {
  if (!W.answer || W.answer.status !== 200) return false;
  const t0 = Date.now();
  let job = null;
  while (Date.now() - t0 < 60000) {
    job = await theJob();
    const j = job && job.app && job.app.job;
    if (printed(job).length && (!j || j.state !== 'running')) break;
    await sleep(250);
  }
  // A moment more for its last publishing, sent just before its line.
  await sleep(1500);
  job = await theJob();
  W.lines = printed(job);
  W.job = job && job.app && job.app.job;
  return (W.lines.length === 1 && /^pullOrigin: ok/.test(W.lines[0])) || false;
}, test.limit.long, { why: 'it waits for the run to end' });
// The box: "its prints and publishings on the app's job", the app ui's Run row reading them (spirit/element/monitor/task/script.js).
test.run('its app\'s job says done, with that line\'s text', 0.4, function () {
  if (!W.lines || !W.lines.length) return false;
  return (!!W.job && W.job.state === 'done' && String(W.job.text || '') === W.lines[0]) || false;
}, test.limit.quick);
test.run('the clone then stands at the front of origin\'s master, the commit it did not hold', 0.4, function () {
  if (!W.lines || !W.theirs) return false;
  const there = (git(['rev-parse', 'master'], W.origin).stdout || '').trim();
  return (head(W.root) === W.theirs && there === W.theirs) || false;
}, test.limit.quick);
// What it never touches: the repo this suite runs in, its HEAD and what it says of origin as they were.
const REPO = path.resolve(RUN, '..', '..');
const repoState = function () { return head(REPO) + ' ' + (git(['rev-parse', '--verify', '-q', 'refs/remotes/origin/master'], REPO).stdout || '').trim(); };
W.repoBefore = repoState();
test.run('the repo this suite runs in is as it was: its HEAD and its origin/master untouched', 0.8, function () {
  return (!!W.repoBefore.trim() && repoState() === W.repoBefore) || false;
}, test.limit.quick);

