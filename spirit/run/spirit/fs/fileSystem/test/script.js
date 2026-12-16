'use strict';


const LOADER = require('../../../script.js');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
let FS = {};
try { FS = LOADER.requireScript('spirit/fs/fileSystem/script.js'); } catch (e) { FS = {}; }
test.run('spirit/fs/fileSystem/script.js stands, and spirit/fileSystem.js is gone', 0.8, function () {
  const oldPlace = path.join(RUN, 'spirit', 'file' + 'System.js');
  return (fs.existsSync(path.join(RUN, 'spirit', 'fs', 'fileSystem', 'script.js')) && !fs.existsSync(oldPlace)) || false;
}, test.limit.quick);
test.run('fileServable serves spirit/fs/fileSystem/script.js at its new place, in any case: the file is on github', 0.8, function () {
  const p = 'spirit/fs/fileSystem/script.js';
  return (typeof FS.fileServable === 'function' && FS.fileServable(p) === true && FS.fileServable(p.toUpperCase()) === true) || false;
}, test.limit.quick);
test.run('fileServable still serves the fs branch\'s api.js and data.js beside it, which pages load', 0.8, function () {
  return (typeof FS.fileServable === 'function' && FS.fileServable('spirit/fs/script.js') === true && FS.fileServable('spirit/fs/client/script.js') === true) || false;
}, test.limit.quick);

function ask(fn, p) { try { return FS[fn](p); } catch (e) { return null; } }

const CLOSED_READ = [
  ['spirit/state/identity.json', 'the node\'s private key'],
  ['spirit/app/desk/spirit/state/identity.json', 'an app server\'s private key, at depth'],
  ['spirit/server/script.js', 'a server script'],
  ['spirit/app/desk/element/desk/script.js.sidecar.json', 'a sidecar\'s own path'],
];
function cases(p) {
  const up = p.toUpperCase();
  const title = p.split('/').map(function (s) { return s.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join('-'); }).join('/');
  return [up, title].filter(function (x, i, all) { return x !== p && all.indexOf(x) === i; });
}

const SERVER_FOLDER_FILES = ['spirit/server/node/script.js', 'spirit/server/relay/script.js', 'spirit/server/app/script.js', 'spirit/server/serveCommon/script.js'];
const APP_SERVER_FILES = ['agent', 'chat', 'desk', 'deskClient', 'icons', 'testicle'].map(function (n) { return 'spirit/app/' + n + '/server/server.js'; })
  .concat(['spirit/app/desk/server/deskLoop.js', 'spirit/app/testicle/server/testAll.js', 'spirit/app/zzAnyApp/server/anyHelper.js']);
const SHARED_VERBS = ['script.js', 'debug.json', 'listener.json', 'remote.json', 'subscribe.json', 'unsubscribe.json'].map(function (n) { return 'spirit/server/app/verbs/' + n; });
test.run('fileServable serves spirit/server/app/verbs: its script.js and the five verb files', 0.8, function () {
  return SHARED_VERBS.every(function (p) { return ask('fileServable', p) === true; }) || false;
}, test.limit.quick);
const ON_GITHUB = ['spirit/server/app/script.js', 'spirit/server/route.md', 'spirit/app/agent/server/script.js', 'spirit/app/agent/server/test/script.json', 'spirit/app/chat/server/test/script.json', 'spirit/app/desk/server/script.js', 'spirit/app/testicle/server/script.js', 'spirit/app/testicle/server/test/script.json', 'spirit/server/script.js', 'spirit/fs/fileSystem/script.js', 'spirit/fs/server/script.js', 'spirit/job/engine/script.js', 'spirit/relay/configHelper/script.js', 'spirit/relay/processor/script.js', 'spirit/contact/hub/script.js', 'spirit/relayAuth/script.js'];
test.run('fileServable serves every file that is also on github under a server folder: a branch\'s server code and an app\'s server script and its test/script.json (Andy: anything that can also be found on github, not spirit.state)', 0.8, function () {
  return ON_GITHUB.every(function (p) { return ask('fileServable', p) === true; }) || false;
}, test.limit.quick);
test.run('fileServable still serves an app\'s own <name>.js, the loader, and refuses spirit/state, where the node keeps its own data', 0.4, function () {
  return (ask('fileServable', 'spirit/app/testicle/testicle.js') === true && ask('fileServable', 'spirit/state/identity.json') === false && ask('fileServable', 'spirit/app/agent/spirit/state/identity.json') === false) || false;
}, test.limit.quick);

