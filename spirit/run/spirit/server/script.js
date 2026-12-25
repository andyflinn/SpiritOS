'use strict';
require('../script.js');
if (require.main === module && process.argv.slice(2).indexOf('--relay') !== -1) spirit.IS_RELAY = true;
if (require.main === module && process.argv[2] === '--run') return runScript(process.argv[3]);
const spiritTime = spirit.requireScript('spirit/time/script.js');


const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const Readable = require('stream').Readable;
const limits = spirit.requireScript('spirit/limits/script.js');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
const relayAuth = spirit.requireScript('spirit/relayAuth/script.js');

const MIME_TYPES = spirit.MIME_TYPES;

function verifyStartupCwd(entry, requiredDirs) {
  var cwd = process.cwd();
  var errors = [];

  var needed = Array.isArray(requiredDirs) && requiredDirs.length ? requiredDirs : ['spirit'];
  var missing = needed.filter(function (name) {
    try { return !fs.statSync(path.join(cwd, name)).isDirectory(); }
    catch (err) { return true; }
  });
  if (missing.length > 0) {
    errors.push('expected ' + missing.join('/, ') + '/ under the current directory, but ' + (missing.length > 1 ? 'they weren\'t' : 'it wasn\'t') + ' found');
  }

  if (path.basename(path.dirname(cwd)) !== 'spirit') {
    errors.push('expected the current directory\'s parent to be named "spirit" (i.e. running from spirit/run), but it\'s "' + path.basename(path.dirname(cwd)) + '"');
  }

  if (errors.length > 0) {
    console.error(
      'Refusing to start: ' + errors.join('; ') + '. Current directory: ' + cwd + '\n' +
      'Job spawning resolves script paths relative to wherever this process was started from — ' +
      'run this as `node ' + (entry || 'spirit/server/script.js') + '` from spirit/run, not from inside spirit/.'
    );
    process.exit(1);
  }
}

function portFromArgs(argv) {
  const eqArg = argv.find((arg) => arg.startsWith('--port='));
  if (eqArg) return Number(eqArg.slice('--port='.length));
  const flagIndex = argv.indexOf('--port');
  if (flagIndex !== -1 && argv[flagIndex + 1] !== undefined) return Number(argv[flagIndex + 1]);
  return null;
}

function emailFromArgs(argv) {
  const eqArg = argv.find((arg) => arg.startsWith('--email='));
  if (eqArg) return eqArg.slice('--email='.length).trim();
  const flagIndex = argv.indexOf('--email');
  if (flagIndex !== -1 && argv[flagIndex + 1] !== undefined) return String(argv[flagIndex + 1]).trim();
  return '';
}

const HOME_PAGE = 'spirit/shell/face.html';
const OWNER_PAGE = 'index.html';
const BOOT_ASSETS = ['spirit/shell/ghost.svg'];
function serveStatic(rootDir, pathname, res, opts) {
  const own = !!(opts && opts.own);
  const ownerPage = own && pathname === '/' && fs.existsSync(path.join(rootDir, OWNER_PAGE)) && fileSystem.fileServable(OWNER_PAGE);
  const relativePath = pathname === '/' ? (ownerPage ? OWNER_PAGE : HOME_PAGE) : String(pathname).replace(/^\/+/, '');
  const filePath = fileSystem.fsPath(rootDir, '/' + relativePath);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  if (BOOT_ASSETS.indexOf(relativePath) === -1 && !fileSystem.fileServable(relativePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  sendFile(res, filePath);
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || 'application/octet-stream';

  const notFound = () => {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  };
  try {
    fs.readFile(filePath, (err, data) => {
      if (err) { notFound(); return; }
      res.writeHead(200, { 'Content-Type': type });
      res.end(data);
    });
  } catch (e) { notFound(); }
}

const BODY_PROMISE = Symbol('spiritJsonBody');
const BODY_BYTES = Symbol('bodyBytes');

function readBody(stream, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const max = Number(o.max) > 0 ? Number(o.max) : Infinity;
  return new Promise(function (resolve, reject) {
    let chunks = [];
    let seen = 0;
    let done = false;
    function refuse(err) {
      if (done) return;
      done = true;
      chunks = null;
      if (typeof stream.destroy === 'function') stream.destroy();
      reject(err);
    }
    stream.on('data', function (c) {
      if (done) return;
      const buf = Buffer.isBuffer(c) ? c : Buffer.from(c);
      seen += buf.length;
      if (typeof o.onBytes === 'function') o.onBytes(seen);
      if (seen > max) {
        const err = new Error(String(o.message || 'body too large'));
        err.statusCode = 413;
        err.code = String(o.code || 'body-too-large');
        err.bytes = seen;
        err.max = max;
        refuse(err);
        return;
      }
      chunks.push(buf);
    });
    stream.on('end', function () {
      if (done) return;
      done = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    stream.on('error', function (e) { refuse(e); });
  });
}

function readJsonBody(req, opts) {
  if (req[BODY_PROMISE]) return req[BODY_PROMISE];
  const max = opts && typeof opts.max === 'number' ? opts.max : limits.BODY_MAX;
  const reading = new Promise((resolve, reject) => {
    const tooBig = () => {
      const err = new Error('body too large');
      err.statusCode = 413;
      req.destroy();
      reject(err);
    };

    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > max) {
      tooBig();
      return;
    }

    readBody(req, {
      max: max,
      onBytes: seen => { req[BODY_BYTES] = seen; },
    }).then(body => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    }, err => {
      if (err && err.statusCode === 413) tooBig();
      else reject(err);
    });
  });
  req[BODY_PROMISE] = reading;
  return reading;
}

function bodyBytes(req) { return req[BODY_BYTES] || 0; }

function useBody(req, value) { req[BODY_PROMISE] = Promise.resolve(value); }

function isLoopbackSocket(address) {
  const a = String(address || '');
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1' || /^127\./.test(a) || /^::ffff:127\./.test(a);
}
function clientKeyFor(req) {
  const socketAddress = (req.socket && req.socket.remoteAddress) || '';
  if (!isLoopbackSocket(socketAddress)) return socketAddress;
  const forwarded = String((req.headers && req.headers['x-forwarded-for']) || '');
  const last = forwarded.split(',').map(function (s) { return s.trim(); }).filter(Boolean).pop();
  return last || socketAddress;
}

function nodeRefusal(res, status) {
  res.writeHead(status || 403, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'not now', code: 'node-not-now' }));
}

function refuseTooBig(req, res) {
  const declaredLength = Number(req.headers['content-length']);
  if (Number.isFinite(declaredLength) && declaredLength > limits.BODY_MAX) {
    res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Body too large: ' + declaredLength + ' of ' + limits.BODY_MAX);
    return true;
  }
  return false;
}

function answerClientErrors(server) {
  server.on('clientError', function (err, socket) {
    if (!socket || socket.destroyed) return;
    if (err && err.code === 'ECONNRESET') { socket.destroy(); return; }
    socket.on('error', function () {  });
    socket.resume();
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 30\r\n\r\nBad request: malformed request');
    setTimeout(function () { if (!socket.destroyed) socket.destroy(); }, 2000).unref();
  });
}

function parseRequestPath(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.indexOf('\0') !== -1) throw new Error('a NUL in the path');
    return { url: url, pathname: pathname };
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request: malformed request path');
    return null;
  }
}

