'use strict';


const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const W = {};
const consoleOf = function () { return path.join(W.node.run, 'spirit', 'console', 'script.js'); };
const stateOf = function () { try { return JSON.parse(fs.readFileSync(path.join(W.node.run, 'spirit', 'state', 'console', 'node.json'), 'utf8')); } catch (e) { return null; } };
function start(words) {
  const kid = spawn(process.execPath, [consoleOf()].concat(words), { cwd: W.node.root, stdio: ['pipe', 'pipe', 'pipe'] });
  const p = { kid: kid, out: '', ended: false, code: null };
  kid.stdout.on('data', function (d) { p.out += String(d); });
  kid.stderr.on('data', function (d) { p.out += String(d); });
  kid.on('exit', function (code) { p.ended = true; p.code = code; });
  return p;
}
async function once(words) {
  const p = start(words);
  await H.until(function () { return Promise.resolve(p.ended); }, 20000);
  if (!p.ended) { try { p.kid.kill(); } catch (e) {  } }
  return p;
}

test.run('spirit/console/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'console', 'script.js')) || false;
}, test.limit.quick);
test.run('a scratch node comes up', 0.2, async function () {
  W.node = await H.providedNode({});
  return (!!W.node && W.node.up) || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
test.after(async function () {
  try { if (W.live && !W.live.ended) W.live.kid.kill(); } catch (e) {  }
  try { if (W.node) await W.node.release(); } catch (e) {  }
  try { if (W.node) H.freeTree(W.node); } catch (e) {  }
});

test.run('with no words, console.js enters the loop: it stays running and shows the prompt "spirit: "', 0.4, async function () {
  if (!W.node || !W.node.up) return false;
  W.live = start([]);
  const ok = await H.until(function () { return Promise.resolve(W.live.out.indexOf('spirit: ') !== -1); }, 20000);
  return (!!ok && !W.live.ended) || false;
}, test.limit.slow, { why: 'it starts console.js and waits for its prompt' });
test.run('the loop it entered takes a line: "path app" moves the stored path to app', 0.4, async function () {
  if (!W.live || W.live.ended) return false;
  W.live.kid.stdin.write('path app\n');
  const ok = await H.until(function () { const s = stateOf(); return Promise.resolve(!!s && s.path === 'spirit.app'); }, 20000);
  try { W.live.kid.kill(); } catch (e) {  }
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the loop to store the path' });
test.run('with words, console.js does them once and ends: "console.js path agent" at app moves the path to app.agent', 0.4, async function () {
  if (!W.node || !W.node.up) return false;
  const p = await once(['path', 'agent']);
  const s = stateOf();
  return (p.ended && !!s && s.path === 'spirit.app.agent') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('card is dropped: "console.js card" prints no card of the node', 0.4, async function () {
  if (!W.node || !W.node.up) return false;
  const p = await once(['card']);
  return (p.ended && p.out.indexOf('publicKey') === -1) || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
