'use strict';

const fs = require('fs');
const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');

const OWNER_AT = 'spirit/run/spirit/repo/owner.json';
const RECORD = /(^|\/)test\/script\.json$/;

function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr }; }

function nodeKey(run) {
  try { return String(JSON.parse(fs.readFileSync(path.join(run || spirit.runRoot, 'spirit', 'state', 'identity.json'), 'utf8')).publicKey || ''); } catch (e) { return ''; }
}

function nodeOwnsSpiritRepo(clone, run) {
  const at = clone || spirit.runRoot;
  git(['fetch', '--quiet', 'origin', 'master'], at);
  const shown = git(['show', 'origin/master:' + OWNER_AT], at);
  if (shown.status !== 0) return false;
  let owner = '';
  try { owner = String(JSON.parse(shown.stdout).key || ''); } catch (e) { return false; }
  const mine = nodeKey(run);
  return !!owner && owner === mine;
}

function isRecord(file) { return RECORD.test(String(file || '')); }

module.exports = { nodeOwnsSpiritRepo: nodeOwnsSpiritRepo, nodeKey: nodeKey, isRecord: isRecord, OWNER_AT: OWNER_AT };
