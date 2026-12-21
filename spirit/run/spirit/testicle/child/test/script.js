'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/child/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });

let C = null;
test.run('spirit/testicle/child/script.js loads and holds run, runAsync, output, start, answerOf and MARK @@', 0.2, function () {
  try { C = SPIRIT.requireScript('spirit/testicle/child/script.js'); } catch (e) { C = null; }
  return (!!C && typeof C.run === 'function' && typeof C.runAsync === 'function' && typeof C.output === 'function' && typeof C.start === 'function' && typeof C.answerOf === 'function' && C.MARK === '@@') || false;
}, test.limit.quick);
test.run('with neither code nor file, args are node\'s own arguments', 0.6, function () {
  const r = C.run({ args: ['-e', 'process.stdout.write(JSON.stringify(process.argv.slice(1)))', 'z'] });
  return JSON.stringify(r.answer) === '["z"]' || false;
}, test.limit.quick);
test.run('output answers the output of a child that ended well and throws, with its exit code, for one that did not', 0.6, function () {
  let threw = null;
  try { C.output({ code: 'process.exit(3)' }); } catch (e) { threw = e; }
  return (C.output({ code: 'process.stdout.write("ok")' }) === 'ok' && !!threw && threw.exitCode === 3) || false;
}, test.limit.quick);
test.run('run with code runs it in node, its args after it, and answers its output read as JSON', 0.8, function () {
  const r = C.run({ code: 'process.stdout.write(JSON.stringify({ args: process.argv.slice(1), node: process.version }))', args: ['a', 2] });
  return (r.exitCode === 0 && !!r.answer && JSON.stringify(r.answer.args) === '["a","2"]' && r.answer.node === process.version) || false;
}, test.limit.quick);
test.run('run with file runs that file in node, in cwd, with env and input reaching it', 0.8, function () {
  const file = path.join(ROOT, 'zzChild.js');
  fs.writeFileSync(file, "let got = ''; process.stdin.on('data', function (d) { got += d; }); process.stdin.on('end', function () { process.stdout.write(JSON.stringify({ cwd: process.cwd(), env: process.env.ZZ_CHILD, input: got, arg: process.argv[2] })); });");
  const r = C.run({ file: file, args: ['x'], cwd: ROOT, env: Object.assign({}, process.env, { ZZ_CHILD: 'yes' }), input: 'in' });
  return (!!r.answer && path.resolve(r.answer.cwd) === path.resolve(ROOT) && r.answer.env === 'yes' && r.answer.input === 'in' && r.answer.arg === 'x') || false;
}, test.limit.quick);
test.run('the answer is the text after the last @@ when the child prints more', 0.6, function () {
  const r = C.run({ code: 'console.log("noise @@ not json"); console.log("more"); process.stdout.write("@@" + JSON.stringify({ ok: 1 }))' });
  return (!!r.answer && r.answer.ok === 1) || false;
}, test.limit.quick);
test.run('with no @@, the answer is the last line when the whole output is not JSON, and null when nothing is', 0.6, function () {
  return (JSON.stringify(C.answerOf('starting\n{"ok":2}\n')) === '{"ok":2}' && C.answerOf('no json here') === null && C.answerOf('') === null) || false;
}, test.limit.quick);
test.run('run ends a child past its limit, the limit named in spec, and answers ended limit', 0.6, function () {
  const r = C.run({ code: 'setInterval(function () {}, 1000)', limitMs: 300 });
  return (r.ended === 'limit' && r.exitCode === -1 && r.answer === null) || false;
}, test.limit.quick);
test.run('runAsync answers a promise of the same, the event loop going on while the child runs', 0.6, async function () {
  let ticks = 0;
  const t = setInterval(function () { ticks += 1; }, 5);
  const r = await C.runAsync({ code: 'const until = Date.now() + 200; while (Date.now() < until) {} process.stdout.write("@@[3]")' });
  clearInterval(t);
  return (r.exitCode === 0 && JSON.stringify(r.answer) === '[3]' && ticks > 0) || false;
}, test.limit.quick);
test.run('start starts a node that lives on and answers the job handle; killing it ends it as cancelled', 0.6, async function () {
  const h = C.start({ code: 'console.log("up"); setInterval(function () {}, 1000)' });
  const up = await new Promise(function (resolve) { h.onLine(function (l) { if (l === 'up') resolve(true); }); h.done.then(function () { resolve(false); }); });
  h.kill();
  const d = await h.done;
  return (up === true && d.ended === 'cancelled') || false;
}, test.limit.quick);
