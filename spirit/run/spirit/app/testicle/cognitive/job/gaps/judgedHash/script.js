'use strict';
require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REAL_RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function fileHash(file) {
  try { return sha256(fs.readFileSync(file)); } catch (e) { return sha256(''); }
}

function judgedHash(script, run) {
  const root = run ? String(run) : REAL_RUN;
  const rel = String(script).replace(/\\/g, '/');
  const P = spirit.requireScript('spirit/path/script.js');
  const files = [rel, P.ownTestOf(rel), P.ownDocOf(rel)];
  return sha256(files.map(function (f) { return fileHash(path.join(root, f)); }).join(''));
}

module.exports = { judgedHash: judgedHash };
