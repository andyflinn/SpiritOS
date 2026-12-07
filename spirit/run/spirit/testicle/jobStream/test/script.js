'use strict';

// spirit/run/spirit/testicle/jobStream/test/script.js
// The tests of spirit/testicle/jobStream/script.js, and of no other module (spec: ./script.md; goal/G49.55). A stand-in node of this test's own,
// on this machine, answers spirit.subscribe with a snapshot of jobs and one later update of a job; what jobsOf and jobOf hand back is judged.
const http = require('http');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = 'spirit/testicle/jobStream/script.js';

const W = { server: null, base: '', calls: [] };
test.after(function () { try { if (W.server) W.server.close(); } catch (e) { /* gone */ } });

let T = null;
test.run('the module loads and hands out jobsOf and jobOf', 0.2, function () {
  try { T = SPIRIT.requireScript(FILE); } catch (e) { T = null; }
  return (!!T && typeof T.jobsOf === 'function' && typeof T.jobOf === 'function') || false;
}, test.limit.quick);
test.run('a stand-in node that streams a snapshot of two jobs and then an update of one comes up', 0.2, async function () {
  W.server = http.createServer(function (q, s) {
    let raw = '';
    q.on('data', function (d) { raw += d; });
    q.on('end', function () {
      let body = null; try { body = JSON.parse(raw); } catch (e) { body = null; }
      W.calls.push({ call: body && body.call, reader: q.headers['x-spirit-reader'] });
      s.writeHead(200, { 'content-type': 'text/event-stream' });
      s.write('event: snapshot\ndata: ' + JSON.stringify({ jobs: [{ id: 'job.a', status: 'running', log: [] }, { id: 'job.b', status: 'done', data: { pid: 7 } }] }) + '\n\n');
      setTimeout(function () { s.write('event: job-updated\ndata: ' + JSON.stringify({ id: 'job.a', data: { pid: 42 }, app: { said: 'hello' } }) + '\n\n'); }, 100);
    });
  });
  await new Promise(function (r) { W.server.listen(0, '127.0.0.1', r); });
  W.base = 'http://127.0.0.1:' + W.server.address().port;
  return !!W.base || false;
}, test.limit.quick);
test.run('jobsOf asks spirit.subscribe as a reader and answers every job of the snapshot', 0.2, async function () {
  if (!T || !W.base) return false;
  const all = await T.jobsOf(W.base, { ms: 800 });
  const ids = all.map(function (j) { return j.id; }).sort().join(',');
  return (ids === 'job.a,job.b' && W.calls.length === 1 && W.calls[0].call === 'spirit.subscribe' && W.calls[0].reader === 'server') || false;
}, test.limit.slow, { why: 'it reads a stream for a moment' });
test.run('a job the stream then updated holds the update merged into it: its data and its app', 0.2, async function () {
  if (!T || !W.base) return false;
  const a = await T.jobOf(W.base, 'job.a', { ms: 800 });
  return (!!a && a.status === 'running' && !!a.data && a.data.pid === 42 && !!a.app && a.app.said === 'hello') || false;
}, test.limit.slow, { why: 'it reads a stream for a moment' });
test.run('a job the snapshot holds with its data keeps it, and a job nobody streamed answers null', 0.2, async function () {
  if (!T || !W.base) return false;
  const b = await T.jobOf(W.base, 'job.b', { ms: 800 });
  const none = await T.jobOf(W.base, 'job.zz', { ms: 800 });
  return (!!b && b.data.pid === 7 && none === null) || false;
}, test.limit.slow, { why: 'it reads a stream for a moment, twice' });
test.run('a base that answers nothing gives no jobs, not a throw', 0.2, async function () {
  if (!T) return false;
  const all = await T.jobsOf('http://127.0.0.1:1', { ms: 500 });
  return (Array.isArray(all) && all.length === 0) || false;
}, test.limit.slow, { why: 'it tries a closed port' });
