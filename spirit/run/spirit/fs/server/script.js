'use strict';

const fs = require('fs');
const path = require('path');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
const coreFiles = spirit.requireScript('spirit/fs/coreFiles/script.js');
const store = spirit.requireScript('spirit/client/script.js');
const FLAG_BRANCH = spirit.isBranchPath;
const FLAG_APP = spirit.isAppPath;
const FLAG_LIVE = spirit.requireScript('spirit/fs/filter/live/script.js').live;
const FLAG_DEBUG = spirit.requireScript('spirit/fs/filter/debug/script.js').debug;
const FLAG_LABEL = spirit.requireScript('spirit/fs/filter/label/script.js').label;
const FLAG_ICON = spirit.requireScript('spirit/fs/filter/icon/script.js').icon;

const FS_OPS = { add: 'createFile', addDir: 'createDirectory', change: 'changeFile', unlink: 'deleteFile', unlinkDir: 'deleteDirectory' };
const RUN_ROOT = spirit.runRoot;
let fsWatching = null;
let restate = null;
function stateChanged(dir) { if (restate) restate(String(dir || '')); }
function fsDataset() { return spirit.requireScript('spirit/fs/dataset/script.js'); }
function fsWrite(command) {
  store.takeJob({ id: 'spirit.fs', data: { command: command } });
}
function readRun(rootDir) {
  return function (rel) { try { return fs.readFileSync(path.join(rootDir, rel), 'utf8'); } catch (e) { return null; } };
}
const RELAY_BRANCH = 'spirit/relay';
function appServer(dir, read) {
  return read(dir + '/manifest.json') != null && read(dir + '/server/script.js') != null;
}
function folderFlags(dir, has, read) {
  const relayHidden = !spirit.IS_RELAY && dir === RELAY_BRANCH;
  const app = FLAG_APP(dir, has, read);
  const heavy = spirit.IS_RELAY && app && appServer(dir, read);
  return { branch: !relayHidden && !heavy && FLAG_BRANCH(dir, has), app: app && !heavy, live: FLAG_LIVE(dir, read), debug: FLAG_DEBUG(dir, read), label: FLAG_LABEL(dir, read), icon: FLAG_ICON(dir, read) };
}
function sameFlags(a, row) {
  return a.branch === (row.branch === true) && a.app === (row.app === true) && a.live === (row.live === true) && a.debug === (row.debug === true) && a.label === String(row.label || '') && a.icon === String(row.icon || '');
}
function isHome(p, held) {
  return !!held && held.kind === 'folder' && ((/^spirit\/[^/]+$/.test(p) && held.branch === true) || held.app === true);
}
function kept(p, held, homeAt, serverAt) {
  if (!spirit.IS_RELAY) return true;
  const q = String(p);
  if (q === 'spirit' || q.indexOf('spirit/') !== 0) return true;
  if (/^spirit\/[^/]+$/.test(q) && !!held && held.kind === 'file') return true;
  const server = typeof serverAt === 'function' ? serverAt : function () { return false; };
  const above = [];
  for (let d = q, i = d.lastIndexOf('/'); i > 0; i = d.lastIndexOf('/')) { d = d.slice(0, i); above.push(d); }
  if ((!!held && held.kind === 'folder' && server(q)) || above.some(server)) return false;
  if (isHome(q, held)) return true;
  return above.some(homeAt);
}

function statOf(full, kind) {
  let st = null;
  try { st = fs.statSync(full); } catch (e) { return { kind: kind }; }
  return kind === 'folder' ? { kind: kind, modified: Math.floor(st.mtimeMs) } : { kind: kind, size: st.size, modified: Math.floor(st.mtimeMs) };
}
function heldOf(p, full, kind) {
  const held = statOf(full, kind);
  if (kind === 'file' && coreFiles.isCore('spirit/run/' + p)) held.core = true;
  return held;
}
let datasetModule = null;
function commandOf(op, p, at, held) { if (!datasetModule) datasetModule = fsDataset(); return datasetModule.CommandOf(op, p, at, held); }

