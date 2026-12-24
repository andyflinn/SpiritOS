'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = spirit.runRoot;
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const C = spirit.requireScript('spirit/crashFile/script.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'spirit-crashFile-'));
test.after(function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {  } });

test.run('read answers null where no crash was written', 0.2, function () {
  return C.read(path.join(TMP, 'none')) === null || false;
}, test.limit.quick);
test.run('write puts crash.json in the folder it is given, with when, the commit, the error, the stack and a count of one', 0.4, function () {
  const at = Date.now();
  const r = C.write(path.join(TMP, 'one'), { error: 'zz boom', stack: 'Error: zz boom\n    at zz' });
  const j = C.read(path.join(TMP, 'one'));
  return (!!j && j.count === 1 && j.error === 'zz boom' && /zz boom/.test(j.stack) && j.at >= at && typeof j.commit === 'string' && r.count === 1) || false;
}, test.limit.quick);
test.run('a second crash overwrites the first and counts two', 0.4, function () {
  C.write(path.join(TMP, 'one'), { error: 'zz second', stack: 's' });
  const j = C.read(path.join(TMP, 'one'));
  return (!!j && j.count === 2 && j.error === 'zz second') || false;
}, test.limit.quick);
test.run('a crash file never passes 8 KB: a long stack is cut', 0.4, function () {
  C.write(path.join(TMP, 'big'), { error: 'zz big', stack: 'x'.repeat(100000) });
  return (fs.statSync(path.join(TMP, 'big', 'crash.json')).size <= C.MAX_BYTES && C.MAX_BYTES === 8192) || false;
}, test.limit.quick);
test.run('an app server\'s crash file is in its app\'s state folder, spirit/state/app/<name>/', 0.2, function () {
  return path.resolve(C.appStateOf('spirit/app/zzapp/server/script.js')) === path.resolve(RUN, 'spirit', 'state', 'app', 'zzapp') || false;
}, test.limit.quick);
test.run('the node\'s crash file is in the node\'s state folder, spirit/state/', 0.2, function () {
  return path.resolve(C.nodeState()) === path.resolve(RUN, 'spirit', 'state') || false;
}, test.limit.quick);
test.run('a process with no other handler writes its crash file on an uncaught error, says it, and exits 1', 0.6, function () {
  const dir = path.join(TMP, 'child');
  const code = "require('./spirit/script.js'); spirit.requireScript('spirit/crashFile/script.js').noteCrashesIn(" + JSON.stringify(dir) + "); setTimeout(function () { throw new Error('zz child crash'); }, 1);";
  const r = childNode.run({ args: ['-e', code], cwd: RUN, limitMs: 20000 });
  const j = C.read(dir);
  return (r.exitCode === 1 && /zz child crash/.test(String(r.stderr)) && !!j && j.error === 'zz child crash' && /zz child crash/.test(j.stack)) || false;
}, test.limit.slow, { why: 'it starts a node process that crashes' });
test.run('with another handler of its own, the process writes its crash file and leaves the ending to that handler', 0.6, function () {
  const dir = path.join(TMP, 'other');
  const code = "require('./spirit/script.js'); spirit.requireScript('spirit/crashFile/script.js').noteCrashesIn(" + JSON.stringify(dir) + "); process.on('uncaughtException', function () { process.exit(7); }); setTimeout(function () { throw new Error('zz handled'); }, 1);";
  const r = childNode.run({ args: ['-e', code], cwd: RUN, limitMs: 20000 });
  const j = C.read(dir);
  return (r.exitCode === 7 && !!j && j.error === 'zz handled') || false;
}, test.limit.slow, { why: 'it starts a node process that crashes' });
