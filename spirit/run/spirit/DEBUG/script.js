'use strict';

require('../script.js');
const fs = require('fs');
const path = require('path');

const RUN = path.join(__dirname, '..', '..');
const GENERATORS = {
  garbageArguments: function () { return spirit.requireScript('spirit/DEBUG/garbageArguments/script.js'); },
  headLessBrowser: function () { return spirit.requireScript('spirit/DEBUG/headLessBrowser/script.js'); },
};
const PREFIX = '/DEBUG/';
const PART = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
const NAME = /^[A-Za-z0-9_]+$/;
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json; charset=utf-8' };
const FORWARDED = ['x-forwarded-for', 'forwarded', 'x-real-ip', 'x-forwarded-host'];

function fromLoopback(address) {
  const a = String(address || '');
  return a === '::1' || /^127\./.test(a) || /^::ffff:127\./.test(a);
}

function addressOf(req) {
  const raw = String(req.url || '').split('?')[0];
  if (raw.indexOf(PREFIX) !== 0 || raw.indexOf('..') !== -1 || raw.indexOf('%') !== -1) return null;
  const parts = raw.slice(PREFIX.length).split('/');
  if (parts.length < 2 || !parts.every(function (p) { return PART.test(p); })) return null;
  const last = parts[parts.length - 1];
  const dot = last.lastIndexOf('.');
  const generator = dot > 0 ? last.slice(0, dot) : '';
  const ext = dot > 0 ? last.slice(dot + 1) : '';
  const module = parts.slice(0, -1).join('/');
  const flat = path.join(RUN, module + '.js');
  const file = fs.existsSync(flat) ? flat : path.join(RUN, spirit.appParts(module).script);
  const script = generator;
  if (NAME.test(generator) && Object.prototype.hasOwnProperty.call(GENERATORS, generator) && TYPES[ext] && fs.existsSync(file) && fs.statSync(file).isFile()) {
    return { module: module, file: file, ext: ext, script: script };
  }
  const own = path.join(RUN, parts.join('/'));
  if (parts.slice(0, -1).indexOf('test') !== -1 && fs.existsSync(own) && fs.statSync(own).isFile()) {
    return { served: own, type: spirit.MIME_TYPES['.' + ext] || 'application/octet-stream' };
  }
  return null;
}

function answer(req, res, server) {
  if (!spirit.debugLog()) return false;
  if (req.method !== 'GET') return false;
  if (!fromLoopback(req.socket && req.socket.remoteAddress)) return false;
  if (FORWARDED.some(function (h) { return req.headers[h] !== undefined; })) return false;
  const at = addressOf(req);
  if (!at) return false;
  if (at.served) {
    fs.readFile(at.served, function (err, bytes) {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': at.type, 'Cache-Control': 'no-store' });
      res.end(bytes);
    });
    return true;
  }
  let made = null;
  try { made = GENERATORS[at.script]().make({ module: at.module, file: at.file, ext: at.ext, run: RUN, server: server || {} }); }
  catch (e) { made = Promise.reject(e); }
  Promise.resolve(made).then(function (out) {
    if (!out) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': out.type || TYPES[at.ext], 'Cache-Control': 'no-store' });
    res.end(out.body);
  }, function (e) {
    if (res.headersSent) { res.end(); return; }
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('the generator failed: ' + String((e && e.message) || e));
  });
  return true;
}

module.exports = { answer: answer };