function watchRun(rootDir, folders) {
  if (process.platform !== 'linux') return fs.watch(rootDir, { recursive: true, persistent: true });
  const events = new (require('events').EventEmitter)();
  const open = new Map();
  const watchOne = function (rel) {
    if (open.has(rel)) return;
    let w = null;
    try { w = fs.watch(rel ? rootDir + '/' + rel : rootDir, { persistent: true }); } catch (e) { return; }
    open.set(rel, w);
    w.on('change', function (type, name) {
      if (!name) return;
      const p = rel ? rel + '/' + name : String(name);
      let st = null;
      try { st = fs.statSync(rootDir + '/' + p); } catch (e) { st = null; }
      if (st && st.isDirectory() && name !== '.git') { watchOne(p); walkIn(p); }
      if (!st) closeUnder(p);
      events.emit('change', type, p);
    });
    w.on('error', function (err) { closeUnder(rel); events.emit('error', err); });
  };
  const walkIn = function (rel) {
    let names = [];
    try { names = fs.readdirSync(rootDir + '/' + rel, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (e) { if (e.isDirectory() && e.name !== '.git') { watchOne(rel + '/' + e.name); walkIn(rel + '/' + e.name); } });
  };
  const closeUnder = function (rel) {
    Array.from(open.keys()).forEach(function (k) {
      if (k !== rel && k.indexOf(rel + '/') !== 0) return;
      try { open.get(k).close(); } catch (e) { }
      open.delete(k);
    });
  };
  watchOne('');
  folders.forEach(watchOne);
  events.close = function () { open.forEach(function (w) { try { w.close(); } catch (e) { } }); open.clear(); };
  return events;
}

function start(rootDir, jobs) {
  coreFiles.keep(path.resolve(RUN_ROOT, '..', '..'));
  const tree = fsDataset();
  tree.FedHere();
  const own = {};
  fsWatching = own;
  const read = readRun(rootDir);
  Object.keys(tree.files()).sort().reverse().forEach(function (p) { const was = tree.file(p); if (was) fsWrite({ op: was.kind === 'folder' ? 'deleteDirectory' : 'deleteFile', path: p }); });
  const seed = new Map();
  const seedWalk = function (rel) {
    let names = [];
    try { names = fs.readdirSync(rel ? rootDir + '/' + rel : rootDir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of names) {
      const isDir = e.isDirectory();
      if (isDir && e.name === '.git') continue;
      if (!isDir && !e.isFile()) continue;
      const p = rel ? rel + '/' + e.name : e.name;
      seed.set(p, heldOf(p, rootDir + '/' + p, isDir ? 'folder' : 'file'));
      if (isDir) seedWalk(p);
    }
  };
  seedWalk('');
  const seedAt = Date.now();
  const homes = new Set();
  const servers = new Set();
  const seedHas = function (q) { return seed.has(q); };
  const seen = new Map();
  const seedRead = function (rel) { if (!seen.has(rel)) seen.set(rel, read(rel)); return seen.get(rel); };
  Array.from(seed.keys()).sort().forEach(function (p) {
    const held = seed.get(p);
    if (held.kind === 'folder') Object.assign(held, folderFlags(p, seedHas, seedRead));
    if (isHome(p, held)) homes.add(p);
    if (spirit.IS_RELAY && held.kind === 'folder' && FLAG_APP(p, seedHas, seedRead) && appServer(p, seedRead)) servers.add(p);
    if (kept(p, held, function (d) { return homes.has(d); }, function (d) { return servers.has(d); })) fsWrite(commandOf(held.kind === 'folder' ? 'createDirectory' : 'createFile', p, seedAt, held));
  });
  store.takeJob({ id: 'spirit.fs', data: { treeComplete: true } });
  const has = spirit.IS_RELAY ? function (q) { return fs.existsSync(path.join(rootDir, q)); } : function (q) { return !!tree.file(q); };
  const homeAt = function (d) { return isHome(d, tree.file(d)); };
  const serverAt = function (d) { return spirit.IS_RELAY && FLAG_APP(d, has, read) && appServer(d, read); };
  const under = function (dir) {
    const out = [];
    const walk = function (rel) {
      let names = [];
      try { names = fs.readdirSync(path.join(rootDir, rel), { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (e) {
        const p = rel + '/' + e.name;
        if (e.name === '.git') return;
        out.push({ p: p, kind: e.isDirectory() ? 'folder' : 'file' });
        if (e.isDirectory()) walk(p);
      });
    };
    walk(dir);
    return out;
  };
  const job = jobs ? jobs.ownJob('spirit.fs') : { id: 'spirit.fs' };
  const relOf = function (full) { return path.relative(rootDir, full).split(path.sep).join('/'); };
  const watcher = watchRun(rootDir, Array.from(seed.keys()).filter(function (p) { return seed.get(p).kind === 'folder'; }));
  const send = function (command) { fsWrite(command); if (jobs) jobs.updateJob(job.id, { data: { command: command } }); };
  const reflag = function (dir) {
    const row = tree.file(dir);
    if (spirit.IS_RELAY) {
      const flags = folderFlags(dir, has, read);
      const now = Object.assign(row ? Object.assign({}, row) : statOf(path.join(rootDir, dir), 'folder'), flags);
      const wasHome = isHome(dir, row);
      const keep = kept(dir, now, homeAt, serverAt);
      const at = Date.now();
      if (keep && (!row || !sameFlags(flags, row))) send(commandOf('createDirectory', dir, at, now));
      if (!wasHome && isHome(dir, now)) {
        under(dir).forEach(function (u) {
          if (tree.file(u.p)) return;
          const h = heldOf(u.p, path.join(rootDir, u.p), u.kind);
          if (u.kind === 'folder') Object.assign(h, folderFlags(u.p, has, read));
          if (!kept(u.p, h, homeAt, serverAt)) return;
          send(commandOf(u.kind === 'folder' ? 'createDirectory' : 'createFile', u.p, at, h));
        });
      } else if (wasHome && !isHome(dir, now)) {
        Object.keys(tree.files()).filter(function (p) { return p.indexOf(dir + '/') === 0; }).sort().reverse().forEach(function (p) {
          if (kept(p, tree.file(p), function (d) { return d !== dir && homeAt(d); }, serverAt)) return;
          send(commandOf(tree.file(p).kind === 'folder' ? 'deleteDirectory' : 'deleteFile', p, at, null));
        });
      }
      if (!keep && row) send(commandOf('deleteDirectory', dir, at, null));
      return;
    }
    if (!row || row.kind !== 'folder') return;
    const flags = folderFlags(dir, has, read);
    if (!sameFlags(flags, row)) send(commandOf('createDirectory', dir, Date.now(), Object.assign({}, row, flags)));
  };
  restate = function (dir) { if (fsWatching === own) reflag(dir); };
  const heard = function (event, full) {
    const op = FS_OPS[event];
    const rel = full ? relOf(full) : '';
    if (!op || !rel || rel.indexOf('..') === 0 || fsWatching !== own) return;
    if (!/^spirit\/state(\/|$)/.test(rel) && (op !== 'changeFile' || /\/manifest\.json$/.test(rel))) coreFiles.forget(path.resolve(RUN_ROOT, '..', '..'));
    let held = null;
    if (op === 'createFile' || op === 'createDirectory') {
      const kind = op === 'createDirectory' ? 'folder' : 'file';
      const was = tree.file(rel);
      if (was && was.kind === kind) return;
      held = heldOf(rel, full, kind);
      if (kind === 'folder') Object.assign(held, folderFlags(rel, has, read));
    } else if (op === 'deleteFile' || op === 'deleteDirectory') {
      if (!tree.file(rel)) held = undefined;
    } else held = heldOf(rel, full, 'file');
    const sendable = op === 'deleteFile' || op === 'deleteDirectory' ? held !== undefined : kept(rel, held, homeAt, serverAt);
    if (!sendable && !spirit.IS_RELAY) return;
    if (sendable) send(commandOf(op, rel, Date.now(), held));
    const cut = rel.lastIndexOf('/');
    const dir = cut > 0 ? rel.slice(0, cut) : '';
    if (dir && op !== 'changeFile') {
      reflag(dir);
      const up = dir.lastIndexOf('/');
      if (up > 0) reflag(dir.slice(0, up));
    }
    if (dir && op === 'changeFile' && /\/manifest\.json$/.test(rel)) reflag(dir);
    if (/^spirit\/state\/app\/.+\/node\.json$/.test(rel) && op !== 'createDirectory' && op !== 'deleteDirectory') {
      const home = rel.slice(0, rel.lastIndexOf('/'));
      Object.keys(tree.files()).forEach(function (p) {
        if (/^spirit\/app\/.+$/.test(p) && tree.file(p).kind === 'folder' && spirit.statePath(p) === home) reflag(p);
      });
    }
    const app = /^(.+)\/manifest\.json$/.exec(rel);
    if (app && op !== 'createDirectory' && op !== 'deleteDirectory') {
      const under = app[1] + '/';
      const files = tree.files();
      Object.keys(files).forEach(function (p) {
        const h = files[p];
        if (h.kind !== 'file' || p.indexOf(under) !== 0 || p === rel) return;
        const core = coreFiles.isCore('spirit/run/' + p);
        if (core === (h.core === true)) return;
        send(commandOf('changeFile', p, Date.now(), Object.assign({}, h, { core: core })));
      });
    }
  };
  const known = new Map();
  seed.forEach(function (held, p) { known.set(p, { kind: held.kind, size: held.size, modified: held.modified }); });
  const gone = function (rel, full) {
    const was = known.get(rel);
    if (!was) return;
    if (was.kind === 'folder') {
      Array.from(known.keys()).filter(function (p) { return p.indexOf(rel + '/') === 0; }).sort().reverse().forEach(function (p) {
        const k = known.get(p).kind;
        known.delete(p);
        heard(k === 'folder' ? 'unlinkDir' : 'unlink', path.join(rootDir, p));
      });
    }
    known.delete(rel);
    heard(was.kind === 'folder' ? 'unlinkDir' : 'unlink', full);
  };
  const came = function (rel, full, st) {
    const was = known.get(rel);
    if (st.isDirectory()) {
      if (was && was.kind !== 'folder') gone(rel, full);
      if (!known.has(rel)) { known.set(rel, { kind: 'folder' }); heard('addDir', full); }
      under(rel).forEach(function (u) {
        if (known.has(u.p)) return;
        const full2 = path.join(rootDir, u.p);
        let s2 = null;
        try { s2 = fs.statSync(full2); } catch (e) { return; }
        known.set(u.p, { kind: u.kind, size: s2.size, modified: Math.floor(s2.mtimeMs) });
        heard(u.kind === 'folder' ? 'addDir' : 'add', full2);
      });
      return;
    }
    if (was && was.kind === 'folder') gone(rel, full);
    const now = known.get(rel);
    const fresh = { kind: 'file', size: st.size, modified: Math.floor(st.mtimeMs) };
    known.set(rel, fresh);
    if (!now) { heard('add', full); return; }
    if (now.size === fresh.size && now.modified === fresh.modified) return;
    heard('change', full);
  };
  watcher.on('change', function (type, name) {
    if (!name || fsWatching !== own) return;
    const rel = String(name).split(path.sep).join('/');
    if (rel.indexOf('..') === 0) return;
    const full = path.join(rootDir, rel);
    let st = null;
    try { st = fs.statSync(full); } catch (e) { st = null; }
    if (!st) gone(rel, full);
    else came(rel, full, st);
  });

  const GONE_CODES = ['EPERM', 'ENOENT', 'EBUSY'];
  watcher.on('error', function (err) {
    if (err && GONE_CODES.indexOf(err.code) !== -1 && err.path && !fs.existsSync(err.path)) return;
    if (jobs) jobs.updateJob(job.id, { status: 'failed', logMessage: String(err) });
    else console.error('the fs cache\'s watcher failed: ' + String(err));
  });

  job._stop = function () {
    watcher.close();
    if (fsWatching === own) fsWatching = null;
  };

  return job;
}

function verbs(node) {
  const readJsonBody = node.readJsonBody;
  const bodyRefused = node.bodyRefused;
  function writeFsResult(res, result) {
    if (result.ok) {
      res.writeHead(204);
      res.end();
      return;
    }
    if (result.reason === 'forbidden') {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    if (result.reason === 'file-not-found') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    if (result.reason === 'bad-path') {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad request, the file system refused this path');
      return;
    }
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal error');
  }
  const FS_UNBOUNDED = { max: Infinity };
  function isOwner(req) { const c = req && req.caller; return !c || c.owner === true; }
  return {
    'search': { handler: node.proxyVerb(function (b) { return node.nodeSearches.fsSearch(b); }) },
    'stat': { handler: function (req, res) {
      return readJsonBody(req).then(function (body) {
        const stats = fileSystem.statFile(String((body && body.path) || ''), isOwner(req));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(stats || {}));
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
    'load': { handler: function (req, res) {
      return readJsonBody(req, FS_UNBOUNDED).then(function (body) {
        const filePath = String((body && body.path) || '');
        const text = fileSystem.loadFile(filePath, isOwner(req));
        if (text === null) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ path: filePath, text: text }));
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
    'save': { handler: function (req, res) {
      readJsonBody(req, FS_UNBOUNDED).then(function (body) {
        writeFsResult(res, fileSystem.saveFile(body.path, body.content, isOwner(req)));
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
    'delete': { handler: function (req, res) {
      readJsonBody(req).then(function (body) {
        writeFsResult(res, fileSystem.deleteFile(body.path, isOwner(req)));
      }).catch(function (e) { bodyRefused(req, res, e); });
    } },
  };
}

module.exports = { start: start, verbs: verbs, stateChanged: stateChanged };
