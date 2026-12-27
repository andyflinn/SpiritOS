'use strict';
(function () {
const spiritErrors = spirit.requireScript('spirit/error/script.js');

function verbs(node) {
  const jobs = node.jobs;
  const readJsonBody = node.readJsonBody;
  const bodyRefused = node.bodyRefused;
  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }
  function jobPlain(job) {
    const out = Object.assign({}, job);
    delete out.data;
    delete out.app;
    Object.keys(out).filter(function (k) { return k.charAt(0) === '_'; }).forEach(function (k) { delete out[k]; });
    return out;
  }
  function notFound(res, text) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(text);
  }
  return {
    'search': { handler: node.proxyVerb(function (b) { return node.nodeSearches.jobsSearch(b); }) },
    'get': { handler: node.proxyVerb(function (b) { return node.nodeSearches.jobsGet(b); }) },
    'create': { handler: function (req, res) {
      readJsonBody(req).then(function (body) {
        let args = [];
        try { args = body.args ? JSON.parse(String(body.args)) : []; } catch (e) { args = null; }
        if (!Array.isArray(args) || !args.every(function (x) { return typeof x === 'string'; })) {
          json(res, 400, { ok: false, code: 'bad-request', error: 'args is a JSON list of strings' });
          return;
        }
        let job = null;
        try { job = jobs.startJob(body.command, args, { type: body.type }); }
        catch (e) {
          if (e && (e.refusal === 'process-not-included' || e.refusal === 'not-a-process' || e.refusal === 'already-running')) {
            const known = spiritErrors.byCode(e.refusal);
            json(res, known.status, { ok: false, code: e.refusal, error: known.text, process: e.process });
            return;
          }
          throw e;
        }
        json(res, 201, jobPlain(job));
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
    'cancel': { handler: function (req, res) {
      return readJsonBody(req).then(function (body) {
        const id = String((body && body.id) || '');
        const job = jobs.cancelJob(id);
        if (!job) { notFound(res, 'Not found'); return; }
        return jobs.runEnded(id).then(function () { json(res, 200, jobPlain(job)); });
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
    'delete': { handler: function (req, res) {
      return readJsonBody(req).then(function (body) {
        if (!jobs.deleteJob(String((body && body.id) || ''))) { notFound(res, 'Not found, or job is not yet in a terminal state'); return; }
        res.writeHead(204);
        res.end();
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
  };
}

if (typeof module !== 'undefined' && module) module.exports = { verbs: verbs };
}());
