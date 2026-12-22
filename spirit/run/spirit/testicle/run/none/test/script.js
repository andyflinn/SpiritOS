'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/run/none/test/script';
const PLANT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
const LOG = plant('zzLog.js', "'use strict';\nmodule.exports = {};\n");
const log = function () { return require(LOG); };

function rule(name, resource, own, applies) {
  return "'use strict';\n" +
    "function appliesTo(p) { return " + (applies || "p !== 'spirit/zzSkip.js'") + "; }\n" +
    "function checks(p, tools) { (require(" + JSON.stringify(LOG) + ").zzCalls = require(" + JSON.stringify(LOG) + ").zzCalls || []).push({ name: '" + name + "', path: p, node: tools.node, forbids: tools.forbids });\n" +
    "  tools.test.run('" + name + " said', 0.2, function () { return true; }, tools.test.limit.quick); }\n" +
    "module.exports = { appliesTo: appliesTo, resource: '" + resource + "', own: " + own + ", forbids: ['zz" + name + "'], checks: checks };\n";
}
const G = 'spirit/testicle/test/zz/';
plant(G + 'zzNone/script.js', rule('zzNone', 'none', false));
plant(G + 'zzShared/script.js', rule('zzShared', 'node', false));
plant(G + 'zzOwn/script.js', rule('zzOwn', 'node', true));
plant(G + 'zzPage/script.js', rule('zzPage', 'browser', false));
plant(G + 'zzFileOnly/script.js', rule('zzFileOnly', 'none', false, '!!p'));
plant(G + 'zzBroken/script.js', "'use strict';\nthrow new Error('zzBroken does not load');\n");
plant(G + 'zzNone/test/script.js', rule('zzInTest', 'none', false));
const LOAD = function (rel) { return require(path.join(PLANT, rel)); };
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

function keeper() {
  const kept = [];
  let forScript = '';
  const T = {
    limit: test.limit,
    run: function (title, severity, body, limit, opts) { kept.push({ title: title, body: body, script: forScript, module: (opts && opts.module) || '' }); },
    forScript: function (s, fn) { const was = forScript; forScript = s; try { fn(); } finally { forScript = was; } },
    after: function () {}, hold: function () {}, release: function () {},
  };
  return { T: T, kept: kept };
}
const W = {};
async function ran(resource, given) {
  log().zzCalls = [];
  const K = keeper();
  const list = NONE.found(PLANT, LOAD);
  await NONE.runModules(resource, list, given, { test: K.T, run: PLANT, spirit: SPIRIT, node: { node: 'shared' }, forbids: NONE.forbidsOf(list) });
  return { kept: K.kept, calls: log().zzCalls };
}

