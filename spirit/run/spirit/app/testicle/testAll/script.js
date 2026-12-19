'use strict';


const path = require('path');
const fs = require('fs');
const PATH = spirit.requireScript('spirit/path/script.js');
const JOB = spirit.requireScript('spirit/job/run/script.js');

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
  const bySuite = new Map();
  spirit.requireScript(TEST_MODULE).testsFor('').forEach(function (t) {
    const r = bySuite.get(t.test) || { suite: t.test, files: [] };
    if (t.file) r.files.push(t.file);
    bySuite.set(t.test, r);
  });
  return Array.from(bySuite.values());
}

function needsWorld(r, root) {
  try { return fs.readFileSync(path.join(root || RUN, r.suite), 'utf8').indexOf(WORLD_TOOL) !== -1; } catch (e) { return true; }
}

function world() {
  return new Promise(function (resolve) {
    const kid = JOB.run({ job: 'spirit.app.testicle.testAll', command: process.execPath, args: PATH.startArgs(WORLD_TOOL, ['--world']), cwd: RUN });
    let said = false;
    const say = function (env) { if (said) return; said = true; clearTimeout(t); resolve({ kid: kid, env: env }); };
    const t = setTimeout(function () { say({}); }, WORLD_WAIT_MS);
    kid.onLine(function (line) {
      const m = /^@@WORLD (.*)$/.exec(line);
      if (!m) return;
      let w = null; try { w = JSON.parse(m[1]); } catch (e) { w = null; }
      const env = {};
      if (w && w.base) { env.SPIRIT_MOUNT_BASE = w.base; env.SPIRIT_MOUNT_RUN = w.run; }
      if (w && w.chromePort) env.SPIRIT_CHROME_PORT = w.chromePort;
      if (w && w.ask) env.SPIRIT_WORLD_ASK = w.ask;
      say(env);
    });
    kid.done.then(function () { say({}); });
  });
}

function runOne(r, env) {
  return new Promise(function (resolve) {
    const kid = JOB.run({ job: 'spirit.app.testicle.testAll', command: process.execPath, args: PATH.startArgs(r.suite, r.files), cwd: RUN, env: Object.assign({}, process.env, env, { SPIRIT_NO_TESTICLE: '1' }), limitMs: SUITE_LIMIT_MS });
    kid.done.then(function (d) { resolve(d.exitCode === 0); });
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
    if (w.kid) await new Promise(function (r) { w.kid.done.then(r); setTimeout(r, 15000); w.kid.closeInput(); });
  }
  console.log('testAll: ' + runs.length + ' suites, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
}

module.exports = { needsWorld: needsWorld };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/app/testicle/testAll/script.js')) main().catch(function (e) { console.error('testAll: ' + ((e && e.stack) || e)); process.exit(1); });