test.run('fileServable refuses spirit/state/identity.json, the node\'s private key, as written', 0.8, function () { return (ask('fileServable', 'spirit/state/identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses SPIRIT/STATE/IDENTITY.JSON, the node\'s private key in another letter case', 0.8, function () { return (ask('fileServable', 'SPIRIT/STATE/IDENTITY.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses Spirit/State/Identity.json, the node\'s private key in another letter case', 0.8, function () { return (ask('fileServable', 'Spirit/State/Identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses spirit/app/desk/spirit/state/identity.json, an app server\'s private key deep in the tree, as written', 0.8, function () { return (ask('fileServable', 'spirit/app/desk/spirit/state/identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses SPIRIT/APP/DESK/SPIRIT/STATE/IDENTITY.JSON, an app server\'s private key in another letter case', 0.8, function () { return (ask('fileServable', 'SPIRIT/APP/DESK/SPIRIT/STATE/IDENTITY.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses Spirit/App/Desk/Spirit/State/Identity.json, an app server\'s private key in another letter case', 0.8, function () { return (ask('fileServable', 'Spirit/App/Desk/Spirit/State/Identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable serves SPIRIT/SERVER/SCRIPT.JS, spirit/server/script.js in another letter case: the file is on github', 0.8, function () { return (ask('fileServable', 'SPIRIT/SERVER/SCRIPT.JS') === true) ? true : false; }, test.limit.quick);
test.run('fileServable serves Spirit/Server/Script.js, spirit/server/script.js in another letter case: the file is on github', 0.8, function () { return (ask('fileServable', 'Spirit/Server/Script.js') === true) ? true : false; }, test.limit.quick);
test.run('fileServable refuses spirit/app/desk/element/desk/script.js.sidecar.json, a sidecar\'s own path, as written', 0.8, function () { return (ask('fileServable', 'spirit/app/desk/element/desk/script.js.sidecar.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses SPIRIT/APP/DESK/ELEMENT/DESK/DESK.JS.SIDECAR.JSON, a sidecar\'s own path in another letter case', 0.8, function () { return (ask('fileServable', 'SPIRIT/APP/DESK/ELEMENT/DESK/DESK.JS.SIDECAR.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses Spirit/App/Desk/Element/Desk/Desk.js.sidecar.json, a sidecar\'s own path in another letter case', 0.8, function () { return (ask('fileServable', 'Spirit/App/Desk/Element/Desk/Desk.js.sidecar.json') === false) ? true : false; }, test.limit.quick);

const CLOSED_WRITE = [
  ['spirit/state/identity.json', 'the node\'s private key'],
  ['spirit/state/new.json', 'anything under spirit/state'],
  ['spirit/server/script.js', 'a core file'],
  ['spirit/element/icon/script.js', 'a core file under spirit/element'],
  ['spirit/app/desk/element/desk/script.js.sidecar.json', 'a sidecar\'s own path'],
];
test.run('fileWritable refuses spirit/state/identity.json, the node\'s private key, as written', 0.8, function () { return (ask('fileWritable', 'spirit/state/identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses SPIRIT/STATE/IDENTITY.JSON, the node\'s private key in another letter case', 0.8, function () { return (ask('fileWritable', 'SPIRIT/STATE/IDENTITY.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses Spirit/State/Identity.json, the node\'s private key in another letter case', 0.8, function () { return (ask('fileWritable', 'Spirit/State/Identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses spirit/state/new.json, as anything under spirit/state, as written', 0.8, function () { return (ask('fileWritable', 'spirit/state/new.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses SPIRIT/STATE/NEW.JSON, as anything under spirit/state, in another letter case', 0.8, function () { return (ask('fileWritable', 'SPIRIT/STATE/NEW.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses Spirit/State/New.json, as anything under spirit/state, in another letter case', 0.8, function () { return (ask('fileWritable', 'Spirit/State/New.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses spirit/server/script.js, a core file, as written', 0.8, function () { return (ask('fileWritable', 'spirit/server/script.js') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses SPIRIT/SERVER/SCRIPT.JS, a core file in another letter case', 0.8, function () { return (ask('fileWritable', 'SPIRIT/SERVER/SCRIPT.JS') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses Spirit/Server/Script.js, a core file in another letter case', 0.8, function () { return (ask('fileWritable', 'Spirit/Server/Script.js') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses spirit/element/icon/script.js, a core file under spirit/element, as written', 0.8, function () { return (ask('fileWritable', 'spirit/element/icon/script.js') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses SPIRIT/ELEMENT/ICON.JS, a core file under spirit/element in another letter case', 0.8, function () { return (ask('fileWritable', 'SPIRIT/ELEMENT/ICON.JS') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses Spirit/Element/Icon.js, a core file under spirit/element in another letter case', 0.8, function () { return (ask('fileWritable', 'Spirit/Element/Icon.js') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses spirit/app/desk/element/desk/script.js.sidecar.json, a sidecar\'s own path, as written', 0.8, function () { return (ask('fileWritable', 'spirit/app/desk/element/desk/script.js.sidecar.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses SPIRIT/APP/DESK/ELEMENT/DESK/DESK.JS.SIDECAR.JSON, a sidecar\'s own path in another letter case', 0.8, function () { return (ask('fileWritable', 'SPIRIT/APP/DESK/ELEMENT/DESK/DESK.JS.SIDECAR.JSON') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses Spirit/App/Desk/Element/Desk/Desk.js.sidecar.json, a sidecar\'s own path in another letter case', 0.8, function () { return (ask('fileWritable', 'Spirit/App/Desk/Element/Desk/Desk.js.sidecar.json') === false) ? true : false; }, test.limit.quick);

test.run('fileServable refuses "RELAY-~1/IDENTI~1.JSO", an 8.3 short name of spirit/state/identity.json', 0.8, function () { return (ask('fileServable', 'RELAY-~1/IDENTI~1.JSO') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "RELAY-~1/IDENTI~1.JSO", an 8.3 short name of spirit/state/identity.json', 0.8, function () { return (ask('fileWritable', 'RELAY-~1/IDENTI~1.JSO') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "SPIRIT~1/SERVER~1.JS", an 8.3 short name of spirit/server/script.js', 0.8, function () { return (ask('fileServable', 'SPIRIT~1/SERVER~1.JS') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "SPIRIT~1/SERVER~1.JS", an 8.3 short name of spirit/server/script.js', 0.8, function () { return (ask('fileWritable', 'SPIRIT~1/SERVER~1.JS') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "relay-state./identity.json", a folder name ending in a dot', 0.8, function () { return (ask('fileServable', 'relay-state./identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "relay-state./identity.json", a folder name ending in a dot', 0.8, function () { return (ask('fileWritable', 'relay-state./identity.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "relay-state /new.json", a folder name ending in a space', 0.8, function () { return (ask('fileServable', 'relay-state /new.json') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "relay-state /new.json", a folder name ending in a space', 0.8, function () { return (ask('fileWritable', 'relay-state /new.json') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "spirit./server.js", a core folder ending in a dot', 0.8, function () { return (ask('fileServable', 'spirit./server.js') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "spirit./server.js", a core folder ending in a dot', 0.8, function () { return (ask('fileWritable', 'spirit./server.js') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "spirit/server/script.js.", a file name ending in a dot', 0.8, function () { return (ask('fileServable', 'spirit/server/script.js.') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "spirit/server/script.js.", a file name ending in a dot', 0.8, function () { return (ask('fileWritable', 'spirit/server/script.js.') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "spirit/element/icon/script.js ", a file name ending in a space', 0.8, function () { return (ask('fileServable', 'spirit/element/icon/script.js ') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "spirit/element/icon/script.js ", a file name ending in a space', 0.8, function () { return (ask('fileWritable', 'spirit/element/icon/script.js ') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "spirit/server/script.js::$DATA", the file\'s data stream', 0.8, function () { return (ask('fileServable', 'spirit/server/script.js::$DATA') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "spirit/server/script.js::$DATA", the file\'s data stream', 0.8, function () { return (ask('fileWritable', 'spirit/server/script.js::$DATA') === false) ? true : false; }, test.limit.quick);
test.run('fileServable refuses "spirit/state/identity.json:secret", a named stream with a colon in the name', 0.8, function () { return (ask('fileServable', 'spirit/state/identity.json:secret') === false) ? true : false; }, test.limit.quick);
test.run('fileWritable refuses "spirit/state/identity.json:secret", a named stream with a colon in the name', 0.8, function () { return (ask('fileWritable', 'spirit/state/identity.json:secret') === false) ? true : false; }, test.limit.quick);

test.run('fileServable keeps index.html open', 0.2, function () { return (ask('fileServable', 'index.html') === true) ? true : false; }, test.limit.quick);
test.run('fileServable keeps spirit/element/icon/script.js open', 0.2, function () { return (ask('fileServable', 'spirit/element/icon/script.js') === true) ? true : false; }, test.limit.quick);

const fs = require('fs');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const P = {};
test.run('a scratch node comes up', 0.2, async function () {
  P.N = await scratchNode();
  return P.N.up ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.after(function () {
  const N = P.N || {};
  try { if (N.child) N.child.kill(); } catch (e) {  }
  try { if (N.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N); } catch (e) {  }
});
test.run('the node writes no preferences.json', 0.2, function () {
  if (!P.N || !P.N.up || !P.N.root) return false;
  return !fs.existsSync(path.join(P.N.root, 'spirit', 'run', 'preferences.json')) ? true : false;
}, test.limit.quick);
test.run('asked to delete a folder, spirit/element, the node refuses it 400, and the folder stays', 0.4, async function () {
  if (!P.N || !P.N.up) return false;
  const r = await fetch(P.N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.fs.delete', args: { path: 'spirit/element' } }) })
    .then(function (x) { return { status: x.status }; }, function () { return { status: 0 }; });
  return (r.status === 400 && fs.existsSync(path.join(P.N.run, 'spirit', 'element'))) || false;
}, test.limit.quick);

const VENDORED = ['spirit/fs/chokidar', 'spirit/fs/readdirp', 'spirit/element/codeMirror', 'spirit/element/markdownIt'];
function trim(p) { return String(p).replace(/\\/g, '/').replace(/^\.?\//, '').replace(/^spirit\/run\//, '').replace(/\/+$/, ''); }
const fsm = FS;
const V = { listName: '', scanned: [] };
test.run('it exports the vendored folders, spirit/fs/chokidar, spirit/fs/readdirp, spirit/element/codeMirror and spirit/element/markdownIt, as one list', 0.2, function () {
  V.listName = Object.keys(fsm).filter(function (k) {
    const v = fsm[k];
    const arr = Array.isArray(v) ? v : (v instanceof Set ? Array.from(v) : null);
    return arr && arr.length === VENDORED.length && arr.every(function (x) { return typeof x === 'string'; }) &&
      JSON.stringify(arr.map(trim).sort()) === JSON.stringify(VENDORED.slice().sort());
  })[0] || '';
  return V.listName ? true : false;
}, test.limit.quick);
test.run('the node\'s file scan lists spirit/fs/script.js', 0.2, function () {
  V.scanned = typeof fsm.scanFolder === 'function' ? fsm.scanFolder(RUN, []).map(function (e) { return path.relative(RUN, path.join(e.parentPath, e.name)).split(path.sep).join('/'); }) : [];
  return V.scanned.indexOf('spirit/fs/script.js') !== -1 ? true : false;
}, test.limit.quick);
const scanOf = function (v) {
  const inside = V.scanned.filter(function (s) { return s === v || s.indexOf(v + '/') === 0; });
  const there = fs.existsSync(path.join(RUN, v));
  return (there && !inside.length) ? true : false;
};
test.run('the file scan lists nothing of spirit/fs/chokidar', 0.2, function () { return scanOf('spirit/fs/chokidar'); }, test.limit.quick);
test.run('the file scan lists nothing of spirit/fs/readdirp', 0.2, function () { return scanOf('spirit/fs/readdirp'); }, test.limit.quick);
test.run('the file scan lists nothing of spirit/element/markdownIt', 0.2, function () { return scanOf('spirit/element/markdownIt'); }, test.limit.quick);
test.run('the file scan lists nothing of spirit/element/codeMirror', 0.2, function () { return scanOf('spirit/element/codeMirror'); }, test.limit.quick);
const servedOnly = function (f) {
  const there = fs.existsSync(path.join(RUN, f));
  return (there && fsm.fileServable(f) && !fsm.fileWritable(f)) ? true : false;
};
test.run('spirit/fs/chokidar/index.js is servable but not writable', 0.8, function () { return servedOnly('spirit/fs/chokidar/index.js'); }, test.limit.quick);
test.run('spirit/fs/readdirp/index.js is servable but not writable', 0.8, function () { return servedOnly('spirit/fs/readdirp/index.js'); }, test.limit.quick);
test.run('spirit/element/codeMirror/lib/codemirror.js is servable but not writable', 0.8, function () { return servedOnly('spirit/element/codeMirror/lib/codemirror.js'); }, test.limit.quick);

const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const { execFileSync } = require('child_process');
const LINKED = { tree: null, r: null };
test.run('a scratch tree with links to its spirit/state/ and to a file in it is made, and the module asked there', 0.4, function () {
  try {
    LINKED.tree = H.scratchTree();
    const run = LINKED.tree.run;
    fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'state', 'zzSecret.json'), '{"zz":"secret"}');
    fs.symlinkSync(path.join(run, 'spirit', 'state'), path.join(run, 'zzStateLink'), 'junction');
    try { fs.symlinkSync(path.join('spirit', 'state', 'zzSecret.json'), path.join(run, 'zzStateFile.json'), 'file'); LINKED.fileMade = true; } catch (e) { LINKED.fileMade = false; LINKED.fileRefused = !!e && e.code === 'EPERM'; }
    try { fs.linkSync(path.join(run, 'spirit', 'state', 'zzSecret.json'), path.join(run, 'zzHard.json')); LINKED.hardMade = true; } catch (e) { LINKED.hardMade = false; }
    const probe = 'const S = require("./spirit/script.js"); const F = S.requireScript("spirit/fs/fileSystem/script.js");' +
      'const r = { servable: F.fileServable("zzStateLink/zzSecret.json"), servableFile: F.fileServable("zzStateFile.json"),' +
      ' load: F.loadFile("zzStateLink/zzSecret.json"), loadFile: F.loadFile("zzStateFile.json"), stat: F.statFile("zzStateLink/zzSecret.json"),' +
      ' hardServable: F.fileServable("zzHard.json"), hardLoad: F.loadFile("zzHard.json"), hardStat: F.statFile("zzHard.json"),' +
      ' save: F.saveFile("zzStateLink/zzWritten.json", "{}") };' +
      'process.stdout.write("\\n@@" + JSON.stringify(r) + "\\n"); process.exit(0);';
    const out = execFileSync(process.execPath, ['-e', probe], { cwd: run, encoding: 'utf8', timeout: 30000 });
    const line = out.split('\n').filter(function (l) { return l.indexOf('@@') === 0; })[0];
    LINKED.r = line ? JSON.parse(line.slice(2)) : null;
    LINKED.written = fs.existsSync(path.join(run, 'spirit', 'state', 'zzWritten.json'));
  } catch (e) { LINKED.r = null; }
  return !!LINKED.r;
}, test.limit.slow, { why: 'it makes a scratch tree and requires the module there' });
test.after(function () { try { if (LINKED.tree) LINKED.tree.release(); } catch (e) {  } });
test.run('fileServable refuses a path through a link to spirit/state/', 0.8, function () {
  return (!!LINKED.r && LINKED.r.servable === false) || false;
}, test.limit.quick);
test.run('a link to a file in spirit/state/ cannot be planted, or fileServable refuses it', 0.8, function () {
  if (LINKED.fileRefused === true) return !!LINKED.r;
  return (!!LINKED.r && LINKED.fileMade === true && LINKED.r.servableFile === false) || false;
}, test.limit.quick);
test.run('loadFile reads nothing through a link to spirit/state/', 0.8, function () {
  return (!!LINKED.r && LINKED.r.load === null) || false;
}, test.limit.quick);
test.run('a link to a file in spirit/state/ cannot be planted, or loadFile reads nothing of it', 0.8, function () {
  if (LINKED.fileRefused === true) return !!LINKED.r;
  return (!!LINKED.r && LINKED.fileMade === true && LINKED.r.loadFile === null) || false;
}, test.limit.quick);
test.run('statFile tells nothing through a link to spirit/state/', 0.8, function () {
  return (!!LINKED.r && LINKED.r.stat === null) || false;
}, test.limit.quick);
test.run('saveFile writes nothing through a link to spirit/state/, and says it did not', 0.8, function () {
  return (!!LINKED.r && !!LINKED.r.save && LINKED.r.save.ok === false && LINKED.written === false) || false;
}, test.limit.quick);
test.run('fileServable refuses a second name of a file in spirit/state/, a hard link', 0.8, function () {
  return (!!LINKED.r && LINKED.hardMade === true && LINKED.r.hardServable === false) || false;
}, test.limit.quick);
test.run('loadFile reads nothing of a second name of a file in spirit/state/', 0.8, function () {
  return (!!LINKED.r && LINKED.hardMade === true && LINKED.r.hardLoad === null) || false;
}, test.limit.quick);
test.run('statFile tells nothing of a second name of a file in spirit/state/', 0.8, function () {
  return (!!LINKED.r && LINKED.hardMade === true && LINKED.r.hardStat === null) || false;
}, test.limit.quick);

test.run('VENDORED_LOADERS lists spirit/element/codeMirror.js, which is not inside a vendored folder and is writable', 0.4, function () {
  const L = FS.VENDORED_LOADERS;
  return (Array.isArray(L) && L.indexOf('spirit/element/codeMirror.js') !== -1 && !FS.VENDORED_FOLDERS.holds('spirit/element/codeMirror.js') && FS.VENDORED_FOLDERS.holds('spirit/element/codeMirror/lib/codemirror.js') && Object.isFrozen(L)) || false;
}, test.limit.quick);
