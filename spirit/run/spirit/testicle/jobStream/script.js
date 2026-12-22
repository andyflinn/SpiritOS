'use strict';
(function () {

const MOST_MS = 1500;
const POLL_MS = 50;

async function jobsOf(base, options) {
  const wait = options && Number(options.ms) > 0 ? Number(options.ms) : MOST_MS;
  const ctl = new AbortController();
  const jobs = new Map();
  let text = '';
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    const until = Date.now() + wait;
    let seen = false;
    while (Date.now() < until) {
      const got = await Promise.race([reader.read(), new Promise(function (res) { setTimeout(function () { res(null); }, POLL_MS); })]);
      if (got === null) { if (seen) break; continue; }
      if (got.done) break;
      text += dec.decode(got.value, { stream: true });
      if (!seen && text.indexOf('event: snapshot') !== -1 && text.indexOf('\n\n', text.indexOf('event: snapshot')) !== -1) seen = true;
    }
  } catch (e) {  }
  ctl.abort();
  text.split('\n\n').forEach(function (block) {
    const kind = (/^event: (.+)$/m.exec(block) || [])[1];
    const data = (/^data: (.+)$/m.exec(block) || [])[1];
    if (!data) return;
    let d = null;
    try { d = JSON.parse(data); } catch (e) { return; }
    if (kind === 'snapshot' && d && Array.isArray(d.jobs)) d.jobs.forEach(function (j) { if (j && j.id) jobs.set(j.id, Object.assign({}, jobs.get(j.id) || {}, j)); });
    if (kind === 'job-updated' && d && d.id) jobs.set(d.id, Object.assign({}, jobs.get(d.id) || {}, d));
  });
  return Array.from(jobs.values());
}

async function jobOf(base, id, options) {
  const all = await jobsOf(base, options);
  return all.filter(function (j) { return j.id === id; })[0] || null;
}

if (typeof module !== 'undefined' && module) module.exports = { jobsOf: jobsOf, jobOf: jobOf };
}());
