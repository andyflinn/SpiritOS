'use strict';

const fs = require('fs');
const path = require('path');
const childProcess = require('child_process');
const labPaths = require('./labPaths');

const REPO = labPaths.REPO_ROOT;
const MASTER = labPaths.MASTER;
const WORK_PORT = 65432;
const LOG = path.join(REPO, 'labmaster.log');

function say(line) { process.stdout.write(line + '\n'); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function nodePortOfCheckout() {
  try { return Number(JSON.parse(fs.readFileSync(path.join(REPO, 'spirit', 'run', 'spirit', 'state', 'environment.json'), 'utf8')).PORT) || 0; }
  catch (e) { return 0; }
}

function ask(method, route) {
  return fetch(MASTER + route, { method: method, headers: { 'content-type': 'application/json' }, body: method === 'POST' ? '{}' : undefined, signal: AbortSignal.timeout(30000) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }); }, function () { return { status: 0, body: null }; });
}

function masterUp() { return ask('GET', '/api/nodes').then(function (r) { return r.status === 200 && !!r.body && Array.isArray(r.body.nodes); }); }

async function until(fn, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await sleep(500); }
  return false;
}

function hasSystemdUser() {
  if (process.platform !== 'linux') return false;
  if (!process.env.XDG_RUNTIME_DIR && !process.env.DBUS_SESSION_BUS_ADDRESS) return false;
  const r = childProcess.spawnSync('systemctl', ['--user', 'is-system-running'], { encoding: 'utf8', timeout: 5000 });
  return r.status !== null && !r.error && /running|degraded|starting/.test(String(r.stdout || ''));
}

function startMaster() {
  const script = path.join(REPO, 'lab', 'labMaster.js');
  if (hasSystemdUser()) {
    childProcess.spawnSync('systemctl', ['--user', 'reset-failed', 'spirit-labmaster'], { timeout: 5000 });
    const r = childProcess.spawnSync('systemd-run', ['--user', '--collect', '--unit=spirit-labmaster',
      '-p', 'WorkingDirectory=' + REPO, '-p', 'StandardOutput=append:' + LOG, '-p', 'StandardError=append:' + LOG,
      '/usr/bin/env', '-u', 'INVOCATION_ID', process.execPath, script], { encoding: 'utf8', timeout: 15000 });
    return r.status === 0 ? 'its own systemd unit, spirit-labmaster' : null;
  }
  if (process.platform === 'win32') {
    const ps = "Start-Process -FilePath '" + process.execPath.replace(/'/g, "''") + "' -ArgumentList 'lab/labMaster.js' -WorkingDirectory '" + REPO.replace(/'/g, "''") + "' -WindowStyle Hidden";
    const r = childProcess.spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8', timeout: 15000, windowsHide: true });
    return r.status === 0 ? 'a process of its own (Start-Process)' : null;
  }
  const out = fs.openSync(LOG, 'a');
  const child = childProcess.spawn(process.execPath, [script], { cwd: REPO, detached: true, stdio: ['ignore', out, out], windowsHide: true });
  child.unref();
  return 'a session of its own (setsid)';
}

async function main() {
  const own = nodePortOfCheckout();
  if (await masterUp()) say('labMaster ' + MASTER + ': already running');
  else if (own !== WORK_PORT) {
    say('labMaster ' + MASTER + ': DOWN, and not started from here: this checkout\'s node is on ' + (own || 'no port') + ', not the work node ' + WORK_PORT + '; it starts only from the work node\'s checkout');
    process.exitCode = 1;
    return;
  } else {
    const how = startMaster();
    const up = how ? await until(masterUp, 20000) : false;
    say('labMaster ' + MASTER + ': ' + (up ? 'started, in ' + how : 'DID NOT COME UP (see ' + LOG + ')'));
    if (!up) { process.exitCode = 1; return; }
  }
  const listed = await ask('GET', '/api/nodes');
  const nodes = (listed.body && listed.body.nodes) || [];
  for (const n of nodes) {
    const label = n.name + ' :' + n.port;
    if (n.running) { say(label + ': already running'); continue; }
    const r = await ask('POST', '/api/nodes/' + encodeURIComponent(n.id) + '/start');
    const up = r.status === 200 ? await until(function () { return ask('GET', '/api/nodes').then(function (a) { return !!a.body && a.body.nodes.some(function (m) { return m.id === n.id && m.running; }); }); }, 30000) : false;
    say(label + ': ' + (up ? 'started' : 'DID NOT COME UP' + (r.body && r.body.error ? ' (' + r.body.error + ')' : '') + ', see ' + LOG));
    if (!up) process.exitCode = 1;
  }
  if (process.platform === 'win32') {
    const wsl = childProcess.spawnSync('wsl.exe', ['-e', 'bash', '-lc', 'test -f ~/SpiritOS/lab/start.js && cd ~/SpiritOS && node lab/start.js || echo "wsl: no ~/SpiritOS/lab/start.js"'], { encoding: 'utf8', timeout: 120000, windowsHide: true });
    if (wsl.error) say('wsl: not there');
    else String(wsl.stdout || '').split(/\r?\n/).filter(Boolean).forEach(function (l) { say('wsl: ' + l); });
  }
}

if (require.main === module) main();

module.exports = { nodePortOfCheckout: nodePortOfCheckout, hasSystemdUser: hasSystemdUser };
