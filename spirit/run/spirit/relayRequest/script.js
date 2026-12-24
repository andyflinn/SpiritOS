'use strict';


const http = require('http');
const https = require('https');
const { PassThrough } = require('stream');
const readBody = spirit.requireScript('spirit/server/script.js').readBody;
const limits = spirit.requireScript('spirit/limits/script.js');
const assertRelayUrl = spirit.requireScript('spirit/relayUrl/script.js').assertRelayUrl;

const RELAY_ANSWER_DEADLINE_MS = 30000;

function request(target, options, answer) {
  var url = typeof target === 'string' ? new URL(target) : target;
  return (url.protocol === 'https:' ? https : http).request(url, options || {}, answer);
}


function relayRequest(relayUrl, method, pathname, bodyObj, extraHeaders, opts) {
  var o = opts && typeof opts === 'object' ? opts : {};
  var timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : RELAY_ANSWER_DEADLINE_MS;
  var answerMax = Number(o.answerMax) > 0 ? Number(o.answerMax) : limits.BODY_MAX;
  return new Promise(function (resolve, reject) {
    var target;
    try { target = assertRelayUrl(relayUrl + pathname); }
    catch (e) { reject(e); return; }
    var payload = bodyObj == null ? '' : JSON.stringify(bodyObj);
    var done = false;
    var deadline = null;
    function finish(err, answer) {
      if (done) return;
      done = true;
      clearTimeout(deadline);
      if (err) reject(err); else resolve(answer);
    }
    var lib = target.protocol === 'https:' ? https : http;
    var req = lib.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      path: target.pathname + target.search,
      method: method,
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Host': target.host
      }, extraHeaders || {})
    }, function (res) {
      readBody(res, {
        max: answerMax,
        code: 'relay-answer-too-large',
        message: 'relay answer too large',
      }).then(function (text) {
        finish(null, { status: res.statusCode, text: text });
      }, function (e) { finish(e); });
    });
    deadline = setTimeout(function () {
      var err = new Error('the relay did not answer within ' + timeoutMs + ' ms');
      err.code = 'relay-did-not-answer';
      finish(err);
      req.destroy();
    }, timeoutMs);
    req.on('error', function (e) { finish(e); });
    req.end(payload);
  });
}

function pipeRequest(pipePath, method, pathname, bodyText, opts) {
  var o = opts || {};
  var timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 10000;
  var answerMax = Number(o.answerMax) > 0 ? Number(o.answerMax) : Infinity;
  return new Promise(function (resolve) {
    var done = false;
    var deadline = null;
    function finish(answer) { if (!done) { done = true; clearTimeout(deadline); resolve(answer); } }
    var payload = bodyText == null ? '' : String(bodyText);
    var headers = { 'Content-Length': Buffer.byteLength(payload), 'Host': 'localhost' };
    if (o.type) headers['Content-Type'] = String(o.type);
    if (o.headers) Object.keys(o.headers).forEach(function (h) { headers[h] = String(o.headers[h]); });
    var lib = http;
    var req = lib.request({
      socketPath: String(pipePath || ''),
      path: String(pathname || '/'),
      method: String(method || 'GET').toUpperCase(),
      headers: headers,
    }, function (res) {
      readBody(res, { max: answerMax, code: 'app-answer-too-large' }).then(function (text) {
        const answer = {
          status: res.statusCode,
          text: text,
          type: String(res.headers['content-type'] || ''),
        };
        if (res.headers['x-spirit-kind'] === 'background') answer.kind = 'background';
        finish(answer);
      }, function (e) {
        if (e && e.code === 'app-answer-too-large') { finish({ refused: 'app-answer-too-large', bytes: e.bytes, max: e.max }); req.destroy(); }
        else finish({ refused: 'app-not-running' });
      });
    });
    deadline = setTimeout(function () { finish({ refused: 'app-did-not-answer' }); req.destroy(); }, timeoutMs);
    req.on('error', function () { finish({ refused: 'app-not-running' }); });
    req.end(payload);
  });
}

function relayUpload(relayUrl, pathname, extraHeaders) {
  var target;
  try { target = assertRelayUrl(relayUrl + pathname); }
  catch (e) {
    var refused = new PassThrough();
    process.nextTick(function () { refused.destroy(e); });
    return refused;
  }
  var lib = target.protocol === 'https:' ? https : http;
  var req = lib.request({
    protocol: target.protocol,
    hostname: target.hostname,
    port: target.port,
    path: target.pathname + target.search,
    method: 'POST',
    headers: Object.assign({
      'Content-Type': 'application/octet-stream',
      'Transfer-Encoding': 'chunked',
      'Host': target.host
    }, extraHeaders || {})
  }, function (res) { res.resume(); });
  return req;
}

module.exports = {
  request: request,
  pipeRequest: pipeRequest,
  relayRequest: relayRequest,
  relayUpload: relayUpload,
  RELAY_ANSWER_DEADLINE_MS: RELAY_ANSWER_DEADLINE_MS,
};
