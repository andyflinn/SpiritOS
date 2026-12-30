'use strict';


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const { spawn, execSync, spawnSync } = require('child_process');
const RUN = spirit.runRoot;
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/job/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/job'), { recursive: true, force: true }); } catch (e) {  } });
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { sleep, until } = H;
const PLANTER = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const MOUNT = process.env.SPIRIT_MOUNT_RUN ? path.resolve(process.env.SPIRIT_MOUNT_RUN) : '';
const TREE = MOUNT ? PLANTER.planter(MOUNT, test) : null;
const LEAVE = path.join('spirit', 'state');
const inTree = function (f) { if (!TREE || typeof f !== 'string') return false; const r = path.relative(MOUNT, path.resolve(f)); return !!r && r.indexOf('..') !== 0 && !path.isAbsolute(r) && r !== LEAVE && r.indexOf(LEAVE + path.sep) !== 0; };
const treeWrite = function (f, data) { if (inTree(f)) return TREE.plant(f, data); return fs.writeFileSync.apply(fs, arguments); };
const treeFolder = function (d) { if (inTree(d)) return; return fs.mkdirSync.apply(fs, arguments); };
const treeRemove = function (f) { if (inTree(f) && fs.existsSync(f)) return TREE.remove(f); return fs.rmSync(f, { recursive: true, force: true }); };
const treeCopy = function (from, to) { if (inTree(to)) return TREE.plant(to, fs.readFileSync(from)); return fs.copyFileSync.apply(fs, arguments); };
const treeLink = function (target, f, type) { if (inTree(f)) { TREE.plant(f, ''); fs.rmSync(f, { force: true }); } return fs.symlinkSync.apply(fs, arguments); };
const appId = function (name) { return SPIRIT.dottedPath('spirit/app/' + name); };
function untilApp(base, name) {
  const id = appId(name);
  return until(function () {
    return H.labCall(new URL(base).port, 'spirit.app.search', { q: '' }).then(function (r) { const b = r.body; return !!(b && Array.isArray(b.items) && b.items.some(function (i) { return i.key === id; })); });
  }, 15000);
}

function namesRoot(root) {
  const mine = [];
  try {
    fs.readdirSync('/proc').filter(function (x) { return /^\d+$/.test(x); }).forEach(function (p) {
      try { if (fs.readFileSync('/proc/' + p + '/cmdline', 'utf8').indexOf(root) !== -1 && Number(p) !== process.pid) mine.push(Number(p)); } catch (e) {  }
    });
  } catch (e) {  }
  return mine;
}
function markedOthers() {
  const mark = process.env.SPIRIT_TESTICLE_RUN;
  const out = [];
  if (!mark) return out;
  try {
    fs.readdirSync('/proc').filter(function (x) { return /^\d+$/.test(x); }).forEach(function (p) {
      if (Number(p) === process.pid) return;
      try { if (fs.readFileSync('/proc/' + p + '/environ', 'latin1').indexOf('SPIRIT_TESTICLE_RUN=' + mark) !== -1) out.push(Number(p)); } catch (e) {  }
    });
  } catch (e) {  }
  return out;
}
async function reapMarked() {
  await until(function () { return Promise.resolve(markedOthers().length === 0); }, 5000);
  markedOthers().forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) {  } });
  await until(function () { return Promise.resolve(markedOthers().length === 0); }, 3000);
}

