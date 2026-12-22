'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const NODE = SPIRIT.requireScript('spirit/testicle/run/node/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/run/node/test/script';
const PLANT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
const LOG = plant('zzLog.js', "'use strict';\nmodule.exports = {};\n");
const log = function () { return require(LOG); };
function rule(name, resource, own) {
  return "'use strict';\n" +
    "function checks(p, tools) { (require(" + JSON.stringify(LOG) + ").zzNodeCalls = require(" + JSON.stringify(LOG) + ").zzNodeCalls || []).push({ name: '" + name + "', path: p, node: tools.node });\n" +
    "  tools.test.run('" + name + " said', 0.2, function () { return true; }, tools.test.limit.quick); }\n" +
    "module.exports = { appliesTo: function () { return true; }, resource: '" + resource + "', own: " + own + ", forbids: [], checks: checks };\n";
}
const G = 'spirit/testicle/test/zz/';
plant(G + 'zzShared/script.js', rule('zzShared', 'node', false));
plant(G + 'zzOwn/script.js', rule('zzOwn', 'node', true));
plant(G + 'zzNone/script.js', rule('zzNone', 'none', false));
const LIST = NONE.found(PLANT, function (rel) { return require(path.join(PLANT, rel)); });
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

function keeper() {
  const kept = [];
  const afters = [];
  const T = {
    limit: test.limit,
    run: function (title, severity, body) { kept.push({ title: title, body: body }); },
    forScript: function (s, fn) { fn(); }, after: function (fn) { afters.push(fn); }, hold: function () {}, release: function () {},
  };
  return { T: T, kept: kept, afters: afters };
}
async function ran(up) {
  log().zzNodeCalls = [];
  const K = keeper();
  const node = { up: up, released: false, release: function () { node.released = true; return Promise.resolve(); } };
  await NODE.main([], { list: LIST, test: K.T, scratch: function () { return Promise.resolve(node); } });
  for (const fn of K.afters) await fn();
  return { kept: K.kept, calls: log().zzNodeCalls, node: node };
}
async function verdict(r, title) { const k = r.kept.filter(function (x) { return x.title === title; }); return k.length === 1 ? (await k[0].body()) === true : null; }

test.run('its node set up and up, its setup step is green by its name', 0.4, async function () {
  return (await verdict(await ran(true), 'the shared scratch node comes up')) === true;
}, test.limit.quick);
test.run('its node not coming up, its setup step is red by its name, and the modules still run', 0.4, async function () {
  const r = await ran(false);
  return ((await verdict(r, 'the shared scratch node comes up')) === false && r.calls.length === 2) || false;
}, test.limit.quick);
test.run('it runs the node modules and no module of another resource', 0.4, async function () {
  const r = await ran(true);
  const names = r.calls.map(function (c) { return c.name; }).sort();
  return names.join() === 'zzOwn,zzShared' || false;
}, test.limit.quick);
test.run('the module sharing the node gets the run\'s node, the one with own true a holder of its own, empty', 0.4, async function () {
  const r = await ran(true);
  const shared = r.calls.filter(function (c) { return c.name === 'zzShared'; })[0];
  const own = r.calls.filter(function (c) { return c.name === 'zzOwn'; })[0];
  return (!!shared && !!own && shared.node.node === r.node && own.node.node === null && own.node.own === true) || false;
}, test.limit.quick);
test.run('its node is let go once the run ends', 0.4, async function () {
  return (await ran(true)).node.released === true;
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
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/node/script.js', scripts), cwd: NONE.RUN, env: env });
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
test.run('handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: desk\'s script.js run, its processes hold neither', 0.9, async function () {
  const began = Date.now();
  const up = await worldUp(test.limit.slow);
  try {
    if (!up.world || !up.world.base || !up.world.chromePort) return false;
    const r = await runnerWatched(['spirit/app/desk/script.js'], up.world, test.limit.long - (Date.now() - began) - 2000);
    return (!r.cut && r.nodes === 0 && r.chromes === 0) || false;
  } finally { try { up.kid.closeInput(); } catch (e) {  } }
}, test.limit.long, { why: 'it starts a node and a Chrome to hand over, then runs the node rules on one app script and watches every process the runner starts' });
