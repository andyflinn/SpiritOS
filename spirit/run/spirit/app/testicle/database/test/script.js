'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/database/script.js';
const ROUTE = 'spirit/app/testicle/database/test/script';
const DIR = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let T = null;
test.run('spirit/app/testicle/database/script.js loads and hands out file and open', 0.2, function () {
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.file === 'function' && typeof T.open === 'function') || false;
}, test.limit.quick);
test.run('file() is testicle.db in testicle\'s data folder of this run, and file(dir) is testicle.db in dir', 0.4, function () {
  if (!T) return false;
  const own = path.join(RUN, ...LOADER.statePath('spirit/app/testicle').split('/'), 'data', 'testicle.db');
  return (T.file() === own && T.file(DIR) === path.join(DIR, 'testicle.db')) || false;
}, test.limit.quick);
test.run('open({ dir, readOnly: true }) on a folder with no database answers null and makes no file', 0.4, function () {
  if (!T) return false;
  return (T.open({ dir: DIR, readOnly: true }) === null && !fs.existsSync(path.join(DIR, 'testicle.db'))) || false;
}, test.limit.quick);
let written = false;
test.run('open({ dir }) makes the database there, writable', 0.4, function () {
  if (!T) return false;
  const db = T.open({ dir: DIR });
  try { db.exec('CREATE TABLE zz (n INTEGER)'); db.prepare('INSERT INTO zz (n) VALUES (?)').run(7); written = true; } finally { db.close(); }
  return (written && fs.existsSync(path.join(DIR, 'testicle.db'))) || false;
}, test.limit.quick);
test.run('open({ dir, readOnly: true }) reads what was written and refuses a write', 0.6, function () {
  if (!written) return false;
  const db = T.open({ dir: DIR, readOnly: true });
  let read = 0;
  let refused = false;
  try {
    read = db.prepare('SELECT n FROM zz').get().n;
    try { db.exec('INSERT INTO zz (n) VALUES (8)'); } catch (e) { refused = true; }
  } finally { db.close(); }
  return (read === 7 && refused) || false;
}, test.limit.quick);
