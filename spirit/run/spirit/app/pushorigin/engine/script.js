'use strict';

const { runSync } = spirit.requireScript('spirit/job/run/script.js');
function git(args, cwd) { return runSync({ command: 'git', args: args, cwd: cwd }); }
const { push } = spirit.requireScript('spirit/git/push/script.js');
function ownClone() { return (git(['rev-parse', '--show-toplevel'], __dirname).stdout || '').trim(); }
const OWNER = spirit.requireScript('spirit/git/owner/script.js');
function records(repo, args) { return (git(args, repo).stdout || '').split('\n').map(function (f) { return f.trim(); }).filter(OWNER.isRecord); }
function commitAll(repo, owner) {
  const add = git(['add', '-A'], repo);
  if (add.exitCode !== 0) return 'git add failed: ' + ((add.stderr || add.stdout) || '').trim();
  const held = owner ? [] : records(repo, ['diff', '--cached', '--name-only']);
  if (held.length) git(['reset', '-q', '--'].concat(held), repo);
  if (git(['diff', '--cached', '--quiet'], repo).exitCode === 0) return '';
  const platform = spirit.requireScript('spirit/limits/script.js').platformName();
  const c = git(['commit', '-q', '-m', 'pushorigin: ' + platform], repo);
  return c.exitCode === 0 ? '' : 'the commit was refused: ' + ((c.stderr || c.stdout) || '').trim();
}
function pushorigin(args) {
  const a = args || {};
  if (!a.repo) return push(a);
  const head = function () { return (git(['rev-parse', 'HEAD'], a.repo).stdout || '').trim(); };
  const before = head();
  const staged = (git(['write-tree'], a.repo).stdout || '').trim();
  const owner = OWNER.nodeOwnsSpiritRepo(a.repo, require('path').join(a.repo, 'spirit', 'run'));
  const refused = commitAll(a.repo, owner);
  if (refused) return Promise.resolve({ ok: false, reason: refused });
  const committed = head() !== before;
  return push({ repo: a.repo, to: 'master' }).then(function (r) {
    if (!(r && r.ok) && committed && before) {
      git(['reset', '-q', '--soft', before], a.repo);
      if (staged) git(['read-tree', staged], a.repo);
    }
    return r;
  });
}
module.exports = { pushorigin: pushorigin, ownClone: ownClone };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/app/pushorigin/engine/script.js')) {
  const args = (function () { try { return JSON.parse(process.argv[2] || '{}'); } catch (e) { return {}; } })();
  if (!args.repo) args.repo = ownClone();
  pushorigin(args).then(function (r) {
    if (r && r.ok) { console.log('pushorigin: ok'); process.exit(0); }
    console.error('pushorigin: ' + ((r && r.reason) || 'failed'));
    process.exit(1);
  }, function (e) {
    console.error('pushorigin: ' + ((e && e.message) || e));
    process.exit(1);
  });
}
