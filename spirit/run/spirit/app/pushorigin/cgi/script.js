'use strict';
require('../../../script.js');

const appServer = spirit.requireScript('spirit/server/app/script.js');
const { pushorigin, ownClone } = spirit.requireScript('spirit/app/pushorigin/engine/script.js');
const JOB = spirit.requireScript('spirit/server/app/script.js').job;
function tell(state, text) { return Promise.resolve(JOB.cycle({ state: state, text: text })).then(null, function () {  }); }
const { spawnSync: gitRun } = require('child_process');
function isWorktree(repo) {
  const one = function (a) { return (gitRun('git', ['rev-parse', '--path-format=absolute', a], { cwd: repo, encoding: 'utf8' }).stdout || '').trim(); };
  const own = one('--git-dir'), common = one('--git-common-dir');
  return !!own && !!common && require('path').resolve(own) !== require('path').resolve(common);
}
function once() {
  const repo = ownClone();
  return tell('running', 'pushing').then(function () {
    if (isWorktree(repo)) return { ok: false, reason: repo + ' is a worktree of another repository, not a clone of its own: nothing pushed' };
    return pushorigin({ repo: repo });
  }).then(function (r) {
    const text = r && r.ok ? 'pushorigin: ok' : 'pushorigin: ' + ((r && r.reason) || 'failed');
    console.log(text);
    return tell(r && r.ok ? 'done' : 'failed', text);
  }, function (e) {
    const text = 'pushorigin: ' + ((e && e.message) || e);
    console.log(text);
    return tell('failed', text);
  }).then(function () { appServer.leave(0); });
}
appServer.serve(module.exports = {
  run: {
    handler: function () { setImmediate(once); return { started: true }; },
  },
});
