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
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const code = async function (f) { try { await f(); return ''; } catch (e) { return String((e && (e.refusal || e.code)) || ''); } };
const listening = function (port) {
  return new Promise(function (resolve) {
    const s = net.connect({ port: port, host: '127.0.0.1' });
    s.once('connect', function () { s.destroy(); resolve(true); });
    s.once('error', function () { resolve(false); });
  });
};
const closed = function (port) { return until(function () { return listening(port).then(function (on) { return !on; }); }, 5000); };
const deadPid = function () {
  const c = childNode.run({ args: ['-e', 'process.stdout.write(String(process.pid))'] });
  return Number(c.stdout);
};
const drain = async function () {
  if (!M) return;
  for (const s of M.slots()) if (s.state === 'held') await M.give({ id: s.id });
};

test.run('spirit/app/testicle/lab/script.js exists and loads, handing out hand, restart, give, reap and slots', 0.2, function () {
  try { M = LOADER.requireScript(SUBJECT); } catch (e) { M = null; }
  return (!!M && ['hand', 'restart', 'give', 'reap', 'slots'].every(function (k) { return typeof M[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('slots is a lab: MAX_LAB_NODES free slots the lab type accepts', 0.2, function () {
  if (!M) return false;
  const s = M.slots();
  return (s.length === L.MAX_LAB_NODES && s.every(function (x) { return x.state === 'free' && x.port === 0 && x.since === 0 && x.holder === ''; }) && LOADER.requireScript(LABTYPE).isValid(s) === true) || false;
}, test.limit.quick);
test.run('hand answers a held slot of the lab: the caller as holder, a time, the folder holding the planted files', 0.4, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: { 'a/b.txt': 'one', 'c.txt': 'two' } }, { pid: process.pid });
    const ok = s.state === 'held' && s.holder === String(process.pid) && s.since > 0 && fs.readFileSync(path.join(s.folder, 'a', 'b.txt'), 'utf8') === 'one' && fs.readFileSync(path.join(s.folder, 'c.txt'), 'utf8') === 'two' &&
      LOADER.requireScript(LABTYPE).isValid(M.slots()) === true && M.slots().filter(function (x) { return x.id === s.id; })[0].state === 'held';
    await M.give({ id: s.id });
    return ok || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('each hand answers a slot of its own, and give frees it and empties its folder', 0.4, async function () {
  if (!M) return false;
  try {
    const a = await M.hand({ files: { 'x.txt': 'a' } }, { pid: process.pid });
    const b = await M.hand({ files: { 'x.txt': 'b' } }, { pid: process.pid });
    const apart = a.id !== b.id && a.folder !== b.folder;
    const freed = await M.give({ id: a.id });
    return (apart && freed.state === 'free' && freed.holder === '' && freed.port === 0 && freed.since === 0 && !fs.existsSync(a.folder) && fs.existsSync(b.folder)) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('a hand with every slot held waits, and is answered the slot a give frees', 0.8, async function () {
  if (!M) return false;
  try {
    const asked = [];
    for (let i = 0; i < L.MAX_LAB_NODES; i++) asked.push(M.hand({ files: {} }, { pid: process.pid }));
    const held = await Promise.all(asked);
    let answeredAt = 0;
    const waiting = M.hand({ files: { 'late.txt': 'x' } }, { pid: process.pid }).then(function (s) { answeredAt = Date.now(); return s; });
    await new Promise(function (r) { setImmediate(r); });
    const stillWaiting = answeredAt === 0;
    const gaveAt = Date.now();
    await M.give({ id: held[2].id });
    const s = await waiting;
    return (stillWaiting && answeredAt >= gaveAt && s.id === held[2].id && s.state === 'held' && fs.existsSync(path.join(s.folder, 'late.txt'))) || false;
  } finally { await drain(); }
}, test.limit.long, { why: 'it starts one real node per slot, all at once' });
test.run('give and restart of a slot not in the lab are refused no-such-slot', 0.4, async function () {
  if (!M) return false;
  return ((await code(function () { return M.give({ id: 'lab99' }); })) === 'no-such-slot' && (await code(function () { return M.restart({ id: 'lab99' }); })) === 'no-such-slot' && (await code(function () { return M.give({ id: 'elsewhere' }); })) === 'no-such-slot') || false;
}, test.limit.quick);
test.run('restart of a free slot is refused slot-free', 0.4, async function () {
  if (!M) return false;
  return (await code(function () { return M.restart({ id: 'laba' }); })) === 'slot-free' || false;
}, test.limit.quick);
test.run('a file whose path leaves the slot folder is refused bad-request and no slot stays held', 0.4, async function () {
  if (!M) return false;
  try {
    const c = await code(function () { return M.hand({ files: { '../escape.txt': 'x' } }, { pid: process.pid }); });
    return (c === 'bad-request' && M.slots().every(function (s) { return s.state === 'free'; })) || false;
  } finally { await drain(); }
}, test.limit.quick);
test.run('reap takes back the slot of a holder whose process has ended, and leaves a living holder its slot', 0.8, async function () {
  if (!M) return false;
  try {
    const gone = await M.hand({ files: { 'g.txt': 'g' } }, { pid: deadPid() });
    const mine = await M.hand({ files: { 'm.txt': 'm' } }, { pid: process.pid });
    await M.reap();
    const after = M.slots();
    const g = after.filter(function (s) { return s.id === gone.id; })[0];
    const m = after.filter(function (s) { return s.id === mine.id; })[0];
    return (g.state === 'free' && !fs.existsSync(gone.folder) && m.state === 'held' && fs.existsSync(mine.folder)) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('a held slot has a node up: a port that answers, and give ends it', 0.8, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    const up = s.port > 0 && await listening(s.port);
    const freed = await M.give({ id: s.id });
    return (up && freed.port === 0 && await closed(s.port)) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'it waits for processes and ports' });
test.run('restart keeps the folder and its files, starts a new process on a new port, and the old port is closed', 0.8, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: { 'keep.txt': 'kept' } }, { pid: process.pid });
    const r = await M.restart({ id: s.id });
    return (r.id === s.id && r.folder === s.folder && r.state === 'held' && r.port > 0 && r.port !== s.port && await listening(r.port) && await closed(s.port) &&
      fs.readFileSync(path.join(s.folder, 'keep.txt'), 'utf8') === 'kept') || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'it waits for processes and ports' });
test.run('reap ends the node of a slot it takes back', 0.8, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: deadPid() });
    const was = s.port > 0 && await listening(s.port);
    await M.reap();
    return (was && await closed(s.port)) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'it waits for processes and ports' });

const RUN = spirit.runRoot;
const SPIRIT_CALL = function (port, call) {
  return fetch('http://127.0.0.1:' + port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: {} }) }).then(function (r) { return r.status; }, function () { return 0; });
};
const answers = async function (port, call) {
  return until(function () { return SPIRIT_CALL(port, call).then(function (status) { return status === 200; }); }, 30000);
};
test.run('a held slot runs a real spirit node: its port answers the spirit verb spirit.branch', 0.9, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    return (s.port > 0 && await answers(s.port, 'spirit.branch')) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('the planted files are the tree the node runs: the slot holds the checkout tree with the planted files on it, and the checkout itself is not touched', 0.9, async function () {
  if (!M) return false;
  const rel = 'spirit/run/spirit/zzLabMarker/script.js';
  try {
    const s = await M.hand({ files: { [rel]: 'module.exports = { marker: 1 };\n' } }, { pid: process.pid });
    const tree = fs.existsSync(path.join(s.folder, 'spirit', 'run', 'spirit', 'server', 'script.js')) && fs.existsSync(path.join(s.folder, 'spirit', 'run', 'spirit', 'script.js'));
    const marked = fs.readFileSync(path.join(s.folder, rel), 'utf8') === 'module.exports = { marker: 1 };\n';
    return (tree && marked && !fs.existsSync(path.join(RUN, 'spirit', 'zzLabMarker')) && s.port > 0 && await answers(s.port, 'spirit.branch')) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('restart of a real node answers spirit.branch on the new port, and the old port is closed', 0.9, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    const r = await M.restart({ id: s.id });
    return (r.port > 0 && r.port !== s.port && await answers(r.port, 'spirit.branch') && !(await listening(s.port))) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('give ends the real node: its port no longer answers', 0.9, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    const up = await answers(s.port, 'spirit.branch');
    await M.give({ id: s.id });
    return (up && await closed(s.port)) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('the node of a slot runs without debug mode: asked to turn it on, it does not answer debug true', 0.9, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    if (!(await answers(s.port, 'spirit.branch'))) return false;
    const r = await fetch('http://127.0.0.1:' + s.port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.debug', args: { debug: { on: true } } }) });
    let body = null; try { body = await r.json(); } catch (e) { body = null; }
    return !(r.status === 200 && body && body.debug === true) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
test.run('the node of a slot is closed to every origin: a call carrying an Origin header is answered with no allow-origin header', 0.9, async function () {
  if (!M) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    if (!(await answers(s.port, 'spirit.branch'))) return false;
    const r = await fetch('http://127.0.0.1:' + s.port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:9' }, body: JSON.stringify({ call: 'spirit.branch', args: {} }) });
    return r.headers.get('access-control-allow-origin') === null || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });
