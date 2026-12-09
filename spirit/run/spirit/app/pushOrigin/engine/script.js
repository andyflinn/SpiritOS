'use strict';
require('../../../script.js');

const { spawnSync } = require('child_process');
const { push } = spirit.requireScript('spirit/git/push/script.js');
function ownClone() { return (spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname, encoding: 'utf8' }).stdout || '').trim(); }
function commitAll(repo) {
  const add = spawnSync('git', ['add', '-A'], { cwd: repo, encoding: 'utf8' });
  if (add.status !== 0) return 'git add failed: ' + ((add.stderr || add.stdout) || '').trim();
  if (spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: repo }).status === 0) return '';
  const platform = spirit.requireScript('spirit/limits/script.js').platformName();
  const c = spawnSync('git', ['commit', '-q', '-m', 'pushOrigin: ' + platform], { cwd: repo, encoding: 'utf8' });
  return c.status === 0 ? '' : 'the commit was refused: ' + ((c.stderr || c.stdout) || '').trim();
}
function pushOrigin(args) {
  const a = args || {};
  if (!a.repo) return push(a);
  const head = function () { return (spawnSync('git', ['rev-parse', 'HEAD'], { cwd: a.repo, encoding: 'utf8' }).stdout || '').trim(); };
  const before = head();
  const staged = (spawnSync('git', ['write-tree'], { cwd: a.repo, encoding: 'utf8' }).stdout || '').trim();
  const refused = commitAll(a.repo);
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
module.exports = { pushOrigin: pushOrigin, ownClone: ownClone };

if (require.main === module) {
  const args = (function () { try { return JSON.parse(process.argv[2] || '{}'); } catch (e) { return {}; } })();
  if (!args.repo) args.repo = ownClone();
  pushOrigin(args).then(function (r) {
    if (r && r.ok) { console.log('pushOrigin: ok'); process.exit(0); }
    console.error('pushOrigin: ' + ((r && r.reason) || 'failed'));
    process.exit(1);
  }, function (e) {
    console.error('pushOrigin: ' + ((e && e.message) || e));
    process.exit(1);
  });
}