function refuseListenError(server, port, entry) {
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Refusing to start: port ${port} is already in use — probably another SpiritOS instance (or anything else) already listening there.\n\n` +
        `Try a different port:\n` +
        `    node ${entry} --port ${Number(port) + 1}`
      );
    } else {
      console.error(`Refusing to start: ${err.message}`);
    }
    process.exit(1);
  });
}

function firstDescription(kind, now) {
  return 'this ' + kind + ' described for the first time ' + spiritTime.utc(now instanceof Date ? now.getTime() : Date.now());
}
function ensureFirstRun(rootDir, opts) {
  const kind = opts && opts.kind === 'relay' ? 'relay' : 'node';
  const id = relayAuth.loadIdentity(rootDir);
  if (!id || !id.publicKey) return null;
  if (!String(id.description || '').trim()) relayAuth.setDescription(rootDir, firstDescription(kind, opts && opts.now));
  if (kind === 'relay') {
    const now = relayAuth.loadIdentity(rootDir);
    const name = String(now.name || '').trim();
    if (!name || name === 'relay') relayAuth.saveIdentity(rootDir, Object.assign({}, now, { name: 'relay ' + os.hostname() }));
  }
  return relayAuth.loadIdentity(rootDir);
}

function writeEnvironment(rootDir, port) {
  const file = path.join(rootDir, 'spirit', 'state', 'environment.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ PORT: Number(port) }, null, 2), 'utf8');
}


function loadFs(rootDir, jobs) {
  return spirit.requireScript('spirit/fs/server/script.js').start(rootDir, jobs || null);
}
function isTrunkBranch(p, row) {
  return /^spirit\/[^/]+(\/[^/]+)*$/.test(p) && p.indexOf('spirit/app/') !== 0 && !!row && row.kind === 'folder' && row.branch === true && row.app !== true;
}
function trunkBranches() {
  const files = spirit.requireScript('spirit/fs/dataset/script.js').files();
  return Object.keys(files).filter(function (p) {
    return isTrunkBranch(p, files[p]);
  }).sort(function (a, b) { return a === 'spirit/fs' ? -1 : b === 'spirit/fs' ? 1 : (a < b ? -1 : (a > b ? 1 : 0)); }).map(function (p) {
    return { dir: p };
  });
}
function loadBranches(opts) {
  const o = opts || {};
  if (o.root && typeof o.mount === 'function') {
    o.mount('spirit', path.join(o.rootDir, 'spirit'), typeof o.check === 'function' ? o.check('spirit', { verbs: spirit.verbs, replies: spirit.verbReplies }, o.root) : o.root);
  }
  const held = new Map();
  const bind = function (dir) {
    const name = spirit.dottedPath(dir);
    const parts = spirit.appParts(dir);
    const workPath = parts.server;
    const scriptPath = parts.script;
    const served = fs.existsSync(path.join(o.rootDir, workPath));
    held.set(dir, { served: served });
    return Promise.resolve().then(function () {
      const work = served ? spirit.requireScript(workPath) : null;
      const declared = work && typeof work.verbs === 'function' && o.node ? work.verbs(o.node) : {};
      return Promise.resolve(spirit.requireScript(scriptPath)).then(function (branch) {
        const verbs = typeof o.check === 'function' ? o.check(name, branch, declared) : declared;
        if (typeof o.mount === 'function' && held.has(dir)) o.mount(name, path.join(o.rootDir, dir), verbs);
        return name;
      });
    }).then(null, function (e) {
      console.error('the ' + name + ' branch could not be bound: ' + ((e && e.message) || e));
      return null;
    });
  };
  const dataset = spirit.requireScript('spirit/fs/dataset/script.js');
  if (o.live === true && typeof dataset.watch === 'function') {
    dataset.watch(function (p, row) {
      const at = String(p || '');
      if (isTrunkBranch(at, row)) { if (!held.has(at)) bind(at); return; }
      if (held.has(at) && !isTrunkBranch(at, row)) {
        held.delete(at);
        if (typeof o.unmount === 'function') o.unmount(spirit.dottedPath(at));
        return;
      }
      const work = /^(.+)\/server\/script\.js$/.exec(at);
      if (work && row && held.has(work[1]) && !held.get(work[1]).served) bind(work[1]);
    });
  }
  return Promise.all(trunkBranches().map(function (t) { return bind(t.dir); })).then(function (names) { return names.filter(Boolean); });
}

function answered(res, a) {
  res.writeHead(a.status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(a.body));
}
function headerType(res) { return typeof res.getHeader === 'function' ? res.getHeader('content-type') : undefined; }
function isJsonType(t) { return /^application\/json\b/i.test(String(t || '')); }
function replyChecked(call, reply, res) {
  const head = res.writeHead;
  const write = res.write;
  const end = res.end;
  let headArgs = null;
  const chunks = [];
  let through = false;
  function restore() { res.writeHead = head; res.write = write; res.end = end; }
  function typeNow() { return headArgs && typeof headArgs[1] === 'object' && headArgs[1] ? (headArgs[1]['Content-Type'] || headArgs[1]['content-type']) : headerType(res); }
  function letThrough() {
    through = true;
    restore();
    if (headArgs) head.apply(res, headArgs);
    chunks.forEach(function (c) { write.call(res, c); });
  }
  res.writeHead = function (status, a, b) {
    headArgs = Array.prototype.slice.call(arguments);
    if (typeof a === 'string') headArgs = [status, b];
    if (!isJsonType(typeNow())) { letThrough(); return res; }
    return res;
  };
  res.write = function (c, enc) {
    if (through) return write.apply(res, arguments);
    if (!headArgs && !isJsonType(headerType(res))) { letThrough(); return write.apply(res, arguments); }
    chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c), typeof enc === 'string' ? enc : 'utf8'));
    return true;
  };
  res.end = function (c, enc, cb) {
    if (through) return end.apply(res, arguments);
    if (typeof c === 'function') { cb = c; c = undefined; } else if (typeof enc === 'function') { cb = enc; enc = undefined; }
    if (c !== undefined && c !== null) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c), typeof enc === 'string' ? enc : 'utf8'));
    restore();
    const status = headArgs ? headArgs[0] : res.statusCode;
    const text = Buffer.concat(chunks);
    let body;
    let parsed = false;
    try { body = JSON.parse(text.toString('utf8')); parsed = true; } catch (e) { parsed = false; }
    const bad = status >= 200 && status < 300 && parsed && isJsonType(typeNow()) ? spirit.checkReply(call, reply, body) : null;
    if (bad) { answered(res, spirit.checkRefusal(bad)); if (cb) cb(); return res; }
    if (headArgs) head.apply(res, headArgs);
    return end.call(res, text, cb);
  };
  return res;
}
const ANY_TEXT = 'spirit/type/string/fileContent/script.js';
function checkedHandler(call, branch, verb, handler) {
  const replies = (branch && branch.replies) || {};
  const reply = Object.prototype.hasOwnProperty.call(replies, verb) ? replies[verb] : undefined;
  return function (req, res) {
    return readJsonBody(req).then(function (args) {
      const bad = spirit.checkArgs(call, (branch && branch.verbs && branch.verbs[verb]) || {}, args);
      if (bad) { answered(res, spirit.checkRefusal(bad)); return null; }
      return handler(req, reply === undefined || reply === ANY_TEXT || String(call).indexOf('spirit.api.') === 0 ? res : replyChecked(call, reply, res));
    }, function (e) {
      if (e && e.statusCode === 413) { answered(res, { status: 413, body: { ok: false, code: 'too-big', error: call + ': its body is too large' } }); return null; }
      answered(res, spirit.checkRefusal(Object.assign(new Error(call + ': its body is no JSON object'), { code: 'bad-request' })));
      return null;
    });
  };
}

module.exports = {
  checkedHandler: checkedHandler,
  loadFs: loadFs,
  loadBranches: loadBranches,
  writeEnvironment: writeEnvironment,
  ensureFirstRun: ensureFirstRun,
  firstDescription: firstDescription,
  bodyBytes: bodyBytes,
  verifyStartupCwd: verifyStartupCwd,
  portFromArgs: portFromArgs,
  emailFromArgs: emailFromArgs,
  sendFile: sendFile,
  serveStatic: serveStatic,
  readBody: readBody,
  readJsonBody: readJsonBody,
  useBody: useBody,
  clientKeyFor: clientKeyFor,
  nodeRefusal: nodeRefusal,
  refuseTooBig: refuseTooBig,
  parseRequestPath: parseRequestPath,
  answerClientErrors: answerClientErrors,
  refuseListenError: refuseListenError,
};

if (require.main === module) setImmediate(launch);

const RUNS_APP = require.main === module && process.argv[2] === '--app';
const RUNS_NODE = require.main === module && !RUNS_APP;
const appServer = RUNS_APP ? spirit.requireScript('spirit/server/app/script.js') : null;
const fsBranch = RUNS_NODE ? spirit.requireScript('spirit/fs/script.js') : null;
if (fsBranch) Promise.resolve(fsBranch).then(null, function () {  });
const nodeCard = RUNS_NODE ? spirit.requireScript('spirit/nodeCard/script.js') : null;
const contactBook = RUNS_NODE ? spirit.requireScript('spirit/contact/engine/script.js') : null;
const relayKeys = RUNS_NODE ? spirit.requireScript('spirit/peer/relay/key/script.js') : null;
const ownerBadge = RUNS_NODE ? spirit.requireScript('spirit/contact/ownerBadge/script.js') : null;
const contactHub = RUNS_NODE ? spirit.requireScript('spirit/contact/hub/script.js') : null;
const trafficLogs = RUNS_NODE ? spirit.requireScript('spirit/trafficLog/script.js') : null;
const peerArrivals = RUNS_NODE ? spirit.requireScript('spirit/peer/arrivals/script.js') : null;
const jobEngine = RUNS_NODE ? spirit.requireScript('spirit/job/engine/script.js') : null;
const joinSteps = RUNS_NODE ? spirit.requireScript('spirit/job/joinstepsjob/script.js') : null;
const nodeStore = RUNS_NODE ? spirit.requireScript('spirit/nodeStore/script.js') : null;
const peerDoor = RUNS_NODE ? spirit.requireScript('spirit/peer/door/script.js') : null;
const eventEngine = RUNS_NODE ? spirit.requireScript('spirit/eventEngine/script.js') : null;
const nodeSettings = RUNS_NODE ? spirit.requireScript('spirit/nodeSettings/script.js') : null;
const relaySeal = RUNS_NODE ? spirit.requireScript('spirit/peer/relay/key/seal/script.js') : null;
const peerPosts = RUNS_NODE ? spirit.requireScript('spirit/peer/post/script.js') : null;
const seenPeers = RUNS_NODE ? spirit.requireScript('spirit/seenPeers/script.js') : null;
const appAdapter = RUNS_NODE ? spirit.requireScript('spirit/app/adapter/script.js') : null;
const peerPacket = RUNS_NODE ? spirit.requireScript('spirit/peer/packet/script.js') : null;
const faceHomes = RUNS_NODE ? spirit.requireScript('spirit/contact/faceHome/script.js') : null;
const grantAuth = RUNS_NODE ? spirit.requireScript('spirit/grant/auth/script.js') : null;
const streamSink = RUNS_NODE ? spirit.requireScript('spirit/streamSink/script.js') : null;
const searches = RUNS_NODE ? spirit.requireScript('spirit/nodeSearches/script.js') : null;
const spiritErrors = RUNS_NODE ? spirit.requireScript('spirit/error/script.js') : null;
const appManager = RUNS_NODE ? spirit.requireScript('spirit/app/manager/script.js') : null;
const relayConfig = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/configHelper/script.js') : null;
const relayLimits = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/limits/script.js') : null;
const createRelay = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/processor/script.js') : null;
const sendMail = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/sendMail/script.js') : null;
const providerServer = !spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/provider/server/script.js') : null;
const memberBundle = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/server/script.js').MEMBER : [];

const MODES = ['--node', '--relay', '--app', '--run'];
const OPTIONS = ['--port', '--email', '--help', '-h', '--ram', '--disc', '--no-debug'];

function refuse(why) {
  console.error('spirit/server/script.js: ' + why + '. Modes: ' + MODES.join(', ') + ' (none is --node).');
  process.exit(2);
}

const crashFile = require.main === module ? spirit.requireScript('spirit/crashFile/script.js') : null;

function launch() {
  const args = process.argv.slice(2);
  if (args[0] === '--app') {
    const script = args[1];
    if (!script) refuse('--app needs the app\'s script after it');
    process.argv.splice(1, 2);
    crashFile.noteCrashesIn(crashFile.appStateOf(script));
    appServer.start(script);
  } else {
    const modes = args.filter(function (a) { return MODES.indexOf(a) !== -1; });
    if (modes.length > 1) refuse('one mode only, not ' + modes.join(' and '));
    if (modes[0] === '--app' || modes[0] === '--run') refuse(modes[0] + ' stands first, the script after it');
    const unknown = args.filter(function (a) { return /^-/.test(a) && MODES.indexOf(a) === -1 && OPTIONS.indexOf(a.split('=')[0]) === -1; });
    if (unknown.length) refuse('no such mode or option: ' + unknown.join(' '));
    if (modes.length) process.argv.splice(2 + args.indexOf(modes[0]), 1);
    crashFile.noteCrashesIn(crashFile.nodeState());
    startNode();
  }
}

function runScript(script) {
  if (!script) { console.error('spirit/server/script.js: --run needs the script after it.'); process.exit(2); }
  process.argv.splice(1, 2);
  delete require.cache[__filename];
  const stop = function (e) { console.error('spirit/server/script.js: ' + script + ' could not be run: ' + String((e && e.message) || e)); process.exit(2); };
  let got = null;
  try { got = spirit.requireScript(script); } catch (e) { stop(e); return; }
  Promise.resolve(got).then(function (m) { if (m instanceof Error) stop(m); }, stop);
}

function startNode() {



const common = module.exports;


const IS_RELAY = spirit.IS_RELAY === true;
const DEFAULT_RELAY_PORT = 65430;
if (IS_RELAY && (process.argv.includes('--help') || process.argv.includes('-h'))) {
  console.log(
    'Usage: node spirit/server/script.js --relay [--port <number>] [--ram <MB>] [--disc <MB>]\n\n' +
    '  Runs a public relay: a node with the spirit.relay branch mounted on it. From outside\n' +
    '  it answers only its one door, POST /spirit, the calls of spirit.relay (post, reply,\n' +
    '  stream and the rest), the faces\' files and the address Caddy asks (/face/allowed);\n' +
    '  a post to the relay itself is answered by the node, as any node answers one.\n' +
    '  Binds 0.0.0.0 (not loopback) and accepts any Host, since a relay is meant\n' +
    '  to be reached from the internet; loopback with its own Host is the owner\'s, as on a node.\n\n' +
    '  --port <number>   Listen on this port instead of the default (' + DEFAULT_RELAY_PORT + ').\n' +
    '                    Same effect as the PORT environment variable; --port wins if both are given.\n' +
    '  --help, -h        Show this message and exit.\n\n' +
    'Must be run from spirit/run/ (this directory\'s parent must be named "spirit").'
  );
  process.exit(0);
}
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(
    'Usage: node spirit/server/script.js [--port <number>] [--email <address>]\n\n' +
    '  Runs a personal node: loopback HTTP only. A public relay is\n' +
    '  the same server: `node spirit/server/script.js --relay`.\n\n' +
    '  --port <number>   Listen on this port instead of the default (' + spirit.DEFAULT_SPIRIT_PORT + ').\n' +
    '                    Same effect as the PORT environment variable; --port wins if both are given.\n' +
    '  --email <address> Join the kept relay by your email while this node holds no seat: a mail\n' +
    '                    arrives with a link that connects the node. Optional; ignored once seated.\n' +
    '  --no-debug        Never turn debug mode on: spirit.debug answers debug false whatever it is asked.\n' +
    '                    The lab starts its nodes so.\n' +
    '  --help, -h        Show this message and exit.\n\n' +
    'Examples:\n' +
    '  node spirit/server/script.js\n' +
    '  node spirit/server/script.js --port 65431\n' +
    '  node spirit/server/script.js --email you@example.org\n' +
    '  PORT=65431 node spirit/server/script.js\n\n' +
    'Must be run from spirit/run/ (this directory\'s parent must be named "spirit") — see the startup check in serveCommon.js if that fails.'
  );
  process.exit(0);
}

common.verifyStartupCwd('spirit/server/script.js', ['spirit']);

const ROOT_DIR = fileSystem.ROOT_DIR;

const hub = contactHub.createHub(ROOT_DIR);

const port = common.portFromArgs(process.argv.slice(2)) || process.env.PORT || (IS_RELAY ? DEFAULT_RELAY_PORT : spirit.DEFAULT_SPIRIT_PORT);
common.writeEnvironment(ROOT_DIR, port);


const trafficLog = trafficLogs.createTrafficLog({
  rootDir: fileSystem.ROOT_DIR,
  relayMode: false,
});

const relayEvents = peerArrivals.createFanOut();
const peerStatus = peerArrivals.createFanOut();

const arrivals = peerArrivals.createArrivals({
  traffic: trafficLog,
});




const jobs = jobEngine.installJobs(port);
common.loadFs(ROOT_DIR, jobs);
let joinStepsJob = null;
try { joinStepsJob = joinSteps.create(ROOT_DIR, jobs); } catch (e) { joinStepsJob = null; }
let shadowJob = null;
const relayFactsSaid = Object.create(null);
function relayFactsOf(row) {
  const known = relayKeys.byKey(ROOT_DIR, row.publicKey);
  return known && known.url ? hub.relayFacts(peerRouter, known.url) : null;
}
function shadowRow(row) {
  if (!row || row.gone === true || row.relay !== true) return row;
  const facts = relayFactsOf(row);
  if (!facts) return row;
  relayFactsSaid[row.publicKey] = JSON.stringify(facts);
  return Object.assign({}, row, facts);
}
function relayChanged(url) {
  if (!shadowJob) return;
  try {
    const known = relayKeys.byUrl(ROOT_DIR, url);
    const row = known ? nodeStore.open(ROOT_DIR).contact.get(known.key) : null;
    const facts = row ? relayFactsOf(row) : null;
    if (!facts || relayFactsSaid[row.publicKey] === JSON.stringify(facts)) return;
    jobs.ownNews('spirit.contact', 'row', { row: shadowRow(row) });
  } catch (e) {  }
}
try {
  shadowJob = jobs.ownJob('spirit.contact');
  nodeStore.open(ROOT_DIR).contact.onChange(function (row) {
    try { jobs.ownNews('spirit.contact', 'row', { row: shadowRow(row) }); } catch (e) {  }
  });
} catch (e) { shadowJob = null; }

let peerRouter = null;

function requestFields(r) {
  if (typeof r !== 'string') return r && typeof r === 'object' && !Array.isArray(r) ? r : {};
  let T = null;
  const typePath = r.replace(/\?$/, '');
  try { T = spirit.requireScript(typePath); } catch (e) { T = null; }
  return T && T.members && typeof T.members === 'object' ? T.members : {};
}
const loopbackVerbs = (function nodeBranches() {
  const answer = Object.create(null);
  const shapes = Object.create(null);
  const folders = Object.create(null);
  function mount(branch, dir, declarations) {
    const ns = String(branch || '');
    shapes[ns] = shapes[ns] || {};
    Object.keys(declarations || {}).forEach(function (v) {
      const d = declarations[v];
      answer[ns + '.' + v] = d.handler;
      shapes[ns][v] = { request: requestFields(d.request), reply: d.reply };
    });
    if (dir) folders[ns] = String(dir);
  }
  function unmount(branch) {
    const ns = String(branch || '');
    Object.keys(shapes[ns] || {}).forEach(function (v) { delete answer[ns + '.' + v]; });
    delete shapes[ns];
    delete folders[ns];
  }
  function handlerFor(verb) {
    const name = String(verb || '');
    return Object.prototype.hasOwnProperty.call(answer, name) ? answer[name] : null;
  }
  function tree() {
    const out = {};
    Object.keys(shapes).sort().forEach(function (ns) { out[ns] = Object.assign({}, shapes[ns]); });
    return out;
  }
  function namespaces() { return Object.keys(shapes).sort().map(function (ns) { return { namespace: ns }; }); }
  function readBody(rq) { return module.exports.readJsonBody(rq); }
  function call(verb, args, caller) {
    return new Promise(function (resolve) {
      const handler = handlerFor(verb);
      if (!handler) { resolve({ ok: false, status: 400, code: 'no-such-verb', error: 'no such verb', verb: verb }); return; }
      const text = JSON.stringify(args && typeof args === 'object' && !Array.isArray(args) ? args : {});
      const req = Readable.from([text]);
      req.headers = { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text, 'utf8')) };
      if (caller) req.caller = caller;
      let status = 200;
      const res = {
        writeHead: function (code) { status = Number(code) || 200; return res; },
        setHeader: function () {},
        write: function () { return true; },
        end: function (body) {
          let parsed = null;
          try { parsed = JSON.parse(String(body || '')); } catch (e) { parsed = null; }
          resolve({ ok: status < 400, status: status, body: parsed, text: parsed ? undefined : String(body || '') });
        },
      };
      const failed = function () { resolve({ ok: false, status: 500, code: 'handler-failed', error: 'the handler failed', verb: verb }); };
      let ran = null;
      try { ran = handler(req, res); } catch (e) { failed(); return; }
      if (ran && typeof ran.then === 'function') ran.then(null, failed);
    });
  }
  function door(apps, opts) {
    const ownerOf = opts && typeof opts.owner === 'function' ? opts.owner : function () { return { owner: true }; };
    function servedApp(name) {
      const ids = apps && typeof apps.apps === 'function' ? apps.apps() : [];
      let best = '';
      ids.forEach(function (id) { if (id.length > best.length && name.length > id.length + 1 && name.indexOf(id + '.') === 0) best = id; });
      return best;
    }
    function offApp(name) {
      const files = spirit.requireScript('spirit/fs/dataset/script.js').files();
      let best = '';
      Object.keys(files).forEach(function (p) {
        const row = files[p];
        if (!row || row.kind !== 'folder' || row.app !== true) return;
        const id = spirit.dottedPath(p);
        if (id.length > spirit.dottedPath(best).length && name.length > id.length + 1 && name.indexOf(id + '.') === 0) best = p;
      });
      if (!best) return '';
      return spirit.requireScript('spirit/app/manager/script.js').isActive(spirit.runRoot, best) ? '' : spirit.dottedPath(best);
    }
    function offBody(name) {
      const off = offApp(name);
      return off ? { ok: false, code: 'app-off', error: 'the app ' + off + ' is off on this node', app: off } : null;
    }
    function askOf(name, app, args) {
      const asked = {};
      asked[app] = {};
      asked[app][name.slice(app.length + 1)] = args;
      return asked;
    }
    function plain(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    const d = {
      apps: function () { return apps && typeof apps.served === 'function' ? apps.served() : []; },
      handles: function (name) { const n = String(name || ''); return !!handlerFor(n) && (n.indexOf('spirit.api.') !== 0 || (!!providerServer && providerServer.listed(n))); },
      ask: function (env, caller) {
        const name = String((env && env.call) || '');
        const args = env ? env.args : {};
        if (handlerFor(name)) {
          return call(name, args, caller).then(function (a) {
            return { status: a.status, body: a.body !== null && a.body !== undefined ? a.body : { ok: a.ok, code: a.code, error: a.error || a.text } };
          });
        }
        const app = servedApp(name);
        if (!app) { const off = offBody(name); return Promise.resolve(off ? { status: 409, body: off } : { status: 400, body: { ok: false, code: 'no-such-verb', error: 'no such verb: ' + name } }); }
        return Promise.resolve(apps.ask(askOf(name, app, args), caller));
      },
    };
    d.handlerFor = function (verb) {
      const name = String(verb || '');
      const own = handlerFor(name);
      if (own) return own;
      if (!servedApp(name)) {
        const off = offBody(name);
        if (!off) return null;
        return function (rq, rs) {
          rq.resume();
          rs.writeHead(409, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify(off));
        };
      }
      return function (rq, rs) {
        return readBody(rq).then(function (body) {
          const own2 = ownerOf();
          own2.loopback = true;
          return d.ask({ call: name, args: body }, own2);
        }).then(function (a) {
          rs.writeHead((a && a.status) || 500, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify(a && a.body !== undefined ? a.body : { ok: false, code: 'handler-failed' }));
        });
      };
    };
    d.call = function (verb, args) {
      const name = String(verb || '');
      if (handlerFor(name)) return call(name, args);
      if (!servedApp(name)) { const off = offBody(name); return Promise.resolve(off ? Object.assign({ status: 409 }, off) : { ok: false, status: 400, code: 'no-such-verb', error: 'no such verb', verb: name }); }
      return Promise.resolve(d.ask({ call: name, args: plain(args) }, ownerOf())).then(function (a) {
        const status = (a && a.status) || 500;
        return { ok: status < 400, status: status, body: a ? a.body : null };
      });
    };
    return d;
  }
  return { mount: mount, unmount: unmount, call: call, tree: tree, door: door, handlerFor: handlerFor, namespaces: namespaces };
}());
let nodeDoor = null;
function servedTree() {
  const table = peerDoor.branchTable(nodeDoor);
  const out = {};
  Object.keys(table).forEach(function (b) {
    out[b] = {};
    table[b].forEach(function (v) {
      const read = function (dir) { try { return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, dir, v + '.json'), 'utf8')); } catch (e) { return null; } };
      const file = read(spirit.slashedPath(b)) || read('spirit/server/app/verbs');
      out[b][v] = { request: requestFields(file && file.request), reply: (file && file.reply) || {} };
    });
  });
  return out;
}
let faceHome = null;

const requestCounters = { total: 0, byMethod: {}, byStatusClass: {} };
jobs.startStatsJob({ requestCounters: requestCounters });

const sendFile = common.sendFile;
const readJsonBody = common.readJsonBody;

const fsPath = fileSystem.fsPath;

function peekCall(req) {
  return readJsonBody(req, { max: Infinity })
    .then(function (body) {
      const keys = body && typeof body === 'object' && !Array.isArray(body) ? Object.keys(body) : [];
      if (!(keys.length === 2 && keys.indexOf('call') !== -1 && keys.indexOf('args') !== -1) || typeof body.call !== 'string' || body.call === '') return null;
      common.useBody(req, body.args);
      return body.call;
    })
    .catch(function () { return null; });
}


const pageStreams = new Set();

let pageConnectedTo = null;
const events = eventEngine.createEvents({
  jobs: jobs, relayEvents: relayEvents, peerStatus: peerStatus, arrivals: arrivals, renames: hub.contactRenames, pageStreams: pageStreams,
  readJsonBody: function (req) { return readJsonBody(req); }, bodyRefused: bodyRefused,
  pageConnected: function () { if (pageConnectedTo) pageConnectedTo(); },
});

function serveGet(pathname, res, opts) {
  common.serveStatic(ROOT_DIR, pathname, res, opts);
}



function bodyRefused(req, res, e, json) {
  const big = !!e && e.statusCode === 413;
  const text = big ? 'Body too large: ' + common.bodyBytes(req) + ' of ' + limits.BODY_MAX : 'Invalid JSON body';
  res.writeHead(big ? 413 : 400, { 'Content-Type': (json ? 'application/json' : 'text/plain') + '; charset=utf-8' });
  res.end(json ? JSON.stringify({ ok: false, code: big ? 'too-big' : 'bad-request', error: text }) : text);
}

function isLoopbackAddress(address) {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
}

const VALID_HOSTS = ['localhost:' + port, '127.0.0.1:' + port, '[::1]:' + port];
function isValidHost(hostHeader) {
  return !!hostHeader && VALID_HOSTS.indexOf(hostHeader.toLowerCase()) !== -1;
}

const OWN_ORIGINS = VALID_HOSTS.map(function (h) { return 'http://' + h; });
function isNavigation(req) {
  return (req.method === 'GET' || req.method === 'HEAD') && req.headers['sec-fetch-mode'] === 'navigate';
}
function fromAnotherSite(req) {
  if (isNavigation(req)) return false;
  const origin = req.headers.origin;
  if (origin !== undefined && OWN_ORIGINS.indexOf(String(origin).toLowerCase()) === -1) return true;
  const site = req.headers['sec-fetch-site'];
  return site === 'cross-site' || site === 'same-site';
}

let relayAt = null;
let leaveNode = null;
function selfUrl() { return 'http://127.0.0.1:' + port; }
function memberCardOf(key) { return relayAt ? relayAt.relay.memberCard(key) : null; }
function frontDoorOf(key) {
  const said = contactHub.frontDoor(ROOT_DIR, key);
  return said !== 'known' && memberCardOf(key) ? 'known' : said;
}
function memberSealKey(key) { const card = memberCardOf(key); return (card && card.sealKey) || ''; }
let servedApps = function () { return []; };
function ownersAuth(auth) {
  if (!IS_RELAY) return auth;
  const ownerKey = function () { try { return String(relayAuth.loadOwner(ROOT_DIR) || ''); } catch (e) { return ''; } };
  return Object.assign(Object.create(auth), {
    pathsOf: function (key) {
      if (key && key === ownerKey()) return loopbackVerbs.namespaces().map(function (n) { return n.namespace; }).concat(servedApps());
      const own = auth.pathsOf(key) || [];
      return memberCardOf(key) ? own.concat(relayAt.memberPaths()) : own;
    },
  });
}
const BODY_STALL_MS = 500;
function guardBody(req, res) {
  const length = Number(req.headers['content-length']) || 0;
  const chunked = /chunked/i.test(String(req.headers['transfer-encoding'] || ''));
  if ((!length && !chunked) || req.complete) return;
  const done = function () { try { req.setTimeout(0); } catch (e) {  } };
  req.setTimeout(BODY_STALL_MS, function () {
    if (req.complete) { done(); return; }
    if (!res.headersSent) {
      try {
        res.writeHead(408, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
        res.end(JSON.stringify({ ok: false, code: 'body-stalled', error: 'the body stopped arriving' }));
      } catch (e) {  }
    }
    setImmediate(function () { try { req.socket.destroy(); } catch (e) {  } });
  });
  req.on('end', done);
  req.on('close', done);
}

const server = http.createServer((req, res) => {
  guardBody(req, res);
  const owners = isLoopbackAddress(req.socket.remoteAddress) && isValidHost(req.headers.host);
  const relays = !!relayAt && (!owners || !!req.headers['x-spirit-call'] || String(req.url || '').split('?')[0] === '/face/allowed');
  if (relays) { relayAt.handle(req, res); return; }
  if (!owners) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: this server only accepts connections from localhost');
    return;
  }

  if (fromAnotherSite(req)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: a request from another site is refused');
    return;
  }

  if (String(req.url || '').split('?')[0] !== '/spirit' && common.refuseTooBig(req, res)) return;

  requestCounters.total++;
  requestCounters.byMethod[req.method] = (requestCounters.byMethod[req.method] || 0) + 1;
  res.on('finish', () => {
    const bucket = Math.floor(res.statusCode / 100) + 'xx';
    requestCounters.byStatusClass[bucket] = (requestCounters.byStatusClass[bucket] || 0) + 1;
  });

  const parsed = common.parseRequestPath(req, res);
  if (!parsed) return;
  const pathname = parsed.pathname;









  if (req.method === 'GET') {
    serveGet(pathname, res, { own: true });
    return;
  }

  if (req.method === 'POST') {
    




    if (pathname === '/spirit') {
      peekCall(req).then(function (verb) {
        if (verb === null) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' }));
          return;
        }
        if (['spirit.net.fetch', 'spirit.fs.save', 'spirit.fs.load'].indexOf(verb) === -1 && verb.indexOf('spirit.api.') !== 0 && common.bodyBytes(req) > limits.BODY_MAX) {
          res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Body too large: ' + common.bodyBytes(req) + ' of ' + limits.BODY_MAX);
          return;
        }
        const run = nodeDoor ? nodeDoor.handlerFor(verb) : null;
        if (!run) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'no-such-verb', error: 'no such verb: ' + verb }));
          return;
        }
        const failed = function () {
          if (res.headersSent || res.writableEnded) return;
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'handler-failed', error: 'the handler failed' }));
        };
        if (joinStepsJob && /^(relay|contact|peer)\./.test(String(verb))) {
          res.on('finish', function () {
            try { joinStepsJob.refresh(String(verb)); } catch (e) {  }
          });
        }
        let ran = null;
        try { ran = run(req, res); }
        catch (e) { failed(); return; }
        if (ran && typeof ran.then === 'function') ran.then(null, failed);
      });
      return;
    }


    if (pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('POST accepted');
      return;
    }

    res.writeHead(405, { 'Allow': 'POST /' });
    res.end('POST only permitted at /');
    return;
  }


  res.writeHead(405, { 'Allow': 'GET, POST' });
  res.end('Method not allowed');
});

const BIND_HOST = IS_RELAY ? '0.0.0.0' : '127.0.0.1';

common.refuseListenError(server, port, 'spirit/server/script.js');


if (!nodeStore.available()) {
  console.error('node:sqlite is not available in Node ' + process.version +
    ' — a node needs 22.13 or later (nodeStore.js)');
  process.exit(1);
}
try { nodeStore.open(ROOT_DIR); }
catch (e) {
  console.error('the node store could not be opened: ' + String(e && e.message || e));
  process.exit(78);
}

(function () {
  const settings = nodeSettings.load(ROOT_DIR);
  settings.problems.forEach(function (why) { console.warn('spirit/state/node.json: ' + why); });
}());


{
  if (IS_RELAY) {
    relayAt = relayPart(port, {
      leave: function (why) { if (leaveNode) leaveNode(why); },
      request: function (body) { if (peerRouter) peerRouter.onRequest(selfUrl(), body); },
    });
  } else {
    try { module.exports.ensureFirstRun(ROOT_DIR, { kind: 'node' }); }
    catch (e) {  }
  }

  if (!IS_RELAY) {
    try { ownerBadge.ensureRelays(ROOT_DIR); }
    catch (e) {  }
  }


  const answerer = relaySeal.createAnswerer({
    rootDir: ROOT_DIR,
    askKey: function (url) { return peerRouter.relayKey(url); },
  });

  peerRouter = peerPosts.createPeerPost({
    rootDir: ROOT_DIR,
    onStatus: function (ev) { peerStatus.note(ev); },
    onRelayCard: function (url, cardText, key) {
      try {
        const pinned = relayKeys.pinned(ROOT_DIR, url) || '';
        if (cardText && key && (!pinned || pinned === key)) contactBook.setCard(ROOT_DIR, key, cardText);
      } catch (e) {  }
      relayChanged(url);
    },
    request: contactHub.relayRequest,
    store: nodeStore.open(ROOT_DIR),
    checkTunnel: true,
    door: function (from) { return frontDoorOf(from); },
    keepCard: function (toKey, cardText) {
      const book = contactBook;
      return book.setCard(ROOT_DIR, toKey, cardText);
    },
    sealKeyFor: function (toKey) {
      var row = contactBook.byPublicKey(ROOT_DIR, toKey);
      return (row && contactBook.sealKeyOf(row)) || memberSealKey(toKey);
    },
    noteSeen: function (from, relayUrl) {
      contactHub.shadow(ROOT_DIR).note(from, { rank: seenPeers.ARRIVED });
      if (peerRouter && relayUrl) {
        try { peerRouter.heard(relayUrl, from); } catch (e) {  }
      }
    },
    remember: function (from, verdict) {
      return contactHub.remember(ROOT_DIR, from, verdict);
    },
    onArrival: arrivals.note,
    traffic: trafficLog,
  });

  const appClient = appAdapter.createAppClient({
    rootDir: ROOT_DIR,
    log: function (line) { console.log(line); },
    reserved: function () { return loopbackVerbs.namespaces().map(function (n) { return n.namespace; }); },
  });
  servedApps = function () { return appClient.apps(); };
  pageConnectedTo = function () {
    let key = '';
    try { key = String(relayAuth.loadIdentity(ROOT_DIR).publicKey || ''); } catch (e) { key = ''; }
    if (!key) return;
    appClient.servers().forEach(function (name) {
      Promise.resolve(appClient.ask({ [name]: { subscribe: { branch: name } } }, { key: key })).catch(function () {  });
    });
  };
  nodeDoor = loopbackVerbs.door(appClient, {
    owner: function () {
      const me = relayAuth.loadIdentity(ROOT_DIR);
      const own = { owner: true, key: me.publicKey };
      if (me.name) own.label = String(me.name);
      return own;
    },
  });
  jobs.startNodeServers(ROOT_DIR, appClient);

  {
    const wire = peerPacket;

    faceHome = faceHomes.createFaceHome({
      call: function (verb, args) { return nodeDoor.call(verb, args); },
      serveFile: function (rel, res) { serveGet('/' + rel, res); },
      saveFrom: function (work, rel) {
        if (!fileSystem.fileWritable(rel)) return { ok: false, reason: 'forbidden' };
        const to = fsPath(ROOT_DIR, rel);
        if (!to) return { ok: false, reason: 'forbidden' };
        try { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(work, to); return { ok: true }; } catch (e) { return { ok: false, reason: 'error' }; }
      },
      identity: function () { return relayAuth.loadIdentity(ROOT_DIR); },
      relayKey: function (url) { return relayKeys.pinned(ROOT_DIR, url) || ''; },
      faceSet: function (url) { return !!relayKeys.faceOf(ROOT_DIR, url); },
      faceOwned: function (url) { const row = relayKeys.byUrl(ROOT_DIR, url); return !!(row && row.faceable); },
      jobs: jobs,
      events: events,
      log: function (line) { console.log(line); },
    });

    arrivals.witness(peerDoor.createCallDoor({
      servers: { ask: function (env, who) { return nodeDoor.ask(env, who); }, apps: function () { return nodeDoor.apps(); }, handles: function (n) { return nodeDoor.handles(n); } },
      post: function (relayUrl, toKey, text, how) { return peerRouter.post(relayUrl, toKey, text, how); },
      encode: wire.encode,
      isKnown: function (key) { return frontDoorOf(key) === 'known'; },
      auth: ownersAuth(grantAuth.createApiAuth({ rootDir: ROOT_DIR })),
      log: function (line) { console.log(line); },
    }));

  }

  peerRouter.holdStreams({
    knows: function (key) { return !!contactBook.byPublicKey(ROOT_DIR, key); },
    noteSeen: function (key, what) {
      if (what && typeof what.at === 'number') {
        contactHub.shadow(ROOT_DIR).note(key, { present: what.present === true, seen: what.at });
        return;
      }
      contactHub.shadow(ROOT_DIR).note(key, Object.assign({
        rank: seenPeers.HOST,
      }, what || {}));
    },
    onEdge: function (url) {
      relayChanged(url);
    },
    rootDir: ROOT_DIR,
    jobs: jobs,
    onRelayEvent: function (ev) {
      relayEvents.note(ev);
      if (ev && ev.kind === 'status') relayChanged(ev.relay);
    },
    onFace: function (url, data) { if (faceHome) faceHome.request(url, data); },
    onFaceOpen: function (url, data) { if (faceHome) faceHome.open(url, data && data.key); },
    onFaceClose: function (url) { if (faceHome) faceHome.close(url); },
    onRoute: function (url, body) {
      if (!body || !body.key) return;
      try {
        contactHub.shadow(ROOT_DIR).note(body.key, {
          label: body.label || '',
          rank: seenPeers.PROVED,
          present: body.present === true ? true : undefined,
        });
      } catch (e) {  }

    },

    onOwnerEvent: function (ev) {
      if (ev && ev.kind === 'relay-renamed' && ev.relay && peerRouter) Promise.resolve(peerRouter.relayKey(ev.relay)).catch(function () {  });

      try { hub.adoptClaim(ev); } catch (e) {  }
      return relayEvents.note(ev);
    },
    pinRelay: answerer.relayKey,
  });
  peerRouter.startStreams(contactHub.relayKeyAsk(peerRouter)).catch(() => {});


  function relayBody(b) {
    const out = Object.assign({}, b || {});
    const row = relayKeys.byKey(ROOT_DIR, out.key || '');
    delete out.key;
    out.url = row ? row.url : '';
    return out;
  }
  function onRelayRow(work) {
    return proxyVerb(function (b) {
      const body = relayBody(b);
      if (!body.url) return { ok: false, status: 404, error: 'no relay on this node under that key' };
      return work(body);
    });
  }
  function proxyVerb(work) {
    return function (rq, rs) {
      readJsonBody(rq).then((body) => {
        return Promise.resolve(work(body || {})).then(function (out) {
          const status = out.status || (out.error ? 400 : 200);
          rs.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
          const answer = {};
          Object.keys(out).forEach(function (k) { if (k !== 'status') answer[k] = out[k]; });
          rs.end(JSON.stringify(status < 400 ? answer : { error: out.error, code: out.code, bytes: out.bytes }));
        }, function (err) {
          rs.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify({ error: String((err && err.message) || err) }));
        });
      }, (e) => bodyRefused(rq, rs, e));
    };
  }
  const LIST = { items: [{ key: '', label: '' }], more: false };
  const nodeSearches = searches.createNodeSearches({ jobs: jobs, rootDir: ROOT_DIR, mimeTypes: spirit.MIME_TYPES });
  const apiAuth = grantAuth.createApiAuth({
    rootDir: ROOT_DIR,
    tree: function () { return Promise.resolve(nodeDoor ? servedTree() : {}); },
  });
  try {
    const TABLE_JOBS = { grant: 'spirit.grant', bundle: 'spirit.bundle', entry: 'spirit.bundle.entry' };
    Object.keys(TABLE_JOBS).forEach(function (t) { jobs.ownJob(TABLE_JOBS[t]); });
    apiAuth.onChange(function (change) {
      const c = change || {};
      const job = TABLE_JOBS[String(c.table || '')];
      if (!job) return;
      const data = { table: String(c.table), row: c.row || {}, gone: c.gone === true };
      try { jobs.ownNews(job, 'row', data); } catch (e) {  }
    });
    hub.grantsRevoked.subscribe(function (g) {
      try { jobs.ownNews('spirit.grant', 'row', { table: 'grant', row: { key: String(g.key), path: String(g.path) }, gone: true }); } catch (e) {  }
    });
  } catch (e) {  }
  function authVerb(work) {
    return function (rq, rs) {
      const send = function (status, body) {
        rs.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(body));
      };
      const refusal = function (code, why) {
        const e = spiritErrors.byCode(code);
        const body = { ok: false, code: code, error: e ? e.text : code };
        if (why) body.extra = { why: String(why) };
        send((e && e.status) || 400, body);
      };
      readJsonBody(rq).then(function (body) {
        return Promise.resolve().then(function () { return work(body && typeof body === 'object' ? body : {}); });
      }, function () { return { refusal: 'bad-request', why: 'the body is not JSON' }; }).then(function (out) {
        if (out && out.refusal) refusal(out.refusal, out.why);
        else send(200, out);
      }, function (e) { refusal('store-unavailable', (e && e.message) || e); });
    };
  }
  const JOB = { id: '', kind: '', type: '', status: '' };
  function checkedVerbs(name, branch, verbs) {
    Object.keys(verbs).forEach(function (v) {
      verbs[v] = Object.assign({}, verbs[v], { request: (branch.verbs && branch.verbs[v]) || {}, reply: (branch.replies || {})[v], handler: common.checkedHandler(name + '.' + v, branch, v, verbs[v].handler) });
    });
    return verbs;
  }
  const SPIRIT_STREAM_VERBS = {
    'subscribe': { handler: events.handleSubscribe },
    'publish': { handler: events.handlePublish },
  };

  const appBranch = appManager.createApp({ rootDir: ROOT_DIR, jobs: jobs });


  function reachVerb(verb) {
    return function (rq, rs) {
      readJsonBody(rq).then(function (body) {
        return peerDoor.answer(nodeDoor, { call: 'spirit.' + verb, args: body || {} }, { owner: true });
      }).then(function (a) {
        rs.writeHead(a.status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(a.body));
      }, function (e) { bodyRefused(rq, rs, e); });
    };
  }
  const rootVerbs = Object.assign(SPIRIT_STREAM_VERBS, {
    'branch': { handler: reachVerb('branch') },
    'verb': { handler: reachVerb('verb') },
    'card': { handler: function (rq, rs) { hub.handleNodeCard(rq, rs); } },
    'debug': { handler: proxyVerb(function (b) {
      const d = b && b.debug;
      return { status: 200, debug: spirit.debugLog(d && typeof d.on === 'boolean' ? d.on : undefined) };
    }) },
    'set.name': { handler: function (rq, rs) { hub.handleNodeName(rq, rs, readJsonBody); } },
    'set.description': { handler: function (rq, rs) {
      hub.handleNodeDescription(rq, rs, readJsonBody);
    } },
    'rotate.cipher': { handler: function (rq, rs) {
      readJsonBody(rq).then(function () {
        const said = nodeCard.rotate(ROOT_DIR);
        let relays = 0;
        if (said.status < 400) {
          try { relays = peerRouter ? peerRouter.handOverCardEverywhere() : 0; } catch (e) { relays = 0; }
        }
        rs.writeHead(said.status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(said.status < 400 ? { relays: relays, at: said.at } : { code: said.code, error: said.error }));
      }).catch(function (e) { bodyRefused(rq, rs, e, true); });
    } },
  });

  const branchNode = {
    rootDir: ROOT_DIR,
    port: port,
    jobs: jobs,
    hub: hub,
    apiAuth: apiAuth,
    appBranch: appBranch,
    nodeSearches: nodeSearches,
    router: function () { return peerRouter; },
    readJsonBody: readJsonBody,
    bodyRefused: bodyRefused,
    proxyVerb: proxyVerb,
    authVerb: authVerb,
    relayBody: relayBody,
    onRelayRow: onRelayRow,
    LIST: LIST,
    JOB: JOB,
  };
  if (relayAt) Object.keys(relayAt.branchNode).forEach(function (k) { if (!(k in branchNode)) branchNode[k] = relayAt.branchNode[k]; });
  const RELAY_BRANCH = 'spirit.relay';
  const mountBranch = function (name, dir, verbs) {
    loopbackVerbs.mount(name, dir, verbs);
    if (relayAt && name === RELAY_BRANCH) relayAt.mount(name, verbs);
  };
  const RELAY_REFUSES = { 'spirit.contact': ['face'] };
  const asRelay = function (name, verbs) {
    if (!relayAt || !RELAY_REFUSES[name]) return verbs;
    RELAY_REFUSES[name].forEach(function (v) {
      if (!verbs[v]) return;
      verbs[v] = Object.assign({}, verbs[v], { handler: function (req, res) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, code: 'relay-no-face', error: 'a relay applies for no face name' }));
      } });
    });
    return verbs;
  };
  const checkBranch = function (name, branch, verbs) {
    return relayAt && name === RELAY_BRANCH ? relayAt.check(name, branch, verbs) : checkedVerbs(name, branch, asRelay(name, verbs));
  };
  const unmountBranch = function (name) { loopbackVerbs.unmount(name); };
  common.loadBranches({ rootDir: ROOT_DIR, node: branchNode, live: true, mount: mountBranch, unmount: unmountBranch, check: checkBranch, root: rootVerbs });
}


{
  let leaving = false;
  const goodbye = function (signal) {
    if (leaving) return;
    leaving = true;
    let told = 0;
    try { told += streamSink.sayGoingAway(Array.from(pageStreams), 3000); }
    catch (e) {  }
    if (relayAt) told += relayAt.goodbye();
    console.log(`${signal} — told ${told} stream(s) to come back in 3s`);
    try { server.close(); } catch (e) {  }
    process.exit(0);
  };
  leaveNode = goodbye;
  process.on('SIGTERM', function () { goodbye('SIGTERM'); });
  process.on('SIGINT', function () { goodbye('SIGINT'); });
}

const startEmail = common.emailFromArgs(process.argv.slice(2));
common.answerClientErrors(server);
if (relayAt) server.requestTimeout = 0;
if (!relayAt) { try { spirit.requireScript('spirit/git/hook/script.js').install(); } catch (e) {  } }
server.listen(port, BIND_HOST, () => {
  if (relayAt) { relayAt.listening(BIND_HOST); return; }
  hub.joinAtStart(startEmail, { router: peerRouter, port: Number(port) || spirit.DEFAULT_SPIRIT_PORT, probe: contactHub.relayKeyAsk(peerRouter) })
    .catch(function (e) { return { lines: ['The join at start broke: ' + ((e && e.message) || e) + '. Join from Contacts instead.'] }; })
    .then(function (r) {
      (r.lines || []).forEach(function (line) { console.log(line); });
      console.log(`node is listening on 127.0.0.1:${port}`);
    });
});
}

function relayPart(port, hooks) {
if (!spirit.IS_RELAY) throw new Error('the relay part runs on a relay only');
const common = module.exports;
const readJsonBody = common.readJsonBody;
const nodeRefusal = common.nodeRefusal;

const FULL_RETRY_S = 30;


const ROOT_DIR = fileSystem.ROOT_DIR;

const STARTUP_REFUSED = 78;

function refuseToStart(why) {
  console.error('Refusing to start: ' + why);
  process.exit(STARTUP_REFUSED);
}

const rollStore = nodeStore;
if (!rollStore.available()) {
  refuseToStart('node:sqlite is not available in Node ' +
    process.version + ' — a relay needs 22.13 or later (spirit/nodeStore/script.js)');
}
try { rollStore.open(fileSystem.ROOT_DIR); }
catch (e) {
  refuseToStart(e.message);
}

if (!relayAuth.loadOwner(ROOT_DIR) &&
    rollStore.open(ROOT_DIR).members.count() > 0) {
  refuseToStart('this relay holds ' + rollStore.open(ROOT_DIR).members.count() +
    ' member(s) but spirit/state/owner.json names no owner. Restore owner.json over SSH ' +
    '({ "owner": "<key>" }); the wire cannot prove ownership.');
}

const MEASURED = relayLimits.measure(ROOT_DIR);
const CONFIG = (function () {
  const file = path.join(ROOT_DIR, 'spirit', 'state', 'config.json');
  let text = null;
  try { text = fs.readFileSync(file, 'utf8'); }
  catch (e) { text = null; }

  let fromArgs = false;
  if (text == null) {
    const ramAsked = argMB('--ram');
    const discAsked = argMB('--disc');
    if (ramAsked !== null || discAsked !== null) {
      const proposed = relayLimits.defaults(MEASURED);
      text = relayConfig.fileText({
        ramLimitMB: ramAsked === null ? proposed.ramLimitMB : ramAsked,
        discLimitMB: discAsked === null ? proposed.discLimitMB : discAsked,
      });
      fromArgs = true;
    }
  }

  const read = relayConfig.parse(text, MEASURED, { atBoot: true });
  if (!read.ok) refuseToStart(read.error);

  if (fromArgs) read.config.source = 'argument';

  if (text == null || fromArgs || read.config.source === 'default') {
    try {
      fs.mkdirSync(path.join(ROOT_DIR, 'spirit', 'state'), { recursive: true });
      fs.writeFileSync(file, relayConfig.fileText(relayConfig.asked(read.config)));
      console.log('    wrote spirit/state/config.json (' + (fromArgs ? 'from --ram/--disc' : 'measured') + ': ' +
        read.config.ramLimitMB + ' MB RAM, ' + read.config.discLimitMB + ' MB disc)');
    } catch (e) {
      console.error('    could not write spirit/state/config.json: ' + e.message);
    }
  } else if (text !== null && read.config.source === 'file') {
    try {
      const had = JSON.parse(text);
      if (had && had.discLimitMB === undefined) {
        fs.writeFileSync(file, relayConfig.fileText(relayConfig.asked(read.config)));
        console.log('    added discLimitMB ' + read.config.discLimitMB + ' MB to spirit/state/config.json');
      }
    } catch (e) {  }
  }
  return read.config;
}());

function argMB(flag) {
  const args = process.argv.slice(2);
  const i = args.indexOf(flag);
  if (i === -1) return null;
  const raw = args[i + 1];
  const mb = Number(raw);
  if (!isFinite(mb) || mb <= 0 || Math.floor(mb) !== mb) {
    refuseToStart(flag + ' wants a positive whole number of megabytes, got ' + JSON.stringify(raw));
  }
  return mb;
}

const mailSender = sendMail.createSender(ROOT_DIR);
console.log(mailSender ? 'mail: sent through the ' + mailSender.driver + ' driver' : 'mail: none (no spirit/state/mail.json naming a driver), so no join by email');

const relay = createRelay.createRelay(undefined, {
  config: CONFIG,
  sendMail: mailSender ? mailSender.send : null,
  toNode: hooks && typeof hooks.request === 'function' ? hooks.request : null,

  measure: function () { return relayLimits.measure(ROOT_DIR); },
  setServiceCap: function (mb) { return setServiceCap(mb); },

  writeConfig: function (next) {
    try {
      fs.writeFileSync(path.join(ROOT_DIR, 'spirit', 'state', 'config.json'), relayConfig.fileText(next));
      console.log(`    owner reconfigured: ${next.ramLimitMB} MB RAM, ${next.discLimitMB} MB disc (a raise applies now, a cut at next start)`);
      return true;
    } catch (e) {
      console.error('    could not write spirit/state/config.json: ' + e.message);
      return false;
    }
  },

  readConfig: function () {
    try { return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'spirit', 'state', 'config.json'), 'utf8')); }
    catch (e) { return null; }
  },

  restart: function () {
    if (!process.env.INVOCATION_ID) {
      return {
        will: false,
        why: 'this relay was not started by systemd, so nothing would bring it back — ' +
          'the figures are written and apply the next time it starts',
      };
    }
    const policy = restartPolicy();
    if (policy !== 'always' && policy !== 'on-success') {
      return {
        will: false,
        why: policy
          ? 'the unit says Restart=' + policy + ', which does not bring back a clean exit — ' +
            'the figures are written; run ./bash/install-units and ./bash/restart to apply them'
          : 'no unit by that name is loaded, so nothing is known to bring this relay back — ' +
            'the figures are written and apply the next time it starts',
      };
    }
    setTimeout(function () { restartNow(); }, 250);
    return { will: true };
  },
});

if (process.env.INVOCATION_ID) setServiceCap(2 * CONFIG.ramLimitMB);

relayAuth.nameIdentity(ROOT_DIR, 'relay');
try { module.exports.ensureFirstRun(ROOT_DIR, { kind: 'relay' }); }
catch (e) {  }

const UPLOADS = ['spirit.relay.face.answer', 'spirit.relay.face.feed'];
const relayVerbs = Object.create(null);
const relayNode = { relay: relay, readJsonBody: readJsonBody, clientKeyFor: common.clientKeyFor, nodeRefusal: nodeRefusal, spiritErrors: spiritErrors, streamSink: streamSink, FULL_RETRY_S: FULL_RETRY_S };
function mount(name, verbs) { Object.keys(verbs || {}).forEach(function (v) { relayVerbs[name + '.' + v] = verbs[v].handler; }); }
function check(name, branch, verbs) {
  const out = {};
  Object.keys(verbs).forEach(function (v) {
    const handler = verbs[v].handler;
    out[v] = Object.assign({}, verbs[v], { request: (branch.verbs && branch.verbs[v]) || {}, reply: (branch.replies || {})[v], handler: UPLOADS.indexOf(name + '.' + v) !== -1 ? handler : common.checkedHandler(name + '.' + v, branch, v, handler) });
  });
  return out;
}


function relayDoor(req, res) {
  const refuse = function (status, body) {
    if (res.headersSent) return;
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  };
  const failed = function () { refuse(500, { ok: false, code: 'handler-failed', error: 'the handler failed' }); };
  const named = String(req.headers['x-spirit-call'] || '');
  if (named) {
    if (UPLOADS.indexOf(named) === -1 || !relayVerbs[named]) { req.resume(); refuse(400, { ok: false, code: 'no-such-verb', error: 'no such upload: ' + named }); return; }
    try { relayVerbs[named](req, res); } catch (e) { failed(); }
    return;
  }
  readJsonBody(req).then(function (whole) {
    const keys = whole && typeof whole === 'object' && !Array.isArray(whole) ? Object.keys(whole) : [];
    const args = keys.length === 2 && keys.indexOf('call') !== -1 && keys.indexOf('args') !== -1 ? whole.args : null;
    if (!args || typeof args !== 'object' || Array.isArray(args) || typeof whole.call !== 'string') {
      refuse(400, { ok: false, code: 'bad-request', error: 'a call is { call: "spirit.relay.<verb>", args: { ... } }, nothing else beside them' });
      return;
    }
    const run = UPLOADS.indexOf(whole.call) === -1 ? relayVerbs[whole.call] : null;
    if (!run) { refuse(400, { ok: false, code: 'no-such-verb', error: 'no such verb: ' + whole.call }); return; }
    common.useBody(req, args);
    let ran = null;
    try { ran = run(req, res); } catch (e) { failed(); return; }
    if (ran && typeof ran.then === 'function') ran.then(null, failed);
  }, function () { refuse(400, { ok: false, code: 'bad-request', error: 'the body is not JSON' }); });
}

function handle(req, res) {
  const upload = req.method === 'POST' && UPLOADS.indexOf(String(req.headers['x-spirit-call'] || '')) !== -1;
  if (!upload && common.refuseTooBig(req, res)) return;
  const parsed = common.parseRequestPath(req, res);
  if (!parsed) return;
  const url = parsed.url;
  const pathname = parsed.pathname;
  if (req.method === 'GET' && pathname === '/face/allowed') {
    const asked = relay.faceAt(url.searchParams.get('domain') || '');
    res.writeHead(asked.ok ? 200 : 404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(asked.ok ? 'ok' : 'no');
    return;
  }
  if (req.method === 'POST' && pathname === '/spirit') { relayDoor(req, res); return; }
  const at = relay.faceAt(req.headers.host || '');
  if (at.face && req.method === 'GET') {
    if (!at.ok) {
      res.writeHead(at.status || 404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(at.status === 503 ? 'This face is offline: its home node is not connected.' : 'No such face.');
      return;
    }
    common.serveStatic(ROOT_DIR, pathname, res);
    return;
  }
  if (req.method === 'GET') { common.serveStatic(ROOT_DIR, pathname, res, { own: true }); return; }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}


function ownUnit() {
  const cgroup = fs.readFileSync('/proc/self/cgroup', 'utf8');
  const units = String(cgroup).match(/[A-Za-z0-9@_.\\-]+\.service/g);
  if (!units || !units.length) return null;
  return { unit: units[units.length - 1], cgroup: cgroup };
}
function restartPolicy() {
  try {
    const own = ownUnit();
    if (!own) return null;
    const unit = own.unit;
    const cgroup = own.cgroup;

    const user = /\/user@\d+\.service\//.test(cgroup);
    const args = (user ? ['--user'] : []).concat(['show', '-p', 'LoadState', '-p', 'Restart', unit]);
    const said = spirit.requireScript('spirit/job/run/script.js').runSync({ command: 'systemctl', args: args, limitMs: 2000 });
    if (said.exitCode !== 0) return null;
    const out = said.stdout;

    const loaded = /^LoadState=(.*)$/m.exec(out);
    if (!loaded || loaded[1].trim() !== 'loaded') return null;
    const restart = /^Restart=(.*)$/m.exec(out);
    return restart ? restart[1].trim() || null : null;
  } catch (e) {
    return null;
  }
}

function setServiceCap(mb) {
  try {
    if (!process.env.INVOCATION_ID) return false;
    const own = ownUnit();
    if (!own) return false;
    const user = /\/user@\d+\.service\//.test(own.cgroup);
    const args = (user ? ['--user'] : []).concat(['set-property', own.unit, 'MemoryMax=' + Math.floor(mb) + 'M']);
    const said = spirit.requireScript('spirit/job/run/script.js').runSync({ command: 'systemctl', args: args, limitMs: 10000 });
    if (said.exitCode !== 0) throw new Error(said.stderr.trim() || 'systemctl exited ' + said.exitCode);
    console.log('    service cap of ' + own.unit + ' moved to ' + Math.floor(mb) + ' MB (twice the RAM limit)');
    return true;
  } catch (e) {
    console.error('    could not move the service cap: ' + ((e && e.message) || e));
    return false;
  }
}

function restartNow() {
  if (hooks && typeof hooks.leave === 'function') hooks.leave('the owner asked for a restart');
}

function goodbye() {
  let told = 0;
  try { told += relay.presence.goingAway(3000); }
  catch (e) {  }
  return told;
}

function listening(host) {
  console.log(`Relay listening on ${host}:${port} — PUBLIC, no loopback or Host restriction`);
  const atRestMB = relay.atRest(process.memoryUsage().rss / (1024 * 1024));
  console.log(`    at rest ${atRestMB} MB; ${relay.capacity().members === null ? 'no allowance' : relay.capacity().members + ' member seat(s) at three streams each'}`);
  if (!relayAuth.loadOwner(ROOT_DIR)) {
    console.warn(
      '    UNOWNED — no owner in spirit/state/owner.json, so this relay refuses every claim.\n' +
      '    The owner is written at install: OWNER_KEY=<your node\'s public key> ./bash/install-units'
    );
  }



  console.log(`    RAM limit ${CONFIG.ramLimitMB} MB (${CONFIG.source}); ${relay.allowance()} streams allowed, fixed`);

  const usedMB = Math.round((rollStore.open(ROOT_DIR).members.bytes() / (1024 * 1024)) * 100) / 100;
  console.log(`    disc limit ${CONFIG.discLimitMB} MB; ${usedMB} MB used by the contact table`);
  if (CONFIG.overflow) {
    const o = CONFIG.overflow;
    if (o.ramAsked) {
      console.log(`    NOTE: config.json asks for ${o.ramAsked} MB of RAM and the box can give ` +
        `${CONFIG.ramLimitMB} MB today — running on what it can give. The file is unchanged.`);
    }
    if (o.discAsked) {
      console.log(`    NOTE: config.json asks for ${o.discAsked} MB of disc and ${CONFIG.discLimitMB} MB ` +
        `is free today — running on what is free. The file is unchanged.`);
    }
  }
  if (usedMB >= CONFIG.discLimitMB) {
    console.log(`    FULL: the roll is at its disc limit — no new claims until discLimitMB is raised ` +
      `or members are removed. Nobody has been evicted.`);
  }
}

function memberPaths() { return memberBundle.map(function (v) { return 'spirit.relay.' + v; }); }

return { relay: relay, branchNode: relayNode, check: check, mount: mount, handle: handle, goodbye: goodbye, listening: listening, memberPaths: memberPaths };
}

