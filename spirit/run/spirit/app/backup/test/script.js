'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
require(path.join(RUN, 'spirit', 'script.js'));
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

const W = { api: null, verbs: {}, names: [] };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = spirit.checkArgs('backup.' + verb, W.verbs[verb], args); return r ? r.code : ''; };

test.run('the backup branch\'s script.js loads', 0.2, async function () {
  try { W.api = require(FILE); } catch (e) { return false; }
  W.keys = Object.keys(W.api).join();
  W.listed = Array.isArray(W.api.verbs) ? W.api.verbs.slice() : null;
  W.names = W.listed || [];
  let b = null; try { b = await S.requireScript('spirit/app/backup/script.js'); } catch (e) { b = null; }
  W.verbs = (b && b.verbs) || {};
  return true;
}, test.limit.quick);
test.run('the node\'s path for the interface of spirit.app.backup finds this script.js', 0.2, function () {
  let p = '';
  try { p = S.requireScript('spirit/server/app/script.js').appApiPath('spirit.app.backup'); } catch (e) { return false; }
  return path.join(RUN, p) === FILE || false;
}, test.limit.quick);
test.run('it exports the list of its verbs and nothing else: it names no branch of its own', 0.2, function () {
  if (!W.api) return false;
  return (W.keys === 'verbs' && Array.isArray(W.listed)) || false;
}, test.limit.quick);
test.run('its one verb is run', 0.2, function () {
  if (!W.api) return false;
  return W.names.join() === 'run' || false;
}, test.limit.quick);
test.run('each verb it lists is a handler of cgi/script.js, and cgi/script.js serves no verb it does not list', 0.2, function () {
  if (!W.api) return false;
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'backup', 'cgi', 'script.js'), 'utf8'); } catch (e) { return false; }
  const at = src.indexOf('appServer.serve(');
  if (at === -1) return false;
  const served = []; const re = /\n {2}'?([a-zA-Z.]+)'?:\s*\{\s*\n\s*handler:/g; let m;
  const block = src.slice(at);
  while ((m = re.exec(block))) served.push(m[1]);
  return served.length > 0 && served.slice().sort().join() === W.names.slice().sort().join() ? true : false;
}, test.limit.quick);
test.run('run takes nothing, so an empty call passes and any argument is refused before it leaves', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('run', {}) === '' && refusedAs('run', { since: 1 }) === 'no-such-argument') || false;
}, test.limit.quick);

const B = 'spirit/app/backup/';
const at = function (rel) { return fs.existsSync(path.join(RUN, B + rel)); };
const MOVED = [
  ['backup.json', 'manifest.json'],
  ['server/server.js', 'cgi/script.js'], ['server/test/server.js', 'cgi/test/script.js'], ['server/test/server.md', 'cgi/test/script.md'],
  ['api.js', 'script.js'], ['test/api.js', 'test/script.js'], ['test/api.md', 'test/script.md'],
  ['data.js', 'client/script.js'], ['test/data.js', 'client/test/script.js'], ['test/data.md', 'client/test/script.md'],
];
const GONE = ['backup.js', 'test/backup.js', 'test/backup.md', 'status.get.json', 'server'];
test.run('every file G49.31 moves in spirit/app/backup is gone from its old place', 0.2, function () {
  return MOVED.every(function (m) { return !at(m[0]); }) || false;
}, test.limit.quick);
test.run('every file G49.31 moves in spirit/app/backup stands at its new place', 0.2, function () {
  return MOVED.every(function (m) { return at(m[1]); }) || false;
}, test.limit.quick);
test.run('backup.js, its test, status.get.json and the server folder are gone', 0.2, function () {
  return GONE.every(function (g) { return !at(g); }) || false;
}, test.limit.quick);
test.run('spirit/app/backup/manifest.json is the box\'s: icon 💾, label Backup, intrinsic false, no args, and a valid manifest', 0.2, function () {
  let m = null;
  try { m = JSON.parse(fs.readFileSync(path.join(RUN, B + 'manifest.json'), 'utf8')); } catch (e) { m = null; }
  let valid = false;
  try { valid = S.requireScript('spirit/type/object/manifest/script.js').isValid(m) === true; } catch (e) { valid = false; }
  return (!!m && m.icon === '💾' && m.label === 'Backup' && m.intrinsic === false && !('args' in m) && valid) || false;
}, test.limit.quick);
test.run('spirit/app/backup/script.js holds the one verb run, taking nothing', 0.2, function () {
  const verbs = W.verbs;
  return (JSON.stringify(W.listed) === '["run"]' && JSON.stringify(Object.keys(verbs)) === '["run"]' && isPlain(verbs.run) && Object.keys(verbs.run).length === 0) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes spirit/app/backup by its folders, a cgi app, with no backup.json in it', 0.2, function () {
  const has = function (p) { return fs.existsSync(path.join(RUN, p)); };
  const readOf = function (p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return null; } };
  return (!has(B + 'backup.json') && has(B + 'cgi/script.js') && S.isAppPath('spirit/app/backup', has, readOf) === true) || false;
}, test.limit.quick);
