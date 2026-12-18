'use strict';
require('../../../script.js');


const path = require('path');
const fs = require('fs');
const PATH = spirit.requireScript('spirit/path/script.js');
const { spawn, spawnSync } = require('child_process');

const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const TEST_MODULE = 'spirit/testicle/testModule/script.js';
const WORLD_TOOL = 'spirit/testicle/headLessChrome/script.js';
const SUITE_LIMIT_MS = 10 * 60 * 1000;
const WORLD_WAIT_MS = 120000;

function posix(p) { return String(p).split(path.sep).join('/'); }
function rel(p) { return posix(path.isAbsolute(p) ? path.relative(RUN, p) : p).replace(/^\.\//, '').replace(/^spirit\/run\//, ''); }

function plan(scripts) {
  if (scripts.length) {
    return scripts.map(rel).map(function (s) {
      return { suite: PATH.ownTestOf(s), files: [] };
    }).filter(function (r) { return fs.existsSync(path.join(RUN, r.suite)); });
  }
  const out = spawnSync(process.execPath, [TEST_MODULE], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26, windowsHide: true });
  if (out.status !== 0) throw new Error('testModule.js failed: ' + String(out.stderr || '').trim());
  const bySuite = new Map();
  String(out.stdout || '').split(/\r?\n/).forEach(function (line) {
    const parts = line.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    const r = bySuite.get(parts[0]) || { suite: parts[0], files: [] };
    if (parts[1]) r.files.push(parts[1]);
    bySuite.set(parts[0], r);
  });
  return Array.from(bySuite.values());
}

function needsWorld(r, root) {
  try { return fs.readFileSync(path.join(root || RUN, r.suite), 'utf8').indexOf(WORLD_TOOL) !== -1; } catch (e) { return true; }
}

function world() {
  return new Promise(function (resolve) {
    const kid = spawn(process.execPath, [WORLD_TOOL, '--world'], { cwd: RUN, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    let out = '';
    let said = false;
    const say = function (env) { if (said) return; said = true; clearTimeout(t); resolve({ kid: kid, env: env }); };
    const t = setTimeout(function () { say({}); }, WORLD_WAIT_MS);
    kid.stdout.on('data', function (d) {
      out += d;
      const m = /@@WORLD (.*)\r?\n/.exec(out);
      if (!m) return;
      let w = null; try { w = JSON.parse(m[1]); } catch (e) { w = null; }
      const env = {};
      if (w && w.base) { env.SPIRIT_MOUNT_BASE = w.base; env.SPIRIT_MOUNT_RUN = w.run; }
      if (w && w.chromePort) env.SPIRIT_CHROME_PORT = w.chromePort;
      if (w && w.ask) env.SPIRIT_WORLD_ASK = w.ask;
      say(env);
    });
    kid.on('error', function () { say({}); });
    kid.on('exit', function () { say({}); });
  });
}

function runOne(r, env) {
  return new Promise(function (resolve) {
    const kid = spawn(process.execPath, [r.suite].concat(r.files), { cwd: RUN, env: Object.assign({}, process.env, env, { SPIRIT_NO_TESTICLE: '1' }), stdio: 'ignore', windowsHide: true });
    const t = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, SUITE_LIMIT_MS);
    const end = function (code) { clearTimeout(t); resolve(code === 0); };
    kid.on('error', function () { end(1); });
    kid.on('exit', end);
  });
}

async function main() {
  const runs = plan(process.argv.slice(2).filter(function (a) { return a.indexOf('--') !== 0; }));
  const w = runs.some(function (r) { return needsWorld(r); }) ? await world() : { kid: null, env: {} };
  let failed = 0;
  try {
    for (const r of runs) {
      const ok = await runOne(r, w.env);
      if (!ok) failed += 1;
      console.log((ok ? '✅ ' : '❌ ') + r.suite + (r.files.length ? ' (' + r.files.length + ' file' + (r.files.length === 1 ? '' : 's') + ')' : ''));
    }
  } finally {
    if (w.kid && w.kid.exitCode === null) {
      await new Promise(function (r) { w.kid.once('exit', r); setTimeout(r, 15000); try { w.kid.stdin.end(); } catch (e) { r(); } });
    }
  }
  console.log('testAll: ' + runs.length + ' suites, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
}

module.exports = { needsWorld: needsWorld };

if (require.main === module) main().catch(function (e) { console.error('testAll: ' + ((e && e.stack) || e)); process.exit(1); });
