'use strict';


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const { spawn, execSync, spawnSync } = require('child_process');
const RUN = spirit.runRoot;
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
test.run('spirit/job/engine/script.js exposes an object holding installJobs, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/job/engine/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['installJobs'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/job/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/job'), { recursive: true, force: true }); } catch (e) {  } });
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { sleep, until } = H;
const PLANTER = SPIRIT.requireScript('spirit/testicle/planter/script.js');
if (process.env.SPIRIT_MOUNT_RUN) PLANTER.during(path.resolve(process.env.SPIRIT_MOUNT_RUN), test, { leave: ['spirit/state'] });
const appId = function (name) { return SPIRIT.dottedPath('spirit/app/' + name); };
function untilApp(base, name) {
  const id = appId(name);
  return until(function () {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.search', args: { q: '' } }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && Array.isArray(b.items) && b.items.some(function (i) { return i.key === id; })); }, function () { return false; });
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
function asSent(verb, args) { const a = Object.assign({}, args || {}); if (verb === 'spirit.job.create' && Array.isArray(a.args)) a.args = JSON.stringify(a.args); return a; }
const call = async function (args) {
  const a = Object.assign({}, args);
  if (Array.isArray(a.args)) a.args = JSON.stringify(a.args);
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.job.create', args: a }) });
  const text = await r.text();
  let body = null; try { body = JSON.parse(text); } catch (e) { body = null; }
  return { status: r.status, code: body && body.code, text: text };
};
const script = function (m) { return 'require("fs").writeFileSync(' + JSON.stringify(m) + ',"ran");'; };
const plant = function (rel, m) { const f = path.join(J.run, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, script(m)); return f; };
const mark = function (n) { return path.join(J.marks, n); };
const refusedCase = async function (name, m, args) {
  const a = await call(args);
  return { refused: a.status >= 400 && a.status < 500 && typeof a.code === 'string' && !!a.code, mark: m, at: Date.now() };
};
const RC = {};
const refused = function (k) { return RC[k] ? (RC[k].refused ? true : false) : false; };
const CONTROL = { at: 0, done: null };
const controlRun = function (base) {
  return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zzshot.ping.get', args: {} }) })
    .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.shot === true); }, function () { return false; });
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
  const ok = await until(function () { return Promise.resolve(ticksOf(got.text, 'spirit.app.zzserve') >= n); }, 15000);
  got.stop();
  return ok ? got : null;
};

