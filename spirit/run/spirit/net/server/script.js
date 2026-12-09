'use strict';
require('../../script.js');
const http = require('http');
const https = require('https');
const netFence = spirit.requireScript('spirit/net/fence/script.js');

function verbs(node) {
  const readJsonBody = node.readJsonBody;
  return {
    'fetch': { handler: function (req, res) {
      readJsonBody(req).then(function (body) {
        if (!body.url) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'url is required' }));
          return;
        }
        let target = null;
        try { target = new URL(body.url); } catch (err) { target = null; }
        if (!target || (target.protocol !== 'https:' && target.protocol !== 'http:')) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'url must be http or https' }));
          return;
        }
        const targetHost = target.hostname.toLowerCase();
        if (netFence.isThisMachine(targetHost)) {
          res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'this-machine', error: 'net.fetch does not reach this machine: ' + targetHost }));
          return;
        }
        const method = String(body.method || 'GET').toUpperCase();
        const headers = Object.assign({}, body.body !== undefined ? { 'Content-Type': 'application/json' } : {}, body.headers || {});
        const payload = body.body !== undefined ? JSON.stringify(body.body) : null;
        if (payload !== null) headers['Content-Length'] = Buffer.byteLength(payload);
        let answered = false;
        function answer(status, text) {
          if (answered) return;
          answered = true;
          res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(text);
        }
        const lib = target.protocol === 'https:' ? https : http;
        const out = lib.request(target, { method: method, headers: headers, lookup: netFence.lookup }, function (reply) {
          if (answered) { reply.resume(); return; }
          answered = true;
          const type = String(reply.headers['content-type'] || 'application/octet-stream');
          res.writeHead(reply.statusCode, { 'Content-Type': type });
          reply.pipe(res);
          reply.on('error', function () { try { res.end(); } catch (e) {  } });
        });
        if (typeof body.timeoutMs === 'number' && body.timeoutMs > 0) {
          out.setTimeout(body.timeoutMs, function () {
            answer(502, JSON.stringify({ error: 'proxy request timed out' }));
            out.destroy();
          });
        }
        out.on('error', function (err) {
          if (err && err.code === 'this-machine') { answer(403, JSON.stringify({ ok: false, code: 'this-machine', error: err.message })); return; }
          answer(502, JSON.stringify({ error: 'proxy target unreachable' }));
        });
        req.on('close', function () { if (!answered) out.destroy(); });
        out.end(payload === null ? undefined : payload);
      }).catch(function (e) { node.bodyRefused(req, res, e); });
    } },
  };
}

module.exports = { verbs: verbs };
