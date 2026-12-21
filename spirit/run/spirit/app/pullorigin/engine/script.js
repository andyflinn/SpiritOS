'use strict';
const spiritTime = spirit.requireScript('spirit/time/script.js');


const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GIT_ENV = Object.assign({}, process.env, { LC_ALL: 'C', LANG: 'C', LANGUAGE: 'C' });
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8', timeout: 60000, env: GIT_ENV, windowsHide: true }); }
function out(r) { return ((r && (r.stdout || '') + (r.stderr || '')) || '').trim(); }
function ok(r) { return !!r && r.status === 0; }

const BRANCH = 'master';
const IN_PROGRESS = [
  { path: 'rebase-merge', abort: ['rebase', '--abort'], name: 'a rebase' },
  { path: 'rebase-apply', abort: ['am', '--abort'], also: ['rebase', '--abort'], name: 'a rebase or am' },
  { path: 'MERGE_HEAD', abort: ['merge', '--abort'], name: 'a merge' },
  { path: 'CHERRY_PICK_HEAD', abort: ['cherry-pick', '--abort'], name: 'a cherry-pick' },
  { path: 'REVERT_HEAD', abort: ['revert', '--abort'], name: 'a revert' },
];

function gitPath(repo, p) { const r = (git(['rev-parse', '--git-path', p], repo).stdout || '').trim(); return r ? path.resolve(repo, r) : ''; }
function stamp() { return spiritTime.utc(Date.now()).replace(/ UTC$/, '').replace(/[-:]/g, '').replace(' ', '-'); }
function keepOnBranch(repo, rev) {
  const name = 'pullorigin-' + stamp();
  return ok(git(['branch', name, rev], repo)) ? name : '';
}

function wipeRecords(repo) {
  const OWNER = spirit.requireScript('spirit/git/owner/script.js');
  const list = function (args) { return (git(args, repo).stdout || '').split('\n').map(function (f) { return f.trim(); }).filter(OWNER.isRecord); };
  const changed = list(['diff', '--name-only', '--diff-filter=a', 'HEAD']);
  const staged = list(['diff', '--name-only', '--diff-filter=A', 'HEAD']);
  const added = staged.concat(list(['ls-files', '--others', '--exclude-standard']));
  if (changed.length) git(['checkout', '-q', 'HEAD', '--'].concat(changed), repo);
  if (staged.length) git(['rm', '-q', '--cached', '--'].concat(staged), repo);
  added.forEach(function (f) { try { fs.rmSync(path.join(repo, f)); } catch (e) {  } });
  return changed.length + added.length;
}

