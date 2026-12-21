'use strict';

const { spawnSync } = require('child_process');
const { push } = spirit.requireScript('spirit/git/push/script.js');
function ownClone() { return (spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname, encoding: 'utf8' }).stdout || '').trim(); }
const OWNER = spirit.requireScript('spirit/git/owner/script.js');
function records(repo, args) { return (spawnSync('git', args, { cwd: repo, encoding: 'utf8' }).stdout || '').split('\n').map(function (f) { return f.trim(); }).filter(OWNER.isRecord); }
function commitAll(repo, owner) {
  const add = spawnSync('git', ['add', '-A'], { cwd: repo, encoding: 'utf8' });
  if (add.status !== 0) return 'git add failed: ' + ((add.stderr || add.stdout) || '').trim();
  const held = owner ? [] : records(repo, ['diff', '--cached', '--name-only']);
  if (held.length) spawnSync('git', ['reset', '-q', '--'].concat(held), { cwd: repo });
  if (spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: repo }).status === 0) return '';
  const platform = spirit.requireScript('spirit/limits/script.js').platformName();
  const c = spawnSync('git', ['commit', '-q', '-m', 'pushorigin: ' + platform], { cwd: repo, encoding: 'utf8' });
  return c.status === 0 ? '' : 'the commit was refused: ' + ((c.stderr || c.stdout) || '').trim();
}
function pushorigin(args) {
  const a = args || {};
  if (!a.repo) return push(a);
  const head = function () { return (spawnSync('git', ['rev-parse', 'HEAD'], { cwd: a.repo, encoding: 'utf8' }).stdout || '').trim(); };
  const before = head();
  const staged = (spawnSync('git', ['write-tree'], { cwd: a.repo, encoding: 'utf8' }).stdout || '').trim();
  const owner = OWNER.nodeOwnsSpiritRepo(a.repo, require('path').join(a.repo, 'spirit', 'run'));
  const refused = commitAll(a.repo, owner);
  if (refused) return Promise.resolve({ ok: false, reason: refused });
  const committed = head() !== before;
  return push({ repo: a.repo, to: 'master' }).then(function (r) {
    if (!(r && r.ok) && committed && before) {
      spawnSync('git', ['reset', '-q', '--soft', before], { cwd: a.repo });
      if (staged) spawnSync('git', ['read-tree', staged], { cwd: a.repo });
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
