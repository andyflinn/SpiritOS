'use strict';


require('../../script.js');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..', '..', '..');

function error(e) { console.log('ERROR: ' + e); }

function fsPath(baseDir, requestPath) {
  const safePath = path.normalize(requestPath).replace(/^\/+/, '');
  const joined = path.join(baseDir, safePath);
  const relative = path.relative(baseDir, joined);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }

  return joined;
}

function loadFileInternal(filePath) {
  filePath = fsPath(ROOT_DIR, filePath);
  try {
    return fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' });
  } catch (err) {
    return null;
  }
}

function loadFile(filePath, owner) {
  if (!fileServable(filePath, owner)) return null;
  return loadFileInternal(filePath);
}

function statFile(filePath, owner) {
  if (!fileServable(filePath, owner)) return null;
  const resolved = fsPath(ROOT_DIR, filePath);
  if (!resolved) return null;
  try {
    const stats = fs.statSync(resolved);
    return { size: stats.size, mtimeMs: Math.floor(stats.mtimeMs), birthtimeMs: Math.floor(stats.birthtimeMs) };
  } catch (err) {
    return null;
  }
}


function isCoreFile(canonical) {
  return spirit.requireScript('spirit/fs/coreFiles/script.js').isCore('spirit/run/' + canonical, path.resolve(ROOT_DIR, '..', '..'));
}
const SIDECAR_SUFFIX = '.sidecar.json';

const UNSERVABLE_FILES = ['spirit/fs/fileSystem/script.js', 'spirit/fs/server/script.js', 'spirit/job/engine/script.js', 'spirit/server/script.js', 'spirit/relay/configHelper/script.js', 'spirit/relay/processor/script.js', 'spirit/contact/hub/script.js', 'spirit/relayAuth/script.js', 'spirit/DEBUG/script.js'].map(function (p) { return p.toLowerCase(); });
const UNSERVABLE_FOLDERS = ['spirit/DEBUG/', 'spirit/state/', 'spirit/server/'].map(function (p) { return p.toLowerCase(); });
const SHARED_DESCRIPTION = /^spirit\/server\/app\/verbs\/[^/]+$/;
const APP_SERVER_FOLDER = /^spirit\/app\/[^/]+\/server\//;
const BRANCH_SERVER_FOLDER = /^spirit\/[^/]+\/server\//;

const REAL_ROOT = (function () { try { return fs.realpathSync(ROOT_DIR); } catch (e) { return ROOT_DIR; } }());
function realOf(resolved) {
  let at = resolved;
  const rest = [];
  for (let i = 0; i < 256; i += 1) {
    try { return path.join.apply(path, [fs.realpathSync(at)].concat(rest.reverse())); } catch (e) {  }
    const up = path.dirname(at);
    if (up === at) return resolved;
    rest.push(path.basename(at));
    at = up;
  }
  return resolved;
}
function canonicalPath(filePath) {
  if (typeof filePath !== 'string') return null;
  const resolved = fsPath(ROOT_DIR, filePath);
  if (!resolved) return null;
  const real = path.relative(REAL_ROOT, realOf(resolved));
  if (real.startsWith('..') || path.isAbsolute(real)) return null;
  try { const st = fs.statSync(resolved); if (st.isFile() && st.nlink > 1) return null; } catch (e) {  }
  return real.replace(/\\/g, '/');
}

const ALIAS_SEGMENT = /~\d|:|[. ]$/;
const NODE_STATE = /(^|\/)spirit\/state(\/|$)/;
function gatePath(filePath) {
  const canonical = canonicalPath(filePath);
  if (canonical === null) return null;
  if (canonical.split('/').some(function (s) { return ALIAS_SEGMENT.test(s); })) return null;
  return canonical.toLowerCase();
}

function fileWritable(filePath, owner) {
  const canonical = gatePath(filePath);
  if (canonical === null) return false;
  if (owner === true) return !NODE_STATE.test(canonical);
  if (canonical.endsWith(SIDECAR_SUFFIX)) return false;
  if (NODE_STATE.test(canonical)) return false;
  if (canonical.split('/').indexOf('relay-state') !== -1) return false;
  if (canonical.indexOf('/') === -1) return false;
  if (isVendored(canonical)) return false;
  return !isCoreFile(canonicalPath(filePath));
}

function fileServable(filePath, owner) {
  const canonical = gatePath(filePath);
  if (canonical === null) return false;
  if (owner === true) return true;
  if (UNSERVABLE_FILES.indexOf(canonical) !== -1) return false;
  if (!SHARED_DESCRIPTION.test(canonical) && UNSERVABLE_FOLDERS.some(function (f) { return canonical.indexOf(f) === 0; })) return false;
  if (APP_SERVER_FOLDER.test(canonical) || BRANCH_SERVER_FOLDER.test(canonical)) return false;
  if (canonical.endsWith(SIDECAR_SUFFIX)) return false;
  if (canonical.split('/').indexOf('relay-state') !== -1 || NODE_STATE.test(canonical)) return false;
  return true;
}

function saveFileInternal(filePath, content) {
  const resolved = fsPath(ROOT_DIR, filePath);
  try {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, content, 'utf8');
    return { ok: true };
  } catch (err) {
    if (err && ['EINVAL', 'ENOENT', 'ENAMETOOLONG', 'EISDIR', 'ENOTDIR', 'EEXIST'].indexOf(err.code) !== -1) return { ok: false, reason: 'bad-path' };
    error(err);
    return { ok: false, reason: 'error' };
  }
}

