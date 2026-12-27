'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/pages/script.js';
const PAGE = 'spirit/app/testicle/pages/mount.html';
const FILES = 'spirit/fs/fileSystem/script.js';

let P = null;
try { P = LOADER.requireScript(SUBJECT); } catch (e) { P = null; }
const MODULE = 'spirit/element/panel/script';
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };

test.run('spirit/app/testicle/pages/script.js exists and loads, handing out url and nothing of the old route', 0.2, function () {
  return (!!P && typeof P.url === 'function' && Object.keys(P).length === 1) || false;
});
test.run('url gives the address of the mount page on a node\'s own port, the module in its query', 0.6, function () {
  if (!P) return false;
  return (P.url(45500, MODULE) === 'http://127.0.0.1:45500/' + PAGE + '?module=' + MODULE) || false;
});
test.run('url refuses, answering null, a module that climbs, is encoded, has a part outside letters, digits, underscore, dot and dash, is not under spirit/, or is empty or not a string, and a port that is not a positive whole number', 0.8, function () {
  if (!P) return false;
  const bad = ['spirit/../x/script', 'spirit/%2e%2e/script', 'spirit/a b/script', 'spirit/a?b/script', 'spirit//x', '/spirit/x/script', 'other/x/script', 'spirit', '', null, 7];
  const ports = [0, -1, 1.5, '45500', null];
  return (bad.every(function (m) { return P.url(45500, m) === null; }) && ports.every(function (p) { return P.url(p, MODULE) === null; })) || false;
});
test.run('the mount page is a plain file in testicle\'s pages folder, and the node serves it: its fileServable is true', 0.6, function () {
  if (!fs.existsSync(path.join(RUN, PAGE))) return false;
  const files = LOADER.requireScript(FILES);
  return files.fileServable(PAGE) === true;
});
test.run('the mount page holds a mount-box, the spirit script and the shell style, reads its module from its query, and names no module of its own', 0.6, function () {
  const c = read(PAGE);
  return (/id="mount-box"/.test(c) && /\/spirit\/script\.js/.test(c) && /\/spirit\/shell\/shell\.css/.test(c) && /location\.search|URLSearchParams/.test(c) && !/spirit\/element\//.test(c)) || false;
});
test.run('the mount page accepts only a spirit path of letters, digits, dot, dash, underscore and slash: it holds the test of it', 0.6, function () {
  const c = read(PAGE);
  return (/\^spirit\\\/|\^spirit\//.test(c) && /requireScript/.test(c) && /startPage/.test(c)) || false;
});
test.run('the module holds no handle, forward or hook of its own', 0.4, function () {
  const c = read(SUBJECT);
  return (c.length > 0 && !/handle|forward|http\.request|createServer/.test(c)) || false;
});
