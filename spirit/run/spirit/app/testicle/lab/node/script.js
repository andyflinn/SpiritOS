'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const folder = path.resolve(process.argv[2] || '.');
const server = http.createServer(function (req, res) {
  const rel = decodeURIComponent(String(req.url || '/').split('?')[0]);
  const at = path.resolve(folder, '.' + rel);
  if (at !== folder && at.indexOf(folder + path.sep) !== 0) { res.statusCode = 400; res.end(); return; }
  fs.readFile(at, function (e, data) { if (e) { res.statusCode = 404; res.end(); return; } res.end(data); });
});
server.listen(0, '127.0.0.1', function () { process.stdout.write(String(server.address().port) + '\n'); });
