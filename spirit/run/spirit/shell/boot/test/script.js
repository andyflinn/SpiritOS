'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const REPO = path.resolve(RUN, '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const FILE = path.join(__dirname, '..', 'script.js');
function read(p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return null; } }
function code(p) { const t = read(p); return t == null ? null : t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); }

const pages = LOADER.requireScript('spirit/server/script.js');


test.run('spirit/shell/boot/script.js is there', 0.2, function () {
  return !!code('spirit/shell/boot/script.js') || false;
}, test.limit.quick);
test.run('nothing of face/ is left: its files moved into shell/', 0.2, function () {
  const left = ['face/shell.js', 'face/seal.js', 'face/face.css', 'face/favicon.svg', 'face/login/login.js', 'face/login/login.json'].filter(function (p) { return fs.existsSync(path.join(RUN, p)); });
  return !left.length || false;
}, test.limit.quick);
test.run('the seal, the sheets, the icons and the pages are in spirit/shell/, spirit.js in spirit/', 0.2, function () {
  const moved = ['spirit/shell/seal/script.js', 'spirit/shell/face.css', 'spirit/shell/favicon.svg', 'spirit/shell/face.html', 'spirit/shell/shell.css', 'spirit/shell/ghost.svg', 'spirit/script.js'].filter(function (p) { return !fs.existsSync(path.join(RUN, p)); });
  return !moved.length || false;
}, test.limit.quick);
test.run('nothing of them is left at the run root or in shell/', 0.2, function () {
  const leftBehind = ['face.html', 'index.html', 'shell.css', 'favicon.svg', 'spirit.js', 'shell/boot.js', 'shell/seal.js', 'shell/face.css', 'shell/favicon.svg', 'shell/tokens.css', 'shell/elements.css'].filter(function (p) { return fs.existsSync(path.join(RUN, p)); });
  return !leftBehind.length || false;
}, test.limit.quick);
test.run('no page address map: the servers have no pageFile, and face.html names /spirit/script.js and /spirit/shell/favicon.svg', 0.2, function () {
  const page = read('spirit/shell/face.html') || '';
  return typeof pages.pageFile === 'undefined' && page.indexOf('src="/spirit/script.js"') !== -1 && page.indexOf('href="/spirit/shell/favicon.svg"') !== -1 ? true : false;
}, test.limit.quick);
test.run('shell/login/ is gone: the login is spirit.faceLogin', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'shell', 'login')) || false;
}, test.limit.quick);
test.run('spirit.js loads spirit/shell/boot/script.js on a face page', 0.2, function () {
  const loader = code('spirit/script.js') || '';
  return (/var FACE = \['spirit\/shell\/boot\/script\.js'\]/).test(loader) && !(/face\/shell\.js/).test(loader) ? true : false;
}, test.limit.quick);
test.run('face.html links /shell/favicon.svg and no sheet of the shell', 0.2, function () {
  const page = read('spirit/shell/face.html') || '';
  const sheets = page.match(/<link[^>]*rel="stylesheet"[^>]*>/g) || [];
  const shells = sheets.filter(function (l) { return !/href="\/spirit\/element\/(codeMirror|mdViewer)\//.test(l); });
  return (/\/shell\/favicon\.svg/).test(page) && !shells.length && !(/\/face\/(face\.css|favicon\.svg)/).test(page) ? true : false;
}, test.limit.quick);
test.run('boot names no old face/ path, and no login app', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  const oldPaths = (boot.match(/face\/(shell\.js|seal\.js|face\.css|favicon\.svg|login\/[\w.]+)/g) || []);
  return !oldPaths.length && !(/shell\/login\//).test(boot) ? true : false;
}, test.limit.quick);

test.run('it reads no component but its own: spirit\'s libraries, the sheets and the tree\'s row', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  const paths = (boot.match(/['"](?:spirit|shell)\/[\w/.-]+\.(?:js|css|json)['"]|['"]shell\.css['"]/g) || []).map(function (s) { return s.slice(1, -1); });
  const allowed = function (p) {
    return p === 'spirit/shell/shell.css' || p === 'spirit/shell/face.css' || /^spirit\/[\w.-]+\.js$/.test(p) || /^spirit\/client\/[\w.-]+\.js$/.test(p) ||
      p === 'spirit/element/joinSteps/script.js' ||
      p === 'spirit/element/search/file/row/script.js' ||
      p === 'spirit/element/script.js' ||
      /^spirit\/[\w-]+\/api\.js$/.test(p) ||
      /^spirit\/[\w-]+\/script\.js$/.test(p) ||
      p === 'spirit/shell/seal/script.js';
  };
  const extra = paths.filter(function (p) { return !allowed(p); }).filter(function (p, i, all) { return all.indexOf(p) === i; });
  return !extra.length || false;
}, test.limit.quick);
test.run('boot does not load Join: it is an app of spirit/app/join/', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/join\/join\.js/).test(boot) || false;
}, test.limit.quick);
test.run('boot reads no sidecar of Join', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/join[\w.]*\.sidecar\.json/).test(boot) || false;
}, test.limit.quick);
test.run('boot, the seal, the sheet, the icon and the Join app whole are core', 0.2, function () {
  const core = LOADER.requireScript('spirit/fs/coreFiles/script.js');
  const mustCore = ['spirit/shell/boot/script.js', 'spirit/shell/seal/script.js', 'spirit/shell/face.css', 'spirit/shell/favicon.svg', 'spirit/app/join/element.js', 'spirit/app/join/join.json'];
  const notCore = mustCore.filter(function (p) { return core.isCore('spirit/run/' + p, REPO) !== true; });
  return !notCore.length || false;
}, test.limit.quick);

