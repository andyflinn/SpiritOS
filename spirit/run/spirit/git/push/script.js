'use strict';
require('../../script.js');


const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GIT_ENV = Object.assign({}, process.env, { LC_ALL: 'C', LANG: 'C', LANGUAGE: 'C' });
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8', timeout: 60000, env: GIT_ENV }); }
function out(r) { return ((r && (r.stdout || '') + (r.stderr || '')) || '').trim(); }

function currentBranch(repo) {
  const r = git(['rev-parse', '--abbrev-ref', 'HEAD'], repo);
  return (r.stdout || '').trim() || 'master';
}
function rebaseInProgress(repo) {
  return ['rebase-merge', 'rebase-apply'].some(function (d) {
    const p = (git(['rev-parse', '--git-path', d], repo).stdout || '').trim();
    return !!p && fs.existsSync(path.resolve(repo, p));
  });
}

const MAX_PUSH_TRIES = 3;

function pushOrigin(opts) {
  const repo = opts && opts.repo;
  if (!repo) return Promise.resolve({ ok: false, reason: 'repo is required' });
  const branch = currentBranch(repo);
  const target = String((opts && opts.to) || branch);
  if (branch === 'HEAD' && !(opts && opts.to)) return Promise.resolve({ ok: false, reason: 'the clone is on a detached HEAD: there is no branch to push; check one out first' });
  if (rebaseInProgress(repo)) return Promise.resolve({ ok: false, reason: 'a rebase is in progress in the clone; finish or abort it first' });
  const stashLabel = 'pushOrigin ' + Date.now() + ' ' + process.pid;
  const stash = git(['stash', 'push', '-u', '-m', stashLabel], repo);
  const stashed = stash.status === 0 && (git(['stash', 'list', '--format=%gs'], repo).stdout || '').split('\n').some(function (l) { return l.trim().slice(-(': ' + stashLabel).length) === ': ' + stashLabel; });
  const popStash = function () {
    if (!stashed) return '';
    const list = git(['stash', 'list', '--format=%gd%x09%gs'], repo);
    const mine = (list.stdout || '').split('\n').map(function (l) { return l.trim().split('\t'); }).filter(function (f) {
      return f.length === 2 && f[1].slice(-(': ' + stashLabel).length) === ': ' + stashLabel;
    })[0];
    if (!mine) return 'its stash "' + stashLabel + '" was not found in git stash list, so the unsaved edits were not put back';
    let popped = git(['stash', 'pop', '--quiet', '--index', mine[0]], repo);
    if (popped.status !== 0 && /without --index/i.test(out(popped))) popped = git(['stash', 'pop', '--quiet', mine[0]], repo);
    if (popped.status !== 0) return 'its stash ' + mine[0] + ' ("' + stashLabel + '") could not be put back and is kept: ' + out(popped);
    return '';
  };
  const answer = function (r) {
    const problem = popStash();
    if (!problem) return Promise.resolve(r);
    return Promise.resolve({ ok: false, reason: (r.ok ? 'pushed to origin/' + target + ', but ' : r.reason + '; and ') + problem });
  };
  let lastReason = '';
  for (let attempt = 0; attempt < MAX_PUSH_TRIES; attempt++) {
    const fetched = git(['fetch', '--quiet', 'origin', target], repo);
    if (fetched.status !== 0) return answer({ ok: false, reason: 'fetch failed: ' + out(fetched) });
    const rebased = git(['rebase', '--quiet', 'origin/' + target], repo);
    if (rebased.status !== 0) {
      git(['rebase', '--abort'], repo);
      return answer({ ok: false, reason: 'rebase onto origin/' + target + ' had a clash: ' + out(rebased) });
    }
    const pushed = git(['push', '--quiet', 'origin', branch + ':' + target], repo);
    if (pushed.status === 0) return answer({ ok: true });
    lastReason = out(pushed);
  }
  return answer({ ok: false, reason: 'push failed after ' + MAX_PUSH_TRIES + ' tries (likely a persistent race): ' + lastReason });
}

module.exports = { push: pushOrigin };
