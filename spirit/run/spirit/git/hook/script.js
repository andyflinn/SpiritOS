'use strict';

const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const OWNER = spirit.requireScript('spirit/git/owner/script.js');

const HOOKS_AT = 'spirit/run/spirit/git/hook';
const SPIRIT_REPO = /github\.com[:/]andyflinn\/SpiritOS(\.git)?\/?$/i;
const NO_OBJECT = /^0+$/;

function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr }; }

function aimsAtSpiritRepo(url) { return SPIRIT_REPO.test(String(url || '').trim()); }

function pushedFiles(lines, remote, cwd) {
  const out = [];
  String(lines || '').split('\n').map(function (l) { return l.trim().split(/\s+/); }).filter(function (p) { return p.length === 4 && !NO_OBJECT.test(p[1]); }).forEach(function (p) {
    const r = git(['log', '--format=', '--name-only', p[1], '--not', '--remotes=' + remote], cwd);
    (r.stdout || '').split('\n').map(function (f) { return f.trim(); }).filter(Boolean).forEach(function (f) { if (out.indexOf(f) === -1) out.push(f); });
  });
  return out;
}

function refused(files, owner) { return owner ? [] : (files || []).filter(OWNER.isRecord); }

function install(run) {
  const at = path.resolve(run || spirit.runRoot);
  const top = (git(['rev-parse', '--show-toplevel'], at).stdout || '').trim();
  const same = function (a, b) { return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b; };
  if (!top || !same(path.resolve(top, 'spirit', 'run'), at)) return false;
  return git(['config', 'core.hooksPath', HOOKS_AT], top).status === 0;
}

module.exports = { aimsAtSpiritRepo: aimsAtSpiritRepo, pushedFiles: pushedFiles, refused: refused, install: install, HOOKS_AT: HOOKS_AT };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/git/hook/script.js')) {
  const argv = process.argv.slice(2);
  const remote = argv[0] || 'origin';
  if (!aimsAtSpiritRepo(argv[1])) process.exit(0);
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', function (d) { input += d; });
  process.stdin.on('end', function () {
    const cwd = process.cwd();
    const files = pushedFiles(input, remote, cwd).filter(OWNER.isRecord);
    const bad = files.length ? refused(files, OWNER.nodeOwnsSpiritRepo(cwd, path.join(cwd, 'spirit', 'run'))) : [];
    if (!bad.length) process.exit(0);
    process.stderr.write('Refused: only the repo owner\'s node pushes test/script.json to github.com/andyflinn/SpiritOS. This push carries: ' + bad.join(', ') + '\n');
    process.exit(1);
  });
}
