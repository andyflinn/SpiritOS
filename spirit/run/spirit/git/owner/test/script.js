'use strict';

const fs = require('fs');
const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const OWNER = S.requireScript('spirit/git/owner/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/git/owner/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
Object.keys(process.env).forEach(function (k) { if (/^GIT_/.test(k)) delete process.env[k]; });

const RUN_HERE = path.join(ROOT, 'run');
const KEY = 'zzThisNodesKey';
fs.mkdirSync(path.join(RUN_HERE, 'spirit', 'state'), { recursive: true });
fs.writeFileSync(path.join(RUN_HERE, 'spirit', 'state', 'identity.json'), JSON.stringify({ publicKey: KEY }));
function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: r.stdout, stderr: r.stderr }; }
function clone(name, key) {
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
  if (key !== null) { const o = path.join(work, OWNER.OWNER_AT); fs.mkdirSync(path.dirname(o), { recursive: true }); fs.writeFileSync(o, JSON.stringify({ key: key })); }
  git(['add', '-A'], work); git(['commit', '-q', '-m', 'base'], work);
  return git(['push', '-q', 'origin', 'master'], work).status === 0 ? work : '';
}

test.run('it hands out nodeOwnsSpiritRepo, nodeKey and isRecord, functions, and OWNER_AT, the owner file in the repository', 0.4, function () {
  return (typeof OWNER.nodeOwnsSpiritRepo === 'function' && typeof OWNER.nodeKey === 'function' && typeof OWNER.isRecord === 'function' && OWNER.OWNER_AT === 'spirit/run/spirit/repo/owner.json') || false;
}, test.limit.quick);
test.run('isRecord knows a test/script.json, at any depth, and nothing else', 0.6, function () {
  const yes = ['test/script.json', 'spirit/run/spirit/zz/test/script.json'];
  const no = ['spirit/zz/test/script.js', 'spirit/zz/test/script.md', 'spirit/zz/script.json', 'spirit/zz/contest/script.json', ''];
  return (yes.every(OWNER.isRecord) && !no.some(OWNER.isRecord)) || false;
}, test.limit.quick);
test.run('nodeKey reads the public key of the identity in a run folder\'s state, and answers nothing for a run folder with none', 0.4, function () {
  return (OWNER.nodeKey(RUN_HERE) === KEY && OWNER.nodeKey(path.join(ROOT, 'none')) === '') || false;
}, test.limit.quick);
test.run('a clone whose origin master names this node\'s key answers true', 0.8, function () {
  const key = KEY;
  const work = clone('mine', key); if (!work) return false;
  return OWNER.nodeOwnsSpiritRepo(work, RUN_HERE) === true || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
test.run('a clone whose origin master names another key answers false', 0.8, function () {
  const work = clone('other', 'zzSomeoneElse'); if (!work) return false;
  return OWNER.nodeOwnsSpiritRepo(work, RUN_HERE) === false || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
test.run('a clone whose origin master has no owner file answers false', 0.8, function () {
  const work = clone('none', null); if (!work) return false;
  return OWNER.nodeOwnsSpiritRepo(work, RUN_HERE) === false || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
test.run('the owner is read from origin master, not the clone: an owner file with this node\'s key committed only in the clone answers false', 0.8, function () {
  const key = KEY;
  const work = clone('local', 'zzSomeoneElse'); if (!work) return false;
  fs.writeFileSync(path.join(work, OWNER.OWNER_AT), JSON.stringify({ key: key }));
  git(['commit', '-q', '-am', 'mine locally'], work);
  return OWNER.nodeOwnsSpiritRepo(work, RUN_HERE) === false || false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });
