'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const BROWSER = SPIRIT.requireScript('spirit/testicle/run/browser/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/run/browser/test/script';
const PLANT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
const LOG = plant('zzLog.js', "'use strict';\nmodule.exports = {};\n");
const log = function () { return require(LOG); };
function rule(name, resource) {
  return "'use strict';\n" +
    "function checks(p, tools) { const c = { name: '" + name + "', path: p, runner: tools.runner, batch: tools.batch, start: Date.now(), end: 0 };\n" +
    "  (require(" + JSON.stringify(LOG) + ").zzPageCalls = require(" + JSON.stringify(LOG) + ").zzPageCalls || []).push(c);\n" +
    "  return new Promise(function (r) { setTimeout(function () { c.end = Date.now(); r(); }, 50); }); }\n" +
    "module.exports = { appliesTo: function () { return true; }, resource: '" + resource + "', own: false, forbids: [], checks: checks };\n";
}
const G = 'spirit/testicle/test/zz/';
plant(G + 'zzPage/script.js', rule('zzPage', 'browser'));
plant(G + 'zzMount/script.js', rule('zzMount', 'browser'));
plant(G + 'zzNone/script.js', rule('zzNone', 'none'));
const LIST = NONE.found(PLANT, function (rel) { return require(path.join(PLANT, rel)); });
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

function keeper() {
  const kept = [];
  const T = {
    limit: test.limit,
    run: function (title, severity, body) { kept.push({ title: title, body: body }); },
    forScript: function (s, fn) { fn(); }, after: function () {}, hold: function () {}, release: function () {},
  };
  return { T: T, kept: kept };
}
async function ran(given, chromeFound) {
  log().zzPageCalls = [];
  const K = keeper();
  const was = { base: process.env.SPIRIT_MOUNT_BASE, run: process.env.SPIRIT_MOUNT_RUN, port: process.env.SPIRIT_CHROME_PORT };
  delete process.env.SPIRIT_MOUNT_BASE; delete process.env.SPIRIT_MOUNT_RUN; delete process.env.SPIRIT_CHROME_PORT;
  try {
    await BROWSER.main(given, { list: LIST, test: K.T, scratch: function () { return Promise.resolve({ up: false }); },
      find: function () { return chromeFound ? 'chrome' : null; }, share: function () { return Promise.resolve({ port: 1, close: function () {} }); } });
  } finally {
    ['SPIRIT_MOUNT_BASE', 'SPIRIT_MOUNT_RUN', 'SPIRIT_CHROME_PORT'].forEach(function (k) { delete process.env[k]; });
    if (was.base !== undefined) process.env.SPIRIT_MOUNT_BASE = was.base;
    if (was.run !== undefined) process.env.SPIRIT_MOUNT_RUN = was.run;
    if (was.port !== undefined) process.env.SPIRIT_CHROME_PORT = was.port;
  }
  return { kept: K.kept, calls: log().zzPageCalls };
}
async function verdict(r, title) { const k = r.kept.filter(function (x) { return x.title === title; }); return k.length === 1 ? (await k[0].body()) === true : null; }

test.run('its node not coming up, its setup step is red by its name', 0.4, async function () {
  return (await verdict(await ran([], true), 'the shared scratch node comes up')) === false;
}, test.limit.quick);
test.run('no Chrome found, its setup step is red by its name; one found, green', 0.4, async function () {
  const none = await verdict(await ran([], false), 'the shared Chrome comes up');
  const one = await verdict(await ran([], true), 'the shared Chrome comes up');
  return (none === false && one === true) || false;
}, test.limit.quick);
test.run('it runs every browser module and no module of another resource, each handed this runner', 0.4, async function () {
  const r = await ran([], true);
  const names = r.calls.map(function (c) { return c.name; }).sort();
  const runner = path.join(NONE.RUN, 'spirit', 'testicle', 'run', 'browser', 'script.js');
  return (names.join() === 'zzMount,zzPage' && r.calls.every(function (c) { return c.runner === runner; })) || false;
}, test.limit.quick);
test.run('handed several scripts, it goes script first, every module on one script before the next, one after the other, and in a batch', 0.4, async function () {
  const r = await ran(['spirit/zzA.js', 'spirit/zzB.js'], true);
  const c = r.calls;
  const apart = c.length === 4 && c.every(function (x, i) { return i === 0 || x.start >= c[i - 1].end; });
  return (apart && c[0].name !== c[1].name && c[0].path === 'spirit/zzA.js' && c[1].path === 'spirit/zzA.js' && c[2].path === 'spirit/zzB.js' && c[3].path === 'spirit/zzB.js' && c.every(function (x) { return x.batch === true; })) || false;
}, test.limit.quick);
test.run('the servers of a script of an app whose manifest mounts one are turned on with the agent\'s', 0.4, function () {
  const s = BROWSER.serversFor(['spirit/app/desk/server/script.js', 'spirit/fs/script.js']);
  return (s[0] === 'spirit.app.agent' && s.indexOf('spirit.app.desk') !== -1 && s.length === 2) || false;
}, test.limit.quick);

const processRows = function () {
  try {
    const text = process.platform === 'win32'
      ? jobRun.output({ command: 'powershell', args: ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { [string]$_.ProcessId + " " + [string]$_.ParentProcessId + " " + $_.CommandLine }'], limitMs: 20000 })
      : jobRun.output({ command: 'ps', args: ['-A', '-o', 'pid=,ppid=,args='], limitMs: 20000 });
    return text.split(/\r?\n/).map(function (l) { const m = /^\s*(\d+)\s+(\d+)\s?(.*)$/.exec(l); return m ? { pid: Number(m[1]), ppid: Number(m[2]), args: m[3] } : null; }).filter(Boolean);
  } catch (e) { return []; }
};
const processTreeOf = function (rows, root) {
  const out = [];
  const inside = Object.create(null);
  inside[root] = true;
  let grew = true;
  while (grew) { grew = false; rows.forEach(function (r) { if (!inside[r.pid] && inside[r.ppid]) { inside[r.pid] = true; out.push(r); grew = true; } }); }
  return out;
};
function plainEnv() {
  const env = Object.assign({}, process.env);
  Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && test.runVariables.indexOf(k) === -1) delete env[k]; });
  return env;
}
function worldUp(ms) {
  return new Promise(function (resolve) {
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/headLessChrome/script.js', ['--world']), cwd: NONE.RUN, env: plainEnv() });
    let text = '';
    let said = false;
    const say = function (w) { if (said) return; said = true; clearTimeout(late); resolve({ kid: kid, world: w }); };
    const late = setTimeout(function () { say(null); }, ms);
    kid.onStdout(function (c) { text += c; const m = /@@WORLD (.*)\n/.exec(text); if (m) { let w = null; try { w = JSON.parse(m[1]); } catch (e) {  } say(w); } });
    kid.done.then(function () { say(null); });
  });
}
function runnerWatched(scripts, w, ms) {
  return new Promise(function (resolve) {
    const env = Object.assign(plainEnv(), { SPIRIT_MOUNT_BASE: w.base, SPIRIT_MOUNT_RUN: w.run, SPIRIT_CHROME_PORT: w.chromePort });
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/browser/script.js', scripts), cwd: NONE.RUN, env: env });
    const seen = Object.create(null);
    let open = true;
    const look = function () { if (!open) return; processTreeOf(processRows(), kid.pid).forEach(function (r) { seen[r.pid] = r.args; }); setTimeout(look, 50); };
    setTimeout(look, 50);
    let cut = false;
    const timer = setTimeout(function () { cut = true; try { kid.kill(); } catch (e) {  } }, ms);
    kid.done.then(function () {
      open = false;
      clearTimeout(timer);
      Object.keys(seen).forEach(function (pid) { try { process.kill(Number(pid)); } catch (e) {  } });
      const args = Object.keys(seen).map(function (pid) { return seen[pid]; });
      resolve({
        cut: cut,
        nodes: args.filter(function (a) { return SPIRIT.requireScript('spirit/path/script.js').startsNode(a); }).length,
        chromes: args.filter(function (a) { return /--remote-debugging-port/.test(a) && !/--type=/.test(a); }).length,
      });
    });
  });
}
test.run('handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: two app elements\' scripts run, its processes hold neither', 0.9, async function () {
  const began = Date.now();
  const up = await worldUp(test.limit.slow);
  try {
    if (!up.world || !up.world.base || !up.world.chromePort) return false;
    const r = await runnerWatched(['spirit/app/desk/element/script.js', 'spirit/app/contact/element/script.js'], up.world, test.limit.long - (Date.now() - began) - 2000);
    return (!r.cut && r.nodes === 0 && r.chromes === 0) || false;
  } finally { try { up.kid.closeInput(); } catch (e) {  } }
}, test.limit.long, { why: 'it starts a node and a Chrome to hand over, then runs the browser rules on two app elements and watches every process the runner starts' });
