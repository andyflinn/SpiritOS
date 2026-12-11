'use strict';


require('../../script.js');
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const { execSync, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.join(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function until(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) {  } await sleep(250); } return false; }
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }

function ask(host, port, p, opts) {
  const o = opts || {};
  return new Promise(function (resolve) {
    const rq = http.request({ host: host, port: port, path: p, method: o.method || 'GET', headers: o.headers || {} }, function (rs) {
      let text = '';
      rs.setEncoding('utf8');
      rs.on('data', function (d) { text += d; });
      rs.on('end', function () { resolve({ status: rs.statusCode, type: String(rs.headers['content-type'] || ''), text: text }); });
    });
    rq.on('error', function () { resolve({ status: 0, type: '', text: '' }); });
    rq.setTimeout(15000, function () { rq.destroy(new Error()); });
    if (o.body !== undefined) rq.write(o.body);
    rq.end();
  });
}
function call(port, verb, args) {
  return ask('127.0.0.1', port, '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
}
function json(r) { try { return JSON.parse(r.text); } catch (e) { return undefined; } }

function scratchCopy() {
  const root = LABH.scratchTree().root;
  const state = path.join(root, 'spirit', 'run', 'spirit', 'state', 'app', 'testicle');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  return { root: root, run: path.join(root, 'spirit', 'run') };
}
async function startNode(run) {
  const port = await freePort();
  const child = LABH.startNodeOn(run, port);
  const up = await until(function () { return call(port, 'spirit.branch').then(function (r) { return r.status === 200; }); }, 60000);
  return { port: port, child: child, up: up };
}
async function startRelay(run, debug) {
  const r = await LABH.scratchRelay({ debug: !!debug });
  return { port: r.port, child: r.child, up: r.up, release: r.release };
}
async function stop(server) { if (server && server.release) { try { await server.release(); } catch (e) {  } return; } if (server && server.child) { try { server.child.kill(); } catch (e) {  } await sleep(500); } }
function outsideAddress() {
  const all = os.networkInterfaces();
  for (const name of Object.keys(all)) for (const a of all[name] || []) if (net.isIPv4(a.address) && !a.internal) return a.address;
  return '';
}

function named(p) { return p.indexOf('/DEBUG/') === 0 ? p.slice('/DEBUG'.length) : p; }
const PAGE = '/DEBUG/spirit/element/workBench/headLessBrowser.html';
const GARBAGE = '/DEBUG/spirit/app/testicle/garbageArguments.json';
const TESTICLE = 'spirit.app.testicle';

const KINDS = ['string', 'number', 'boolean', 'null', 'object', 'array'];
function kindOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
function fitsShape(proto, v) {
  if (proto !== null && typeof proto === 'object' && !Array.isArray(proto)) {
    if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
    const want = Object.keys(proto).sort();
    if (want.join('\n') !== Object.keys(v).sort().join('\n')) return false;
    return want.every(function (k) { return fitsShape(proto[k], v[k]); });
  }
  if (Array.isArray(proto)) return Array.isArray(v) && (proto.length === 0 || v.every(function (x) { return fitsShape(proto[0], x); }));
  if (proto === null) return v === null;
  return typeof v === typeof proto;
}
const PROTOS = [
  { a: '', b: 0 },
  { a: '', b: 0, c: true },
  { a: '', b: 0, c: true, d: [''] },
  { a: '', b: 0, c: true, d: [''], e: { x: '' } },
];
const P5 = PROTOS[3];

async function entries(proto) {
  const made = await gen.make({ ext: 'json', module: 'spirit/app/probe/probe', server: { kind: 'node', verbs: function () { return { probe: { verb: { request: proto, reply: {} } } }; } } });
  const list = made && typeof made.body === 'string' ? JSON.parse(made.body) : [];
  return list.filter(function (e) { return e && e.call === 'probe.verb' && !e.also; }).map(function (e) { return e.args; });
}

const PK = KINDS.concat(['missing']);
async function pairsMet(proto) {
  const list = (await entries(proto)).filter(function (a) { return a !== null && typeof a === 'object' && !Array.isArray(a); });
  const keys = Object.keys(proto);
  const of = function (a, k) { return Object.prototype.hasOwnProperty.call(a, k) ? kindOf(a[k]) : 'missing'; };
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) for (const x of PK) for (const y of PK) {
    if (x === kindOf(proto[keys[i]]) && y === kindOf(proto[keys[j]])) continue;
    if (!list.some(function (a) { return of(a, keys[i]) === x && of(a, keys[j]) === y; })) return false;
  }
  return true;
}

