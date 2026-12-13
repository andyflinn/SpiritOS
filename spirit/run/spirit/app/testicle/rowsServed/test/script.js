'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/rowsServed/script.js';

let E = null;
const plain = function (v) {
  if (Array.isArray(v)) return v.map(plain);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = plain(v[k]); }); return o; }
  return v;
};
const same = function (a, b) { return JSON.stringify(plain(a)) === JSON.stringify(plain(b)); };
const keys = function (o) { return Object.keys(o).sort().join(); };

test.run('spirit/app/testicle/rowsServed/script.js exists and loads, handing out status, test, script, suite and lean', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && ['status', 'test', 'script', 'suite', 'lean'].every(function (k) { return typeof E[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('status(test, outcome) is "needs running" for a test row of any outcome, "still red" for a red suite, "green" for a green one, and "needs running" for any other outcome', 0.6, function () {
  if (!E) return false;
  return (E.status(true, 'red') === 'needs running' && E.status(true, 'green') === 'needs running' && E.status(1, 'red') === 'needs running' &&
    E.status(false, 'red') === 'still red' && E.status(0, 'green') === 'green' && E.status(null, 'green') === 'green' &&
    E.status(false, '') === 'needs running' && E.status(false, null) === 'needs running' && E.status(undefined, undefined) === 'needs running' && E.status(false, 'crashed') === 'needs running') || false;
}, test.limit.quick);
test.run('test(row) serves the key script|suite|test|id and exactly the columns id, script, suite, test, current, verified, tested, judged, suiteHash, severity, ms and limitMs', 0.8, function () {
  if (!E) return false;
  const row = { id: 7, script: 's.js', suite: 'x/test/s.js', test: 'a title', current: 1, verified: 0, tested: 1700000000000, judged: 3, suiteHash: 'h', severity: 0.4, ms: 12, limitMs: 500, other: 'dropped', created: 5 };
  const got = E.test(row);
  return (same(got, { key: 's.js|x/test/s.js|a title|7', id: 7, script: 's.js', suite: 'x/test/s.js', test: 'a title', current: true, verified: false, tested: 1700000000000, judged: 3, suiteHash: 'h', severity: 0.4, ms: 12, limitMs: 500 }) && keys(got).indexOf('other') === -1) || false;
}, test.limit.quick);
test.run('test(row) turns the numbers stored as text into numbers and a missing hash, ms or limit into "" or 0, and current and verified into booleans', 0.8, function () {
  if (!E) return false;
  const got = E.test({ id: '12', script: 's.js', suite: 'u.js', test: 't', current: 0, verified: 1, tested: '5', judged: null, suiteHash: null, severity: '1', ms: undefined, limitMs: undefined });
  return (got.id === 12 && got.key === 's.js|u.js|t|12' && got.current === false && got.verified === true && got.tested === 5 && got.severity === 1 && got.suiteHash === '' && got.ms === 0 && got.limitMs === 0 && got.judged === null) || false;
}, test.limit.quick);
test.run('script(row) serves exactly name, hash, deleted, changed, reClassify, browserOnly and nodeOnly, the flags as booleans and changed as a number', 0.8, function () {
  if (!E) return false;
  const got = E.script({ name: 'a.js', hash: 'h', deleted: 1, changed: '9', reClassify: 0, browserOnly: 1, nodeOnly: null, classified: 4, id: 3 });
  return (same(got, { name: 'a.js', hash: 'h', deleted: true, changed: 9, reClassify: false, browserOnly: true, nodeOnly: false }) && keys(got) === 'browserOnly,changed,deleted,hash,name,nodeOnly,reClassify') || false;
}, test.limit.quick);
test.run('suite(row) serves the key script|suite and exactly script, suite, test, status, deleted, outcome, reason and changed', 0.8, function () {
  if (!E) return false;
  const got = E.suite({ script: 'a.js', suite: 'u.js', test: 0, outcome: 'red', deleted: 0, reason: 'hung', changed: '4', hash: 'zz' });
  return (same(got, { key: 'a.js|u.js', script: 'a.js', suite: 'u.js', test: false, status: 'still red', deleted: false, outcome: 'red', reason: 'hung', changed: 4 }) && keys(got) === 'changed,deleted,key,outcome,reason,script,status,suite,test') || false;
}, test.limit.quick);
test.run('suite(row) takes its status from status: a test row needs running whatever its outcome, a green one is green, a missing reason is "" and the outcome is told as stored', 0.8, function () {
  if (!E) return false;
  const a = E.suite({ script: 'a.js', suite: 'u.js', test: 1, outcome: 'red', changed: 1 });
  const b = E.suite({ script: 'a.js', suite: 'u.js', test: 0, outcome: 'green', changed: 1, deleted: 1 });
  const c = E.suite({ script: 'a.js', suite: 'u.js', test: 0, outcome: null, changed: 1 });
  return (a.status === 'needs running' && a.test === true && a.reason === '' && b.status === 'green' && b.deleted === true && b.reason === '' && c.status === 'needs running' && c.outcome === null) || false;
}, test.limit.quick);
test.run('lean(row) serves exactly current, verified, tested and severity as they are stored, with no key made up from another', 0.6, function () {
  if (!E) return false;
  const got = E.lean({ current: 1, verified: 0, tested: '77', severity: '0.5', id: 4, script: 's' });
  return (same(got, { current: 1, verified: 0, tested: '77', severity: '0.5' }) && keys(got) === 'current,severity,tested,verified') || false;
}, test.limit.quick);
test.run('none of the five changes the row it is given', 0.4, function () {
  if (!E) return false;
  const a = { id: 1, script: 's', suite: 'u', test: 't', current: 1, verified: 1, tested: 2, severity: 1, name: 'n', hash: 'h', outcome: 'red' };
  const before = JSON.stringify(a);
  E.test(a); E.script(a); E.suite(a); E.lean(a);
  return JSON.stringify(a) === before || false;
}, test.limit.quick);
test.run('the module knows nothing of the engine: its script requires no app server, no database, no engine, no file system and no child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine|child_process|require\('fs'\)|require\('path'\)/.test(c)) || false;
}, test.limit.quick);
