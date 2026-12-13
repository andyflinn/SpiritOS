'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/runAllResults/script.js';
const ROUTE = 'spirit/app/testicle/runAllResults/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let E = null;
let n = 0;
const json = function (v) { return JSON.stringify(v); };
const fileOf = function (text) {
  const dir = path.join(ROOT, 'd' + (n++));
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'runAllResults.json');
  if (text !== undefined) fs.writeFileSync(f, text);
  return f;
};
const ENTRY = function (i) { return { suites: { run: i, red: 0, green: i }, tests: { run: i, red: 0, green: i }, hangs: 0, crashes: 0, ms: i }; };

test.run('spirit/app/testicle/runAllResults/script.js exists and loads, handing out open and entryOf', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function' && typeof E.entryOf === 'function') || false;
}, test.limit.quick);
test.run('open(file) answers read and keep; read is [] for a file that is not there, not JSON, or not a list, and the list as stored otherwise', 0.4, function () {
  if (!E) return false;
  const none = E.open(fileOf());
  const bad = E.open(fileOf('not json'));
  const obj = E.open(fileOf('{"a":1}'));
  const kept = E.open(fileOf(json([ENTRY(1), ENTRY(2)])));
  return (typeof none.read === 'function' && typeof none.keep === 'function' && json(none.read()) === '[]' && json(bad.read()) === '[]' && json(obj.read()) === '[]' && json(kept.read()) === json([ENTRY(1), ENTRY(2)])) || false;
}, test.limit.quick);
test.run('keep adds an entry at the end, writes the list to the file as compact JSON, answers the list, and read answers it again', 0.6, function () {
  if (!E) return false;
  const f = fileOf();
  const r = E.open(f);
  const a = r.keep(ENTRY(1));
  const b = r.keep(ENTRY(2));
  return (json(a) === json([ENTRY(1)]) && json(b) === json([ENTRY(1), ENTRY(2)]) && fs.readFileSync(f, 'utf8') === json([ENTRY(1), ENTRY(2)]) && json(r.read()) === json(b) && json(E.open(f).read()) === json(b)) || false;
}, test.limit.quick);
test.run('keep keeps the last ten: past ten the oldest is gone, the rest in order, oldest first', 0.6, function () {
  if (!E) return false;
  const r = E.open(fileOf());
  let last = null;
  for (let i = 1; i <= 12; i++) last = r.keep(ENTRY(i));
  return (last.length === 10 && last[0].ms === 3 && last[9].ms === 12 && json(r.read().map(function (x) { return x.ms; })) === json([3, 4, 5, 6, 7, 8, 9, 10, 11, 12])) || false;
}, test.limit.quick);
test.run('keep onto a file that is not a list starts a list of the one entry, and leaves no temporary file beside the file', 0.6, function () {
  if (!E) return false;
  const f = fileOf('garbage');
  const r = E.open(f);
  const list = r.keep(ENTRY(5));
  return (json(list) === json([ENTRY(5)]) && fs.readdirSync(path.dirname(f)).join() === 'runAllResults.json') || false;
}, test.limit.quick);
test.run('keep reads the file again each time: an entry another process kept in between is not lost', 0.6, function () {
  if (!E) return false;
  const f = fileOf();
  const a = E.open(f);
  const b = E.open(f);
  a.keep(ENTRY(1));
  b.keep(ENTRY(2));
  return json(a.read()) === json([ENTRY(1), ENTRY(2)]);
}, test.limit.quick);
test.run('entryOf(rows, tests, started, ended) counts the suites run, red and green by their outcome, the tests run, red (verified not 1) and green, the hangs and the crashes by the rows\' reason, and the ms', 0.8, function () {
  if (!E) return false;
  const rows = [{ outcome: 'red', reason: 'hung' }, { outcome: 'green', reason: '' }, { outcome: 'red', reason: 'crashed' }, { outcome: '', reason: '' }];
  const tests = [{ verified: 1 }, { verified: 0 }, { verified: 1 }, {}];
  return json(E.entryOf(rows, tests, 1000, 1450)) === json({ suites: { run: 4, red: 2, green: 1 }, tests: { run: 4, red: 2, green: 2 }, hangs: 1, crashes: 1, ms: 450 });
}, test.limit.quick);
test.run('entryOf of nothing run counts zeros, and its ms is never less than 1', 0.4, function () {
  if (!E) return false;
  return json(E.entryOf([], [], 2000, 2000)) === json({ suites: { run: 0, red: 0, green: 0 }, tests: { run: 0, red: 0, green: 0 }, hangs: 0, crashes: 0, ms: 1 });
}, test.limit.quick);
test.run('the module knows nothing of the engine: its script requires no app server, no database and no engine', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine/.test(c)) || false;
}, test.limit.quick);
