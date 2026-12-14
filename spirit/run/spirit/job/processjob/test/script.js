'use strict';


require('../../../script.js');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const SUBJECT = 'spirit/job/processjob/script.js';
const VERBS = ['watch', 'settled', 'report', 'log', 'complete', 'fail', 'publish', 'cycle', 'start', 'progress', 'end'];
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/job/processjob/test'), { recursive: true, force: true }); } catch (e) {  } });

function fakeNode() {
  const asked = [];
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let b = {};
      try { b = JSON.parse(body || '{}'); } catch (e) { b = {}; }
      asked.push(b);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      const a = b.args || {};
      const now = Date.now();
      res.end(JSON.stringify(b.call === 'spirit.publish' ? { id: String(a.id || ''), kind: 'job', status: 'running', createdAt: now, updatedAt: now, log: [], data: {}, app: a.app || {} } : { ok: true }));
    });
  });
  return new Promise(function (r) { server.listen(0, '127.0.0.1', function () { r({ server: server, port: server.address().port, asked: asked }); }); });
}
function scratchRoot(port) {
  const root = tempFolder('spirit/job/processjob/test/root');
  fs.cpSync(path.join(RUN, 'spirit'), path.join(root, 'spirit'), { recursive: true, filter: function (src) { return src !== path.join(RUN, 'spirit', 'state'); } });
  fs.mkdirSync(path.join(root, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: port }));
  return root;
}
const OBSERVE = `
const s = require(process.argv[2] + '/spirit/script.js');
async function code(p) { try { await p; return null; } catch (e) { return e && e.code; } }
(async function () {
  const out = {};
  const J = s.requireScript('${SUBJECT}');
  out.verbs = J && typeof J === 'object' ? Object.keys(J).filter(function (k) { return typeof J[k] === 'function'; }).sort() : null;
  if (process.argv[3] === 'none') { out.noJob = await code(J.report({ data: { x: 1 } })); }
  else {
    out.watched = [];
    J.watch(function (one) { out.watched.push(one && one.job && one.job.state); });
    await J.start('j1');
    out.startAgain = await code(J.start('j2'));
    await J.progress(1, 2, 'half');
    await J.progress(2, 2, 'zzeta', 91000);
    await J.end({ done: true });
    await J.report({ data: { reported: true } });
    J.report({ data: { unawaited: true } }).then(function () { out.arrived = true; }, function () {});
    await J.settled();
    out.settled = out.arrived === true;
  }
  process.stdout.write(JSON.stringify(out));
}()).catch(function (e) { process.stdout.write(JSON.stringify({ threw: String(e && e.stack || e) })); });
`;
function observe(root, job) {
  const file = path.join(root, 'observe.js');
  fs.writeFileSync(file, OBSERVE);
  const env = Object.assign({}, process.env);
  if (job) env.SPIRIT_JOB_ID = job; else delete env.SPIRIT_JOB_ID;
  return new Promise(function (resolve) {
    const kid = spawn(process.execPath, [file, root, job ? '' : 'none'], { cwd: root, env: env });
    let said = '';
    kid.stdout.on('data', function (c) { said += c; });
    kid.on('close', function () { try { resolve(JSON.parse(said)); } catch (e) { resolve({ threw: said }); } });
    setTimeout(function () { try { kid.kill(); } catch (e) {  } }, 20000);
  });
}

const T = { node: null, root: '', o: null, none: null };
test.after(function () { if (T.node) T.node.server.close(); });
test.run('a process of a scratch run root naming a fake node runs processJob by its path', 0.2, async function () {
  T.node = await fakeNode();
  T.root = scratchRoot(T.node.port);
  T.o = await observe(T.root, 'spirit.app.zzjob');
  return (!!T.o && !T.o.threw) || false;
}, test.limit.slow, { why: 'it runs processJob in a child process' });
test.run('spirit/job/processjob/script.js exposes an object holding watch, settled, report, log, complete, fail, publish, cycle, start, progress and end', 0.2, function () {
  return (!!T.o && JSON.stringify(T.o.verbs) === JSON.stringify(VERBS.slice().sort())) || false;
}, test.limit.quick);
const published = function () { return T.node ? T.node.asked.filter(function (b) { return b.call === 'spirit.publish'; }).map(function (b) { return b.args || {}; }) : []; };
test.run('start, progress and end publish by spirit.publish with the job\'s id, in that order', 0.2, function () {
  const states = published().map(function (u) { return u.app && u.app.job && u.app.job.state; }).filter(Boolean);
  return (published().length > 0 && published().every(function (u) { return u.id === 'spirit.app.zzjob'; }) && JSON.stringify(states) === JSON.stringify(['start', 'progress', 'progress', 'end'])) || false;
}, test.limit.quick);
const progresses = function () { return published().map(function (u) { return u.app && u.app.job; }).filter(function (j) { return j && j.state === 'progress'; }); };
test.run('progress given a fourth argument, the eta in ms, publishes it as app.job.eta of that progress', 0.4, function () {
  const p = progresses().filter(function (j) { return j.text === 'zzeta'; })[0];
  return (!!p && p.eta === 91000 && p.done === 2 && p.total === 2) || false;
}, test.limit.quick);
test.run('progress given no fourth argument publishes no eta at all', 0.4, function () {
  const p = progresses().filter(function (j) { return j.text === 'half'; })[0];
  return (!!p && !('eta' in p)) || false;
}, test.limit.quick);
test.run('a second start while a job is open is refused job-open', 0.2, function () {
  return (!!T.o && T.o.startAgain === 'job-open') || false;
}, test.limit.quick);
test.run('a function given to watch is told what start, progress and end publish', 0.2, function () {
  return (!!T.o && JSON.stringify(T.o.watched) === JSON.stringify(['start', 'progress', 'progress', 'end'])) || false;
}, test.limit.quick);
test.run('report goes out by spirit.publish with the job\'s id and its patch', 0.2, function () {
  return published().some(function (u) { return u.id === 'spirit.app.zzjob' && u.data && u.data.reported === true; }) || false;
}, test.limit.quick);
test.run('settled resolves only once every report sent has been answered', 0.2, function () {
  return (!!T.o && T.o.settled === true) || false;
}, test.limit.quick);
test.run('it posts nothing but spirit.publish: no job.update', 0.2, function () {
  return (!!T.node && T.node.asked.length > 0 && !T.node.asked.some(function (b) { return b.call === 'job.update'; })) || false;
}, test.limit.quick);
test.run('in a process the node did not start as a job, report is refused no-job', 0.2, async function () {
  if (!T.root) return false;
  T.none = await observe(T.root, '');
  return (!!T.none && T.none.noJob === 'no-job') || false;
}, test.limit.slow, { why: 'it runs processJob in a child process' });
