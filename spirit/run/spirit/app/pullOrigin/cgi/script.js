'use strict';
require('../../../script.js');

// spirit/run/spirit/app/pullOrigin/cgi/script.js
// PULLORIGIN, A CGI APP (goal/G49.32, box v7: the one-shot jobs "become cgi apps with a verb run", as backup is since
// goal/G49.31): the node starts this for each call. run answers started at once and works on the clone this app stands in; the
// process lets go of the app's pipe once it has answered (spirit/server/app/script.js), tells the app's job what it did, and exits.
const appServer = spirit.requireScript('spirit/server/app/script.js');
const { spawnSync } = require('child_process');
const { pullOrigin } = spirit.requireScript('spirit/app/pullOrigin/engine/script.js');
function ownClone() { return (spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname, encoding: 'utf8' }).stdout || '').trim(); }
// WHAT IT SAYS GOES OUT ON THE APP'S JOB AS A PROMISE (wsl's find on 997aea8a4: a word sent and the process ended a second later
// left the job without its done): processJob's cycle answers once the node has the row, and the process ends only after its last.
const JOB = spirit.requireScript('spirit/job/processJob/script.js');
function tell(state, text) { return Promise.resolve(JOB.cycle({ state: state, text: text })).then(null, function () { /* not started by a node */ }); }
// NEVER ON A WORKTREE (wsl's find: on a lab node the clone it stands in is a worktree of repo://lab/repo, so a run there would
// work on the lab's repository): a clone whose git folder is not its common one is a worktree, and run refuses it, saying so.
const { spawnSync: gitRun } = require('child_process');
function isWorktree(repo) {
  const one = function (a) { return (gitRun('git', ['rev-parse', '--path-format=absolute', a], { cwd: repo, encoding: 'utf8' }).stdout || '').trim(); };
  const own = one('--git-dir'), common = one('--git-common-dir');
  return !!own && !!common && require('path').resolve(own) !== require('path').resolve(common);
}
function once() {
  const repo = ownClone();
  return tell('running', 'pulling').then(function () {
    if (isWorktree(repo)) return { ok: false, reason: repo + ' is a worktree of another repository, not a clone of its own: nothing pulled' };
    return pullOrigin({ repo: repo });
  }).then(function (r) {
    const said = ((r && r.did) || []).join('; ');
    const text = r && r.ok ? 'pullOrigin: ok' + (said ? ': ' + said : '') : 'pullOrigin: ' + ((r && r.reason) || 'failed') + (said ? ' (' + said + ')' : '');
    console.log(text);
    return tell(r && r.ok ? 'done' : 'failed', text);
  }, function (e) {
    const text = 'pullOrigin: ' + ((e && e.message) || e);
    console.log(text);
    return tell('failed', text);
  }).then(function () { process.exit(0); });
}
appServer.serve({
  run: {
    request: {}, reply: { started: true },
    handler: function () { setImmediate(once); return { started: true }; },
  },
// No peer user: this is the owner's housekeeping (apiAuth/G1.10).
});