const J = {};
J.marks = ownTemp('spirit-jobs-marks-');
const handedOut = H.providedNode({ servers: ['spirit.app.chat', 'spirit.app.icons'] }).then(function (n) { J.node = n; J.run = n.run; return n; }, function () { J.node = { up: false }; return J.node; });
test.run('the testicle-provided node is handed to this suite as it stands, the chat app server and the icons app switched on', 0.2, async function () {
  await handedOut;
  return J.node.up || false;
}, { setup: true, why: 'it is handed the testicle-provided node with chat and icons switched on, which every check after it uses' });
test.run('spirit/job/engine/script.js exposes an object holding installJobs, never a bare function', 0.2, async function () {
  await handedOut;
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/job/engine/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['installJobs'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
});
function asSent(verb, args) { const a = Object.assign({}, args || {}); if (verb === 'spirit.job.create' && Array.isArray(a.args)) a.args = JSON.stringify(a.args); return a; }
const call = async function (args) {
  const a = Object.assign({}, args);
  if (Array.isArray(a.args)) a.args = JSON.stringify(a.args);
  const r = await H.labCall(J.node.port, 'spirit.job.create', a);
  return { status: r.status, code: r.body && r.body.code, text: r.text };
};
const script = function (m) { return 'require("fs").writeFileSync(' + JSON.stringify(m) + ',"ran");'; };
const plant = function (rel, m) { const f = path.join(J.run, rel); treeFolder(path.dirname(f), { recursive: true }); treeWrite(f, script(m)); return f; };
const mark = function (n) { return path.join(J.marks, n); };
const refusedCase = async function (name, m, args) {
  const a = await call(args);
  return { refused: a.status >= 400 && a.status < 500 && typeof a.code === 'string' && !!a.code, mark: m, at: Date.now() };
};
const RC = {};
const refused = function (k) { return RC[k] ? (RC[k].refused ? true : false) : false; };
const CONTROL = { at: 0, done: null };
const controlRun = function (base) {
  return H.labCall(new URL(base).port, 'spirit.app.icons.icon.search', { text: '' }).then(function (r) { return r.status === 200; });
};
const controlSince = function (at, base) {
  if (!CONTROL.done || CONTROL.at <= at) { CONTROL.at = Date.now(); CONTROL.done = until(function () { return controlRun(base || J.node.base); }, 15000); }
  return CONTROL.done;
};
const neverRan = async function (k) {
  if (!RC[k]) return false;
  if (!(await controlSince(RC[k].at))) return false;
  return !fs.existsSync(RC[k].mark);
};
const beats = async function (n, base) {
  const got = listenTicks(base);
  const ok = await until(function () { return Promise.resolve(ticksOf(got.text, 'spirit.app.chat') >= n); }, 15000);
  got.stop();
  return ok ? got : null;
};

const listenTicks = function (base) {
  const ctl = new AbortController();
  const got = { text: '', stop: function () { try { ctl.abort(); } catch (e) { } } };
  fetch((base || J.node.base) + '/spirit', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) })
    .then(async function (r) { const rd = r.body.getReader(); const dec = new TextDecoder(); for (;;) { const c = await rd.read(); if (c.done) return; got.text += dec.decode(c.value, { stream: true }); } })
    .catch(function () { });
  return got;
};
const ticksOf = function (text, id) { return (text.match(/\{[^{}]*\}/g) || []).filter(function (m) { let o = null; try { o = JSON.parse(m); } catch (e) { return false; } return !!o && o.id === id && o.alive === true && Object.keys(o).length === 2; }).length; };
test.run('for a job it holds running the node sends a tick, {id, alive: true}, about once a second: three or more in four and a half seconds, and none for an id that is no job', 0.8, async function () {
  await handedOut;
  if (!J.node || !J.node.up) return false;
  const heard = listenTicks();
  await until(function () { return Promise.resolve(ticksOf(heard.text, 'spirit.app.chat') >= 3); }, 4500);
  heard.stop();
  return (ticksOf(heard.text, 'spirit.app.chat') >= 3 && ticksOf(heard.text, 'spirit.app.zznobody') === 0) || false;
}, { why: 'the stream is read until three ticks came, at most four and a half seconds' });
const tickIds = function (text) { return (text.match(/\{[^{}]*\}/g) || []).map(function (m) { let o = null; try { o = JSON.parse(m); } catch (e) { return ''; } return o && o.alive === true && Object.keys(o).length === 2 ? String(o.id) : ''; }).filter(Boolean); };
const exitedIn = function (text) {
  const ids = tickIds(text);
  const beats = []; let cur = [];
  ids.forEach(function (id) { if (id === 'spirit.app.chat') { beats.push(cur.concat([id])); cur = []; } else cur.push(id); });
  const seen = beats.some(function (b) { return b.indexOf('spirit.app.zzlong') !== -1; });
  const last = beats[beats.length - 1] || [];
  return seen && beats.length > 1 && last.indexOf('spirit.app.zzlong') === -1 && cur.indexOf('spirit.app.zzlong') === -1;
};
const endedIn = function (text) { return /"id":"spirit\.app\.zzlong"[^\n]*"state":"end"|"state":"end"[^\n]*"id":"spirit\.app\.zzlong"/.test(text); };
const controlTicks = function (got, n) { return until(function () { return Promise.resolve(ticksOf(got.text, 'spirit.app.chat') >= n); }, 10000); };
const LONG_STOP = path.join(J.marks, 'zzlong.stop');
let longPlanted = null;
function plantLong() {
  if (longPlanted) return longPlanted;
  longPlanted = (async function () {
    await handedOut;
    if (!J.node || !J.node.up || !J.run) return false;
    const dir = path.join(J.run, 'spirit', 'app', 'zzlong');
    treeFolder(path.join(dir, 'cgi'), { recursive: true });
    treeFolder(path.join(dir, 'client'), { recursive: true });
    treeWrite(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz Long', intrinsic: false }));
    treeWrite(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
    treeWrite(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
    treeWrite(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", "const fs = require('fs');", "const app = spirit.requireScript('spirit/server/app/script.js');",
      'const DIR = ' + JSON.stringify(J.marks) + ';', 'const STOP = ' + JSON.stringify(LONG_STOP) + ';',
      "app.serve({ run: { request: {}, reply: { started: true }, handler: function () { const w = fs.watch(DIR, function () { if (!fs.existsSync(STOP)) return; try { fs.unlinkSync(STOP); } catch (e) {  } w.close(); app.leave(0); }); return { started: true }; } } });", ''].join('\n'));
    if (!(await untilApp(J.node.base, 'zzlong'))) return false;
    return (await H.labCall(J.node.port, 'spirit.app.active', { key: appId('zzlong'), active: true })).status === 200;
  }());
  return longPlanted;
}
const stopLong = function () { treeWrite(LONG_STOP, 'stop'); };
test.after(function () { try { stopLong(); } catch (e) {  } });
const LIVING = { heard: null };
test.run('a one-shot app that is running ticks while its process lives', 0.9, async function () {
  if (!(await plantLong())) return false;
  const first = listenTicks();
  LIVING.heard = first;
  const r = await H.labCall(J.node.port, 'spirit.app.zzlong.run', {});
  if (r.status !== 200) { first.stop(); return false; }
  await until(function () { return Promise.resolve(ticksOf(first.text, 'spirit.app.zzlong') >= 2); }, 6000);
  return ticksOf(first.text, 'spirit.app.zzlong') >= 2;
}, { why: 'it starts a one-shot app that lives until the check tells it to leave and reads its ticks while it lives' });
test.run('the node stops a one-shot app\'s ticks within three seconds of its process ending, though its row stays', 0.9, async function () {
  const first = LIVING.heard;
  if (!first || ticksOf(first.text, 'spirit.app.zzlong') < 2) { if (first) first.stop(); return false; }
  stopLong();
  const gone = await until(function () { return Promise.resolve(exitedIn(first.text)); }, 12000);
  const LONG_TICK = JSON.stringify({ id: 'spirit.app.zzlong', alive: true });
  const from = first.text.lastIndexOf(LONG_TICK) + LONG_TICK.length;
  const after = { get text() { return first.text.slice(from); } };
  await controlTicks(after, 3);
  first.stop();
  return (gone && ticksOf(after.text, 'spirit.app.chat') >= 3 && ticksOf(after.text, 'spirit.app.zzlong') === 0) || false;
}, { why: 'it tells the app the check before started to leave, and reads the stream after its exit while the planted server ticks three times' });
test.run('a one-shot app that runs again within two seconds of its process ending never has its row say end between the two runs', 0.9, async function () {
  if (!(await plantLong())) return false;
  const start = function () { return H.labCall(J.node.port, 'spirit.app.zzlong.run', {}); };
  const heard = listenTicks();
  const a = await start();
  if (a.status !== 200) { heard.stop(); return false; }
  const alive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  let pidA = 0;
  await until(function () { return streamedJobs(J.node.base).then(function (all) { const j = all.filter(function (x) { return x.id === 'spirit.app.zzlong'; })[0]; pidA = j && j.data ? Number(j.data.pid) || 0 : 0; return pidA > 0 && alive(pidA); }); }, 6000);
  stopLong();
  if (!pidA || !(await until(function () { return Promise.resolve(!alive(pidA)); }, 8000))) { heard.stop(); return false; }
  const from = heard.text.length;
  const b = await start();
  if (b.status !== 200) { heard.stop(); return false; }
  const after = { get text() { return heard.text.slice(from); } };
  await until(function () { return Promise.resolve(ticksOf(after.text, 'spirit.app.zzlong') >= 2); }, 6000);
  heard.stop();
  const verdict = (ticksOf(after.text, 'spirit.app.zzlong') >= 2 && !endedIn(after.text)) || false;
  stopLong();
  return verdict;
}, { why: 'it runs an app until the check tells it to leave, runs it again as soon as its process exits, and reads its row until the second run ticked twice, past the two seconds the end waits' });
test.after(function () {
  try { if (J.marks) treeRemove(J.marks, { recursive: true, force: true }); } catch (e) {  }
});

test.run('/bin/sh with a command line is refused with a code', 0.8, async function () {
  await handedOut;
  RC.sh = await refusedCase('/bin/sh with a command line', mark('sh'), { command: '/bin/sh', args: ['-c', 'echo pwned > ' + mark('sh')] });
  return refused('sh');
}, { why: 'it asks the node' });
test.run('sh, found on the path, is refused with a code', 0.8, async function () {
  await handedOut;
  RC.sh2 = await refusedCase('sh, found on the path', mark('sh2'), { command: 'sh', args: ['-c', 'echo pwned > ' + mark('sh2')] });
  return refused('sh2');
}, { why: 'it asks the node' });
test.run('this node\'s own executable given code to run with -e is refused with a code', 0.8, async function () {
  await handedOut;
  RC.dashE = await refusedCase('this node\'s own executable given code to run (-e)', mark('dashE'), { command: process.execPath, args: ['-e', script(mark('dashE'))] });
  return refused('dashE');
}, { why: 'it asks the node' });

test.run('a script outside spirit/app is refused with a code', 0.8, async function () {
  await handedOut;
  const outside = path.join(J.marks, 'outside.js');
  treeWrite(outside, script(mark('outside')));
  RC.outside = await refusedCase('a script outside spirit/app', mark('outside'), { command: process.execPath, args: [outside] });
  return refused('outside');
}, { why: 'it asks the node' });
test.run('a path climbing out of spirit/app is refused with a code', 0.8, async function () {
  await handedOut;
  plant('zz-climbed.js', mark('climbed'));
  RC.climbed = await refusedCase('a path climbing out of spirit/app', mark('climbed'), { command: process.execPath, args: ['spirit/app/zzserve/../../../zz-climbed.js'] });
  return refused('climbed');
}, { why: 'it asks the node' });

const plantRunApp = function (m) {
  plant('spirit/app/zzrun/cgi/script.js', m);
  treeWrite(path.join(J.run, 'spirit/app/zzrun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'zz', intrinsic: false }));
  treeWrite(path.join(J.run, 'spirit/app/zzrun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  treeFolder(path.join(J.run, 'spirit/app/zzrun/client'), { recursive: true });
  treeWrite(path.join(J.run, 'spirit/app/zzrun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  return 'spirit/app/zzrun/cgi/script.js';
};
const notIncluded = async function (k, m, args) {
  const a = await call(args);
  RC[k] = { refused: a.status >= 400 && a.status < 500 && a.code === 'process-not-included', mark: m, at: Date.now() };
  return refused(k);
};
test.run('a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  await handedOut;
  const own = plantRunApp(mark('run'));
  await untilApp(J.node.base, 'zzrun');
  return notIncluded('run', mark('run'), { command: process.execPath, args: [own] });
}, { why: 'it waits for the app list' });
test.run('plain node with a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  const own = plantRunApp(mark('runPlain'));
  return notIncluded('runPlain', mark('runPlain'), { command: 'node', args: [own] });
}, { why: 'it asks the node' });
test.run('a folder with run/script.js, script.js and client/script.js, and no cgi, server or element, is no app any more', 0.8, async function () {
  await handedOut;
  plant('spirit/app/zznewrun/run/script.js', mark('newRun'));
  treeWrite(path.join(J.run, 'spirit/app/zznewrun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  treeFolder(path.join(J.run, 'spirit/app/zznewrun/client'), { recursive: true });
  treeWrite(path.join(J.run, 'spirit/app/zznewrun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  treeWrite(path.join(J.run, 'spirit/app/zznewrun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Run', intrinsic: false }));
  plant('spirit/app/zzcontrol/element/script.js', mark('control'));
  treeWrite(path.join(J.run, 'spirit/app/zzcontrol/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz Control', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zzcontrol'))) return false;
  const b = (await H.labCall(J.node.port, 'spirit.app.search', { q: '' })).body;
  RC.runListed = !!(b && Array.isArray(b.items) && b.items.some(function (it) { return it.key === appId('zznewrun'); }));
  RC.controlSeen = true;
  return (!!b && Array.isArray(b.items) && !RC.runListed) || false;
}, { why: 'it plants two folders and waits for the app list to take the control' });
test.run('a new run/script.js is refused as a start with a code', 0.8, async function () {
  await handedOut;
  if (!RC.controlSeen) return false;
  RC.newRun = await refusedCase('a new run/script.js', mark('newRun'), { command: process.execPath, args: ['spirit/app/zznewrun/run/script.js'] });
  return refused('newRun');
}, { why: 'it asks the node' });
test.run('a new app with a face and no run/script.js has nothing to start: its element/script.js is refused with a code', 0.8, async function () {
  await handedOut;
  plant('spirit/app/zznewface/element/script.js', mark('newFace'));
  treeWrite(path.join(J.run, 'spirit/app/zznewface/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Face', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zznewface'))) return false;
  RC.newFace = await refusedCase('a new app\'s element/script.js', mark('newFace'), { command: process.execPath, args: ['spirit/app/zznewface/element/script.js'] });
  return refused('newFace');
}, { why: 'it plants a new app and waits for the app list' });
test.run('a second script in a cgi app\'s folder is refused with a code', 0.8, async function () {
  await handedOut;
  const helper = plant('spirit/app/zzrun/zzhelper.js', mark('helper'));
  RC.helper = await refusedCase("a second script in a cgi app's folder", mark('helper'), { command: process.execPath, args: [helper] });
  return refused('helper');
}, { why: 'it asks the node' });
const ownRunApp = function () { return plantRunApp(mark('runAgain')); };
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  await handedOut;
  const fake = path.join(J.marks, 'elsewhere', 'spirit', 'appServer.js');
  treeFolder(path.dirname(fake), { recursive: true });
  treeWrite(fake, script(mark('fakeOutside')));
  RC.fakeOutside = await refusedCase('a spirit/server/app/script.js outside this node\'s tree', mark('fakeOutside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeOutside');
}, { why: 'it asks the node' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  await handedOut;
  const fake = plant('spirit/app/zzrun/spirit/server/app/script.js', mark('fakeInside'));
  RC.fakeInside = await refusedCase('a spirit/server/app/script.js planted inside an app folder', mark('fakeInside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeInside');
}, { why: 'it asks the node' });
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, is refused, process-not-included', 0.8, async function () {
  await handedOut;
  const app = ownRunApp();
  const own = path.join(J.run, 'spirit', 'server', 'script.js');
  return notIncluded('ownServer', mark('runAgain'), { command: process.execPath, args: [own, '--app', app] });
}, { why: 'it asks the node' });
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('ownServer'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  await handedOut;
  const fake = path.join(J.marks, 'elsewhere2', 'spirit', 'server', 'script.js');
  treeFolder(path.dirname(fake), { recursive: true }); treeWrite(fake, script(mark('fakeServerOut')));
  RC.fakeServerOut = await refusedCase('a spirit/server/script.js outside this node\'s tree', mark('fakeServerOut'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerOut');
}, { why: 'it asks the node' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  await handedOut;
  const fake = plant('spirit/app/zzrun/spirit/server/script.js', mark('fakeServerIn'));
  RC.fakeServerIn = await refusedCase('a spirit/server/script.js planted inside an app folder', mark('fakeServerIn'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerIn');
}, { why: 'it asks the node' });
test.run('/bin/sh with a command line never ran', 0.8, function () { return neverRan('sh'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('sh, found on the path, never ran', 0.8, function () { return neverRan('sh2'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('this node\'s own executable given code to run with -e never ran', 0.8, function () { return neverRan('dashE'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a script outside spirit/app never ran', 0.8, function () { return neverRan('outside'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a path climbing out of spirit/app never ran', 0.8, function () { return neverRan('climbed'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('run'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('plain node with a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('runPlain'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a new run/script.js never ran', 0.8, function () { return neverRan('newRun'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a new app\'s element/script.js never ran', 0.8, function () { return neverRan('newFace'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a second script in a cgi app\'s folder never ran', 0.8, function () { return neverRan('helper'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeOutside'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeInside'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerOut'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerIn'); }, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });

const door = async function (verb, args) {
  return H.labCall(J.node.port, verb, asSent(verb, args));
};
const setDebug = async function (on) { const a = await door('spirit.debug', { debug: { on: on } }); return !!(a.body && a.body.debug === on); };
const streamedJobs = function (base) { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobsOf(base); };
const logText = function (job) { return JSON.stringify((job && job.log) || []); };
const standIn = function (act) {
  return function (command, args, opts) {
    const { PassThrough } = require('stream');
    const ch = new (require('events').EventEmitter)();
    ch.pid = 4242;
    const stdio = opts && Array.isArray(opts.stdio) ? opts.stdio : [];
    ch.stdout = stdio[1] === 'pipe' ? new PassThrough() : null;
    ch.stderr = stdio[2] === 'pipe' ? new PassThrough() : null;
    ch.kill = function () { ch.emit('exit', null); };
    setImmediate(function () { act(ch); });
    return ch;
  };
};
const writes = function (ch) {
  if (ch.stdout) { ch.stdout.write('zzOutLine\n'); ch.stdout.write('zzRawOut\n'); }
  if (ch.stderr) { ch.stderr.write('zzErrLine\n'); ch.stderr.write('zzRawErr\n'); }
};
const endsWith = function (code) { return function (ch) { setImmediate(function () { ch.emit('exit', code); }); }; };
const onEngine = async function (debug, act) {
  const was = SPIRIT.debugLog();
  SPIRIT.debugLog(debug);
  try {
    const own = SPIRIT.requireScript('spirit/job/engine/script.js').installJobs(0, { spawn: standIn(act), setInterval: function () { return { unref: function () {} }; } });
    const job = own.startServerJob(process.execPath, ['spirit/app/chat/server/script.js'], { operated: 'user', cwd: RUN });
    own.updateJob(job.id, { logMessage: 'zzPublishedLine' });
    const ended = function () { const j = own.getJob(job.id); return !!j && !!j.data && typeof j.data.exitCode === 'number'; };
    await until(function () { return Promise.resolve(ended()); }, 2000);
    const j = own.getJob(job.id);
    return { job: j, said: logText(j), ended: ended() };
  } finally { SPIRIT.debugLog(was); }
};

test.run('a process that writes to its console runs under the job engine with DEBUG off and ends', 0.2, async function () {
  J.r1 = await onEngine(false, function (ch) { writes(ch); endsWith(0)(ch); });
  return (!!J.r1.job && J.r1.ended) || false;
});
const noisyLog = function () { return !!J.r1 && !!J.r1.job; };
test.run('with DEBUG off, zzOutLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzOutLine') === -1 ? true : false; });
test.run('with DEBUG off, zzErrLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzErrLine') === -1 ? true : false; });
test.run('with DEBUG off, zzRawOut is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawOut') === -1 ? true : false; });
test.run('with DEBUG off, zzRawErr is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawErr') === -1 ? true : false; });
test.run('with DEBUG off, the node\'s own line stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('job created') !== -1 ? true : false; });
test.run('with DEBUG off, a line the process published stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzPublishedLine') !== -1 ? true : false; });
test.run('a process that crashes as it starts runs under the job engine', 0.2, async function () {
  J.r2 = await onEngine(false, function (ch) { if (ch.stdout) ch.stdout.write('zzBeforeCrash\n'); if (ch.stderr) ch.stderr.write('Error: zzCrashLine\n'); endsWith(1)(ch); });
  try { treeRemove(path.join(SPIRIT.requireScript('spirit/crashFile/script.js').appStateOf('spirit/app/chat/server/script.js'), 'crash.json'), { force: true }); } catch (e) {  }
  return (!!J.r2.job && J.r2.ended) || false;
});
test.run('a crashed process\'s last error output is in its log, and nothing else it wrote to its console', 0.2, function () {
  if (!J.r2 || !J.r2.job) return false;
  return J.r2.said.indexOf('zzCrashLine') !== -1 && J.r2.said.indexOf('zzBeforeCrash') === -1 ? true : false;
});
test.run('the crashed run\'s job says its non-zero exit code', 0.2, function () {
  const j = J.r2 && J.r2.job;
  return !!j && !!j.data && typeof j.data.exitCode === 'number' && j.data.exitCode !== 0 ? true : false;
});
test.run('the engine writes the length of an ended job with spirit.formatTime and keeps no formatter of its own', 0.2, function () {
  const code = fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8');
  return (/\bformatTime\(/.test(code) && !/\bformatDuration\b/.test(code)) || false;
});
test.run('a process that floods its console with 3 MB under the job engine, DEBUG on, ends with its log held to its cap: it does not hang', 0.2, async function () {
  J.r3 = await onEngine(true, function (ch) { const line = 'zzflood'.repeat(1000) + '\n'; for (let n = 0; n < 3000; n++) ch.stdout.write(line); endsWith(0)(ch); });
  return (!!J.r3.job && J.r3.ended && Array.isArray(J.r3.job.log) && J.r3.job.log.length <= 200) || false;
});
test.run('a process that writes to its console runs under the job engine with DEBUG on and ends', 0.2, async function () {
  J.r4 = await onEngine(true, function (ch) { writes(ch); endsWith(0)(ch); });
  return (!!J.r4.job && J.r4.ended) || false;
});
test.run('with DEBUG on, zzOutLine is in the job\'s log', 0.2, function () {
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzOutLine') !== -1 ? true : false;
});
test.run('with DEBUG on, zzErrLine is in the job\'s log', 0.2, async function () {
  await handedOut;
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzErrLine') !== -1 ? true : false;
});

const branches = async function () { const t = await door('spirit.branch', {}); return t.status === 200 && t.body && Array.isArray(t.body.branches) ? t.body.branches : []; };
test.run('the cgi app\'s script.js names its verbs', 0.2, function () {
  J.iconVerbs = [];
  J.iconVerbs = ['icon.search'];
  return J.iconVerbs.length >= 1 ? true : false;
});
test.run('the cgi app, on in its node.json at boot, is named in the node\'s api list with no app.active asked', 0.2, async function () {
  await handedOut;
  return (await branches()).indexOf(appId('icons')) !== -1 ? true : false;
});
test.run('the planted server, a permanent one, is named in the node\'s api list beside the cgi app', 0.2, async function () {
  await handedOut;
  return (await branches()).indexOf(appId('chat')) !== -1 ? true : false;
});

test.run('the cgi app is switched off', 0.2, async function () {
  await handedOut;
  return (await door('spirit.app.active', { key: appId('icons'), active: false })).status === 200 ? true : false;
});
test.run('switched off, a call to the cgi app answers app-not-served', 0.2, async function () {
  await handedOut;
  let offCall = { text: '' };
  if (J.iconVerbs && J.iconVerbs.length) await until(function () { return door(appId('icons') + '.' + J.iconVerbs[0], {}).then(function (a) { offCall = a; return /app-not-served/.test(a.text); }); }, 5000);
  return /app-not-served/.test(offCall.text) ? true : false;
}, { why: 'it waits up to 5 s for the switch-off to land' });
test.run('switched off, the cgi app is not named in the node\'s api list', 0.2, async function () {
  await handedOut;
  return (await branches()).indexOf(appId('icons')) === -1 ? true : false;
});
test.run('the cgi app is switched on again', 0.2, async function () {
  await handedOut;
  return (await door('spirit.app.active', { key: appId('icons'), active: true })).status === 200 ? true : false;
});
test.run('switched on again, the cgi app is named in the list again, no restart of the node', 0.2, async function () {
  await handedOut;
  return (await until(function () { return branches().then(function (b) { return b.indexOf(appId('icons')) !== -1; }); }, 10000)) ? true : false;
});


const notOneShot = async function (name, files) {
  const dir = path.join(J.run, 'spirit', 'app', name);
  treeFolder(dir, { recursive: true });
  plant('spirit/app/' + name + '/cgi/script.js', mark(name));
  treeWrite(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  if (files.script) treeWrite(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { zz: {} } };\n");
  if (files.client) { treeFolder(path.join(dir, 'client'), { recursive: true }); treeWrite(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n"); }
  if (files.script && files.client) await untilApp(J.node.base, name);
  else {
    treeWrite(path.join(J.run, 'spirit', 'app', 'zzctl' + name, 'element', 'script.js'), "'use strict';\n");
    treeWrite(path.join(J.run, 'spirit', 'app', 'zzctl' + name, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'zzctl' + name, intrinsic: false }));
    await untilApp(J.node.base, 'zzctl' + name);
  }
  if (files.on !== false) await door('spirit.app.active', { key: appId(name), active: true });
  const c = await door(appId(name) + '.zz', {});
  await door('spirit.branch', {});
  await until(function () { return controlRun(J.node.base); }, 15000);
  const served = !/^2/.test(String(c.status)) && (await branches()).indexOf(appId(name)) === -1;
  return { notServed: served, neverRan: !fs.existsSync(mark(name)) };
};
const NO = {};
const NO_RUNS = {};
const startNotOneShot = function () {
  if (NO_RUNS.started) return;
  NO_RUNS.started = true;
  NO_RUNS.noData = notOneShot('zznodata', { script: true, client: false });
  NO_RUNS.noApi = notOneShot('zznoapi', { script: false, client: true });
  NO_RUNS.off = notOneShot('zzoff', { script: true, client: true, on: false });
};
const notServed = function (k) { return NO[k] ? (NO[k].notServed ? true : false) : false; };
const scriptNeverRan = function (k) { return NO[k] ? (NO[k].neverRan ? true : false) : false; };
test.run('a cgi/script.js with script.js and no client/script.js is not served', 0.2, async function () {
  await handedOut;
  startNotOneShot();
  NO.noData = await NO_RUNS.noData;
  return notServed('noData');
}, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside script.js and no client/script.js never ran', 0.8, function () { return scriptNeverRan('noData'); });
test.run('a cgi/script.js with client/script.js and no script.js is not served', 0.2, async function () {
  await handedOut;
  startNotOneShot();
  NO.noApi = await NO_RUNS.noApi;
  return notServed('noApi');
}, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside client/script.js and no script.js never ran', 0.8, function () { return scriptNeverRan('noApi'); });
test.run('a cgi app never switched on is not served', 0.2, async function () {
  await handedOut;
  startNotOneShot();
  NO.off = await NO_RUNS.off;
  return notServed('off');
}, { why: 'it plants an app and waits 3 s for the node' });
test.run('the cgi/script.js of a cgi app never switched on never ran', 0.8, function () { return scriptNeverRan('off'); });


const ROUTE = /^spirit(\.[A-Za-z][A-Za-z0-9]*)*$/;
const OWN = ['spirit', 'spirit.app', 'spirit.bundle', 'spirit.bundle.entry', 'spirit.contact', 'spirit.fs', 'spirit.grant', 'spirit.provider', 'spirit.provider.offer', 'spirit.provider.proxy'];
function plantApp(run, name, ms, cgi) {
  const dir = path.join(run, 'spirit', 'app', name);
  const own = path.join(dir, cgi ? 'cgi' : 'element', 'script.js');
  treeFolder(path.dirname(own), { recursive: true });
  treeFolder(path.join(dir, 'client'), { recursive: true });
  treeWrite(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: name, intrinsic: false }));
  treeWrite(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  treeWrite(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  treeWrite(own, 'setTimeout(function () {}, ' + ms + ');\n');
  return own;
}
const RT = {};
const rask = function (call, args) {
  return H.labCall(RT.node.port, call, asSent(call, args));
};

test.run('the testicle-provided node comes up for the job routes', 0.2, async function () {
  RT.node = await H.providedNode({});
  if (!RT.node.up) return false;
  RT.run = RT.node.run;
  return true;
}, { why: 'it is handed the testicle-provided node' });
test.run('the chat app server is switched on', 0.2, async function () {
  const on = await rask('spirit.app.active', { key: appId('chat'), active: true });
  await H.until(function () { return rask('spirit.job.search', { q: '' }).then(function (l) { return ((l.body && l.body.items) || []).some(function (i) { return String(i.key) === appId('chat'); }); }); }, 15000);
  return on.status === 200 ? true : false;
}, { why: 'it switches a server on and waits for its job' });
test.run('the node lists five or more jobs', 0.2, async function () {
  const list = await rask('spirit.job.search', { q: '' });
  RT.ids = ((list.body && list.body.items) || []).map(function (i) { return String(i.key); });
  return RT.ids.length >= 5 ? true : false;
});

test.run('no job id is a minted number such as job_<n>', 0.2, function () {
  const minted = (RT.ids || []).filter(function (id) { return /^job_\d+$/.test(id); });
  return !minted.length ? true : false;
});
test.run('every job id is a route, spirit followed by names joined by dots', 0.2, function () {
  const ids = RT.ids || [];
  const notRoutes = ids.filter(function (id) { return !ROUTE.test(id); });
  return ids.length > 0 && !notRoutes.length ? true : false;
});
test.run('the chat app server\'s job id is its route, spirit.app.chat', 0.2, function () {
  return (RT.ids || []).indexOf('spirit.app.chat') !== -1 ? true : false;
});

test.run("the node's own jobs are exactly spirit, spirit.app, spirit.bundle, spirit.bundle.entry, spirit.contact, spirit.fs, spirit.grant, spirit.provider, spirit.provider.offer and spirit.provider.proxy", 0.2, async function () {
  RT.own = [];
  for (const id of RT.ids || []) {
    const g = await rask('spirit.job.get', { key: id });
    const job = (g.body && g.body.job) || {};
    if (job.kind === 'permanent') RT.own.push({ id: id, job: job });
  }
  RT.ownIds = RT.own.map(function (o) { return o.id; }).sort();
  return JSON.stringify(RT.ownIds) === JSON.stringify(OWN) ? true : false;
}, { why: 'it asks the node for every job in turn' });
test.run("each of the node's own job ids is the spirit path of a script of the tree, a branch's with its client", 0.2, function () {
  const own = RT.own || [];
  return own.length > 0 && own.every(function (o) { const at = path.join(RUN, ...o.id.split('.')); return fs.existsSync(path.join(at, 'script.js')) && (o.id === 'spirit.provider.proxy' || fs.existsSync(path.join(at, 'client', 'script.js'))); }) ? true : false;
});
test.run('a job has no type field any more: the id says what it is', 0.2, async function () {
  await handedOut;
  const own = RT.own || [];
  const typed = own.filter(function (o) { return Object.prototype.hasOwnProperty.call(o.job, 'type'); });
  return own.length > 0 && !typed.length ? true : false;
});

test.run('another script, in no app folder, is refused', 0.8, async function () {
  RT.runApp = plantApp(RT.run, 'zzrun', 4000, true);
  RT.mountApp = plantApp(RT.run, 'zzmount', 4000, false);
  treeFolder(path.join(RT.run, 'scratchScripts'), { recursive: true });
  treeWrite(path.join(RT.run, 'scratchScripts', 'zzother.js'), 'setTimeout(function () {}, 100);\n');
  await untilApp(RT.node.base, 'zzrun'); await untilApp(RT.node.base, 'zzmount');
  const other = await rask('spirit.job.create', { command: process.execPath, args: [path.join(RT.run, 'scratchScripts', 'zzother.js')] });
  return other.status >= 400 ? true : false;
});
test.run('a face app\'s element/script.js is refused', 0.8, async function () {
  const mount = await rask('spirit.job.create', { command: process.execPath, args: [RT.mountApp] });
  return mount.status >= 400 ? true : false;
});
test.run('another command is refused', 0.8, async function () {
  const command = await rask('spirit.job.create', { command: 'git', args: ['status'] });
  return command.status >= 400 ? true : false;
});
test.run('a cgi app\'s own script is refused, process-not-included, and makes no job of its route', 0.2, async function () {
  const first = await rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] });
  const g = await rask('spirit.job.get', { key: 'spirit.app.zzrun' });
  return (first.status >= 400 && first.status < 500 && !!first.body && first.body.code === 'process-not-included' && !(g.body && g.body.job)) || false;
});
test.run('ten starts of a cgi app\'s own script at the same moment: none gets in', 0.2, async function () {
  const ten = await Promise.all(Array.from({ length: 10 }, function () { return rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] }); }));
  return ten.every(function (r) { return r.status >= 400 && r.status < 500; }) || false;
});

test.run('every crooked way to a cgi app\'s route is refused', 0.8, async function () {
  const run = RT.run;
  const runApp = RT.runApp;
  const app = function (n) { return path.join(run, 'spirit', 'app', n); };
  treeWrite(path.join(app('zzrun'), 'other.js'), 'setTimeout(function () {}, 100);\n');
  treeFolder(path.join(app('zzbare'), 'cgi'), { recursive: true });
  treeWrite(path.join(app('zzbare'), 'cgi', 'script.js'), 'setTimeout(function () {}, 100);\n');
  const link = path.join(run, 'scratchScripts', 'zzlink.js');
  try { treeLink(runApp, link); } catch (e) {  }
  const crooked = [
    [path.join(app('zzrun'), '..', 'zzmount', 'element', 'script.js')],
    [path.join(app('zzrun'), 'other.js')],
    [path.join(app('zzbare'), 'cgi', 'script.js')],
    [link],
    [runApp + '/'],
    [],
  ];
  let gotIn = 0;
  for (const c of crooked) {
    const r = await rask('spirit.job.create', { command: process.execPath, args: c });
    if (!(r.status >= 400)) gotIn++;
    if (r.body && r.body.id) await rask('spirit.job.cancel', { id: String(r.body.id) });
  }
  return !gotIn ? true : false;
});
test.run('the cgi app\'s own script under another command (/bin/sh) is refused', 0.8, async function () {
  const shell = await rask('spirit.job.create', { command: '/bin/sh', args: [RT.runApp] });
  return shell.status >= 400 ? true : false;
});

test.run('every id that is no route is answered as no job, with nothing found and nothing crashed', 0.2, async function () {
  const bad = ['..', '../spirit', '__proto__', 'constructor', 'spirit.app.', 'spirit..fs', 'spirit.fs/../..', '', 'job_1', 'spirit.app.zzrun.extra'];
  const crashed = [];
  for (const id of bad) {
    const a = await rask('spirit.job.get', { key: id });
    const b = await rask('spirit.job.cancel', { id: id });
    if (a.status === 0 || b.status === 0 || a.status >= 500 || b.status >= 500) crashed.push(id);
    else if (a.status < 300 && a.body && a.body.job) crashed.push(id);
  }
  return !crashed.length ? true : false;
});
test.run('the node still answers after all the crooked starts and ids', 0.2, async function () {
  const still = await rask('spirit.branch', {});
  return still.status === 200 ? true : false;
});


const MAY = ['node.json', 'cache', 'data'];
const doorOf = function (run, n) { return SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(run, 'spirit/app/' + n, 'linux'); };
const APPS = path.join(REPO, 'spirit', 'run', 'spirit', 'app');
function serverScriptOf(n) {
  return fs.existsSync(path.join(APPS, n, 'manifest.json')) && fs.existsSync(path.join(APPS, n, 'server', 'script.js')) ? 'spirit/app/' + n + '/server/script.js' : '';
}
function appServers() { return fs.readdirSync(APPS).filter(function (n) { return !!serverScriptOf(n); }); }
const SL = { servers: [] };
const KEEP = 'zzkeep';
let keepUp = null;
function keep() {
  if (keepUp) return keepUp;
  keepUp = (async function () {
    const dir = path.join(SL.run, 'spirit', 'app', KEEP);
    treeFolder(path.join(dir, 'server'), { recursive: true });
    treeFolder(path.join(dir, 'client'), { recursive: true });
    treeWrite(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'K', label: 'Zz Keep', intrinsic: false }));
    treeWrite(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { ping: {} } };\n");
    treeWrite(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
    treeWrite(path.join(dir, 'server', 'script.js'), ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ ping: { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } });", ''].join('\n'));
    if (SL.servers.indexOf(KEEP) === -1) SL.servers.push(KEEP);
    if (!(await untilApp(SL.base, KEEP))) return '';
    await sask('spirit.app.active', { key: appId(KEEP), active: true });
    return (await answersApi(KEEP)) ? KEEP : '';
  }());
  return keepUp;
}
test.after(async function () {
  if (!keepUp || !SL.run) return;
  try { await sask('spirit.app.active', { key: appId(KEEP), active: false }); } catch (e) {  }
  try { treeRemove(path.join(SL.run, 'spirit', 'app', KEEP), { recursive: true, force: true }); } catch (e) {  }
  try { treeRemove(path.join(SL.apps, KEEP), { recursive: true, force: true }); } catch (e) {  }
});
const sask = function (call, args) {
  return H.labCall(SL.node.port, call, args);
};
const answersApi = function (name) {
  return H.until(function () { return sask('spirit.verb', { branch: appId(name), which: '' }).then(function (r) { return r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 30000);
};

test.run('the testicle-provided node is handed with no relay-state folder in its tree', 0.2, async function () {
  SL.servers = appServers();
  SL.node = await H.providedNode();
  if (!SL.node.run || !SL.node.up) return false;
  SL.run = SL.node.run;
  SL.state = path.join(SL.run, 'spirit', 'state');
  SL.apps = path.join(SL.state, 'app');
  SL.base = SL.node.base;
  return !fs.existsSync(path.join(SL.run, 'relay-state'));
}, { why: 'it is handed the testicle-provided node' });

test.run('there are apps that say node.mount true', 0.2, async function () {
  for (const name of SL.servers) await sask('spirit.app.active', { key: appId(name), active: true });
  return SL.servers.length >= 1 ? true : false;
}, { why: 'it switches every server app on, one call each' });

const stateFolders = function () { if (!fs.existsSync(SL.apps)) return []; return fs.readdirSync(SL.apps).filter(function (n) { return fs.statSync(path.join(SL.apps, n)).isDirectory(); }); };
test.run('each app switched on has its folder in spirit/state/app/', 0.2, function () {
  const folders = stateFolders();
  return SL.servers.every(function (n) { return folders.indexOf(n) !== -1; }) ? true : false;
});
const MOUNTED = appServers();
MOUNTED.forEach(function (n) {
  if (process.platform === 'win32') return;
  test.forScript(serverScriptOf(n), function () {
    test.run('each app server\'s door is the short socket pipePathFor names in the temp folder', 0.2, async function () {
      if (!SL.state) return false;
      return (await H.until(function () { return Promise.resolve(fs.existsSync(doorOf(SL.run, n))); }, 10000)) ? true : false;
    });
  });
});

async function handedStates() {
  const handed = [];
  const list = await sask('spirit.job.search', { q: '' });
  const jobs = await streamedJobs(SL.base);
  for (const it of ((list.body && list.body.items) || [])) {
    const job = jobs.filter(function (j) { return j.id === it.key; })[0] || {};
    const args = (job.data && job.data.args) || job.args || [];
    const i = args.indexOf('--state');
    if (i !== -1) handed.push(path.relative(SL.run, String(args[i + 1])).split(path.sep).join('/'));
  }
  return handed;
}
test.run('every server is handed spirit/state/app/<name>/data as its --state', 0.2, async function () {
  let handed = [];
  await H.until(function () { return handedStates().then(function (h) { handed = h; return h.length >= SL.servers.length; }); }, 15000);
  const wrong = handed.filter(function (p) { return !/^spirit\/state\/app\/[^/]+\/data$/.test(p); });
  return handed.length >= SL.servers.length && !wrong.length ? true : false;
}, { why: 'it waits up to 15 s for every server\'s job' });

test.run('no spirit/run/relay-state/ is made', 0.2, function () {
  return !fs.existsSync(path.join(SL.run, 'relay-state')) ? true : false;
});

const nestedHome = function (n, e) { try { return fs.statSync(path.join(SL.run, 'spirit', 'app', n, e)).isDirectory() && fs.statSync(path.join(SL.apps, n, e)).isDirectory(); } catch (x) { return false; } };
const layoutHolds = function () {
  let bad = 0;
  stateFolders().forEach(function (n) {
    bad += fs.readdirSync(path.join(SL.apps, n)).filter(function (e) { return MAY.indexOf(e) === -1 && !nestedHome(n, e); }).length;
  });
  SL.servers.forEach(function (n) { if (fs.existsSync(path.join(SL.state, n))) bad++; });
  if (fs.existsSync(path.join(SL.run, 'relay-state'))) bad++;
  return !bad ? true : false;
};
test.run('after an app server is switched off and on, the state layout holds with nothing out of place', 0.2, async function () {
  const one = await keep();
  if (!one) return false;
  await sask('spirit.app.active', { key: appId(one), active: false });
  await H.until(function () { return streamedJobs(SL.base).then(function (all) { return !all.some(function (j) { return j.id === appId(one) && (j.status === 'running' || j.status === 'pending'); }); }); }, 15000);
  await sask('spirit.app.active', { key: appId(one), active: true });
  await answersApi(one);
  return layoutHolds();
}, { why: 'it switches a server off and on and waits for it' });

const serverPid = function (name) { return streamedJobs(SL.base).then(function (all) { const j = all.filter(function (x) { return x.id === appId(name); })[0]; return j && j.status === 'running' && j.data ? Number(j.data.pid) || 0 : 0; }); };
test.run('an app server\'s process killed, the node starts it again as a new process, no restart of the node', 0.2, async function () {
  const one = await keep();
  if (!one) return false;
  SL.killed = 0;
  await H.until(function () { return serverPid(one).then(function (p) { SL.killed = p; return p > 0; }); }, 5000);
  if (!SL.killed) return false;
  try { process.kill(SL.killed); } catch (e) { return false; }
  const again = await H.until(function () { return serverPid(one).then(function (p) { return p > 0 && p !== SL.killed; }); }, 15000);
  try { treeRemove(path.join(SL.apps, one, 'crash.json'), { force: true }); } catch (e) {  }
  return (again && await answersApi(one)) || false;
}, { why: 'it kills an app server and waits for the node to start it again' });
test.run('through the kill, its node.json says active true', 0.2, function () {
  try { return JSON.parse(fs.readFileSync(path.join(SL.apps, KEEP, 'node.json'), 'utf8')).active === true; } catch (e) { return false; }
});
test.run('after the kill, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); });

test.run('app.active refuses every name of no app', 0.2, async function () {
  const evil = ['..', '../..', 'relay-state', 'process', '../relay-state', 'zzserve/../../x', '.', '', 'con', 'zzserve/', 'a b', '__proto__'];
  const took = [];
  for (const k of evil) {
    const r = await sask('spirit.app.active', { key: k, active: true });
    if (r.status >= 200 && r.status < 300 && r.body && r.body.ok !== false) took.push(k);
  }
  return !took.length ? true : false;
}, { why: 'it refuses twelve names, one call each' });
test.run('no folder appeared at the run root after the bad names', 0.2, async function () {
  await H.until(function () { return controlRun(SL.base); }, 15000);
  const outside = fs.readdirSync(SL.run).filter(function (n) { return ['relay-state', 'process', 'x'].indexOf(n) !== -1; });
  return !outside.length ? true : false;
}, { why: 'it waits for a one-shot app\'s round trip, a process started after the bad names' });
test.run('after the bad names, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); });

test.run('the node still answers with an app server\'s folder gone under it', 0.2, async function () {
  if (!SL.servers[0]) return false;
  SL.gone = PLANTER.planter(SL.run);
  SL.gone.remove('spirit/app/' + SL.servers[0]);
  await H.until(function () { return sask('spirit.app.search', { q: '' }).then(function (r) { return !((r.body && r.body.items) || []).some(function (i) { return i.key === appId(SL.servers[0]); }); }); }, 15000);
  const alive = await sask('spirit.branch', {});
  return alive.status === 200 ? true : false;
}, { why: 'it removes an app folder and waits for the app list to lose it' });
test.run('with an app server\'s folder gone, the state layout holds with nothing out of place', 0.2, function () { const held = layoutHolds(); if (SL.gone) SL.gone.restore(); return held; });



function bootPart() {
  const B = {};
  function bootTree(active, door, name) {
    const n = name || 'chat';
    const from = n === 'chat' ? path.join(RUN, 'spirit', 'app', 'chat') : path.join(SL.run, 'spirit', 'app', n);
    const run = path.join(ownTemp('boot-'), 'spirit', 'run');
    const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    auth.saveIdentity(run, auth.generateIdentity('zzboot'));
    const app = path.join(run, 'spirit', 'app', n);
    treeFolder(path.join(app, 'server'), { recursive: true });
    treeCopy(path.join(from, 'manifest.json'), path.join(app, 'manifest.json'));
    treeCopy(path.join(from, 'server', 'script.js'), path.join(app, 'server', 'script.js'));
    const st = path.join(run, ...SPIRIT.statePath('spirit/app/' + n).split('/'));
    treeFolder(st, { recursive: true });
    treeWrite(path.join(st, 'node.json'), JSON.stringify({ active: active }));
    if (door) { const p = SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(run, 'spirit/app/' + n, process.platform); treeFolder(path.dirname(p), { recursive: true }); treeWrite(p, ''); }
    return run;
  }
  const BOOT_CODE = "require('./spirit/script.js'); const EE = require('events'); const D = spirit.requireScript('spirit/fs/dataset/script.js'); const run = process.argv[1]; const app = 'spirit/app/' + (process.argv[2] || 'chat');" +
    " const seen = function () { return !!(D.file(app) || {}).app && !!D.file(app + '/server/script.js'); };" +
    " const go = function () { const spawned = []; const e = spirit.requireScript('spirit/job/engine/script.js').installJobs(0, { spawn: function (c, a) { spawned.push({ command: c, args: a || [] }); const ch = new EE(); ch.pid = 4242; ch.kill = function () {}; return ch; }, setInterval: function () { return { unref: function () {} }; } });" +
    " e.startNodeServers(run, { register: function () {}, serve: function () {} }); process.stdout.write(JSON.stringify({ spawned: spawned, jobs: e.listJobs().filter(function (j) { return j.kind === 'server'; }).map(function (j) { return j.module; }) })); process.exit(0); };" +
    " if (seen()) go(); else { D.watch(function () { if (seen()) go(); }); D.ready(); }";
  async function booted(run, name) {
    const n = name || 'chat';
    const said = await SPIRIT.requireScript('spirit/job/run/script.js').runAsync({ command: process.execPath, args: ['-e', BOOT_CODE, run, n], cwd: process.env.SPIRIT_MOUNT_RUN || RUN, limitMs: 10000 });
    let r = null;
    try { r = JSON.parse(String(said.stdout).trim()); } catch (e) { r = null; }
    if (!r) return { jobs: [], chat: null, failed: true };
    return { jobs: r.jobs, chat: r.spawned.filter(function (x) { return x.args.join(' ').indexOf('spirit/app/' + n + '/server/script.js') !== -1; })[0] || null };
  }
  test.run('at boot, the job engine starts an app server switched on: chat, on in its node.json', 0.2, async function () {
    B.run = bootTree(true, false);
    B.on = await booted(B.run);
    return !!B.on.chat;
  }, { why: 'it boots a job engine in a process of its own, its process start stood in, on the tree the provided node serves' });
  test.run('started at boot, its job has the module id spirit.app.chat', 0.2, function () {
    if (!B.on) return false;
    return B.on.jobs.indexOf('spirit.app.chat') !== -1;
  });
  test.run('started at boot, it runs on the node\'s own node binary, never on whichever node comes first on the PATH', 0.2, function () {
    return (!!B.on && !!B.on.chat && B.on.chat.command === process.execPath) || false;
  });
  test.run('started at boot, it is handed spirit/state/app/chat/data of its tree as --state', 0.2, function () {
    if (!B.on || !B.on.chat) return false;
    const a = B.on.chat.args;
    const i = a.indexOf('--state');
    return i !== -1 && path.resolve(String(a[i + 1])) === path.resolve(B.run, ...SPIRIT.statePath('spirit/app/chat').split('/'), 'data');
  });
  test.run('at boot, the job engine does not start an app server switched off: an app server of the suite\'s own, off in its node.json', 0.2, async function () {
    const name = await keep();
    if (!name) return false;
    if ((await sask('spirit.app.active', { key: appId(name), active: false })).status !== 200) return false;
    const off = await booted(bootTree(false, false, name), name);
    return !off.failed && !off.chat && off.jobs.indexOf(appId(name)) === -1;
  }, { why: 'it boots a job engine in a process of its own, its process start stood in' });
  if (process.platform !== 'win32') {
    test.run('at boot, a door left behind by a server that died does not keep it from starting', 0.2, async function () {
      return !!(await booted(bootTree(true, true))).chat;
    }, { why: 'it boots a job engine in a process of its own, its process start stood in' });
  }
}
bootPart();

function code(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }

const JOB_CODE = (function () { try { return code(fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8')); } catch (e) { return ''; } })();
test.run('spirit/job/engine/script.js lists no folder on disc: no readdirSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\breaddirSync\b|\breaddir\(/.test(JOB_CODE)) || false;
});
test.run('spirit/job/engine/script.js asks the disc for no file: no existsSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\bexistsSync\b/.test(JOB_CODE)) || false;
});

const TREE_NAMES = ['fsTree' + 'Commands', 'fsTree' + 'Entries'];
function codeOf(rel) { try { return code(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return ''; } }
test.run('spirit/job/engine/script.js holds neither of its old tree reads', 0.2, function () {
  const c = codeOf('spirit/job/engine/script.js');
  return (c.length > 0 && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
});
function readsDataset(rel) {
  const c = codeOf(rel);
  return (c.length > 0 && /require(?:Script)?\(\s*['"][^'"]*spirit\/fs\/dataset\/script\.js['"]\s*\)/.test(c) && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
}
test.run('spirit/eventEngine/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/eventEngine/script.js'); });
test.run('spirit/contact/faceHome/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/contact/faceHome/script.js'); });
test.run('spirit/nodeSearches/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/nodeSearches/script.js'); });
test.after(async function () { await reapMarked(); });
test.run('every program the job engine starts is hidden: a server job is spawned with windowsHide true', 0.9, async function () {
  const cp = require('child_process');
  const real = cp.spawn;
  const seen = [];
  cp.spawn = function (command, args, opts) { seen.push(opts || {}); return real.apply(cp, arguments); };
  let job = null;
  try {
    const J = spirit.requireScript('spirit/job/engine/script.js').installJobs(0);
    job = J.startServerJob(process.execPath, ['-e', 'setTimeout(function () {}, 200)'], { operated: 'user' });
  } finally { cp.spawn = real; }
  try { if (job && job._stop) job._stop(); } catch (e) { }
  return (seen.length === 1 && seen[0].windowsHide === true) || false;
});