let gen, PAYLOAD_MAX, args5, plain, pairs0, pairs1, pairs2, pairs3, node, relay, pageR, pageTags, pageLoading, namedIn, wrong, lone, outside, far, STRING_KEYS, badString, badAlone, kindsOf, seen, lacking, strings, lens, big, alone, manifests, loaded, copy, N, off, none, offData, on, upNow, g, list, tree, verbs, unasked, kept, keptCount, still, refused, PAGE_FILE, own, served, unfetched, rOff, rNone, R, loginPage, rg, rlist, fwd, ko, rd, uf;

test.run('every entry breaks the shape, or is a bad string alone in the shape kept', 0.2, async function () {
  gen = SPIRIT.requireScript('spirit/DEBUG/garbageArguments/script.js');
  PAYLOAD_MAX = SPIRIT.requireScript('spirit/limits/script.js').PAYLOAD_MAX;
  args5 = await entries(P5);
  plain = args5.filter(function (a) { return a !== null && typeof a === 'object' && !Array.isArray(a); });
  STRING_KEYS = Object.keys(P5).filter(function (k) { return typeof P5[k] === 'string'; });
  badString = function (x) { return typeof x === 'string' && (/[\u0000-\u001F]|[\uD800-\uDFFF]|\.\.\/|"[\s\S]*\\|\\[\s\S]*"/.test(x) || x.length > 1000); };
  badAlone = function (a) { return fitsShape(P5, a) && STRING_KEYS.some(function (k) { return badString(a[k]); }); };
  return (args5.length > 0 && args5.every(function (a) { return !fitsShape(P5, a) || badAlone(a); })) ? true : false;
}, test.limit.quick);

test.run('argument a is filled with every type JSON.parse makes: string, number, boolean, null, object and array', 0.2, async function () {
  kindsOf = function (k) {
  seen = {}; plain.forEach(function (a) { if (Object.prototype.hasOwnProperty.call(a, k)) seen[kindOf(a[k])] = true; });
  lacking = KINDS.filter(function (t) { return !seen[t]; });
  return { lacking: lacking, left: plain.some(function (a) { return !Object.prototype.hasOwnProperty.call(a, k); }) };
  };
  ko = kindsOf('a');
  return (!ko.lacking.length) ? true : false;
}, test.limit.quick);

test.run('argument a is left out ("missing")', 0.2, async function () {
  return (ko.left) ? true : false;
}, test.limit.quick);

test.run('argument b is filled with every type JSON.parse makes: string, number, boolean, null, object and array', 0.2, async function () {
  ko = kindsOf('b');
  return (!ko.lacking.length) ? true : false;
}, test.limit.quick);

test.run('argument b is left out ("missing")', 0.2, async function () {
  return (ko.left) ? true : false;
}, test.limit.quick);

test.run('argument c is filled with every type JSON.parse makes: string, number, boolean, null, object and array', 0.2, async function () {
  ko = kindsOf('c');
  return (!ko.lacking.length) ? true : false;
}, test.limit.quick);

test.run('argument c is left out ("missing")', 0.2, async function () {
  return (ko.left) ? true : false;
}, test.limit.quick);

test.run('argument d is filled with every type JSON.parse makes: string, number, boolean, null, object and array', 0.2, async function () {
  ko = kindsOf('d');
  return (!ko.lacking.length) ? true : false;
}, test.limit.quick);

test.run('argument d is left out ("missing")', 0.2, async function () {
  return (ko.left) ? true : false;
}, test.limit.quick);

test.run('argument e is filled with every type JSON.parse makes: string, number, boolean, null, object and array', 0.2, async function () {
  ko = kindsOf('e');
  return (!ko.lacking.length) ? true : false;
}, test.limit.quick);

test.run('argument e is left out ("missing")', 0.2, async function () {
  return (ko.left) ? true : false;
}, test.limit.quick);