test.run('it finds every planted rule module by walking spirit/testicle/test/, none in a test folder', 0.4, function () {
  W.list = NONE.found(PLANT, LOAD);
  const dirs = W.list.map(function (r) { return r.dir; });
  return dirs.join() === [G + 'zzBroken', G + 'zzFileOnly', G + 'zzNone', G + 'zzOwn', G + 'zzPage', G + 'zzShared'].join() || false;
}, test.limit.quick);
test.run('a module that does not load is found with no module, the others with theirs', 0.4, function () {
  if (!W.list) return false;
  return W.list.every(function (r) { return (r.dir === G + 'zzBroken') === (r.module === null); }) || false;
}, test.limit.quick);
test.run('handed nothing, it runs every module of its resource and no other, each judging all', 0.4, async function () {
  const r = await ran('none', []);
  const none = r.calls.filter(function (c) { return c.name === 'zzNone'; });
  return (none.length === 1 && none[0].path === '' && r.calls.every(function (c) { return c.name === 'zzNone' || c.name === 'zzFileOnly'; })) || false;
}, test.limit.quick);
test.run('a module that does not load is red, as a part that throws', 0.4, async function () {
  const r = await ran('none', []);
  const red = r.kept.filter(function (k) { return k.title === 'a general part of it makes its tests without throwing'; });
  return (red.length === 1 && (await red[0].body()) === false) || false;
}, test.limit.quick);
test.run('handed scripts, a module judges each it applies to, reported for that script, and none it does not apply to', 0.4, async function () {
  const r = await ran('none', ['spirit/zzOne.js', 'spirit/zzSkip.js']);
  const said = r.kept.filter(function (k) { return k.title === 'zzNone said'; });
  const none = r.calls.filter(function (c) { return c.name === 'zzNone'; });
  return (none.length === 1 && none[0].path === 'spirit/zzOne.js' && said.length === 1 && said[0].script === 'spirit/zzOne.js') || false;
}, test.limit.quick);
test.run('a module that judges only a file handed is asked, and runs on a script handed but not on the whole tree', 0.4, async function () {
  const whole = await ran('none', []);
  const one = await ran('none', ['spirit/zzOne.js']);
  const named = function (r) { return r.calls.filter(function (c) { return c.name === 'zzFileOnly'; }); };
  return (named(whole).length === 0 && named(one).length === 1 && named(one)[0].path === 'spirit/zzOne.js') || false;
}, test.limit.quick);
test.run('each test a module says names its module', 0.4, async function () {
  const r = await ran('none', []);
  const said = r.kept.filter(function (k) { return k.title === 'zzNone said'; });
  return (said.length === 1 && said[0].module === G + 'zzNone') || false;
}, test.limit.quick);
test.run('a module with own true gets a node holder of its own, a module sharing gets the run\'s', 0.4, async function () {
  const r = await ran('node', []);
  const shared = r.calls.filter(function (c) { return c.name === 'zzShared'; })[0];
  const own = r.calls.filter(function (c) { return c.name === 'zzOwn'; })[0];
  return (!!shared && !!own && shared.node.node === 'shared' && own.node.node === null && own.node.own === true) || false;
}, test.limit.quick);
test.run('every module is handed the forbids of every module found, by its folder', 0.4, async function () {
  const r = await ran('none', []);
  const f = r.calls[0] && r.calls[0].forbids;
  if (f && !(G + 'zzFileOnly' in f)) return false;
  return (!!f && f[G + 'zzPage'] && f[G + 'zzPage'][0] === 'zzzzPage' && f[G + 'zzNone'][0] === 'zzzzNone' && !(G + 'zzBroken' in f)) || false;
}, test.limit.quick);
test.run('narrowed by SPIRIT_RULE_MODULES to one module, it runs that one and still hands the forbids of every module found', 0.4, function () {
  const was = process.env.SPIRIT_RULE_MODULES;
  process.env.SPIRIT_RULE_MODULES = G + 'zzNone';
  let list = [];
  let f = null;
  try { list = NONE.found(PLANT, LOAD); f = NONE.forbidsOf(list, PLANT, LOAD); } finally { if (was === undefined) delete process.env.SPIRIT_RULE_MODULES; else process.env.SPIRIT_RULE_MODULES = was; }
  return (list.map(function (r) { return r.dir; }).join() === G + 'zzNone' && !!f && !!f[G + 'zzPage'] && f[G + 'zzPage'][0] === 'zzzzPage' && f[G + 'zzNone'][0] === 'zzzzNone') || false;
}, test.limit.quick);
test.run('a setup step that does not come up within its limit is not up', 0.4, async function () {
  const late = await NONE.timed(function () { return new Promise(function () {}); }, 50);
  const refused = await NONE.timed(function () { return Promise.reject(new Error('no')); }, 50);
  const up = await NONE.timed(function () { return Promise.resolve(true); }, 50);
  return (late === false && refused === false && up === true) || false;
}, test.limit.quick);
test.run('handed many scripts it makes the first one\'s checks and returns: the others are made later, so results flow while the rest wait', 0.8, async function () {
  log().zzCalls = [];
  const K = keeper();
  const list = NONE.found(PLANT, LOAD);
  const done = NONE.runModules('none', list, ['spirit/zzOne.js', 'spirit/zzTwo.js', 'spirit/zzThree.js'], { test: K.T, run: PLANT, spirit: SPIRIT, node: { node: 'shared' }, forbids: NONE.forbidsOf(list) });
  const early = log().zzCalls.map(function (c) { return c.path; });
  await done;
  const all = log().zzCalls.map(function (c) { return c.path; });
  return (early.length > 0 && early.every(function (p) { return p === 'spirit/zzOne.js'; }) && ['spirit/zzTwo.js', 'spirit/zzThree.js'].every(function (p) { return all.indexOf(p) !== -1; })) || false;
}, test.limit.quick);
test.run('a module is needed only when one of its resource applies to a script handed', 0.4, function () {
  if (!W.list) return false;
  return (NONE.needed('node', W.list, [], false) && NONE.needed('node', W.list, ['spirit/zzOne.js'], true) &&
    !NONE.needed('node', W.list, ['spirit/zzSkip.js'], false) && !NONE.needed('relay', W.list, [])) || false;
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
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/none/script.js', scripts), cwd: NONE.RUN, env: env });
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
}, test.limit.long, { why: 'it starts a node and a Chrome to hand over, then runs the none rules on one app script and watches every process the runner starts' });

test.run('read answers a file\'s text as readFileSync does, and reads it once: a change on the disc after the first read is not seen', 0.8, function () {
  const at = plant('zzRead/one.txt', 'first');
  const a = NONE.read(at);
  fs.writeFileSync(at, 'second');
  return (a === 'first' && NONE.read(at) === 'first') || false;
}, test.limit.quick);
test.run('read throws for a missing file, as readFileSync does, every time it is asked', 0.6, function () {
  const at = path.join(PLANT, 'zzRead', 'none.txt');
  let n = 0;
  for (let i = 0; i < 2; i++) { try { NONE.read(at); } catch (e) { if (e && e.code === 'ENOENT') n++; } }
  return n === 2 || false;
}, test.limit.quick);
test.run('readerFs reads text through read and anything else as fs does: a utf8 read is the kept text, a read with no encoding the disc', 0.6, function () {
  const at = plant('zzRead/two.txt', 'kept');
  NONE.read(at);
  fs.writeFileSync(at, 'disc');
  return (NONE.readerFs.readFileSync(at, 'utf8') === 'kept' && NONE.readerFs.readFileSync(at, { encoding: 'utf8' }) === 'kept' && String(NONE.readerFs.readFileSync(at)) === 'disc' && NONE.readerFs.existsSync === fs.existsSync) || false;
}, test.limit.quick);
test.run('readTree reads every tracked file of the repository once and says how many and how long', 0.6, function () {
  const r = NONE.readTree();
  return (r.files > 100 && typeof r.ms === 'number' && NONE.TREE_MS === 3000) || false;
}, test.limit.slow, { why: 'it reads every tracked file of the repository' });
test.run('a rule run by the runner is handed read and fs, the shared reader', 0.6, async function () {
  log().zzTools = null;
  const at = plant('spirit/testicle/test/zzTools/script.js', "'use strict';\nmodule.exports = { appliesTo: function () { return true; }, resource: 'none', own: false, forbids: [], checks: function (p, tools) { require(" + JSON.stringify(LOG) + ").zzTools = tools; } };\n");
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function () {}, forScript: function (s, fn) { fn(); } };
  await NONE.runModules('none', [{ dir: 'spirit/testicle/test/zzTools', module: require(at) }], [], { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, forbids: {} });
  const g = log().zzTools;
  return (!!g && g.read === NONE.read && g.fs === NONE.readerFs) || false;
}, test.limit.quick);
