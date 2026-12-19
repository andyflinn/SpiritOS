'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '../../../../..');
const PAGE_LOAD = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const DIR = path.join(spirit.runRoot, 'spirit/app/join');
const FILE = path.join(DIR, 'element', 'script.js');
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const CODE = SRC.replace(/\/\/.*$/gm, '');
const KEY = /^[A-Z_]+$/;

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function world(o) {
  const opt = o || {};
  const w = { required: [], made: [], destroyed: 0 };
  const els = {};
  const joinList = { create: function (host, x) { const m = { host: host, opts: x, destroy: function () { w.destroyed += 1; } }; w.made.push(m); return m; } };
  const win = { setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String,
    console: { log: function () {}, error: function () {} } };
  win.window = win;
  vm.createContext(win);
  win.spirit = { element: els, app: {},
    requireScript: function (p) {
      w.required.push(String(p));
      if (opt.refuse) return (new (vm.runInContext('Error', win))(p + ' could not be loaded: not-found'));
      const put = function () { return p === 'spirit/element/joinList/script.js' ? joinList : {}; };
      return opt.held ? opt.held.then(put) : (put());
    } };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit);
  if (SRC) PAGE_LOAD.runAsPage(FILE, win, SRC);
  w.J = (win.spirit.app.join || {}).element;
  return w;
}
function container() { return { innerHTML: '<p>left over</p>', textContent: '' }; }

const W = {};

test.run('join\'s face is there', 0.2, function () {
  return !!SRC || false;
}, test.limit.quick);

const MANIFEST = function () { const at = fs.existsSync(path.join(DIR, 'manifest.json')) ? 'manifest.json' : 'join.json'; try { return JSON.parse(fs.readFileSync(path.join(DIR, at), 'utf8')); } catch (e) { return null; } };
test.run('join\'s manifest holds no steps: they are the join list\'s own', 0.2, function () {
  const m = MANIFEST();
  return (!!m && !('steps' in m) && !fs.existsSync(path.join(DIR, 'join.json'))) || false;
}, test.limit.quick);
test.run('the app\'s own icon is a glyph', 0.2, function () {
  const manifest = MANIFEST();
  const own = manifest && (manifest.icon || (manifest.identity && manifest.identity.icon));
  return !!own && !KEY.test(own) ? true : false;
}, test.limit.quick);

test.run('its face sets spirit.app.join.element to an object with create', 0.2, function () {
  if (!SRC) return false;
  W.w = world();
  return !!W.w.J && typeof W.w.J.create === 'function' ? true : false;
}, test.limit.quick);
test.run('its face does not use spirit.shell.activateApp, the old shell\'s way', 0.2, function () {
  return !(/\bactivateApp\b|\bspirit\.shell\b/).test(CODE) || false;
}, test.limit.quick);
test.run('its face requires spirit/element/joinList/script.js, and only that', 0.2, function () {
  if (!W.w || !W.w.J) return false;
  return JSON.stringify(W.w.required) === '["spirit/element/joinList/script.js"]' || false;
}, test.limit.quick);
test.run('its face names no icon table', 0.2, function () {
  return !(/iconIndex|\bICON\b/).test(CODE) || false;
}, test.limit.quick);

test.run('create answers an object with destroy', 0.2, function () {
  if (!W.w || !W.w.J) return false;
  W.box = container();
  W.m = W.w.J.create(W.box, {});
  return !!W.m && typeof W.m.destroy === 'function' ? true : false;
}, test.limit.quick);
test.run('create empties its container', 0.2, function () {
  if (!W.box) return false;
  return W.box.innerHTML === '' || false;
}, test.limit.quick);
test.run('create makes joinList in its container', 0.2, async function () {
  if (!W.box) return false;
  await settle();
  return W.w.made.length === 1 && W.w.made[0].host === W.box ? true : false;
}, test.limit.quick);

test.run('destroy destroys joinList and empties its container', 0.2, function () {
  if (!W.m || typeof W.m.destroy !== 'function') return false;
  W.m.destroy();
  return W.w.destroyed === 1 && W.box.innerHTML === '' ? true : false;
}, test.limit.quick);
test.run('when destroyed before joinList loads, nothing is made', 0.2, async function () {
  if (!SRC) return false;
  let letGo = null;
  const late = world({ held: new Promise(function (r) { letGo = r; }) });
  if (!late.J) return false;
  late.J.create(container(), {}).destroy();
  letGo();
  await settle();
  return late.made.length === 0 || false;
}, test.limit.quick);

test.run('when joinList is refused, it writes its error in its place: spirit/element/joinList/script.js could not be loaded', 0.2, async function () {
  if (!SRC) return false;
  const no = world({ refuse: true });
  if (!no.J) return false;
  const box3 = container();
  no.J.create(box3, {});
  await settle();
  return box3.textContent === 'spirit/element/joinList/script.js could not be loaded: not-found' && no.made.length === 0 ? true : false;
}, test.limit.quick);

const JOIN = path.join(RUN, 'spirit', 'app', 'join');
const atJ = function (rel) { try { return fs.statSync(path.join(JOIN, rel)).isFile(); } catch (e) { return false; } };
const MOVED = [['join.json', 'manifest.json'], ['element.js', 'element/script.js'], ['test/element.js', 'element/test/script.js'], ['test/element.md', 'element/test/script.md']];
test.run('none of join\'s old files is left where it stood', 0.4, function () {
  return MOVED.every(function (m) { return !atJ(m[0]); }) || false;
}, test.limit.quick);
test.run('each of join\'s files stands where the box moves it', 0.4, function () {
  return MOVED.every(function (m) { return atJ(m[1]); }) || false;
}, test.limit.quick);
test.run('join\'s manifest.json is the box\'s: icon, label and intrinsic true, and nothing else', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(JOIN, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  return (JSON.stringify(Object.keys(j).sort()) === '["icon","intrinsic","label"]' && j.icon === '✉️' && j.label === 'Join' && j.intrinsic === true) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes join for a new-format app, and it holds no script but its face', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  let scripts = [];
  try { scripts = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', 'spirit/app/join'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f) && has(f); }); } catch (e) { return false; }
  return (S.isAppPath('spirit/app/join', has, read) === true && !has('spirit/app/join/join.json') && scripts.length === 1 && scripts[0] === 'spirit/app/join/element/script.js') || false;
}, test.limit.quick);
test.run('no production file of the tree names join\'s old paths', 0.4, function () {
  let files = [];
  try { files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/join/join.json', 'spirit/app/join/element.js'];
  return files.filter(function (f) { return /\.(js|json|html|md)$/.test(f) && !/(^|\/)test\//.test(f) && fs.existsSync(path.join(RUN, f)); }).every(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