test.run('an argument the verb does not declare is added ("extraneous")', 0.2, async function () {
  return (plain.some(function (a) { return Object.keys(a).some(function (k) { return !Object.prototype.hasOwnProperty.call(P5, k); }); })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied empty', 0.2, async function () {
  strings = plain.filter(function (a) { return typeof a.a === 'string'; }).map(function (a) { return a.a; });
  lens = strings.map(function (x) { return x.length; });
  big = Math.floor(PAYLOAD_MAX * 3 / 4);
  return (lens.some(function (n) { return n === 0; })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied as one character', 0.2, async function () {
  return (lens.some(function (n) { return n === 1; })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied in a mid size, 2 to 1000', 0.2, async function () {
  return (lens.some(function (n) { return n >= 2 && n <= 1000; })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied at about 3/4 of the payload, within a tenth', 0.2, async function () {
  return (lens.some(function (n) { return Math.abs(n - big) <= PAYLOAD_MAX / 10; })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied containing a NUL', 0.2, async function () {
  return (strings.some(function (x) { return /\u0000/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied containing a lone surrogate', 0.2, async function () {
  return (strings.some(function (x) { return /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied containing control characters', 0.2, async function () {
  return (strings.some(function (x) { return /[\u0001-\u001F]/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied containing a quote and a backslash', 0.2, async function () {
  return (strings.some(function (x) { return /"[\s\S]*\\|\\[\s\S]*"/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('the string argument a is supplied containing a path piece, ../', 0.2, async function () {
  return (strings.some(function (x) { return /\.\.\//.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries a NUL alone, the shape kept, no undeclared argument', 0.2, async function () {
  alone = args5.filter(badAlone).map(function (a) { return a.a; });
  return (alone.some(function (x) { return typeof x === 'string' && /\u0000/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries a lone surrogate alone, the shape kept, no undeclared argument', 0.2, async function () {
  return (alone.some(function (x) { return typeof x === 'string' && /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries control characters alone, the shape kept, no undeclared argument', 0.2, async function () {
  return (alone.some(function (x) { return typeof x === 'string' && /[\u0001-\u001F]/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries a quote and a backslash alone, the shape kept, no undeclared argument', 0.2, async function () {
  return (alone.some(function (x) { return typeof x === 'string' && /"[\s\S]*\\|\\[\s\S]*"/.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries a path piece, ../ alone, the shape kept, no undeclared argument', 0.2, async function () {
  return (alone.some(function (x) { return typeof x === 'string' && /\.\.\//.test(x); })) ? true : false;
}, test.limit.quick);

test.run('argument a carries a string of about 3/4 of the payload alone, the shape kept', 0.2, async function () {
  return (alone.some(function (x) { return typeof x === 'string' && Math.abs(x.length - big) <= PAYLOAD_MAX / 10; })) ? true : false;
}, test.limit.quick);

test.run('two arguments: every pair of their kinds meets in at least one entry', 0.2, async function () {
  pairs0 = await pairsMet(PROTOS[0]);
  return (pairs0 === true) ? true : false;
}, test.limit.quick);

test.run('three arguments: every pair of their kinds meets in at least one entry', 0.2, async function () {
  pairs1 = await pairsMet(PROTOS[1]);
  return (pairs1 === true) ? true : false;
}, test.limit.quick);

test.run('four arguments: every pair of their kinds meets in at least one entry', 0.2, async function () {
  pairs2 = await pairsMet(PROTOS[2]);
  return (pairs2 === true) ? true : false;
}, test.limit.quick);

test.run('five arguments: every pair of their kinds meets in at least one entry', 0.2, async function () {
  pairs3 = await pairsMet(PROTOS[3]);
  return (pairs3 === true) ? true : false;
}, test.limit.quick);

test.run('the garbage stays small, under 200 entries for five arguments rather than every combination', 0.2, async function () {
  return (args5.length > 0 && args5.length < 200) ? true : false;
}, test.limit.quick);

test.run('spirit/run/spirit/DEBUG/script.js is there', 0.2, async function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'DEBUG', 'script.js'))) ? true : false;
}, test.limit.quick);

test.run('its generator script spirit/run/spirit/DEBUG/headLessBrowser/script.js is there', 0.2, async function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'DEBUG', 'headLessBrowser', 'script.js'))) ? true : false;
}, test.limit.quick);

test.run('its generator script spirit/run/spirit/DEBUG/garbageArguments/script.js is there', 0.2, async function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'DEBUG', 'garbageArguments', 'script.js'))) ? true : false;
}, test.limit.quick);

test.run('shell/mount.html is gone: the page is made from the address', 0.2, async function () {
  return (!fs.existsSync(path.join(RUN, 'shell', 'mount.html'))) ? true : false;
}, test.limit.quick);

test.run('no mount file is left: every element mounts with its container alone', 0.2, async function () {
  manifests = execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8' }).split('\n').filter(function (f) { return /-headLessBrowser\.json$/.test(f) && fs.existsSync(path.join(REPO, f)); });
  return (!manifests.length) ? true : false;
}, test.limit.quick);

test.run('the one server, spirit/server/script.js, requires DEBUG.js', 0.2, async function () {
  loaded = '';
  try {
  loaded = execFileSync(process.execPath, ['-e', 'require(' + JSON.stringify(path.join(RUN, 'spirit', 'server', 'script.js')) + '); console.log(Object.keys(require.cache).join("\\n"))'], { cwd: RUN, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 });
  } catch (e) { loaded = String(e.stdout || ''); }
  return (loaded.split('\n').some(function (f) { return path.resolve(f) === path.join(RUN, 'spirit', 'DEBUG', 'script.js'); })) ? true : false;
}, test.limit.quick);

test.run('the scratch node comes up', 0.2, async function () {
  copy = scratchCopy();
  node = await startNode(copy.run);
  return (node.up) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node' });

test.run('on the node, DEBUG off, its DEBUG address answers as an address of no route', 0.8, async function () {
  if (!node || !node.up) return false;
  N = node.port;
  off = await ask('127.0.0.1', N, PAGE);
  none = await ask('127.0.0.1', N, PAGE.replace('/DEBUG/', '/NODEBUG/'));
  return (off.status === none.status && off.text === none.text) ? true : false;
}, test.limit.quick);

test.run('on the node, DEBUG off, its garbage address answers as an address of no route too', 0.8, async function () {
  if (!node || !node.up) return false;
  offData = await ask('127.0.0.1', N, GARBAGE);
  return (offData.status === none.status) ? true : false;
}, test.limit.quick);

test.run('the scratch node\'s DEBUG is switched on, by spirit.debug', 0.2, async function () {
  if (!node || !node.up) return false;
  on = json(await call(N, 'spirit.debug', { debug: { on: true } }));
  return (on && on.debug === true) ? true : false;
}, test.limit.quick);

test.run('the node answers the DEBUG page with 200, as HTML', 0.2, async function () {
  if (!node || !node.up) return false;
  pageR = await ask('127.0.0.1', N, PAGE);
  return (pageR.status === 200 && /text\/html/.test(pageR.type)) ? true : false;
}, test.limit.quick);

test.run('the node\'s DEBUG page has no comments', 0.2, async function () {
  if (!node || !node.up) return false;
  return (pageR.status === 200 && pageR.text.indexOf('<!--') === -1) ? true : false;
}, test.limit.quick);

test.run('on the node\'s DEBUG page one script tag loads a file, and it loads /spirit/script.js', 0.2, async function () {
  if (!node || !node.up) return false;
  pageTags = pageR.text.match(/<script\b[^>]*>/gi) || [];
  pageLoading = pageTags.filter(function (t) { return /\bsrc\s*=/.test(t); });
  return (pageR.status === 200 && pageLoading.length === 1 && /src\s*=\s*["']\/spirit\/script\.js["']/.test(pageLoading[0])) ? true : false;
}, test.limit.quick);

test.run('on the node\'s DEBUG page /spirit/script.js comes before any other script', 0.2, async function () {
  if (!node || !node.up) return false;
  return (pageR.status === 200 && pageTags.length && /src\s*=\s*["']\/spirit\/script\.js["']/.test(pageTags[0])) ? true : false;
}, test.limit.quick);

test.run('the node\'s DEBUG page names the module it mounts, spirit/element/workBench', 0.2, async function () {
  if (!node || !node.up) return false;
  return (pageR.status === 200 && pageR.text.indexOf('spirit/element/workBench') !== -1) ? true : false;
}, test.limit.quick);

const testicleVerbs = function () { return call(N, 'spirit.verb', { branch: TESTICLE, which: '' }).then(function (r) { const v = json(r); return v && Array.isArray(v.verbs) ? v.verbs : []; }); };
test.run('the node\'s api names the testicle server\'s verbs', 0.2, async function () {
  if (!node || !node.up) return false;
  upNow = await until(function () { return testicleVerbs().then(function (v) { return v.length > 1; }); }, 30000);
  return (upNow) ? true : false;
}, test.limit.slow, { why: 'it waits up to 30 s for testicle\'s server to start' });

test.run('the garbage address is answered with 200 and a JSON list', 0.2, async function () {
  if (!node || !node.up) return false;
  g = await ask('127.0.0.1', N, GARBAGE);
  list = json(g);
  return (g.status === 200 && /json/.test(g.type) && Array.isArray(list) && list.length > 0) ? true : false;
}, test.limit.quick);

test.run('the node\'s api lists the testicle server\'s verbs', 0.2, async function () {
  if (!node || !node.up) return false;
  verbs = await testicleVerbs();
  return (verbs.length > 0) ? true : false;
}, test.limit.quick);

test.run('every verb of its api has garbage of its own', 0.2, async function () {
  if (!node || !node.up) return false;
  namedIn = function (v) { return Array.isArray(list) && list.some(function (e) { return e && typeof e === 'object' && e.call === TESTICLE + '.' + v; }); };
  unasked = verbs.filter(function (v) { return !namedIn(v); });
  return (verbs.length && !unasked.length) ? true : false;
}, test.limit.quick);

test.run('the node\'s list of verbs shows the built-in DEBUG, listener, remote and subscribe with their arguments', 0.6, async function () {
  if (!node || !node.up) return false;
  const given = function (v, key) { return Array.isArray(list) && list.some(function (e) { return e && e.call === TESTICLE + '.' + v && !!e.args && typeof e.args === 'object' && Object.prototype.hasOwnProperty.call(e.args, key); }); };
  return (given('DEBUG', 'on') && given('listener', 'json') && given('remote', 'id') && given('subscribe', 'branch')) ? true : false;
}, test.limit.quick);

test.run('each entry that breaks the shape is refused with a code: a 4xx, never accepted, a 5xx or a handler failed', 0.8, async function () {
  if (!node || !node.up) return false;
  tree = Object.assign({}, ((await SPIRIT.requireScript('spirit/app/testicle/script.js')) || {}).verbs, ((await SPIRIT.requireScript('spirit/server/app/verbs/script.js')) || {}).verbs);
  kept = function (entry) {
    const spec = tree[String(entry.call || '').slice(TESTICLE.length + 1)];
    const a = entry.args;
    if (!spec || typeof spec !== 'object' || !a || typeof a !== 'object' || Array.isArray(a)) return false;
    const names = Object.keys(spec);
    if (Object.keys(a).sort().join('\n') !== names.slice().sort().join('\n')) return false;
    return names.every(function (k) { const kind = (String(spec[k]).match(/^spirit\/type\/([a-z]+)\//) || [])[1]; return !!kind && typeof a[k] === kind; });
  };
  wrong = []; lone = [];
  keptCount = 0;
  for (const entry of (Array.isArray(list) ? list : [])) {
    const r = await ask('127.0.0.1', N, '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(entry) });
    const b = json(r);
    if (kept(entry)) {
      keptCount += 1;
      if (!r.status || r.status >= 500 || /handler-failed/.test(r.text)) lone.push(entry);
    } else if (!(r.status >= 400 && r.status < 500 && b && typeof b.code === 'string' && b.code && b.code !== 'handler-failed')) wrong.push(entry);
  }
  return (!wrong.length) ? true : false;
}, test.limit.slow, { why: 'it posts every garbage entry to the scratch node' });

test.run('each lone bad string, the shape kept, is answered by its handler: never a 5xx or a handler failed', 0.2, async function () {
  if (!node || !node.up) return false;
  return (keptCount > 0 && !lone.length) ? true : false;
}, test.limit.quick);

test.run('the node still answers its api after the garbage', 0.2, async function () {
  if (!node || !node.up) return false;
  still = await call(N, 'spirit.branch');
  return (still.status === 200) ? true : false;
}, test.limit.quick);

test.run('a module that does not exist under spirit/run is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  refused = async function (p, headers) {
    const r = await ask('127.0.0.1', N, p, { headers: headers });
    return { fine: r.status >= 400 && r.status < 500 };
  };
  rd = await refused('/DEBUG/spirit/element/noSuchModule/headLessBrowser.html', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('an address holding ".." is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/spirit/element/../js/workBench/headLessBrowser.html', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a generator script that does not exist, and a file that does not exist, are refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/spirit/element/workBench/noSuchGenerator.html', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a request carrying X-Forwarded-For is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused(PAGE, { 'X-Forwarded-For': '203.0.113.9' });
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a request carrying Forwarded is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused(PAGE, { 'Forwarded': 'for=203.0.113.9' });
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a file inside a test/ folder is served as it is', 0.2, async function () {
  if (!node || !node.up) return false;
  PAGE_FILE = 'spirit/element/workBench/test/script.md';
  own = fs.readFileSync(path.join(RUN, PAGE_FILE), 'utf8');
  served = await ask('127.0.0.1', N, '/DEBUG/' + PAGE_FILE);
  return (served.status === 200 && served.text === own) ? true : false;
}, test.limit.quick);

test.run('a file outside a test/ folder, the element\'s own script, is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/spirit/element/workBench/script.js', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a server script is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/spirit/server/script.js', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a file that does not exist in a test/ folder is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/spirit/element/test/noSuchPage.html', {});
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('a test file asked with X-Forwarded-For is refused', 0.8, async function () {
  if (!node || !node.up) return false;
  rd = await refused('/DEBUG/' + PAGE_FILE, { 'X-Forwarded-For': '203.0.113.9' });
  return (rd.fine) ? true : false;
}, test.limit.quick);

test.run('/spirit/DEBUG/script.js cannot be fetched', 0.8, async function () {
  if (!node || !node.up) return false;
  unfetched = async function (p) {
    const r = await ask('127.0.0.1', N, p);
    return { fine: r.status >= 400 };
  };
  uf = await unfetched('/spirit/DEBUG/script.js');
  return (uf.fine) ? true : false;
}, test.limit.quick);

test.run('/spirit/DEBUG/headLessBrowser/script.js cannot be fetched', 0.8, async function () {
  if (!node || !node.up) return false;
  uf = await unfetched('/spirit/DEBUG/headLessBrowser/script.js');
  return (uf.fine) ? true : false;
}, test.limit.quick);

test.run('/spirit/DEBUG/garbageArguments/script.js cannot be fetched', 0.8, async function () {
  if (!node || !node.up) return false;
  uf = await unfetched('/spirit/DEBUG/garbageArguments/script.js');
  return (uf.fine) ? true : false;
}, test.limit.quick);

test.run('the scratch relay comes up with DEBUG off', 0.2, async function () {
  await stop(node); node = null;
  relay = await startRelay(copy.run, false);
  return (relay.up) ? true : false;
}, test.limit.slow, { why: 'it stops the node and starts a scratch relay' });

test.run('on the relay, DEBUG off, its DEBUG address answers as an address of no route', 0.8, async function () {
  if (!relay || !relay.up) return false;
  rOff = await ask('127.0.0.1', relay.port, '/DEBUG/spirit/relay/garbageArguments.json');
  rNone = await ask('127.0.0.1', relay.port, '/NODEBUG/spirit/relay/garbageArguments.json');
  return (rOff.status === rNone.status && rOff.text === rNone.text) ? true : false;
}, test.limit.quick);

test.run('the scratch relay comes up with DEBUG on', 0.2, async function () {
  await stop(relay); relay = null;
  relay = await startRelay(copy.run, true);
  return (relay.up) ? true : false;
}, test.limit.slow, { why: 'it restarts the scratch relay with DEBUG on' });

test.run('the relay answers its own api\'s garbage, a JSON list', 0.2, async function () {
  if (!relay || !relay.up) return false;
  R = relay.port;
  loginPage = '/DEBUG/spirit/relay/processor/garbageArguments.json';
  rg = await ask('127.0.0.1', R, '/DEBUG/spirit/relay/processor/garbageArguments.json');
  rlist = json(rg);
  return (rg.status === 200 && /json/.test(rg.type) && Array.isArray(rlist) && rlist.length > 0) ? true : false;
}, test.limit.quick);

test.run('a request Caddy would pass on, carrying X-Forwarded-For, is refused', 0.8, async function () {
  if (!relay || !relay.up) return false;
  fwd = await ask('127.0.0.1', R, loginPage, { headers: { 'X-Forwarded-For': '203.0.113.9' } });
  return (fwd.status >= 400 && fwd.status < 500) ? true : false;
}, test.limit.quick);

test.run('a request not from loopback is refused', 0.8, async function () {
  if (!relay || !relay.up) return false;
  outside = outsideAddress();
  far = outside ? await ask(outside, R, loginPage) : null;
  return (!!far && far.status >= 400 && far.status < 500) ? true : false;
}, test.limit.quick);

test.after(async function () {
  await stop(node); await stop(relay);
  try { if (copy) LABH.freeTree(copy); } catch (e) {  }
});