function pullorigin(opts) {
  const repo = opts && opts.repo;
  if (!repo) return Promise.resolve({ ok: false, reason: 'repo is required', did: [] });
  if (!ok(git(['rev-parse', '--git-dir'], repo))) return Promise.resolve({ ok: false, reason: repo + ' is no git clone', did: [] });
  const did = [];

  IN_PROGRESS.forEach(function (s) {
    const f = gitPath(repo, s.path);
    if (!f || !fs.existsSync(f)) return;
    if (!ok(git(s.abort, repo)) && s.also) git(s.also, repo);
    did.push(s.name + ' in progress was ended');
  });

  const head = (git(['rev-parse', '--abbrev-ref', 'HEAD'], repo).stdout || '').trim();
  if (head === 'HEAD') {
    const onMaster = ok(git(['merge-base', '--is-ancestor', 'HEAD', BRANCH], repo));
    if (!onMaster) { const b = keepOnBranch(repo, 'HEAD'); if (b) did.push('the detached commits were kept on the branch ' + b); }
    const label = 'pullorigin ' + Date.now() + ' ' + process.pid;
    git(['stash', 'push', '-u', '-m', label], repo);
    const stashed = (git(['stash', 'list', '--format=%gs'], repo).stdout || '').split('\n').some(function (l) { return l.trim().slice(-label.length) === label; });
    if (!ok(git(['checkout', '-q', BRANCH], repo))) return Promise.resolve({ ok: false, reason: 'the detached HEAD could not go back to ' + BRANCH, did: did });
    did.push('the detached HEAD went back to ' + BRANCH);
    if (stashed) {
      const popped = git(['stash', 'pop', '--quiet'], repo);
      if (!ok(popped)) { git(['checkout', '--theirs', '--', '.'], repo); git(['reset', '-q'], repo); git(['stash', 'drop', '--quiet'], repo); }
    }
  } else if (head !== BRANCH) {
    if (!ok(git(['checkout', '-q', BRANCH], repo))) return Promise.resolve({ ok: false, reason: 'the clone is on ' + head + ' and could not go to ' + BRANCH, did: did });
    did.push('the clone went from ' + head + ' to ' + BRANCH);
  }

  if (!spirit.requireScript('spirit/git/owner/script.js').nodeOwnsSpiritRepo(repo, path.join(repo, 'spirit', 'run'))) {
    const wiped = wipeRecords(repo);
    if (wiped) did.push(wiped + ' local test/script.json change' + (wiped === 1 ? ' was' : 's were') + ' thrown away: this node is not the repo owner');
  }

  git(['add', '-A'], repo);
  if (!ok(git(['diff', '--cached', '--quiet'], repo))) {
    const c = git(['commit', '-q', '-m', 'pullorigin: the changes made in this clone'], repo);
    if (!ok(c)) return Promise.resolve({ ok: false, reason: 'the changes could not be committed: ' + out(c), did: did });
    did.push('the changes made in this clone were committed');
  }

  const fetched = git(['fetch', '--quiet', 'origin', BRANCH], repo);
  if (!ok(fetched)) return Promise.resolve({ ok: false, reason: 'fetch failed: ' + out(fetched), did: did });
  const before = (git(['rev-parse', 'HEAD'], repo).stdout || '').trim();
  const rebased = git(['rebase', '--quiet', '-X', 'theirs', 'origin/' + BRANCH], repo);
  if (!ok(rebased)) {
    git(['rebase', '--abort'], repo);
    const b = keepOnBranch(repo, before);
    git(['reset', '-q', '--hard', 'origin/' + BRANCH], repo);
    did.push('a clash it could not settle: this clone\'s commits were kept on the branch ' + (b || '(none: the branch could not be made)') + ', and ' + BRANCH + ' is origin\'s');
  }

  const ahead = (git(['rev-list', '--count', 'origin/' + BRANCH + '..HEAD'], repo).stdout || '').trim();
  if (ahead === '0') { did.push('nothing to push'); return Promise.resolve({ ok: true, did: did }); }
  const { push: pushorigin } = spirit.requireScript('spirit/git/push/script.js');
  return pushorigin({ repo: repo }).then(function (r) {
    if (!r || !r.ok) return { ok: false, reason: 'the push did not go through: ' + ((r && r.reason) || 'unknown'), did: did };
    did.push(ahead + ' commit' + (ahead === '1' ? '' : 's') + ' pushed');
    return { ok: true, did: did };
  });
}

module.exports = { pullorigin: pullorigin };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/app/pullorigin/engine/script.js')) {
  const args = (function () { try { return JSON.parse(process.argv[2] || '{}'); } catch (e) { return {}; } })();
  if (!args.repo) args.repo = (git(['rev-parse', '--show-toplevel'], __dirname).stdout || '').trim();
  pullorigin(args).then(function (r) {
    const said = (r.did || []).join('; ');
    if (r && r.ok) { console.log('pullorigin: ok' + (said ? ': ' + said : '')); process.exit(0); }
    console.error('pullorigin: ' + r.reason + (said ? ' (' + said + ')' : ''));
    process.exit(1);
  }, function (e) {
    console.error('pullorigin: ' + ((e && e.message) || e));
    process.exit(1);
  });
}
