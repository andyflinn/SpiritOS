'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');

const RUN = path.join(__dirname, '..', '..', '..', '..');
const PART = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
const SLOT = /^[A-Za-z0-9_-]+$/;
const FORWARDED = ['x-forwarded-for', 'forwarded', 'x-real-ip', 'x-forwarded-host'];
const FORWARD_MS = 60000;

function fromLoopback(address) {
  const a = String(address || '');
  return a === '::1' || /^127\./.test(a) || /^::ffff:127\./.test(a);
}

function address(url) {
  const raw = String(url || '').split('?')[0];
  if (raw.indexOf('/page/') !== 0 || raw.indexOf('..') !== -1 || raw.indexOf('%') !== -1) return null;
  const parts = raw.slice('/page/'.length).split('/');
  if (parts.length < 2 || parts[parts.length - 1] !== 'mount.html') return null;
  const module = parts.slice(0, -1);
  if (!module.every(function (p) { return PART.test(p); })) return null;
  return { module: module.join('/') };
}

function mountScript(file) {
  return '(function () {\n' +
    'var box = document.getElementById("mount-box");\n' +
    'var report = box.report = { state: "loading", error: "", box: box, destroy: null };\n' +
    'function failed(e) { report.state = "failed"; report.error = String((e && e.message) || e || "failed"); }\n' +
    'var file = ' + JSON.stringify(file) + ';\n' +
    'Promise.resolve(spirit.startPage()).then(function () { return spirit.requireScript(file); }).then(function (el) {\n' +
    '  if (!el || typeof el.create !== "function" || (el.verbs && typeof el.verbs === "object")) throw new Error(file + " hands back no element with a create");\n' +
    '  return Promise.resolve(el.create(box)).then(function (m) {\n' +
    '    if (m && typeof m.destroy === "function") report.destroy = function () { return m.destroy(); };\n' +
    '    report.state = "mounted";\n' +
    '  });\n' +
    '}).then(null, failed);\n' +
    '}());';
}

function mountPage(module) {
  const name = module.slice(module.lastIndexOf('/') + 1);
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>' + name + '</title>\n' +
    '<link rel="stylesheet" href="/spirit/shell/shell.css" />\n' +
    '<style>html, body { height: 100%; margin: 0; } body { display: flex; flex-direction: column; }</style>\n' +
    '</head>\n<body>\n<div id="mount-box" class="fill"></div>\n<script src="/spirit/script.js"></script>\n<script>\n' + mountScript(module + '.js') + '\n</script>\n</body>\n</html>\n';
}

function forward(port, request) {
  return new Promise(function (resolve) {
    const out = http.request({ host: '127.0.0.1', port: port, path: '/spirit', method: request.method, headers: { 'content-type': 'application/json' }, timeout: FORWARD_MS }, function (res) {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (d) { body += d; });
      res.on('end', function () { resolve({ status: res.statusCode, type: String(res.headers['content-type'] || 'application/json'), body: body }); });
    });
    out.on('error', function () { resolve({ status: 502, type: 'text/plain', body: 'the node of the slot did not answer' }); });
    out.on('timeout', function () { out.destroy(); });
    out.end(String(request.body || ''));
  });
}

async function handle(request, slots) {
  const url = String(request.url || '').split('?')[0];
  const page = address(url);
  const lab = /^\/lab\/([^/]+)\/spirit$/.exec(url);
  if (!page && !(lab && SLOT.test(lab[1]))) return null;
  const headers = request.headers || {};
  if (!fromLoopback(request.remoteAddress) || FORWARDED.some(function (h) { return headers[h] !== undefined; })) return { status: 403, type: 'text/plain', body: 'this machine only' };
  if (page) {
    if (!fs.existsSync(path.join(RUN, page.module + '.js'))) return { status: 404, type: 'text/plain', body: 'Not found' };
    return { status: 200, type: 'text/html; charset=utf-8', body: mountPage(page.module) };
  }
  const slot = (slots || []).filter(function (s) { return s.id === lab[1]; })[0];
  if (!slot || slot.state !== 'held' || !(slot.port > 0)) return { status: 404, type: 'text/plain', body: 'Not found' };
  return forward(slot.port, request);
}

module.exports = { address, mountPage, handle };
