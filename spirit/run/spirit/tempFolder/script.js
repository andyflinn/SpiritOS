'use strict';

(function () {
const fs = require('fs');
const os = require('os');
const nodePath = require('path');
const crypto = require('crypto');

const RUN = nodePath.join(__dirname, '..', '..');
const ROUTE = /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/;

function nodeName(run) {
  let key = '';
  try { key = String(JSON.parse(fs.readFileSync(nodePath.join(run, 'spirit', 'state', 'identity.json'), 'utf8')).publicKey || ''); } catch (e) { key = ''; }
  return crypto.createHash('sha256').update(key || ('run:' + nodePath.resolve(run))).digest('hex').slice(0, 16);
}
function partsOf(route) {
  const r = String(route == null ? '' : route);
  if (!ROUTE.test(r)) throw new Error('tempFolder: a route is letters, digits, . - _ and /, with no empty part: ' + JSON.stringify(r));
  const parts = r.split('/');
  if (parts.some(function (p) { return p === '.' || p === '..'; })) throw new Error('tempFolder: no . or .. in a route: ' + JSON.stringify(r));
  return parts;
}
function path(route, opts) {
  const run = (opts && opts.run) || RUN;
  const top = os.tmpdir() + nodePath.sep + 'spirit';
  return nodePath.join.apply(nodePath, [top, nodeName(run)].concat(partsOf(route)));
}
function ownersOf(opts) {
  const run = (opts && opts.run) || RUN;
  return nodePath.join(os.tmpdir() + nodePath.sep + 'spirit', nodeName(run), '.owners');
}
function alive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  if (pid === process.pid) return true;
  try { process.kill(pid, 0); return true; } catch (e) { return !!e && e.code === 'EPERM'; }
}
function sweep(opts) {
  const owners = ownersOf(opts);
  let names = [];
  try { names = fs.readdirSync(owners); } catch (e) { return; }
  names.forEach(function (n) {
    const file = nodePath.join(owners, n);
    let row = null;
    try { row = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { row = null; }
    if (row && alive(row.pid)) return;
    if (row && typeof row.dir === 'string' && row.dir.indexOf(nodePath.dirname(owners) + nodePath.sep) === 0) {
      try { fs.rmSync(row.dir, { recursive: true, force: true }); } catch (e) {  }
    }
    try { fs.rmSync(file, { force: true }); } catch (e) {  }
  });
}
const HOUR = 3600000;
let allSwept = false;
function sweepAll() {
  if (allSwept) return;
  allSwept = true;
  const base = nodePath.join(os.tmpdir(), 'spirit');
  let roots = [];
  try { roots = fs.readdirSync(base); } catch (e) { return; }
  roots.forEach(function (r) {
    const root = nodePath.join(base, r);
    const owners = nodePath.join(root, '.owners');
    let live = 0;
    let names = [];
    try { names = fs.readdirSync(owners); } catch (e) { names = []; }
    names.forEach(function (n) {
      const file = nodePath.join(owners, n);
      let row = null;
      try { row = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { row = null; }
      if (row && alive(row.pid)) { live += 1; return; }
      if (row && typeof row.dir === 'string' && row.dir.indexOf(root + nodePath.sep) === 0) {
        try { fs.rmSync(row.dir, { recursive: true, force: true }); } catch (e) {  }
      }
      try { fs.rmSync(file, { force: true }); } catch (e) {  }
    });
    if (live) return;
    let st = null;
    try { st = fs.statSync(root); } catch (e) { return; }
    if (!st.isDirectory() || Date.now() - st.mtimeMs < HOUR) return;
    try { fs.rmSync(root, { recursive: true, force: true }); } catch (e) {  }
  });
}
function tempFolder(route, opts) {
  const dir = path(route, opts);
  sweep(opts);
  sweepAll();
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const owners = ownersOf(opts);
  try {
    fs.mkdirSync(owners, { recursive: true });
    const name = crypto.createHash('sha256').update(dir).digest('hex').slice(0, 32) + '.json';
    fs.writeFileSync(nodePath.join(owners, name), JSON.stringify({ pid: process.pid, dir: dir }));
  } catch (e) {  }
  return dir;
}
tempFolder.path = path;
function doorPath(rootDir, dir) {
  const d = String(dir || '');
  const tag = crypto.createHash('sha256').update(nodePath.resolve(String(rootDir)) + ' ' + d).digest('hex').slice(0, 12);
  return nodePath.join(os.tmpdir(), 'spirit-' + tag + '-' + d.slice(d.lastIndexOf('/') + 1) + '.sock');
}

module.exports = { tempFolder: tempFolder, path: path, doorPath: doorPath };
}());
