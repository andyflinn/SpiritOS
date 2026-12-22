'use strict';

const PAYLOAD_MAX = spirit.requireScript('spirit/limits/script.js').PAYLOAD_MAX;
const JOB = String(process.env.SPIRIT_JOB_ID || '');
const spiritAsked = JOB ? spirit.requireScript('spirit/script.js') : null;
if (spiritAsked) spiritAsked.then(null, function () {  });
let openJob = null;
let told = null;
function watch(fn) { told = typeof fn === 'function' ? fn : null; }

function refusal(code, why) { const e = new Error(why); e.code = code; return e; }
function bytesOf(o) { try { return Buffer.byteLength(JSON.stringify(o), 'utf8'); } catch (e) { return -1; } }

const sending = new Set();
let lastSent = Promise.resolve();
function report(patch) {
  if (!JOB) return Promise.reject(refusal('no-job', 'this process was not started by a node as a job (SPIRIT_JOB_ID is unset)'));
  const row = Object.assign({ id: JOB }, patch);
  const one = lastSent.then(function () { return spiritAsked; }).then(function (event) { return event.publish(row); });
  lastSent = one.then(null, function () {  });
  sending.add(one);
  const over = function () { sending.delete(one); };
  one.then(over, over);
  return one;
}
function settled() {
  if (!sending.size) return Promise.resolve();
  return Promise.all(Array.from(sending, function (p) { return p.then(null, function () {  }); })).then(settled);
}
function log(message) { return report({ logMessage: message }); }
function complete(data) { return report({ status: 'completed', data: data }); }
function fail(e) { return report({ status: 'failed', data: { error: String(e) } }); }
function publish(obj) {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const size = bytesOf(obj);
  if (size < 0) return false;
  const send = function (o) { Promise.resolve(report({ app: o })).catch(function () {  }); };
  if (size > PAYLOAD_MAX) {
    process.stderr.write('publish-too-large: ' + size + ' bytes, the limit is ' + PAYLOAD_MAX + '\n');
    send({ dropped: { bytes: size, max: PAYLOAD_MAX } });
    return false;
  }
  send(obj);
  return true;
}
function cycle(job) {
  const one = { job: job };
  const size = bytesOf(one);
  if (size < 0) return Promise.resolve(false);
  if (size > PAYLOAD_MAX) return Promise.resolve(publish(one));
  if (told) told(one);
  return report({ app: one }).then(function () { return true; }, function () { return false; });
}
function start(name) {
  if (openJob !== null) return Promise.reject(refusal('job-open', 'a job is open: ' + openJob + '; end it before starting ' + String(name || '')));
  openJob = String(name || '');
  return cycle({ state: 'start', name: openJob });
}
function progress(done, total, text, eta) {
  const one = { state: 'progress', name: openJob === null ? '' : openJob, done: Number(done) || 0, total: Number(total) || 0, text: String(text || '') };
  if (typeof eta === 'number' && isFinite(eta) && eta >= 0) one.eta = Math.floor(eta);
  return cycle(one);
}
function end(result) {
  const one = { state: 'end', name: openJob === null ? '' : openJob };
  openJob = null;
  if (result instanceof Error) one.logError = String(result.message || result);
  else if (result !== undefined) one.result = result;
  return cycle(one);
}

module.exports = { watch: watch, settled: settled, report: report, log: log, complete: complete, fail: fail, publish: publish, cycle: cycle, start: start, progress: progress, end: end };
