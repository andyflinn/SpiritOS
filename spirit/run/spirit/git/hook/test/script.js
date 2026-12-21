'use strict';

const fs = require('fs');
const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const HOOK = S.requireScript('spirit/git/hook/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const ROUTE = 'spirit/git/hook/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
Object.keys(process.env).forEach(function (k) { if (/^GIT_/.test(k)) delete process.env[k]; });

const SPIRIT_URL = 'https://github.com/andyflinn/SpiritOS.git';
const RECORD = 'spirit/run/spirit/zz/test/script.json';
function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr }; }
function clone(name) {
  const at = path.join(ROOT, name);
  const origin = path.join(at, 'origin.git');
  const work = path.join(at, 'clone');
  fs.mkdirSync(at, { recursive: true });
  git(['init', '-q', '--bare', '-b', 'master', origin], at);
  git(['clone', '-q', origin, work], at);
  if (!fs.existsSync(path.join(work, '.git'))) return '';
  git(['config', 'user.email', 'test@example.invalid'], work); git(['config', 'user.name', 'test'], work); git(['config', 'commit.gpgsign', 'false'], work);
  git(['checkout', '-q', '-b', 'master'], work);
  fs.writeFileSync(path.join(work, 'first.txt'), 'first\n');
  git(['add', '-A'], work); git(['commit', '-q', '-m', 'base'], work);
  return git(['push', '-q', 'origin', 'master'], work).status === 0 ? work : '';
}
function commit(work, rel, text) {
  fs.mkdirSync(path.dirname(path.join(work, rel)), { recursive: true });
  fs.writeFileSync(path.join(work, rel), text);
  git(['add', rel], work); git(['commit', '-q', '-m', rel], work);
  return (git(['rev-parse', 'HEAD'], work).stdout || '').trim();
}
function hookRun(work, url, sha) {
  const line = 'refs/heads/master ' + sha + ' refs/heads/master ' + '0'.repeat(40) + '\n';
  const args = S.requireScript('spirit/path/script.js').startArgs('spirit/git/hook/script.js', ['origin', url]);
  args[0] = path.join(S.runRoot, args[0]);
  const r = childNode.run({ args: args, cwd: work, input: line, limitMs: 60000 });
  return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr };
}

test.run('it hands out aimsAtSpiritRepo, pushedFiles, refused and install, functions, and HOOKS_AT, its own folder in the repository', 0.4, function () {
  return (['aimsAtSpiritRepo', 'pushedFiles', 'refused', 'install'].every(function (k) { return typeof HOOK[k] === 'function'; }) && HOOK.HOOKS_AT === 'spirit/run/spirit/git/hook') || false;
}, test.limit.quick);
test.run('its folder holds pre-push, which starts it through the server script', 0.6, function () {
  let text = ''; try { text = fs.readFileSync(path.join(S.runRoot, 'spirit', 'git', 'hook', 'pre-push'), 'utf8'); } catch (e) { return false; }
  return (/^#!\/bin\/sh/.test(text) && text.indexOf('spirit/run/spirit/server/script.js" --run spirit/git/hook/script.js "$@"') !== -1) || false;
}, test.limit.quick);
test.run('aimsAtSpiritRepo knows github.com/andyflinn/SpiritOS over https and ssh, and nothing else', 0.6, function () {
  const yes = [SPIRIT_URL, 'https://github.com/andyflinn/SpiritOS', 'git@github.com:andyflinn/SpiritOS.git'];
  const no = ['https://github.com/someone/SpiritOS.git', 'D:/lab/origin.git', '/tmp/origin.git', ''];
  return (yes.every(HOOK.aimsAtSpiritRepo) && !no.some(HOOK.aimsAtSpiritRepo)) || false;
}, test.limit.quick);
test.run('refused names the test/script.json files when the node is not the owner, and none when it is', 0.8, function () {
  const files = ['a.txt', RECORD, 'spirit/run/spirit/zz/test/script.js'];
  const not = HOOK.refused(files, false);
  return (not.length === 1 && not[0] === RECORD && HOOK.refused(files, true).length === 0) || false;
}, test.limit.quick);
const W = {};
test.run('pushedFiles lists the files of the commits origin does not hold', 0.6, function () {
  W.work = clone('files'); if (!W.work) return false;
  commit(W.work, 'a.txt', 'a\n');
  const sha = commit(W.work, RECORD, '{}\n');
  const line = 'refs/heads/master ' + sha + ' refs/heads/master ' + '0'.repeat(40) + '\n';
  const files = HOOK.pushedFiles(line, 'origin', W.work).sort();
  return (files.length === 2 && files[0] === 'a.txt' && files[1] === RECORD) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
test.run('started as pre-push on a node that is not the owner, a push to SpiritOS carrying a test/script.json is refused, naming it', 0.9, function () {
  const work = clone('refuse'); if (!work) return false;
  const sha = commit(work, RECORD, '{}\n');
  const r = hookRun(work, SPIRIT_URL, sha);
  return (r.status === 1 && String(r.stderr).indexOf(RECORD) !== -1) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone, and starts the hook as a process' });
test.run('started as pre-push, a push to SpiritOS with no test/script.json passes', 0.8, function () {
  const work = clone('plain'); if (!work) return false;
  const sha = commit(work, 'a.txt', 'a\n');
  return hookRun(work, SPIRIT_URL, sha).status === 0 || false;
}, test.limit.slow, { why: 'it makes a git origin and clone, and starts the hook as a process' });
test.run('started as pre-push, a push to another remote carrying a test/script.json passes: labs are free', 0.8, function () {
  const work = clone('lab'); if (!work) return false;
  const sha = commit(work, RECORD, '{}\n');
  return hookRun(work, path.join(ROOT, 'lab', 'origin.git'), sha).status === 0 || false;
}, test.limit.slow, { why: 'it makes a git origin and clone, and starts the hook as a process' });
test.run('install points the clone\'s core.hooksPath at its folder, handed the clone\'s spirit/run', 0.8, function () {
  const work = clone('install'); if (!work) return false;
  fs.mkdirSync(path.join(work, 'spirit', 'run'), { recursive: true });
  const ok = HOOK.install(path.join(work, 'spirit', 'run'));
  return (ok === true && (git(['config', '--get', 'core.hooksPath'], work).stdout || '').trim() === HOOK.HOOKS_AT) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
test.run('install handed a folder that is not its clone\'s spirit/run changes nothing: a scratch node inside a checkout leaves that checkout\'s git settings alone', 0.9, function () {
  const work = clone('inside'); if (!work) return false;
  const deep = path.join(work, 'tmp', 'lab', 'spirit', 'run');
  fs.mkdirSync(deep, { recursive: true });
  const ok = HOOK.install(deep);
  return (ok === false && (git(['config', '--get', 'core.hooksPath'], work).stdout || '').trim() === '') || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
