'use strict';

const jobRun = spirit.requireScript('spirit/job/run/script.js');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
const R = spirit.requireScript('spirit/testicle/restart/script.js');

const RS = {};
const pidOf = function (n) { const L = spirit.requireScript('spirit/testicle/labNodes/script.js'); try { return require('fs').readFileSync(require('path').join(L.NODES, require('path').basename(n.root) + '.pid'), 'utf8').trim(); } catch (e) { return ''; } };
const answersAt = function (base) { return H.labCall(new URL(base).port, 'spirit.branch').then(function (r) { return r.status === 200; }); };
test.after(async function () {
  if (!RS.n || !RS.n.base) return;
  if (RS.busy) { try { await RS.busy; } catch (e) {  } }
  if (!(await answersAt(RS.n.base))) await RS.r.start();
});
test.run('the provided node\'s stop leaves its address answering nothing', 0.4, async function () {
  RS.n = await H.providedNode({});
  if (!RS.n.up) return false;
  RS.r = R.restarter(RS.n);
  RS.pid = pidOf(RS.n);
  RS.stopped = await (RS.busy = RS.r.stop());
  return (RS.stopped && !(await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it stops the provided node and waits until its address answers nothing' });
test.run('the provided node\'s start brings it back on the same address', 0.4, async function () {
  if (!RS.stopped) return false;
  RS.started = await (RS.busy = RS.r.start());
  return (RS.started && (await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it starts the provided node again and waits until it answers' });
test.run('the node started again is noted as the lab node\'s, so the world\'s release stops it', 0.4, function () {
  if (!RS.started) return false;
  const now = pidOf(RS.n);
  return (!!now && now !== RS.pid) || false;
}, test.limit.quick);
const parentOf = function (pid) {
  try {
    if (process.platform === 'win32') return Number(jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-Command', '(Get-CimInstance Win32_Process -Filter "ProcessId=' + pid + '").ParentProcessId'] }).stdout.trim());
    return Number(require('fs').readFileSync('/proc/' + pid + '/stat', 'utf8').replace(/^.*\)\s+\S+\s+/, '').split(' ')[0]);
  } catch (e) { return NaN; }
};
const envOf = function (pid) {
  if (process.platform === 'win32') return null;
  try { return require('fs').readFileSync('/proc/' + pid + '/environ', 'latin1'); } catch (e) { return null; }
};
test.run('the node started again is no process the suite left: its parent is not the suite, and where its environment can be read it holds no SPIRIT_ variable', 0.4, function () {
  if (!RS.started) return false;
  const pid = Number(pidOf(RS.n));
  const p = parentOf(pid);
  const e = envOf(pid);
  const clean = e === null ? process.platform === 'win32' : e.split('\0').every(function (kv) { return !/^SPIRIT_/.test(kv); });
  return (Number.isFinite(p) && p !== process.pid && clean) || false;
}, test.limit.slow, { why: 'on Windows it asks PowerShell for the parent' });
test.run('the provided node\'s restart stops it and brings it back on the same address', 0.4, async function () {
  if (!RS.started) return false;
  const before = pidOf(RS.n);
  const up = await (RS.busy = RS.r.restart());
  return (up && (await answersAt(RS.n.base)) && pidOf(RS.n) !== before) || false;
}, test.limit.slow, { why: 'it restarts the provided node and waits until it answers' });

const AGENT = 'spirit.app.agent';
const call = function (base, verb, args) { return H.labCall(new URL(base).port, verb, args); };
const debugAnswers = function (r) { return r.status === 200 && !!r.body && typeof r.body.debug === 'boolean'; };
const serverUp = function (base) { return H.until(function () { return call(base, AGENT + '.debug', {}).then(debugAnswers); }, 30000); };
test.after(async function () {
  if (!RS.n || !RS.n.base || RS.agentWasOn !== false) return;
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: false });
});
test.run('a restarted node starts the active agent\'s server', 0.2, async function () {
  if (!RS.started) return false;
  RS.agentWasOn = debugAnswers(await call(RS.n.base, AGENT + '.debug', {}));
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: true });
  await serverUp(RS.n.base);
  return (await (RS.busy = RS.r.restart()) && await serverUp(RS.n.base)) ? true : false;
}, test.limit.slow, { why: 'it restarts the provided node' });
