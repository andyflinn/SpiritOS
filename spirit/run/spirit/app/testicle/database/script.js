'use strict';
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const NAME = 'testicle.db';

function dataDir() { return path.join(spirit.runRoot, ...spirit.statePath('spirit/app/testicle').split('/'), 'data'); }
function file(dir) { return path.join(dir || dataDir(), NAME); }
function open(options) {
  const o = options || {};
  const at = file(o.dir);
  if (o.readOnly && !fs.existsSync(at)) return null;
  const db = new DatabaseSync(at, o.readOnly ? { readOnly: true, timeout: 5000 } : {});
  db.exec('PRAGMA busy_timeout = ' + (Number(o.busyMs) > 0 ? Math.floor(Number(o.busyMs)) : 5000));
  if (!o.readOnly) { db.exec('PRAGMA journal_mode = WAL'); db.exec('PRAGMA synchronous = NORMAL'); }
  return db;
}

module.exports = { file: file, open: open };