function saveFile(filePath, content, owner) {
  if (!fileWritable(filePath, owner)) return { ok: false, reason: 'forbidden' };
  return saveFileInternal(filePath, content);
}

function loadJsonValue(filePath) {
  console.log('inside loadJsonValue(' + filePath + ')');
  let file = loadFile(filePath);
  if (file === null) return null;
  try {
    return JSON.parse(file);
  } catch (e) {
    return null;
  }
}

function saveJsonValue(filePath, value) {
  console.log('inside saveJsonValue(' + filePath + ', ' + JSON.stringify(value) + ')');
  try {
    let jsonString = JSON.stringify(value, null, 2);
    return saveFile(filePath, jsonString);
  } catch (e) {
    console.log('inside saveJsonValue(' + filePath + ', ' + JSON.stringify(value) + ') failed: ' + e.message);
    return Promise.reject(new Error('failed to save JSON value: ' + e.message));
  }
}

function deleteFile(filePath, owner) {
  const resolved = fsPath(ROOT_DIR, filePath);
  if (!fileWritable(filePath, owner)) return { ok: false, reason: 'forbidden' };
  try {
    fs.unlinkSync(resolved);
    return { ok: true };
  } catch (err) {
    if (err.code === 'ENOENT') return { ok: true };
    error(err);
    return { ok: false, reason: 'error' };
  }
}

function sidecarPathFor(filePath) {
  const p = canonicalPath(filePath) || String(filePath || '');
  const low = p.toLowerCase();
  if (low === 'spirit' || low.indexOf('spirit/') === 0) return null;
  return p + SIDECAR_SUFFIX;
}

function readSidecar(filePath) {
  const own = sidecarPathFor(filePath);
  if (!own) return {};
  const resolved = fsPath(ROOT_DIR, own);
  try {
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    return {};
  }
}

function writeBucket(bucket, filePath, payload) {
  if (!fileServable(filePath)) return { ok: false, reason: 'forbidden' };
  const resolvedTarget = fsPath(ROOT_DIR, filePath);
  let stat;
  try {
    stat = fs.statSync(resolvedTarget);
  } catch (err) {
  }
  if (!stat || !stat.isFile()) return { ok: false, reason: 'file-not-found' };
  if (!sidecarPathFor(filePath)) return { ok: false, reason: 'forbidden' };
  const sidecar = readSidecar(filePath);
  const part = Object.assign({}, payload || {});
  if (bucket === 'face') delete part.intrinsic;
  sidecar[bucket] = part;
  const resolvedSidecar = fsPath(ROOT_DIR, sidecarPathFor(filePath));
  fs.mkdirSync(path.dirname(resolvedSidecar), { recursive: true });
  fs.writeFileSync(resolvedSidecar, JSON.stringify(sidecar, null, 2), 'utf8');
  return { ok: true };
}

function annotateFace(filePath, payload) {
  return writeBucket('face', filePath, payload);
}

function getAnnotations(filePath) {
  if (!fileServable(filePath)) return {};
  return readSidecar(filePath);
}

const SCAN_EXCLUDED_DIR_NAMES = new Set(['.git']);

const VENDORED_FOLDERS = ['spirit/fs/chokidar', 'spirit/fs/readdirp', 'spirit/element/codeMirror', 'spirit/element/markdownIt'];
function isVendored(p) {
  const slashed = '/' + String(p || '').replace(/\\/g, '/') + '/';
  return VENDORED_FOLDERS.some(function (v) { return slashed.indexOf('/' + v + '/') !== -1; });
}
VENDORED_FOLDERS.holds = isVendored;
Object.freeze(VENDORED_FOLDERS);
const VENDORED_LOADERS = ['spirit/element/codeMirror.js'];
Object.freeze(VENDORED_LOADERS);

function scanFolder(dirPath, result = [], all = false) {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    while (entries.length > 0) {
      let entry = entries.shift();

      if (entry.isDirectory()) {
        if (SCAN_EXCLUDED_DIR_NAMES.has(entry.name)) continue;
        if (!all && isVendored(path.relative(ROOT_DIR, path.resolve(entry.parentPath, entry.name)))) continue;

        const dirFull = path.resolve(entry.parentPath, entry.name);
        const dirRelative = path.relative(ROOT_DIR, dirFull).split(path.sep).join('/');
        if (!all && !fileServable(dirRelative)) continue;

        let subfolder = path.join(entry.parentPath, entry.name);
        scanFolder(subfolder, result, all);
        result.push(entry);

      } else if (entry.isFile()) {
        const fullPath = path.resolve(entry.parentPath, entry.name);
        const relativePath = path.relative(ROOT_DIR, fullPath).replace(/\\/g, '/');
        if (all || fileServable(relativePath)) result.push(entry);
      }
    }
  } catch (err) {
    error(err);
  }

  return result;
}

module.exports = {
  ROOT_DIR: ROOT_DIR,
  VENDORED_FOLDERS: VENDORED_FOLDERS,
  VENDORED_LOADERS: VENDORED_LOADERS,
  fsPath: fsPath,
  fileWritable: fileWritable,
  fileServable: fileServable,
  loadFile: loadFile,
  statFile: statFile,
  saveFile: saveFile,
  loadJsonValue: loadJsonValue,
  saveJsonValue: saveJsonValue,
  deleteFile: deleteFile,
  annotateFace: annotateFace,
  getAnnotations: getAnnotations,
  scanFolder: scanFolder,
};
