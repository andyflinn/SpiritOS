'use strict';
// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REAL_RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function fileHash(file) {
  try { return sha256(fs.readFileSync(file)); } catch (e) { return sha256(''); }
}

function judgedHash(script, run) {
  const root = run ? String(run) : REAL_RUN;
  const rel = String(script).replace(/\\/g, '/');
  const dir = path.dirname(rel);
  const files = [rel, dir + '/test/script.js', dir + '/test/script.md'];
  return sha256(files.map(function (f) { return fileHash(path.join(root, f)); }).join(''));
}

module.exports = { judgedHash: judgedHash };
