'use strict';
const LOADER = spirit;
const fs = require('fs');
const net = require('net');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const L = LOADER.requireScript('spirit/limits/script.js');
const SUBJECT = 'spirit/app/testicle/lab/script.js';
const LABTYPE = 'spirit/type/object/lab/script.js';

let M = null;
const until = LOADER.requireScript('spirit/testicle/headLessChrome/script.js').until;
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const code = async function (f) { try { await f(); return ''; } catch (e) { return String((e && (e.refusal || e.code)) || ''); } };
const listening = function (port) {
  return new Promise(function (resolve) {
    const s = net.connect({ port: port, host: '127.0.0.1' });
    s.once('connect', function () { s.destroy(); resolve(true); });
    s.once('error', function () { resolve(false); });
  });
};
const closed = function (port) { return until(function () { return listening(port).then(function (on) { return !on; }); }, 5000); };
const drain = async function () {
  if (!M) return;
  for (const s of M.slots()) if (s.state === 'held') await M.give({ id: s.id });
};
const MARKER = 'spirit/run/spirit/zzLabMarker/script.js';
const MARKED = 'module.exports = { marker: 1 };\n';
const H = { free: null, all: [], holder: null, reaped: null };
const slotNow = function (id) { return M.slots().filter(function (x) { return x.id === id; })[0]; };
test.after(async function () { await drain(); if (H.holder) H.holder.kill(); });

test.run('spirit/app/testicle/lab/script.js exists and loads, handing out hand, give, reap and slots', 0.2, async function () {
  try { M = LOADER.requireScript(SUBJECT); } catch (e) { M = null; }
  if (!M || !['hand', 'give', 'reap', 'slots'].every(function (k) { return typeof M[k] === 'function'; })) return false;
  H.free = M.slots();
  H.holder = jobRun.run({ command: process.execPath, args: ['-e', 'setInterval(function () {}, 1000000)'] });
  const files = [{ 'a/b.txt': 'one', 'c.txt': 'two' }, { 'x.txt': 'b' }, {}, { 'g.txt': 'g' }, { 'm.txt': 'm' }, {}, { [MARKER]: MARKED }, {}];
  const asked = files.map(function (f, i) { return M.hand({ files: f }, { pid: i === 3 ? H.holder.pid : process.pid }); });
  try { H.all = await Promise.all(asked); } catch (e) { H.all = []; return false; }
  return H.all.length === L.MAX_LAB_NODES;
}, test.limit.long, { setup: true, why: 'it starts the node of every slot of the lab, all at once, for every check to reuse' });
test.run('slots is a lab: MAX_LAB_NODES free slots the lab type accepts', 0.2, function () {
  const s = H.free;
  return (!!s && s.length === L.MAX_LAB_NODES && s.every(function (x) { return x.state === 'free' && x.port === 0 && x.since === 0 && x.holder === ''; }) && LOADER.requireScript(LABTYPE).isValid(s) === true) || false;
}, test.limit.quick);
test.run('hand answers a held slot of the lab: the caller as holder, a time, the folder holding the planted files', 0.4, function () {
  const s = H.all[0];
  if (!M || !s) return false;
  return (s.state === 'held' && s.holder === String(process.pid) && s.since > 0 && fs.readFileSync(path.join(s.folder, 'a', 'b.txt'), 'utf8') === 'one' && fs.readFileSync(path.join(s.folder, 'c.txt'), 'utf8') === 'two' &&
    LOADER.requireScript(LABTYPE).isValid(M.slots()) === true && slotNow(s.id).state === 'held') || false;
}, test.limit.quick);
test.run('a hand with every slot held waits, and is answered the slot a give frees', 0.8, async function () {
  if (!M || H.all.length !== L.MAX_LAB_NODES) return false;
  let answeredAt = 0;
  const waiting = M.hand({ files: { 'late.txt': 'x' } }, { pid: process.pid }).then(function (s) { answeredAt = Date.now(); return s; });
  await new Promise(function (r) { setImmediate(r); });
  const stillWaiting = answeredAt === 0;
  const gaveAt = Date.now();
  const freedId = H.all[2].id;
  await M.give({ id: freedId });
  const s = await waiting;
  H.all[2] = s;
  return (stillWaiting && answeredAt >= gaveAt && s.id === freedId && s.state === 'held' && fs.existsSync(path.join(s.folder, 'late.txt'))) || false;
}, test.limit.slow, { why: 'the slot a give frees starts its node again' });
test.run('each hand answers a slot of its own, and give frees it and empties its folder', 0.4, async function () {
  const a = H.all[0];
  const b = H.all[1];
  if (!M || !a || !b) return false;
  const apart = a.id !== b.id && a.folder !== b.folder;
  const freed = await M.give({ id: a.id });
  return (apart && freed.state === 'free' && freed.holder === '' && freed.port === 0 && freed.since === 0 && !fs.existsSync(a.folder) && fs.existsSync(b.folder)) || false;
}, test.limit.quick);
test.run('give of a slot not in the lab is refused no-such-slot', 0.4, async function () {
  if (!M) return false;
  return ((await code(function () { return M.give({ id: 'lab99' }); })) === 'no-such-slot' && (await code(function () { return M.give({ id: 'elsewhere' }); })) === 'no-such-slot') || false;
}, test.limit.quick);
test.run('a file whose path leaves the slot folder is refused bad-request and no slot stays held', 0.4, async function () {
  if (!M) return false;
  const held = function () { return M.slots().filter(function (s) { return s.state === 'held'; }).length; };
  const before = held();
  const c = await code(function () { return M.hand({ files: { '../escape.txt': 'x' } }, { pid: process.pid }); });
  return (c === 'bad-request' && held() === before) || false;
}, test.limit.quick);
test.run('reap takes back the slot of a holder whose process has ended, and leaves a living holder its slot', 0.8, async function () {
  const gone = H.all[3];
  const mine = H.all[4];
  if (!M || !gone || !mine || !H.holder) return false;
  H.holder.kill();
  await H.holder.done;
  H.holder = null;
  await M.reap();
  H.reaped = gone;
  return (slotNow(gone.id).state === 'free' && !fs.existsSync(gone.folder) && slotNow(mine.id).state === 'held' && fs.existsSync(mine.folder)) || false;
}, test.limit.quick);
test.run('a held slot has a node up: a port that answers, and give ends it', 0.8, async function () {
  const s = H.all[4];
  if (!M || !s) return false;
  const up = s.port > 0 && await listening(s.port);
  const freed = await M.give({ id: s.id });
  return (up && freed.port === 0 && await closed(s.port)) || false;
}, test.limit.quick);
test.run('reap ends the node of a slot it takes back', 0.8, async function () {
  const s = H.reaped;
  return (!!s && s.port > 0 && await closed(s.port)) || false;
}, test.limit.quick);

