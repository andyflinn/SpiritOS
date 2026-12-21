'use strict';

const appServer = spirit.requireScript('spirit/server/app/script.js');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const { pullorigin } = spirit.requireScript('spirit/app/pullorigin/engine/script.js');
function ownClone() { return runSync({ command: 'git', args: ['rev-parse', '--show-toplevel'], cwd: __dirname }).stdout.trim(); }
const JOB = spirit.requireScript('spirit/server/app/script.js').job;
function tell(state, text) { return Promise.resolve(JOB.cycle({ state: state, text: text })).then(null, function () {  }); }
function isWorktree(repo) {
  const one = function (a) { return runSync({ command: 'git', args: ['rev-parse', '--path-format=absolute', a], cwd: repo }).stdout.trim(); };
  const own = one('--git-dir'), common = one('--git-common-dir');
  return !!own && !!common && require('path').resolve(own) !== require('path').resolve(common);
}
function once() {
  const repo = ownClone();
  return tell('running', 'pulling').then(function () {
    if (isWorktree(repo)) return { ok: false, reason: repo + ' is a worktree of another repository, not a clone of its own: nothing pulled' };
    return pullorigin({ repo: repo });
  }).then(function (r) {
    const said = ((r && r.did) || []).join('; ');
    const text = r && r.ok ? 'pullorigin: ok' + (said ? ': ' + said : '') : 'pullorigin: ' + ((r && r.reason) || 'failed') + (said ? ' (' + said + ')' : '');
    console.log(text);
    return tell(r && r.ok ? 'done' : 'failed', text);
  }, function (e) {
    const text = 'pullorigin: ' + ((e && e.message) || e);
    console.log(text);
    return tell('failed', text);
  }).then(function () { appServer.leave(0); });
}
appServer.serve(module.exports = {
  run: {
    handler: function () { setImmediate(once); return { started: true }; },
  },
});