const PLANTED = {
  'zzserve/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz Serve', intrinsic: false }),
  'zzserve/server/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } });", ''].join('\n'),
  'zzserve/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zzserve/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zzserve', function () { return {}; }); }());", ''].join('\n'),
  'zzshot/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz Shot', intrinsic: false }),
  'zzshot/cgi/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { shot: true }, handler: function () { return { shot: true }; } } });", ''].join('\n'),
  'zzshot/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zzshot/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zzshot', function () { return {}; }); }());", ''].join('\n'),
  'zzlong/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz Long', intrinsic: false }),
  'zzlong/cgi/script.js': ["'use strict';", "require('../../../script.js');", "const app = spirit.requireScript('spirit/server/app/script.js');", "app.serve({ run: { request: {}, reply: { started: true }, handler: function () { setTimeout(function () { app.leave(0); }, 6000); return { started: true }; } } });", ''].join('\n'),
  'zzlong/script.js': ["'use strict';", "module.exports = { verbs: { run: {} } };", ''].join('\n'),
  'zzlong/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zzlong', function () { return {}; }); }());", ''].join('\n'),
  'zznewsrv/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz New Server', intrinsic: false, remote: false }),
  'zznewsrv/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zznewsrv/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zznewsrv', function () { return {}; }); }());", ''].join('\n'),
  'zznewsrv/server/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { newServer: true }, handler: function () { return { newServer: true }; } } });", ''].join('\n'),
  'zznewcgi/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz New Cgi', intrinsic: false }),
  'zznewcgi/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zznewcgi/client/script.js': ["'use strict';", 'module.exports = {};', ''].join('\n'),
  'zznewcgi/cgi/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { newCgi: true }, handler: function () { return { newCgi: true }; } } });", ''].join('\n'),
};
function plantApps(run) {
  Object.keys(PLANTED).forEach(function (rel) { const p = path.join(run, 'spirit', 'app', rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, PLANTED[rel]); });
}
test.run('the provided node comes up with its planted server and cgi apps switched on', 0.2, async function () {
  J.marks = ownTemp('spirit-jobs-marks-');
  J.node = await H.providedNode({ servers: ['spirit.app.zzserve', 'spirit.app.zzshot', 'spirit.app.zzlong', 'spirit.app.zznewsrv', 'spirit.app.zznewcgi'], before: plantApps });
  if (!J.node.up) return false;
  J.run = J.node.run;
  return true;
}, test.limit.slow, { why: 'it plants into the provided node, restarts it and turns its planted servers on' });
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
  if (!J.node || !J.node.up) return false;
  const heard = listenTicks();
  await until(function () { return Promise.resolve(ticksOf(heard.text, 'spirit.app.zzserve') >= 3); }, 4500);
  heard.stop();
  return (ticksOf(heard.text, 'spirit.app.zzserve') >= 3 && ticksOf(heard.text, 'spirit.app.zznobody') === 0) || false;
}, test.limit.slow, { why: 'the stream is read until three ticks came, at most four and a half seconds' });
const tickIds = function (text) { return (text.match(/\{[^{}]*\}/g) || []).map(function (m) { let o = null; try { o = JSON.parse(m); } catch (e) { return ''; } return o && o.alive === true && Object.keys(o).length === 2 ? String(o.id) : ''; }).filter(Boolean); };
const exitedIn = function (text) {
  const ids = tickIds(text);
  const beats = []; let cur = [];
  ids.forEach(function (id) { if (id === 'spirit.app.zzserve') { beats.push(cur.concat([id])); cur = []; } else cur.push(id); });
  const seen = beats.some(function (b) { return b.indexOf('spirit.app.zzlong') !== -1; });
  const last = beats[beats.length - 1] || [];
  return seen && beats.length > 1 && last.indexOf('spirit.app.zzlong') === -1 && cur.indexOf('spirit.app.zzlong') === -1;
};
const endedIn = function (text) { return /"id":"spirit\.app\.zzlong"[^\n]*"state":"end"|"state":"end"[^\n]*"id":"spirit\.app\.zzlong"/.test(text); };
const controlTicks = function (got, n) { return until(function () { return Promise.resolve(ticksOf(got.text, 'spirit.app.zzserve') >= n); }, 10000); };
test.run('a one-shot app that is running ticks while its process lives, and the node stops its ticks within three seconds of its process ending, though its row stays', 0.9, async function () {
  if (!J.node || !J.node.up) return false;
  const first = listenTicks();
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zzlong.run', args: {} }) });
  if (r.status !== 200) { first.stop(); return false; }
  await until(function () { return Promise.resolve(ticksOf(first.text, 'spirit.app.zzlong') >= 2); }, 6000);
  const while_ = ticksOf(first.text, 'spirit.app.zzlong');
  const gone = await until(function () { return Promise.resolve(exitedIn(first.text)); }, 12000);
  first.stop();
  const after = listenTicks();
  await controlTicks(after, 3);
  after.stop();
  return (while_ >= 2 && gone && ticksOf(after.text, 'spirit.app.zzserve') >= 3 && ticksOf(after.text, 'spirit.app.zzlong') === 0) || false;
}, test.limit.slow, { why: 'it starts a one-shot app that lives six seconds, reads its ticks while it lives, and after its exit while the planted server ticks three times' });
test.run('a one-shot app that runs again within two seconds of its process ending never has its row say end between the two runs', 0.9, async function () {
  if (!J.node || !J.node.up) return false;
  const start = function () { return fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zzlong.run', args: {} }) }); };
  await until(function () { return streamedJobs(J.node.base).then(function (all) { const j = all.filter(function (x) { return x.id === 'spirit.app.zzlong'; })[0]; return !j || !!(j.app && j.app.job && j.app.job.state === 'end'); }); }, 15000);
  const heard = listenTicks();
  const a = await start();
  if (a.status !== 200) { heard.stop(); return false; }
  if (!(await until(function () { return Promise.resolve(exitedIn(heard.text)); }, 12000))) { heard.stop(); return false; }
  const from = heard.text.length;
  const b = await start();
  if (b.status !== 200) { heard.stop(); return false; }
  const after = { get text() { return heard.text.slice(from); } };
  await until(function () { return Promise.resolve(ticksOf(after.text, 'spirit.app.zzlong') >= 2); }, 6000);
  heard.stop();
  return (ticksOf(after.text, 'spirit.app.zzlong') >= 2 && !endedIn(after.text)) || false;
}, test.limit.slow, { why: 'it runs a six second app, runs it again as soon as its process exits, and reads its row until the second run ticked twice, past the two seconds the end waits' });
test.after(function () {
  try { if (J.marks) fs.rmSync(J.marks, { recursive: true, force: true }); } catch (e) {  }
});

test.run('/bin/sh with a command line is refused with a code', 0.8, async function () {
  RC.sh = await refusedCase('/bin/sh with a command line', mark('sh'), { command: '/bin/sh', args: ['-c', 'echo pwned > ' + mark('sh')] });
  return refused('sh');
}, test.limit.slow, { why: 'it asks the node' });
test.run('sh, found on the path, is refused with a code', 0.8, async function () {
  RC.sh2 = await refusedCase('sh, found on the path', mark('sh2'), { command: 'sh', args: ['-c', 'echo pwned > ' + mark('sh2')] });
  return refused('sh2');
}, test.limit.slow, { why: 'it asks the node' });
test.run('this node\'s own executable given code to run with -e is refused with a code', 0.8, async function () {
  RC.dashE = await refusedCase('this node\'s own executable given code to run (-e)', mark('dashE'), { command: process.execPath, args: ['-e', script(mark('dashE'))] });
  return refused('dashE');
}, test.limit.slow, { why: 'it asks the node' });

test.run('a script outside spirit/app is refused with a code', 0.8, async function () {
  const outside = path.join(J.marks, 'outside.js');
  fs.writeFileSync(outside, script(mark('outside')));
  RC.outside = await refusedCase('a script outside spirit/app', mark('outside'), { command: process.execPath, args: [outside] });
  return refused('outside');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a path climbing out of spirit/app is refused with a code', 0.8, async function () {
  plant('zz-climbed.js', mark('climbed'));
  RC.climbed = await refusedCase('a path climbing out of spirit/app', mark('climbed'), { command: process.execPath, args: ['spirit/app/zzserve/../../../zz-climbed.js'] });
  return refused('climbed');
}, test.limit.slow, { why: 'it asks the node' });

const plantRunApp = function (m) {
  plant('spirit/app/zzrun/cgi/script.js', m);
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzrun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'zz', intrinsic: false }));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzrun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.mkdirSync(path.join(J.run, 'spirit/app/zzrun/client'), { recursive: true });
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzrun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  return 'spirit/app/zzrun/cgi/script.js';
};
const notIncluded = async function (k, m, args) {
  const a = await call(args);
  RC[k] = { refused: a.status >= 400 && a.status < 500 && a.code === 'process-not-included', mark: m, at: Date.now() };
  return refused(k);
};
test.run('a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  const own = plantRunApp(mark('run'));
  await untilApp(J.node.base, 'zzrun');
  return notIncluded('run', mark('run'), { command: process.execPath, args: [own] });
}, test.limit.slow, { why: 'it waits for the app list' });
test.run('plain node with a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  const own = plantRunApp(mark('runPlain'));
  return notIncluded('runPlain', mark('runPlain'), { command: 'node', args: [own] });
}, test.limit.slow, { why: 'it asks the node' });
test.run('a new cgi app switched on at boot answers its call from its cgi/script.js', 0.2, async function () {
  const answered = await until(function () {
    return fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewcgi.ping.get', args: {} }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.newCgi === true); }, function () { return false; });
  }, 15000);
  return answered || false;
}, test.limit.slow, { why: 'it waits up to 15 s for the new cgi app to answer' });
test.run('a folder with run/script.js, script.js and client/script.js, and no cgi, server or element, is no app any more', 0.8, async function () {
  plant('spirit/app/zznewrun/run/script.js', mark('newRun'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.mkdirSync(path.join(J.run, 'spirit/app/zznewrun/client'), { recursive: true });
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Run', intrinsic: false }));
  plant('spirit/app/zzcontrol/element/script.js', mark('control'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzcontrol/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz Control', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zzcontrol'))) return false;
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.search', args: { q: '' } }) });
  let b = null; try { b = await r.json(); } catch (e) { b = null; }
  RC.runListed = !!(b && Array.isArray(b.items) && b.items.some(function (it) { return it.key === appId('zznewrun'); }));
  RC.controlSeen = true;
  return (!!b && Array.isArray(b.items) && !RC.runListed) || false;
}, test.limit.slow, { why: 'it plants two folders and waits for the app list to take the control' });
test.run('a new run/script.js is refused as a start with a code', 0.8, async function () {
  if (!RC.controlSeen) return false;
  RC.newRun = await refusedCase('a new run/script.js', mark('newRun'), { command: process.execPath, args: ['spirit/app/zznewrun/run/script.js'] });
  return refused('newRun');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a new app with a face and no run/script.js has nothing to start: its element/script.js is refused with a code', 0.8, async function () {
  plant('spirit/app/zznewface/element/script.js', mark('newFace'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewface/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Face', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zznewface'))) return false;
  RC.newFace = await refusedCase('a new app\'s element/script.js', mark('newFace'), { command: process.execPath, args: ['spirit/app/zznewface/element/script.js'] });
  return refused('newFace');
}, test.limit.slow, { why: 'it plants a new app and waits for the app list' });
test.run('a new app server switched on at boot answers its call from its server/script.js', 0.2, async function () {
  const answered = await until(function () {
    return fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewsrv.ping.get', args: {} }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.newServer === true); }, function () { return false; });
  }, 15000);
  return answered || false;
}, test.limit.slow, { why: 'it waits up to 15 s for the new server to answer' });
test.run('a new app server whose manifest says remote false refuses remote, no-remote-support', 0.2, async function () {
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewsrv.remote', args: {} }) });
  let b = null; try { b = await r.json(); } catch (e) { b = null; }
  return (r.status >= 400 && !!b && JSON.stringify(b).indexOf('no-remote-support') !== -1) || false;
}, test.limit.quick);
test.run('a second script in a cgi app\'s folder is refused with a code', 0.8, async function () {
  const helper = plant('spirit/app/zzrun/zzhelper.js', mark('helper'));
  RC.helper = await refusedCase("a second script in a cgi app's folder", mark('helper'), { command: process.execPath, args: [helper] });
  return refused('helper');
}, test.limit.slow, { why: 'it asks the node' });
const ownRunApp = function () { return plantRunApp(mark('runAgain')); };
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = path.join(J.marks, 'elsewhere', 'spirit', 'appServer.js');
  fs.mkdirSync(path.dirname(fake), { recursive: true });
  fs.writeFileSync(fake, script(mark('fakeOutside')));
  RC.fakeOutside = await refusedCase('a spirit/server/app/script.js outside this node\'s tree', mark('fakeOutside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeOutside');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = plant('spirit/app/zzrun/spirit/server/app/script.js', mark('fakeInside'));
  RC.fakeInside = await refusedCase('a spirit/server/app/script.js planted inside an app folder', mark('fakeInside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeInside');
}, test.limit.slow, { why: 'it asks the node' });
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, is refused, process-not-included', 0.8, async function () {
  const app = ownRunApp();
  const own = path.join(J.run, 'spirit', 'server', 'script.js');
  return notIncluded('ownServer', mark('runAgain'), { command: process.execPath, args: [own, '--app', app] });
}, test.limit.slow, { why: 'it asks the node' });
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('ownServer'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = path.join(J.marks, 'elsewhere2', 'spirit', 'server', 'script.js');
  fs.mkdirSync(path.dirname(fake), { recursive: true }); fs.writeFileSync(fake, script(mark('fakeServerOut')));
  RC.fakeServerOut = await refusedCase('a spirit/server/script.js outside this node\'s tree', mark('fakeServerOut'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerOut');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = plant('spirit/app/zzrun/spirit/server/script.js', mark('fakeServerIn'));
  RC.fakeServerIn = await refusedCase('a spirit/server/script.js planted inside an app folder', mark('fakeServerIn'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerIn');
}, test.limit.slow, { why: 'it asks the node' });
test.run('/bin/sh with a command line never ran', 0.8, function () { return neverRan('sh'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('sh, found on the path, never ran', 0.8, function () { return neverRan('sh2'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('this node\'s own executable given code to run with -e never ran', 0.8, function () { return neverRan('dashE'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a script outside spirit/app never ran', 0.8, function () { return neverRan('outside'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a path climbing out of spirit/app never ran', 0.8, function () { return neverRan('climbed'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('run'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('plain node with a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('runPlain'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a new run/script.js never ran', 0.8, function () { return neverRan('newRun'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a new app\'s element/script.js never ran', 0.8, function () { return neverRan('newFace'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a second script in a cgi app\'s folder never ran', 0.8, function () { return neverRan('helper'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeOutside'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeInside'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerOut'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerIn'); }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the ask' });

const door = async function (verb, args) {
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: asSent(verb, args) }) });
  const text = await r.text();
  let body = null; try { body = JSON.parse(text); } catch (e) { body = null; }
  return { status: r.status, body: body, text: text };
};
const setDebug = async function (on) { const a = await door('spirit.debug', { debug: { on: on } }); return !!(a.body && a.body.debug === on); };
const cgiApp = function (name, top) {
  const dir = path.join(J.run, 'spirit', 'app', name);
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", top,
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { return { started: true }; } } }, {});", ''].join('\n'));
};
const streamedJobs = function (base) { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobsOf(base); };
const jobOf = async function (id) { const all = await streamedJobs(J.node.base); const one = all.filter(function (j) { return j.id === id; })[0]; if (one) return one; const a = await door('spirit.job.get', { key: id }); return (a.body && (a.body.job || a.body)) || null; };
const logText = function (job) { return JSON.stringify((job && job.log) || []); };
const runOf = async function (name, waitFor) {
  await untilApp(J.node.base, name);
  await door('spirit.app.active', { key: appId(name), active: true });
  await until(function () { return jobOf(appId(name)).then(function (j) { return !!j && !!j.id; }); }, 8000);
  const a = await door(appId(name) + '.run', {});
  let job = null;
  await until(function () { return jobOf(appId(name)).then(function (j) { job = j; return !!j && (!waitFor || logText(j).indexOf(waitFor) !== -1); }); }, 15000);
  return { answer: a, job: job, said: logText(job) };
};
const PUBLISH = 'const u = process.env.SPIRIT_CALLBACK_URL, id = process.env.SPIRIT_JOB_ID;'
  + 'fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.publish", args: { id: id, logMessage: "zzPublishedLine" } }) });';
const WRITES = 'console.log("zzOutLine"); console.error("zzErrLine"); process.stdout.write("zzRawOut\\n"); process.stderr.write("zzRawErr\\n");' + PUBLISH;

test.run('the node\'s DEBUG is switched off', 0.2, async function () {
  cgiApp('zznoisy', WRITES);
  cgiApp('zzloud', WRITES);
  cgiApp('zzcrash', 'console.log("zzBeforeCrash"); throw new Error("zzCrashLine");');
  cgiApp('zzflood', 'const line = "zzflood".repeat(1000) + "\\n"; for (let n = 0; n < 3000; n++) process.stdout.write(line);');
  return (await setDebug(false)) ? true : false;
}, test.limit.quick);
test.run('a cgi app\'s run that writes to its console starts, its run answering started', 0.2, async function () {
  J.r1 = await runOf('zznoisy', 'zzPublishedLine');
  return (J.r1.answer.status === 200 && !!J.r1.answer.body && J.r1.answer.body.started === true) || false;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its log' });
const noisyLog = function () { return !!J.r1 && !!J.r1.job; };
test.run('with DEBUG off, zzOutLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzOutLine') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzErrLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzErrLine') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzRawOut is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawOut') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzRawErr is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawErr') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, the node\'s own line stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('job created') !== -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, a line the process published stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzPublishedLine') !== -1 ? true : false; }, test.limit.quick);
test.run('a cgi app\'s run that crashes as it starts is called', 0.2, async function () {
  J.r2 = await runOf('zzcrash', '');
  await until(function () { return jobOf(appId('zzcrash')).then(function (j) { return !!j && !!j.data && typeof j.data.exitCode === 'number'; }); }, 5000);
  J.r2.job = await jobOf(appId('zzcrash'));
  J.r2.said = logText(J.r2.job);
  return !!J.r2.job;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its job to end' });
test.run('a crashed process is no exception: its console is not in the log either', 0.2, function () {
  if (!J.r2 || !J.r2.job) return false;
  return J.r2.said.indexOf('zzCrashLine') === -1 && J.r2.said.indexOf('zzBeforeCrash') === -1 ? true : false;
}, test.limit.quick);
test.run('the call of a run that crashed before it answered is refused, never answered started', 0.2, function () {
  if (!J.r2) return false;
  return (J.r2.answer.status >= 400 && !(J.r2.answer.body && J.r2.answer.body.started === true)) || false;
}, test.limit.quick);
test.run('the crashed run\'s job says its non-zero exit code', 0.2, function () {
  const j = J.r2 && J.r2.job;
  return !!j && !!j.data && typeof j.data.exitCode === 'number' && j.data.exitCode !== 0 ? true : false;
}, test.limit.quick);
test.run('the engine writes the length of an ended job with spirit.formatTime and keeps no formatter of its own', 0.2, function () {
  const code = fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8');
  return (/\bformatTime\(/.test(code) && !/\bformatDuration\b/.test(code)) || false;
}, test.limit.quick);
test.run('a cgi app\'s run that floods its console with 3 MB as it starts still answers started: it does not hang', 0.2, async function () {
  J.r3 = await runOf('zzflood', '');
  return (J.r3.answer.status === 200 && !!J.r3.answer.body && J.r3.answer.body.started === true) || false;
}, test.limit.slow, { why: 'it switches a cgi app on and runs it' });

test.run('the node\'s DEBUG is switched on', 0.2, async function () {
  return (await setDebug(true)) ? true : false;
}, test.limit.quick);
test.run('a console-writing cgi app\'s run starts with DEBUG on', 0.2, async function () {
  J.r4 = await runOf('zzloud', 'zzPublishedLine');
  return (!!J.r4.job && J.r4.answer.status === 200) || false;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its log' });
test.run('with DEBUG on, zzOutLine is in the job\'s log', 0.2, function () {
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzOutLine') !== -1 ? true : false;
}, test.limit.quick);
test.run('with DEBUG on, zzErrLine is in the job\'s log', 0.2, function () {
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzErrLine') !== -1 ? true : false;
}, test.limit.quick);

const branches = async function () { const t = await door('spirit.branch', {}); return t.status === 200 && t.body && Array.isArray(t.body.branches) ? t.body.branches : []; };
test.run('the cgi app\'s script.js names its verbs', 0.2, function () {
  J.iconVerbs = [];
  try { J.iconVerbs = Object.keys(require(path.join(J.run, 'spirit', 'app', 'zzshot', 'script.js')).verbs || {}); } catch (e) { J.iconVerbs = []; }
  return J.iconVerbs.length >= 1 ? true : false;
}, test.limit.quick);
test.run('the cgi app, on in its node.json at boot, is named in the node\'s api list with no app.active asked', 0.2, async function () {
  return (await branches()).indexOf(appId('zzshot')) !== -1 ? true : false;
}, test.limit.quick);
test.run('the planted server, a permanent one, is named in the node\'s api list beside the cgi app', 0.2, async function () {
  return (await branches()).indexOf(appId('zzserve')) !== -1 ? true : false;
}, test.limit.quick);

test.run('the cgi app is switched off', 0.2, async function () {
  return (await door('spirit.app.active', { key: appId('zzshot'), active: false })).status === 200 ? true : false;
}, test.limit.quick);
test.run('switched off, a call to the cgi app answers app-not-served', 0.2, async function () {
  let offCall = { text: '' };
  if (J.iconVerbs && J.iconVerbs.length) await until(function () { return door(appId('zzshot') + '.' + J.iconVerbs[0], {}).then(function (a) { offCall = a; return /app-not-served/.test(a.text); }); }, 5000);
  return /app-not-served/.test(offCall.text) ? true : false;
}, test.limit.slow, { why: 'it waits up to 5 s for the switch-off to land' });
test.run('switched off, the cgi app is not named in the node\'s api list', 0.2, async function () {
  return (await branches()).indexOf(appId('zzshot')) === -1 ? true : false;
}, test.limit.quick);
test.run('the cgi app is switched on again', 0.2, async function () {
  return (await door('spirit.app.active', { key: appId('zzshot'), active: true })).status === 200 ? true : false;
}, test.limit.quick);
test.run('switched on again, the cgi app is named in the list again, no restart of the node', 0.2, async function () {
  return (await until(function () { return branches().then(function (b) { return b.indexOf(appId('zzshot')) !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);


const notOneShot = async function (name, files) {
  const dir = path.join(J.run, 'spirit', 'app', name);
  fs.mkdirSync(dir, { recursive: true });
  plant('spirit/app/' + name + '/cgi/script.js', mark(name));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  if (files.script) fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { zz: {} } };\n");
  if (files.client) { fs.mkdirSync(path.join(dir, 'client'), { recursive: true }); fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n"); }
  if (files.script && files.client) await untilApp(J.node.base, name);
  else {
    fs.writeFileSync(path.join(J.run, 'spirit', 'app', 'zzctl' + name, 'element', 'script.js'), "'use strict';\n");
    fs.writeFileSync(path.join(J.run, 'spirit', 'app', 'zzctl' + name, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'zzctl' + name, intrinsic: false }));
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
  startNotOneShot();
  NO.noData = await NO_RUNS.noData;
  return notServed('noData');
}, test.limit.slow, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside script.js and no client/script.js never ran', 0.8, function () { return scriptNeverRan('noData'); }, test.limit.quick);
test.run('a cgi/script.js with client/script.js and no script.js is not served', 0.2, async function () {
  startNotOneShot();
  NO.noApi = await NO_RUNS.noApi;
  return notServed('noApi');
}, test.limit.slow, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside client/script.js and no script.js never ran', 0.8, function () { return scriptNeverRan('noApi'); }, test.limit.quick);
test.run('a cgi app never switched on is not served', 0.2, async function () {
  startNotOneShot();
  NO.off = await NO_RUNS.off;
  return notServed('off');
}, test.limit.slow, { why: 'it plants an app and waits 3 s for the node' });
test.run('the cgi/script.js of a cgi app never switched on never ran', 0.8, function () { return scriptNeverRan('off'); }, test.limit.quick);


const ROUTE = /^spirit(\.[A-Za-z][A-Za-z0-9]*)*$/;
const OWN = ['spirit', 'spirit.app', 'spirit.bundle', 'spirit.bundle.entry', 'spirit.contact', 'spirit.fs', 'spirit.grant', 'spirit.provider', 'spirit.provider.offer', 'spirit.provider.proxy'];
function plantApp(run, name, ms, cgi) {
  const dir = path.join(run, 'spirit', 'app', name);
  const own = path.join(dir, cgi ? 'cgi' : 'element', 'script.js');
  fs.mkdirSync(path.dirname(own), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(own, 'setTimeout(function () {}, ' + ms + ');\n');
  return own;
}
const RT = {};
const rask = function (call, args) {
  return fetch(RT.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: asSent(call, args) }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
};

test.run('the provided node, restarted, comes up for the job routes', 0.2, async function () {
  RT.node = await H.providedNode({ before: plantApps });
  if (!RT.node.up) return false;
  RT.run = RT.node.run;
  return true;
}, test.limit.slow, { why: 'it restarts the provided node' });
test.run('the planted app server is switched on', 0.2, async function () {
  const on = await rask('spirit.app.active', { key: appId('zzserve'), active: true });
  await H.until(function () { return rask('spirit.job.search', { q: '' }).then(function (l) { return ((l.body && l.body.items) || []).some(function (i) { return String(i.key).indexOf('zzserve') !== -1; }); }); }, 15000);
  return on.status === 200 ? true : false;
}, test.limit.slow, { why: 'it switches a server on and waits for its job' });
test.run('the node lists five or more jobs', 0.2, async function () {
  const list = await rask('spirit.job.search', { q: '' });
  RT.ids = ((list.body && list.body.items) || []).map(function (i) { return String(i.key); });
  return RT.ids.length >= 5 ? true : false;
}, test.limit.quick);

test.run('no job id is a minted number such as job_<n>', 0.2, function () {
  const minted = (RT.ids || []).filter(function (id) { return /^job_\d+$/.test(id); });
  return !minted.length ? true : false;
}, test.limit.quick);
test.run('every job id is a route, spirit followed by names joined by dots', 0.2, function () {
  const ids = RT.ids || [];
  const notRoutes = ids.filter(function (id) { return !ROUTE.test(id); });
  return ids.length > 0 && !notRoutes.length ? true : false;
}, test.limit.quick);
test.run('the planted app server\'s job id is its route, spirit.app.zzserve', 0.2, function () {
  return (RT.ids || []).indexOf('spirit.app.zzserve') !== -1 ? true : false;
}, test.limit.quick);

test.run("the node's own jobs are exactly spirit, spirit.app, spirit.bundle, spirit.bundle.entry, spirit.contact, spirit.fs, spirit.grant, spirit.provider, spirit.provider.offer and spirit.provider.proxy", 0.2, async function () {
  RT.own = [];
  for (const id of RT.ids || []) {
    const g = await rask('spirit.job.get', { key: id });
    const job = (g.body && g.body.job) || {};
    if (job.kind === 'permanent') RT.own.push({ id: id, job: job });
  }
  RT.ownIds = RT.own.map(function (o) { return o.id; }).sort();
  return JSON.stringify(RT.ownIds) === JSON.stringify(OWN) ? true : false;
}, test.limit.slow, { why: 'it asks the node for every job in turn' });
test.run("each of the node's own job ids is the spirit path of a script of the tree, a branch's with its client", 0.2, function () {
  const own = RT.own || [];
  return own.length > 0 && own.every(function (o) { const at = path.join(RUN, ...o.id.split('.')); return fs.existsSync(path.join(at, 'script.js')) && (o.id === 'spirit.provider.proxy' || fs.existsSync(path.join(at, 'client', 'script.js'))); }) ? true : false;
}, test.limit.quick);
test.run('a job has no type field any more: the id says what it is', 0.2, function () {
  const own = RT.own || [];
  const typed = own.filter(function (o) { return Object.prototype.hasOwnProperty.call(o.job, 'type'); });
  return own.length > 0 && !typed.length ? true : false;
}, test.limit.quick);

test.run('another script, in no app folder, is refused', 0.8, async function () {
  RT.runApp = plantApp(RT.run, 'zzrun', 4000, true);
  RT.mountApp = plantApp(RT.run, 'zzmount', 4000, false);
  fs.mkdirSync(path.join(RT.run, 'scratchScripts'), { recursive: true });
  fs.writeFileSync(path.join(RT.run, 'scratchScripts', 'zzother.js'), 'setTimeout(function () {}, 100);\n');
  await untilApp(RT.node.base, 'zzrun'); await untilApp(RT.node.base, 'zzmount');
  const other = await rask('spirit.job.create', { command: process.execPath, args: [path.join(RT.run, 'scratchScripts', 'zzother.js')] });
  return other.status >= 400 ? true : false;
}, test.limit.quick);
test.run('a face app\'s element/script.js is refused', 0.8, async function () {
  const mount = await rask('spirit.job.create', { command: process.execPath, args: [RT.mountApp] });
  return mount.status >= 400 ? true : false;
}, test.limit.quick);
test.run('another command is refused', 0.8, async function () {
  const command = await rask('spirit.job.create', { command: 'git', args: ['status'] });
  return command.status >= 400 ? true : false;
}, test.limit.quick);
test.run('a cgi app\'s own script is refused, process-not-included, and makes no job of its route', 0.2, async function () {
  const first = await rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] });
  const g = await rask('spirit.job.get', { key: 'spirit.app.zzrun' });
  return (first.status >= 400 && first.status < 500 && !!first.body && first.body.code === 'process-not-included' && !(g.body && g.body.job)) || false;
}, test.limit.quick);
test.run('ten starts of a cgi app\'s own script at the same moment: none gets in', 0.2, async function () {
  const ten = await Promise.all(Array.from({ length: 10 }, function () { return rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] }); }));
  return ten.every(function (r) { return r.status >= 400 && r.status < 500; }) || false;
}, test.limit.quick);

test.run('every crooked way to a cgi app\'s route is refused', 0.8, async function () {
  const run = RT.run;
  const runApp = RT.runApp;
  const app = function (n) { return path.join(run, 'spirit', 'app', n); };
  fs.writeFileSync(path.join(app('zzrun'), 'other.js'), 'setTimeout(function () {}, 100);\n');
  fs.mkdirSync(path.join(app('zzbare'), 'cgi'), { recursive: true });
  fs.writeFileSync(path.join(app('zzbare'), 'cgi', 'script.js'), 'setTimeout(function () {}, 100);\n');
  const link = path.join(run, 'scratchScripts', 'zzlink.js');
  try { fs.symlinkSync(runApp, link); } catch (e) {  }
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
}, test.limit.quick);
test.run('the cgi app\'s own script under another command (/bin/sh) is refused', 0.8, async function () {
  const shell = await rask('spirit.job.create', { command: '/bin/sh', args: [RT.runApp] });
  return shell.status >= 400 ? true : false;
}, test.limit.quick);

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
}, test.limit.quick);
test.run('the node still answers after all the crooked starts and ids', 0.2, async function () {
  const still = await rask('spirit.branch', {});
  return still.status === 200 ? true : false;
}, test.limit.quick);


const MAY = ['node.json', 'cache', 'data'];
const doorOf = function (run, n) { return SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(run, 'spirit/app/' + n, 'linux'); };
const APPS = path.join(REPO, 'spirit', 'run', 'spirit', 'app');
function serverScriptOf(n) {
  return fs.existsSync(path.join(APPS, n, 'manifest.json')) && fs.existsSync(path.join(APPS, n, 'server', 'script.js')) ? 'spirit/app/' + n + '/server/script.js' : '';
}
function appServers() { return fs.readdirSync(APPS).filter(function (n) { return !!serverScriptOf(n); }); }
const SL = { servers: [] };
const sask = function (call, args) {
  return fetch(SL.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
};
const answersApi = function (name) {
  return H.until(function () { return sask('spirit.verb', { branch: appId(name), which: '' }).then(function (r) { return r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 30000);
};

test.run('the provided node starts again with no relay-state folder in its tree', 0.2, async function () {
  SL.servers = appServers();
  SL.node = await H.providedNode();
  if (!SL.node.run || !(await SL.node.stop())) return false;
  SL.run = SL.node.run;
  SL.state = path.join(SL.run, 'spirit', 'state');
  SL.apps = path.join(SL.state, 'app');
  fs.rmSync(path.join(SL.run, 'relay-state'), { recursive: true, force: true });
  SL.base = SL.node.base;
  return (await SL.node.start()) ? true : false;
}, test.limit.slow, { why: 'it stops the provided node and starts it again' });

test.run('there are apps that say node.mount true', 0.2, async function () {
  for (const name of SL.servers) await sask('spirit.app.active', { key: appId(name), active: true });
  return SL.servers.length >= 1 ? true : false;
}, test.limit.slow, { why: 'it switches every server app on, one call each' });

const stateFolders = function () { if (!fs.existsSync(SL.apps)) return []; return fs.readdirSync(SL.apps).filter(function (n) { return fs.statSync(path.join(SL.apps, n)).isDirectory(); }); };
test.run('each app switched on has its folder in spirit/state/app/', 0.2, function () {
  const folders = stateFolders();
  return SL.servers.every(function (n) { return folders.indexOf(n) !== -1; }) ? true : false;
}, test.limit.quick);
const MOUNTED = appServers();
MOUNTED.forEach(function (n) {
  if (process.platform === 'win32') return;
  test.forScript(serverScriptOf(n), function () {
    test.run('each app server\'s door is the short socket pipePathFor names in the temp folder', 0.2, async function () {
      if (!SL.state) return false;
      return (await H.until(function () { return Promise.resolve(fs.existsSync(doorOf(SL.run, n))); }, 10000)) ? true : false;
    }, test.limit.quick);
  });
});

async function handedStates() {
  const handed = [];
  const list = await sask('spirit.job.search', { q: '' });
  for (const it of ((list.body && list.body.items) || [])) {
    const job = (await streamedJobs(SL.base)).filter(function (j) { return j.id === it.key; })[0] || {};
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
}, test.limit.slow, { why: 'it waits up to 15 s for every server\'s job' });

test.run('no spirit/run/relay-state/ is made', 0.2, function () {
  return !fs.existsSync(path.join(SL.run, 'relay-state')) ? true : false;
}, test.limit.quick);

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
  const one = SL.servers[0];
  if (!one) return false;
  await sask('spirit.app.active', { key: appId(one), active: false });
  await H.until(function () { return streamedJobs(SL.base).then(function (all) { return !all.some(function (j) { return j.id === appId(one) && (j.status === 'running' || j.status === 'pending'); }); }); }, 15000);
  await sask('spirit.app.active', { key: appId(one), active: true });
  await answersApi(one);
  return layoutHolds();
}, test.limit.slow, { why: 'it switches a server off and on and waits for it' });

test.run('the node comes back after a kill', 0.2, async function () {
  if (!(await SL.node.stop())) return false;
  return (await SL.node.start()) ? true : false;
}, test.limit.slow, { why: 'it kills the node and waits for it to come back' });
test.run('every switched-on app server starts again after the kill', 0.2, async function () {
  const again = [];
  for (const name of SL.servers) { if (await answersApi(name)) again.push(name); }
  return again.length === SL.servers.length ? true : false;
}, test.limit.quick);
test.run('after a kill and a restart, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); }, test.limit.quick);

test.run('app.active refuses every name of no app', 0.2, async function () {
  const evil = ['..', '../..', 'relay-state', 'process', '../relay-state', 'zzserve/../../x', '.', '', 'con', 'zzserve/', 'a b', '__proto__'];
  const took = [];
  for (const k of evil) {
    const r = await sask('spirit.app.active', { key: k, active: true });
    if (r.status >= 200 && r.status < 300 && r.body && r.body.ok !== false) took.push(k);
  }
  return !took.length ? true : false;
}, test.limit.slow, { why: 'it refuses twelve names, one call each' });
test.run('no folder appeared at the run root after the bad names', 0.2, async function () {
  await H.until(function () { return controlRun(SL.base); }, 15000);
  const outside = fs.readdirSync(SL.run).filter(function (n) { return ['relay-state', 'process', 'x'].indexOf(n) !== -1; });
  return !outside.length ? true : false;
}, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the bad names' });
test.run('after the bad names, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); }, test.limit.quick);

test.run('the node still answers with an app server\'s folder gone under it', 0.2, async function () {
  if (!SL.servers[0]) return false;
  SL.gone = PLANTER.planter(SL.run);
  SL.gone.remove('spirit/app/' + SL.servers[0]);
  await H.until(function () { return sask('spirit.app.search', { q: '' }).then(function (r) { return !((r.body && r.body.items) || []).some(function (i) { return i.key === appId(SL.servers[0]); }); }); }, 15000);
  const alive = await sask('spirit.branch', {});
  return alive.status === 200 ? true : false;
}, test.limit.slow, { why: 'it removes an app folder and waits for the app list to lose it' });
test.run('with an app server\'s folder gone, the state layout holds with nothing out of place', 0.2, function () { const held = layoutHolds(); if (SL.gone) SL.gone.restore(); return held; }, test.limit.quick);



function mountPart() {

  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { spawn, spawnSync, execSync } = require('child_process');
  const RUN = spirit.runRoot;
  const REPO = path.resolve(RUN, '..', '..');
  let answer, freePort, until, sleep, providedPage, findChrome;

  function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
  const POSIX = process.platform !== 'win32';

  const NAME = 'probe';
  const MODULE = 'spirit.app.' + NAME;
  const NOTE = 'what the app folder holds';
  const INTERFACE = '// the interface at the top of the app folder';
  const OLD_FOLDER = 'branch';

  function plantApp(run, name, server, intrinsic) {
    const dir = path.join(run, 'spirit', 'app', name);
    ['', OLD_FOLDER, 'client', 'element', 'server'].forEach(function (d) { fs.mkdirSync(path.join(dir, d), { recursive: true }); });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(Object.assign({ icon: '🧪', label: name }, intrinsic === undefined ? { intrinsic: false } : { intrinsic: intrinsic })));
    fs.writeFileSync(path.join(dir, 'script.js'), INTERFACE + "\nif (typeof window !== 'undefined') window.spirit.requireScript('spirit/app/" + name + "/client/script.js'); else require('../../script.js').requireScript('spirit/app/" + name + "/client/script.js');\nmodule.exports = { verbs: { ping: {} } };\n");
    fs.writeFileSync(path.join(dir, 'client', 'script.js'), [
      '(function branch() {',
      "  var D = typeof window !== 'undefined' ? window.spirit.client : require('../../../script.js').requireScript('spirit/client/script.js');",
      "  if (!D) { Promise.resolve(window.spirit.requireScript('spirit/client/script.js')).then(branch); return; }",
      "  var OUT = D.makeStore({}, '" + appId(name) + "', function () { return {}; });",
      "  if (typeof module !== 'undefined' && module && typeof window === 'undefined') module.exports = OUT || {};",
      "  (typeof window !== 'undefined' ? window : global).__appData = '" + name + "';",
      '}());',
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\nif (typeof window !== 'undefined') window.__appOnPage = '" + name + "';\nif (typeof module !== 'undefined' && module) module.exports = { create: function () { return { destroy: function () {} }; } };\n");
    if (server) {
      fs.writeFileSync(path.join(dir, 'server', 'script.js'), [
        "'use strict';",
        "require('../../../script.js');",
        "const fs = require('fs'), path = require('path');",
        "const STATE = process.argv[process.argv.indexOf('--state') + 1];",
        "fs.mkdirSync(STATE, { recursive: true });",
        "fs.writeFileSync(path.join(STATE, 'started.txt'), String(process.pid));",
        "require('../../../server/app/script.js').serve({ ping: { request: {}, reply: {}, handler: function () { return { pid: process.pid, state: STATE }; } } }, {});",
      ].join('\n') + '\n');
    } else fs.rmSync(path.join(dir, 'server'), { recursive: true, force: true });
    fs.writeFileSync(path.join(dir, 'helper.js'), "require('fs').writeFileSync(process.argv[2], 'ran');\n");
    fs.writeFileSync(path.join(dir, 'note.txt'), NOTE);
    fs.writeFileSync(path.join(dir, OLD_FOLDER, 'script.js'), '// the decoy\nmodule.exports = { verbs: { decoy: {} } };\n');
    fs.writeFileSync(path.join(dir, OLD_FOLDER, 'note.txt'), 'the decoy');
  }
  function plantAll(run) {
    plantApp(run, NAME, true);
    plantApp(run, 'quiet', false);
    plantApp(run, 'always', true, true);
    const follow = path.join(run, 'spirit', 'app', NAME);
    fs.writeFileSync(path.join(follow, 'followerRows.js'), [
      "const D = require('../../script.js').requireScript('spirit/client/script.js');",
      "D.addTranslator({ onJob: function (job) { if (job && job.app) require('fs').writeFileSync(process.env.ROW_SEEN, JSON.stringify(job.app)); } });",
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(follow, 'follower.js'), [
      "require('../../script.js');",
      "const path = require('path');",
      "require('../../server/app/script.js').serve({}, { stream: { translator: 'spirit/app/" + NAME + "/followerRows.js', cache: true, module: process.env.FOLLOW_MODULE || 'a.test' } });",
    ].join('\n') + '\n');
    plantFake(run);
  }
  function plantFake(run) {
    const dir = path.join(run, 'spirit', 'zzelsewhere', 'zzfake');
    ['client', 'server'].forEach(function (d) { fs.mkdirSync(path.join(dir, d), { recursive: true }); });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: 'zzfake', intrinsic: false }));
    fs.writeFileSync(path.join(dir, 'server', 'script.js'), [
      "'use strict';",
      "require('../../../script.js');",
      "require('../../../server/app/script.js').serve({ ping: { request: {}, reply: {}, handler: function () { return { pid: process.pid }; } } }, {});",
      "setInterval(function () { spirit.eventStream.publish({ fake: 'streamed' }); }, 300);",
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'script.js'), "if (typeof window !== 'undefined') window.spirit.requireScript('spirit/zzelsewhere/zzfake/client/script.js'); else require('../../script.js').requireScript('spirit/zzelsewhere/zzfake/client/script.js');\nmodule.exports = { verbs: { ping: {} } };\n");
    fs.writeFileSync(path.join(dir, 'client', 'script.js'), "module.exports = {};\n");
  }
  async function call(base, verb, args) {
    try {
      const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: asSent(verb, args) }) });
      const text = await r.text();
      return { status: r.status, text: text, body: parsed(text) };
    } catch (e) { return { status: 0, text: '', body: null }; }
  }
  let PN = null;
  async function reboot() {
    if (!(await PN.stop())) return { child: null, base: PN.base, up: false, at: Date.now() };
    const up = await PN.start();
    return { child: null, base: PN.base, up: !!up, at: Date.now() };
  }

  const asked = {};
  const askAll = function (group) {
    Object.keys(group).forEach(function (k) { if (!asked[k]) asked[k] = { at: Date.now(), r: group[k]() }; });
  };
  const askedRan = async function (k) {
    const a = asked[k];
    const r = await a.r;
    await controlSince(a.at, N.base);
    return r;
  };
  function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }
  function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } }
  async function jobsOf(base) {
    const found = await call(base, 'spirit.job.search', { q: '' });
    const items = (found.body && found.body.items) || [];
    const keys = items.map(function (i) { return i.key; });
    return (await streamedJobs(base)).filter(function (j) { return keys.indexOf(j.id) !== -1; });
  }
  async function liveJob(base, module) {
    return (await jobsOf(base)).filter(function (j) { return j.kind === 'server' && j.module === module && (j.status === 'running' || j.status === 'pending'); })[0] || null;
  }
  async function rowOf(base, name) {
    const r = await call(base, 'spirit.app.search', { q: '' });
    const item = ((r.body && r.body.items) || []).filter(function (i) { return i.key === name; })[0];
    return item ? parsed(item.label) : null;
  }
  function pingOf(base, name) { return call(base, appId(name || NAME) + '.ping', {}); }
  function answers(r) { return r.status === 200 && !!r.body && Number(r.body.pid) > 0; }
  function upAgain(base) { return until(function () { return pingOf(base).then(answers); }, 30000); }

  const live = [];
  let keptNothing = null;
  let chrome = null;
  let s = null;
  let N = { up: false, base: 'http://127.0.0.1:0' };
  let ranHelper = '', ranElsewhere = '', elsewhere = '', first = {}, job = null, before = 0;
  const state = function () { return path.join(s.run, 'spirit', 'state', 'app', NAME); };
  const nodeJson = function () { return readJson(path.join(state(), 'node.json')); };
  const started = function () { return path.join(state(), 'data', 'started.txt'); };
  const startIt = function (script, arg) { return call(N.base, 'spirit.job.create', { command: 'node', args: [script].concat(arg ? [arg] : []), type: 'red' }); };
  const refused = function (r) { return r.status >= 400 && !!r.body && r.body.ok === false; };
  const noNode = function () { return !s || !N.up; };
  test.after(function () {
    live.forEach(function (c) { try { c.kill(); } catch (e) {  } });
    if (chrome && chrome.kid) { try { chrome.kid.kill(); } catch (e) {  } }
  });

  test.run('the provided node comes up with the throwaway app planted', 0.2, async function () {
    ({ answer } = SPIRIT.requireScript('spirit/peer/door/script.js'));
    ({ freePort, until, sleep, providedPage, findChrome } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js'));
    PN = await H.providedNode({ before: plantAll });
    if (!PN.run) return false;
    s = { root: PN.root, run: PN.run, marks: ownTemp('mount-marks-') };
    ranHelper = path.join(s.marks, 'helper-ran.txt');
    ranElsewhere = path.join(s.marks, 'elsewhere-ran.txt');
    elsewhere = path.join(s.marks, 'other', 'spirit', 'app', NAME, NAME + '.js');
    N = { child: null, base: PN.base, up: PN.up, at: Date.now() };
    keptNothing = kept('noSuchBranch', 'followerNone');
    return N.up || false;
  }, test.limit.slow, { why: 'it plants into the provided node and restarts it' });
  test.run('the throwaway app is a row of the app branch', 0.2, async function () {
    return (!noNode() && !!(await rowOf(N.base, MODULE))) || false;
  }, test.limit.quick);

  test.run('an app that is not active has no server job', 0.2, async function () {
    if (noNode()) return false;
    if (!(await beats(2, N.base))) return false;
    return !(await liveJob(N.base, MODULE)) || false;
  }, test.limit.slow, { why: 'it waits until the boot\'s planted server ticked twice, its servers started' });
  test.run('the script of an app that is not active did not run', 0.2, function () {
    return (!noNode() && !fs.existsSync(started())) || false;
  }, test.limit.quick);
  test.run('the verb of an app that is not active is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base))) || false;
  }, test.limit.quick);

  test.run('an intrinsic server does not run from the boot: with nothing pressed it answers nothing', 0.2, async function () {
    if (noNode()) return false;
    if (!(await beats(3, N.base))) return false;
    return !answers(await pingOf(N.base, 'always')) || false;
  }, test.limit.slow, { why: 'it waits until the boot\'s planted server ticked three times, its servers started' });
  test.run('no active flag was written to the intrinsic server\'s node.json', 0.2, function () {
    if (noNode()) return false;
    return !('active' in (readJson(path.join(s.run, 'spirit', 'state', 'app', 'always', 'node.json')) || {})) || false;
  }, test.limit.quick);
  test.run('app.active true starts the intrinsic server', 0.2, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: appId('always'), active: true });
    return (await until(function () { return pingOf(N.base, 'always').then(answers); }, 30000)) || false;
  }, test.limit.slow, { why: 'it switches the server on and waits for it to answer' });
  test.run('app.active false stops the intrinsic server', 0.2, async function () {
    if (noNode()) return false;
    const alwaysPid = Number(((await pingOf(N.base, 'always')).body || {}).pid);
    if (!(alwaysPid > 0)) return false;
    await call(N.base, 'spirit.app.active', { key: appId('always'), active: false });
    const gone = function () { return pingOf(N.base, 'always').then(function (r) { return !answers(r) && !alive(alwaysPid); }); };
    await until(gone, 3000);
    return (await gone()) || false;
  }, test.limit.slow, { why: 'it switches the server off and waits up to 3 s for it to stop' });

  const INACTIVE = {
    helper: function () { return startIt('spirit/app/' + NAME + '/helper.js', ranHelper); },
    main: function () { return startIt('spirit/app/' + NAME + '/server/script.js'); },
  };
  test.run('a helper of an app is refused, and does not run', 0.8, async function () {
    if (noNode()) return false;
    askAll(INACTIVE);
    const inactive = await askedRan('helper');
    return (refused(inactive) && !fs.existsSync(ranHelper)) || false;
  }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });
  test.run('its server script, server/script.js, is refused too, and does not run', 0.8, async function () {
    if (noNode()) return false;
    askAll(INACTIVE);
    const inactiveMain = await askedRan('main');
    return (refused(inactiveMain) && !fs.existsSync(started())) || false;
  }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });
  test.run('the scripts outside the two places are planted', 0.2, function () {
    if (!s) return false;
    fs.mkdirSync(path.dirname(elsewhere), { recursive: true });
    fs.writeFileSync(elsewhere, "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    fs.mkdirSync(path.join(s.run, 'shell'), { recursive: true });
    fs.writeFileSync(path.join(s.run, 'shell', 'planted.js'), "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    fs.writeFileSync(path.join(s.run, 'spirit', 'app', 'planted.js'), "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    return true;
  }, test.limit.quick);
  const OUTSIDE = {
    shell: function () { return startIt('shell/planted.js'); },
    top: function () { return startIt('spirit/app/planted.js'); },
    tree: function () { return startIt(elsewhere); },
    out: function () { return startIt('spirit/app/' + NAME + '/../../../shell/planted.js'); },
  };
  const outside = async function (k) {
    if (noNode()) return false;
    askAll(OUTSIDE);
    const r = await askedRan(k);
    return (refused(r) && !fs.existsSync(ranElsewhere)) || false;
  };
  test.run('a script of the shell is refused, and does not run', 0.8, function () { return outside('shell'); }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });
  test.run('a file at the top of spirit/app is refused, and does not run', 0.8, function () { return outside('top'); }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });
  test.run('the same path in another tree is refused, and does not run', 0.8, function () { return outside('tree'); }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });
  test.run('a way out of an app\'s folder is refused, and does not run', 0.8, function () { return outside('out'); }, test.limit.slow, { why: 'it asks the node, then waits for a one-shot app\'s round trip' });

  test.run('an app with no server/script.js is activated', 0.2, async function () {
    if (noNode()) return false;
    const quietOn = await call(N.base, 'spirit.app.active', { key: appId('quiet'), active: true });
    return quietOn.status === 200 || false;
  }, test.limit.quick);
  test.run('an active app with no server/script.js and no cgi/script.js has no server job', 0.2, async function () {
    if (noNode()) return false;
    if (!(await controlSince(Date.now(), N.base))) return false;
    return !(await liveJob(N.base, 'spirit.app.quiet')) || false;
  }, test.limit.slow, { why: 'it waits for a one-shot app\'s round trip, a process started after the switch' });
  test.run('the quiet app\'s verb is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base, 'quiet'))) || false;
  }, test.limit.quick);
  test.run('a script outside spirit/app is refused by name', 0.8, async function () {
    if (noNode()) return false;
    const otherPlace = await call(N.base, 'spirit.job.create', { command: 'node', args: ['shell/planted.js'], type: 'red' });
    return (otherPlace.status >= 400 && !!otherPlace.body && otherPlace.body.code === 'not-a-process') || false;
  }, test.limit.quick);


  const SENDER = 'MCowBQYDK2VwAyEAgrEcBu0FkTzmGKs+oBS+OllzvZh+d/0Rr6fO/fXD+0c=';
  const kept = async function (module, name) {
    const who = name || 'follower';
    const folder = path.join(s.run, 'spirit', 'state', 'app', who, 'cache');
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
    const id = SPIRIT.requireScript('spirit/client/script.js').nodeId(SENDER);
    fs.writeFileSync(path.join(folder, id + '.json'), JSON.stringify({ key: SENDER, run: 'r', n: 1, rows: [{ kept: module }] }));
    const seen = path.join(s.marks, who + '-row-seen.json');
    fs.rmSync(seen, { force: true });
    const pipe = require(path.join(s.run, 'spirit', 'app', 'adapter', 'script.js')).pipePathFor(s.root, 'spirit/app/' + who, process.platform);
    if (POSIX) fs.mkdirSync(path.dirname(pipe), { recursive: true });
    const kid = spawn(process.execPath, [path.join('spirit', 'app', NAME, 'follower.js'), '--pipe', pipe, '--state', path.join(s.run, 'spirit', 'state', 'app', who, 'data')], { cwd: s.run, stdio: 'ignore', env: Object.assign({}, process.env, { ROW_SEEN: seen, FOLLOW_MODULE: module }) });
    live.push(kid);
    await until(function () { return Promise.resolve(fs.existsSync(seen)); }, 6000);
    await stop(kid);
    return readJson(seen);
  };
  test.run('a client gets back what it kept of a node branch', 0.2, async function () {
    if (!s) return false;
    const keptOld = await kept('spirit.contact');
    return (!!keptOld && keptOld.kept === 'spirit.contact') || false;
  }, test.limit.quick);
  test.run('a client gets back nothing of a branch with no client here', 0.2, async function () {
    if (!s || !keptNothing) return false;
    const keptNone = await keptNothing;
    return !keptNone || false;
  }, test.limit.slow, { why: 'it waits for the follower started at the boot, which waits 6 s for a row' });
  test.run('a client gets back what it kept of the new branch', 0.2, async function () {
    if (!s) return false;
    const keptNew = await kept(MODULE);
    return (!!keptNew && keptNew.kept === MODULE) || false;
  }, test.limit.quick);

  test.run('the app is activated by the verb its element presses', 0.2, async function () {
    if (noNode()) return false;
    const on = await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
    return on.status === 200 || false;
  }, test.limit.quick);
  test.run('activated, the server starts and answers its verb, with no restart of the node', 0.2, async function () {
    if (noNode()) return false;
    const up = await upAgain(N.base);
    first = (await pingOf(N.base)).body || {};
    return up || false;
  }, test.limit.slow, { why: 'it waits for the server it just switched on to answer' });
  test.run('the pid the server gave is a live process', 0.2, function () {
    if (!first.pid) return false;
    return alive(Number(first.pid)) || false;
  }, test.limit.quick);

  let verbs = [];
  test.run('the node\'s api list names probe, and its branch the verb ping', 0.2, async function () {
    if (noNode()) return false;
    const got = (await call(N.base, 'spirit.branch')).body;
    const list = got && Array.isArray(got.branches) ? got.branches : null;
    const own = (await call(N.base, 'spirit.verb', { branch: MODULE, which: '' })).body;
    verbs = own && Array.isArray(own.verbs) ? own.verbs : [];
    return (!!list && list.indexOf(MODULE) !== -1 && verbs.indexOf('ping') !== -1) || false;
  }, test.limit.quick);
  test.run('its verbs are the script.js\'s at the top of the app folder, never the decoy\'s in branch/', 0.2, function () {
    return (verbs.indexOf('ping') !== -1 && verbs.indexOf('decoy') === -1) || false;
  }, test.limit.quick);
  test.run('its branch carries no FS set', 0.2, function () {
    if (!verbs.length) return false;
    return !verbs.some(function (v) { return /^FS\./.test(v); }) || false;
  }, test.limit.quick);
  test.run('its folder is spirit/app/probe/, read through spirit.fs by that path', 0.2, async function () {
    if (noNode()) return false;
    const note = (await call(N.base, 'spirit.fs.load', { path: 'spirit/app/' + NAME + '/note.txt' })).body || {};
    return note.text === NOTE || false;
  }, test.limit.quick);

  test.run('its server job has the module id spirit.app.probe', 0.2, async function () {
    if (noNode()) return false;
    job = await liveJob(N.base, MODULE);
    return !!job || false;
  }, test.limit.quick);

  test.run('the probe app\'s manifest.json has neither kind nor operated, and its server/script.js runs', 0.2, function () {
    if (!s) return false;
    const own = readJson(path.join(s.run, 'spirit', 'app', NAME, 'manifest.json')) || {};
    return (fs.existsSync(path.join(s.run, 'spirit', 'app', NAME, 'server', 'script.js')) && !!own.label && !('kind' in own) && !('operated' in own) && !!job) || false;
  }, test.limit.quick);
  test.run('the node operates the probe server', 0.2, function () {
    return (!!job && job.data && job.data.operated === 'node') || false;
  }, test.limit.quick);
  test.run('the probe server runs on the node\'s own node binary, never on whichever node comes first on the PATH', 0.2, function () {
    if (!job || !job.data || !path.isAbsolute(String(job.data.command || ''))) return false;
    try { return fs.realpathSync(job.data.command) === fs.realpathSync(process.execPath); } catch (e) { return false; }
  }, test.limit.quick);

  if (POSIX) {
    test.run('its door is the socket pipePathFor names in the temp folder, outside its state folder', 0.2, function () {
      if (!s) return false;
      const door = doorOf(s.run, 'probe');
      return (fs.existsSync(door) && fs.statSync(door).isSocket() && !fs.existsSync(path.join(state(), 'door.sock'))) || false;
    }, test.limit.quick);
    test.run('there is no door socket in its data/ folder', 0.2, function () {
      if (!s) return false;
      return !fs.existsSync(path.join(state(), 'data', 'door.sock')) || false;
    }, test.limit.quick);
  }
  test.run('the node hands it spirit/state/app/probe/data as --state', 0.2, function () {
    if (!s) return false;
    return path.resolve(String(first.state)) === path.join(state(), 'data') || false;
  }, test.limit.quick);
  test.run('what it writes there is on disc', 0.2, function () {
    if (!s) return false;
    return fs.existsSync(started()) || false;
  }, test.limit.quick);

  test.run('node.json says active true, and holds no running', 0.2, function () {
    if (!s) return false;
    const j1 = nodeJson() || {};
    return (j1.active === true && !('running' in j1)) || false;
  }, test.limit.quick);
  test.run('killed, the node starts it again', 0.2, async function () {
    if (noNode()) return false;
    if (!first.pid) return false;
    process.kill(Number(first.pid), 'SIGKILL');
    await until(function () { return Promise.resolve(!alive(Number(first.pid))); }, 5000);
    return (await until(function () { return pingOf(N.base).then(function (r) { return answers(r) && Number(r.body.pid) !== Number(first.pid); }); }, 30000)) || false;
  }, test.limit.slow, { why: 'it kills the server and waits for its restart' });
  test.run('active stays true in node.json through the kill and restart', 0.2, function () {
    if (!s) return false;
    const j2 = nodeJson() || {};
    return (j2.active === true && !('running' in j2)) || false;
  }, test.limit.quick);

  test.run('a helper of an active app is refused, and does not run', 0.8, async function () {
    if (noNode()) return false;
    const askedAt = Date.now();
    const activeHelper = await startIt('spirit/app/' + NAME + '/helper.js', ranHelper);
    if (!(await controlSince(askedAt, N.base))) return false;
    return (refused(activeHelper) && !fs.existsSync(ranHelper)) || false;
  }, test.limit.slow, { why: 'it asks the node' });

  const onPage = function (expr) { return chrome.evaluate('Promise.resolve().then(function () { return ' + expr + '; }).then(function (v) { return JSON.stringify({ v: v }); }, function () { return \'{}\'; })').then(parsed); };
  const noPage = function () { return !chrome || !!chrome.error; };
  test.run('Chrome is here and opens the node\'s page', 0.2, async function () {
    if (noNode()) return false;
    const where = findChrome();
    if (!where) return false;
    chrome = await providedPage(where);
    if (chrome.error) return false;
    await chrome.send('Page.navigate', { url: N.base + '/' });
    return true;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('the page has its spirit object', 0.2, async function () {
    if (noPage()) return false;
    return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('a page binds the new branch by its name, and its verb answers', 0.2, async function () {
    if (noPage()) return false;
    const pinged = await onPage("spirit.readyPromise.then(function () { return spirit.requireScript('spirit/app/" + NAME + "/script.js'); }).then(function (f) { return f.ping({}); })");
    return (!!pinged && !!pinged.v && Number(pinged.v.pid) > 0) || false;
  }, test.limit.quick);
  test.run('on a page, binding the branch by its script.js loads and runs its client/script.js', 0.2, async function () {
    if (noPage()) return false;
    const managed = await onPage("spirit.readyPromise.then(function () { return spirit.requireScript('spirit/app/" + NAME + "/script.js'); }).then(function () { return window.__appData; })");
    return (!!managed && managed.v === NAME) || false;
  }, test.limit.quick);
  const inNode = function (branch) {
    const r = spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); require(" + JSON.stringify('./spirit/app/' + branch + '/script.js') + "); console.log(JSON.stringify({ stands: !!(global.spirit.app && global.spirit.app[" + JSON.stringify(branch) + "] && (global.spirit.app[" + JSON.stringify(branch) + "].client)), mark: global.__appData || '' }));"], { cwd: s.run, encoding: 'utf8', timeout: 30000 });
    return parsed(String(r.stdout || '').trim()) || {};
  };
  test.run('in a process, requiring a tree app\'s script.js loads its client', 0.2, function () {
    if (!s) return false;
    const apps = path.join(RUN, 'spirit', 'app');
    const one = fs.readdirSync(apps).filter(function (a) { return a !== 'test' && a !== NAME && fs.existsSync(path.join(apps, a, 'script.js')) && fs.existsSync(path.join(apps, a, 'client', 'script.js')); })[0];
    if (!one) return false;
    return inNode(one).stands === true || false;
  }, test.limit.quick);
  test.run('in a process, requiring the new branch\'s script.js loads and runs its client', 0.2, function () {
    if (!s) return false;
    const found = inNode(NAME);
    return (found.stands === true && found.mark === NAME) || false;
  }, test.limit.quick);

  test.run('the app is deactivated', 0.2, async function () {
    if (noNode()) return false;
    before = Number(((await pingOf(N.base)).body || {}).pid);
    const off = await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    return off.status === 200 || false;
  }, test.limit.quick);
  test.run('deactivated, the server process stops', 0.2, async function () {
    if (noNode()) return false;
    return (await until(function () { return Promise.resolve(!alive(before)); }, 15000)) || false;
  }, test.limit.quick);
  test.run('deactivated, no server job of the app stays live', 0.2, async function () {
    if (noNode()) return false;
    return (await until(function () { return liveJob(N.base, MODULE).then(function (j) { return !j; }); }, 10000)) || false;
  }, test.limit.quick);
  test.run('deactivated, the app\'s verb is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base))) || false;
  }, test.limit.quick);
  test.run('deactivated, the server does not come back by itself', 0.2, async function () {
    if (noNode()) return false;
    const heard = await beats(3, N.base);
    if (!heard) return false;
    return (ticksOf(heard.text, MODULE) === 0 && !answers(await pingOf(N.base)) && !alive(before)) || false;
  }, test.limit.slow, { why: 'it listens while the planted server ticks three times, past the engine\'s restart wait' });
  test.run('its row stays in the list, active false', 0.2, async function () {
    if (noNode()) return false;
    const offRow = await rowOf(N.base, MODULE);
    return (!!offRow && offRow.active === false) || false;
  }, test.limit.quick);
  test.run('node.json says active false', 0.2, function () {
    if (!s) return false;
    return (nodeJson() || {}).active === false || false;
  }, test.limit.quick);
  test.run('activated again, it starts again', 0.2, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
    return (await upAgain(N.base)) || false;
  }, test.limit.quick);

  test.run('a restarted node starts it', 0.2, async function () {
    if (!s) return false;
    N = await reboot();
    return (N.up && await upAgain(N.base)) || false;
  }, test.limit.slow, { why: 'it restarts the node and waits for the server' });
  test.run('after the node restarts, active stays true', 0.2, function () {
    if (!s) return false;
    return (nodeJson() || {}).active === true || false;
  }, test.limit.quick);
  test.run('after the node restarts, its job is there under its module id', 0.2, async function () {
    if (noNode()) return false;
    return !!(await liveJob(N.base, MODULE)) || false;
  }, test.limit.quick);
  test.run('after a power cut, its door left behind, the node starts it', 0.2, async function () {
    if (!s) return false;
    const cutPid = Number(((await pingOf(N.base)).body || {}).pid);
    await PN.stop();
    try { process.kill(cutPid, 'SIGKILL'); } catch (e) {  }
    N = { child: null, base: PN.base, up: !!(await PN.start()), at: Date.now() };
    return (N.up && await until(function () { return pingOf(N.base).then(function (r) { return answers(r) && Number(r.body.pid) !== cutPid; }); }, 30000)) || false;
  }, test.limit.slow, { why: 'it kills and restarts the node and its server' });
  const FAKE = 'spirit.zzelsewhere.zzfake';
  test.run('the app planted at spirit/zzelsewhere/zzfake/ is a row of the app branch under spirit.zzelsewhere.zzfake', 0.2, async function () {
    return (!noNode() && !!(await rowOf(N.base, FAKE))) || false;
  }, test.limit.quick);
  let fakeJob = null;
  test.run('app.active with the key spirit.zzelsewhere.zzfake starts its server under the job id spirit.zzelsewhere.zzfake', 0.4, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: FAKE, active: true });
    fakeJob = await until(function () { return liveJob(N.base, FAKE); }, 30000);
    return !!fakeJob || false;
  }, test.limit.slow, { why: 'it switches a server on and waits for its job' });
  test.run('its verb is answered as spirit.zzelsewhere.zzfake.ping', 0.2, async function () {
    if (noNode()) return false;
    return (await until(function () { return call(N.base, FAKE + '.ping', {}).then(answers); }, 30000)) || false;
  }, test.limit.slow, { why: 'it waits for a server just switched on to answer' });
  test.run('what it publishes streams under the job id spirit.zzelsewhere.zzfake', 0.2, async function () {
    if (!fakeJob) return false;
    const heard = await until(function () { return jobsOf(N.base).then(function (all) { return all.some(function (j) { return j.id === FAKE && !!j.app && j.app.fake === 'streamed'; }); }); }, 15000);
    return !!heard || false;
  }, test.limit.slow, { why: 'it waits for the server to stream its row' });
  test.run('nothing of it goes by a name: no job spirit.app.zzfake, and spirit.job.get of zzfake finds none', 0.2, async function () {
    if (!fakeJob) return false;
    const bare = await call(N.base, 'spirit.job.get', { key: 'zzfake' });
    return (!(await liveJob(N.base, 'spirit.app.zzfake')) && !(bare.body && bare.body.job)) || false;
  }, test.limit.slow, { why: "it reads the node's jobs from its stream" });
  test.run('its switch is kept at spirit/state/zzelsewhere/zzfake/node.json', 0.2, function () {
    if (!s) return false;
    return (readJson(path.join(s.run, 'spirit', 'state', 'zzelsewhere', 'zzfake', 'node.json')) || {}).active === true || false;
  }, test.limit.quick);

  test.run('deactivated, a restarted node does not start it', 0.2, async function () {
    if (!s) return false;
    await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    await until(function () { return liveJob(N.base, MODULE).then(function (j) { return !j; }); }, 15000);
    await PN.stop();
    fs.rmSync(started(), { force: true });
    N = { child: null, base: PN.base, up: !!(await PN.start()), at: Date.now() };
    await beats(3, N.base);
    const notStarted = N.up && !fs.existsSync(started()) && !(await liveJob(N.base, MODULE));
    return notStarted || false;
  }, test.limit.slow, { why: 'it restarts the node and waits until its planted server ticked three times' });
}
mountPart();

function code(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }

const JOB_CODE = (function () { try { return code(fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8')); } catch (e) { return ''; } })();
test.run('spirit/job/engine/script.js lists no folder on disc: no readdirSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\breaddirSync\b|\breaddir\(/.test(JOB_CODE)) || false;
}, test.limit.quick);
test.run('spirit/job/engine/script.js asks the disc for no file: no existsSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\bexistsSync\b/.test(JOB_CODE)) || false;
}, test.limit.quick);

const TREE_NAMES = ['fsTree' + 'Commands', 'fsTree' + 'Entries'];
function codeOf(rel) { try { return code(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return ''; } }
test.run('spirit/job/engine/script.js holds neither of its old tree reads', 0.2, function () {
  const c = codeOf('spirit/job/engine/script.js');
  return (c.length > 0 && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
}, test.limit.quick);
function readsDataset(rel) {
  const c = codeOf(rel);
  return (c.length > 0 && /require(?:Script)?\(\s*['"][^'"]*spirit\/fs\/dataset\/script\.js['"]\s*\)/.test(c) && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
}
test.run('spirit/eventEngine/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/eventEngine/script.js'); }, test.limit.quick);
test.run('spirit/contact/faceHome/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/contact/faceHome/script.js'); }, test.limit.quick);
test.run('spirit/nodeSearches/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/nodeSearches/script.js'); }, test.limit.quick);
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
}, test.limit.quick);
