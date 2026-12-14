'use strict';


require('../script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');

function createEvents(o) {
  function subscribe(fn, opts) {
    const packets = (opts && opts.packets) || 'none';
    const tell = function (kind) { return function (data) { try { fn(kind, data); } catch (e) {  } }; };
    const onJobUpdated = tell('job-updated');
    const onJobDeleted = tell('job-deleted');
    const onJobAlive = tell('job-updated');
    o.jobs.events.on('job-updated', onJobUpdated);
    o.jobs.events.on('job-deleted', onJobDeleted);
    o.jobs.events.on('job-alive', onJobAlive);
    const offRelayEvent = o.relayEvents.subscribe(tell('relay-event'));
    const offPeerStatus = o.peerStatus ? o.peerStatus.subscribe(tell('spirit.peer')) : function () {};
    const onPacket = function (message) {
      const plain = Object.assign({}, message);
      delete plain.envelope;
      tell('packet')(plain);
    };
    const offArrival = packets === 'take' ? o.arrivals.subscribe(onPacket) : packets === 'witness' ? o.arrivals.witness(onPacket) : function () {};
    const offContactRename = o.renames.subscribe(tell('contact.rename'));
    let off = false;
    return function unsubscribe() {
      if (off) return;
      off = true;
      o.jobs.events.off('job-updated', onJobUpdated);
      o.jobs.events.off('job-deleted', onJobDeleted);
      o.jobs.events.off('job-alive', onJobAlive);
      offArrival();
      offRelayEvent();
      offPeerStatus();
      offContactRename();
    };
  }

  function handleSubscribe(req, res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    });
    let wroteAt = Date.now();
    const asServer = req.headers['x-spirit-reader'] === 'server';
    const fileServable = fileSystem.fileServable;
    const hidden = function (kind, data) {
      const c = kind === 'job-updated' && data && data.id === 'spirit.fs' && data.data ? data.data.command : null;
      return !asServer && !!c && !!c.path && !fileServable(String(c.path));
    };
    const pageJob = function (j) {
      const c = !asServer && j && j.id === 'spirit.fs' && j.data ? j.data.command : null;
      return c && c.path && !fileServable(String(c.path)) ? Object.assign({}, j, { data: {} }) : j;
    };
    const write = function (kind, data) {
      if (hidden(kind, data)) return;
      if (kind === 'snapshot' && data && Array.isArray(data.jobs)) data = Object.assign({}, data, { jobs: data.jobs.map(pageJob) });
      wroteAt = Date.now();
      res.write('event: ' + kind + '\ndata: ' + JSON.stringify(data) + '\n\n');
    };

    write('snapshot', { jobs: o.jobs.listJobs() });
    o.jobs.listJobs().filter(function (j) { return j.kind === 'permanent' && j.id !== 'spirit.fs'; }).forEach(function (j) {
      (typeof o.jobs.newsOf === 'function' ? o.jobs.newsOf(j) : [j]).forEach(function (one) { write('job-updated', one); });
    });
    const fsJob = o.jobs.getJob ? o.jobs.getJob('spirit.fs') : null;
    if (fsJob) {
      spirit.requireScript('spirit/fs/dataset/script.js').commands().forEach(function (command) { write('job-updated', Object.assign({}, fsJob, { data: { command: command } })); });
      write('job-updated', Object.assign({}, fsJob, { data: { treeComplete: true } }));
    }

    const off = subscribe(write, { packets: asServer ? 'witness' : 'take' });
    if (!asServer && typeof o.pageConnected === 'function') { try { o.pageConnected(); } catch (e) {  } }

    o.pageStreams.add(res);
    const BEAT_MS = 1000;
    const heartbeat = setInterval(function () { if (Date.now() - wroteAt >= BEAT_MS) { wroteAt = Date.now(); res.write(':\n\n'); } }, BEAT_MS / 4);

    let torndown = false;
    function teardown() {
      if (torndown) return;
      torndown = true;
      o.pageStreams.delete(res);
      clearInterval(heartbeat);
      off();
    }
    res.on('close', teardown);
    req.on('error', teardown);
    res.on('error', teardown);
  }

  function handlePublish(req, res) {
    o.readJsonBody(req).then(function (whole) {
      const id = String((whole && whole.id) || '');
      const body = Object.assign({}, whole);
      delete body.id;
      const appBytes = body.app && typeof body.app === 'object' ? Buffer.byteLength(JSON.stringify(body.app), 'utf8') : 0;
      if (appBytes > limits.PAYLOAD_MAX) {
        res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, code: 'app-request-too-large', error: 'the published object is too large', extra: { bytes: appBytes, max: limits.PAYLOAD_MAX } }));
        return;
      }
      const job = o.jobs.updateJob(id, body);
      if (!job) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(job));
    }).catch(function (e) { o.bodyRefused(req, res, e); });
  }

  return { subscribe: subscribe, handleSubscribe: handleSubscribe, handlePublish: handlePublish };
}

module.exports = { createEvents: createEvents };
