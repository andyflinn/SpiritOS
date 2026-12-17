'use strict';


const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const W = {};
const UP = '\x1b[A';
const STATE = function () { return path.join(W.node.run, 'spirit', 'state', 'console', 'node.json'); };
const stateOf = function () { try { return JSON.parse(fs.readFileSync(STATE(), 'utf8')); } catch (e) { return null; } };
const at = function () { const s = stateOf(); if (!s) return null; const p = String(s.path || ''); return p === 'spirit' ? '' : p.indexOf('spirit.') === 0 ? p.slice(7) : 'NOT-WHOLE:' + p; };
const plain = function (t) { return String(t).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\r/g, '\n'); };
function open() {
  const tty = 'data:text/javascript,process.stdin.isTTY=true;process.stdout.isTTY=true;process.stdout.columns=200;';
  const kid = spawn(process.execPath, ['--import', tty, path.join(W.node.run, 'spirit', 'console', 'script.js')], { cwd: W.node.root, stdio: ['pipe', 'pipe', 'pipe'], env: Object.assign({}, process.env, { TERM: 'xterm' }) });
  const t = { kid: kid, out: '', ended: false };
  kid.stdout.on('data', function (d) { t.out += String(d); });
  kid.on('exit', function () { t.ended = true; });
  return t;
}
const shut = function (t) { try { if (t && !t.ended) t.kid.kill(); } catch (e) {  } };
const since = function (t, mark) { return plain(t.out.slice(mark)); };
async function type(t, line, prompt) {
  const mark = t.out.length;
  t.kid.stdin.write(line + '\r');
  return H.until(function () { return Promise.resolve(since(t, mark).indexOf(prompt) !== -1); }, 20000);
}
async function offers(t, prompt, n) {
  const seen = [];
  for (let i = 0; i < n; i += 1) {
    const mark = t.out.length;
    t.kid.stdin.write(UP);
    let last = -1;
    await H.until(function () { const done = since(t, mark).indexOf(prompt) !== -1 && t.out.length === last; last = t.out.length; return Promise.resolve(done); }, 700);
    const shown = since(t, mark).split('\n').filter(function (l) { return l.indexOf(prompt) !== -1; }).pop();
    if (shown !== undefined) seen.push(shown.slice(shown.lastIndexOf(prompt) + prompt.length).trim());
  }
  return seen;
}

test.run('spirit/console/loop/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'console', 'loop', 'script.js')) || false;
}, test.limit.quick);
test.run('a scratch node comes up', 0.2, async function () {
  W.node = await H.providedNode({});
  return (!!W.node && W.node.up) || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
const dropState = function () {
  try { if (W.node) fs.rmSync(STATE(), { force: true }); } catch (e) {  }
  try { if (W.node) fs.rmSync(path.join(W.node.root, 'terminal.js'), { force: true }); } catch (e) {  }
};
test.after(async function () {
  shut(W.t);
  dropState();
  try { if (W.node) await W.node.release(); } catch (e) {  }
  try { if (W.node) H.freeTree(W.node); } catch (e) {  }
});
const up = function () { return !!W.node && W.node.up; };

test.run('the loop starts at the root with the prompt "spirit: "', 0.4, async function () {
  if (!up()) return false;
  fs.mkdirSync(path.dirname(STATE()), { recursive: true });
  fs.writeFileSync(STATE(), JSON.stringify({ path: 'spirit', history: [] }));
  W.t = open();
  const ok = await H.until(function () { return Promise.resolve(plain(W.t.out).indexOf('spirit: ') !== -1); }, 20000);
  return (!!ok && !W.t.ended) || false;
}, test.limit.slow, { why: 'it starts the console loop and waits for its prompt' });
test.run('"path app" typed at "spirit: " makes the prompt "spirit.app: "', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  return !!(await type(W.t, 'path app', 'spirit.app: ')) || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('"path agent" typed at "spirit.app: " makes the prompt "spirit.app.agent: " and the path in state app.agent', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  const ok = await type(W.t, 'path agent', 'spirit.app.agent: ');
  return (!!ok && at() === 'app.agent') || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('"path nope" is refused, and the prompt stays "spirit.app.agent: "', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  const ok = await type(W.t, 'path nope', 'spirit.app.agent: ');
  return (!!ok && at() === 'app.agent') || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('"path <" typed at "spirit.app.agent: " makes the prompt "spirit.app: "', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  return !!(await type(W.t, 'path <', 'spirit.app: ')) || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('at "spirit.app: " the up key offers "path agent", the logged "path app.agent" translated back', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  W.atApp = await offers(W.t, 'spirit.app: ', 4);
  return W.atApp.indexOf('path agent') !== -1 || false;
}, test.limit.slow, { why: 'it presses the up key 4 times, 0.7 s each' });
test.run('at "spirit.app: " the up key never offers "path app.agent" or "path app", which cannot be used from there', 0.4, function () {
  return (!!W.atApp && W.atApp.length > 0 && W.atApp.indexOf('path app.agent') === -1 && W.atApp.indexOf('path app') === -1) || false;
}, test.limit.quick);
test.run('"path <<" makes the prompt "spirit: " again', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  W.t.kid.stdin.write('\x15');
  const ok = await type(W.t, 'path <<', 'spirit: ');
  return (!!ok && at() === '') || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('then "path bundle" makes the prompt "spirit.bundle: "', 0.4, async function () {
  if (!W.t || W.t.ended) return false;
  W.atNode = !!(await type(W.t, 'path bundle', 'spirit.bundle: ')) && at() === 'bundle';
  return W.atNode || false;
}, test.limit.slow, { why: 'it types into the loop and waits for its prompt' });
test.run('at "spirit.bundle: " the up key offers neither "path agent" nor "path app.agent": they cannot be used from there', 0.4, async function () {
  if (!W.t || W.t.ended || !W.atNode) return false;
  const seen = await offers(W.t, 'spirit.bundle: ', 6);
  return (seen.indexOf('path agent') === -1 && seen.indexOf('path app.agent') === -1) || false;
}, test.limit.slow, { why: 'it presses the up key 6 times, 0.7 s each' });
test.run('at "spirit: ", the spirit branch, a verb that ran, "card", is offered again by the up key', 0.4, async function () {
  if (!W.t || W.t.ended || !W.atNode) return false;
  W.t.kid.stdin.write('\x15');
  if (!(await type(W.t, 'path <<', 'spirit: ')) || at() !== '') return false;
  await type(W.t, 'card', 'spirit: ');
  await type(W.t, 'nope', 'spirit: ');
  W.afterCard = await offers(W.t, 'spirit: ', 4);
  return W.afterCard.indexOf('card') !== -1 || false;
}, test.limit.slow, { why: 'it types 3 lines and presses up 4 times, 0.7 s each' });
test.run('a command that failed, "nope", is not offered by the up key', 0.4, function () {
  return (!!W.afterCard && W.afterCard.length > 0 && W.afterCard.indexOf('nope') === -1) || false;
}, test.limit.quick);