const RUN = spirit.runRoot;
const SPIRIT_CALL = function (port, call) {
  return fetch('http://127.0.0.1:' + port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: {} }) }).then(function (r) { return r.status; }, function () { return 0; });
};
const answers = async function (port, call) {
  return until(function () { return SPIRIT_CALL(port, call).then(function (status) { return status === 200; }); }, 30000);
};
test.run('a held slot runs a real spirit node: its port answers the spirit verb spirit.branch', 0.9, async function () {
  const s = H.all[5];
  return (!!s && s.port > 0 && await answers(s.port, 'spirit.branch')) || false;
}, test.limit.quick);
test.run('the planted files are the tree the node runs: the slot holds the checkout tree with the planted files on it, and the checkout itself is not touched', 0.9, async function () {
  const s = H.all[6];
  if (!s) return false;
  const tree = fs.existsSync(path.join(s.folder, 'spirit', 'run', 'spirit', 'server', 'script.js')) && fs.existsSync(path.join(s.folder, 'spirit', 'run', 'spirit', 'script.js'));
  let marked = false;
  try { marked = fs.readFileSync(path.join(s.folder, MARKER), 'utf8') === MARKED; } catch (e) { marked = false; }
  return (tree && marked && !fs.existsSync(path.join(RUN, 'spirit', 'zzLabMarker')) && s.port > 0 && await answers(s.port, 'spirit.branch')) || false;
}, test.limit.quick);
test.run('give ends the real node: its port no longer answers', 0.9, async function () {
  const s = H.all[7];
  if (!M || !s) return false;
  const up = await answers(s.port, 'spirit.branch');
  await M.give({ id: s.id });
  return (up && await closed(s.port)) || false;
}, test.limit.quick);
test.run('the node of a slot runs without debug mode: asked to turn it on, it does not answer debug true', 0.9, async function () {
  const s = H.all[2];
  if (!s || !(await answers(s.port, 'spirit.branch'))) return false;
  const r = await fetch('http://127.0.0.1:' + s.port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.debug', args: { debug: { on: true } } }) });
  let body = null; try { body = await r.json(); } catch (e) { body = null; }
  return !(r.status === 200 && body && body.debug === true) || false;
}, test.limit.quick);
test.run('the node of a slot is closed to every origin: a call carrying an Origin header is answered with no allow-origin header', 0.9, async function () {
  const s = H.all[1];
  if (!s || !(await answers(s.port, 'spirit.branch'))) return false;
  const r = await fetch('http://127.0.0.1:' + s.port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:9' }, body: JSON.stringify({ call: 'spirit.branch', args: {} }) });
  return r.headers.get('access-control-allow-origin') === null || false;
}, test.limit.quick);
