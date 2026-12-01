'use strict';
require('../../../script.js');

// spirit/run/spirit/app/pushOrigin/engine/script.js
// PUSHORIGIN'S WORK (goal/G49.32, box v7: "its command line over spirit/git/push"): pushOrigin({repo}) commits a clone's changes and pushes it to master through
// spirit/git/push, a missing repo refused as it always was; its command line, with no repo, pushes the clone this file stands in
// (Andy, Q1 of goal/G43.21: "of course it will push the repo it's in."), and so does its cgi/script.js for the verb run. A repo path
// is given only here, on the command line:
//   node spirit/run/spirit/app/pushOrigin/engine/script.js '{"repo":"/path/to/clone"}'
const { spawnSync } = require('child_process');
const { push } = spirit.requireScript('spirit/git/push/script.js');
function ownClone() { return (spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname, encoding: 'utf8' }).stdout || '').trim(); }
// COMMIT, THEN PUSH TO MASTER (goal/G49.40; Andy: "pushOrigin i expect to commit, and push ... when i tell YOU to push, commit is
// implied as well", and "pushOrigin must commit and push to master as well"): every edited and new file of the clone (what
// .gitignore names stays out) goes into one commit named pushOrigin and its platform, then the clone's commits go to origin's
// master from whatever branch it is on. The commit is pushOrigin's alone: spirit/git/push, which pullOrigin
// shares, still commits nothing.
// '' when committed or nothing to commit; else why not.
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
  // What the owner had staged, as a tree, so a failed push puts the index back exactly (wsl's find: a mixed reset un-staged it).
  const staged = (spawnSync('git', ['write-tree'], { cwd: a.repo, encoding: 'utf8' }).stdout || '').trim();
  const refused = commitAll(a.repo);
  if (refused) return Promise.resolve({ ok: false, reason: refused });
  const committed = head() !== before;
  // A PUSH THAT FAILS LEAVES THE CLONE AS IT WAS (Andy: "push/pull Origin may only fail if a file needs actual merging"; wsl's red:
  // "its HEAD, its edit in the file"): the commit this run made is taken back, the files untouched, and the index set back to what
  // the owner had staged before the run.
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