test.run('boot loads spirit/element/script.js, the one shell, and asks the node for none', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return (boot.indexOf('spirit/element/script.js') !== -1 && !/node\.shell\b/.test(boot)) || false;
}, test.limit.quick);
test.run('no desktop of its own: no drawDesktop, readFace, listApps, openApp, loadApp or serverUp', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/function (drawDesktop|readFace|listApps|openApp|loadApp|serverUp)\(/).test(boot) || false;
}, test.limit.quick);
test.run('no link and no relay login of its own: spirit.faceLink and spirit.faceLogin are spirit.js\'s', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/function (postCall|uploadSave)\(/).test(boot) && !(/'\/face\/api'/).test(boot) ? true : false;
}, test.limit.quick);
test.run('Join decides where it stands itself: boot works out no join step', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/joinNow|joinOpenStep|handJoin/).test(boot) || false;
}, test.limit.quick);

test.run('spirit/client/iconIndex.js and chatLog.js are gone', 0.2, function () {
  const gone = ['spirit/client/iconIndex.js', 'spirit/client/chatLog.js'].filter(function (p) { return fs.existsSync(path.join(RUN, p)); });
  return !gone.length || false;
}, test.limit.quick);
test.run('boot names neither, and no icon table', 0.2, function () {
  const boot = code('spirit/shell/boot/script.js');
  if (!boot) return false;
  return !(/iconIndex|chatLog|\bICON\b/).test(boot) || false;
}, test.limit.quick);
test.run('every app manifest names its icon as the glyph itself', 0.2, function () {
  const keyed = [];
  ['shell', 'spirit/app'].forEach(function (dir) {
    let names = []; try { names = fs.readdirSync(path.join(RUN, dir)); } catch (e) { names = []; }
    names.forEach(function (n) {
      let m = null; try { m = JSON.parse(fs.readFileSync(path.join(RUN, dir, n, n + '.json'), 'utf8')); } catch (e) { m = null; }
      const icon = m && (typeof m.icon === 'string' ? m.icon : (m.identity && m.identity.icon));
      if (typeof icon === 'string' && /^[A-Z_]+$/.test(icon)) keyed.push(n);
    });
  });
  return !keyed.length || false;
}, test.limit.quick);

test.run('boot.js keeps no stream loop of its own: it reads no stream body and fetches no /face/stream itself', 0.8, function () {
  const c = code('spirit/shell/boot/script.js');
  if (c == null) return false;
  return !/\.getReader\s*\(/.test(c) && !/fetch\s*\(\s*['"`]\/face\/stream/.test(c) ? true : false;
}, test.limit.quick);
test.run('the boot puts nothing on spirit.shell: no factRow, no joinLink', 0.2, function () {
  const c = code('spirit/shell/boot/script.js');
  if (c == null) return false;
  return !/spirit\.shell\s*=(?!=)|spirit\.shell\s*\|\|/.test(c) || false;
}, test.limit.quick);
