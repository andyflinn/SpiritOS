'use strict';


const fs = require('fs');
const vm = require('vm');
const http = require('http');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const RUN = spirit.runRoot;
const test = require(path.join(RUN, 'spirit', 'testicle', 'testReport', 'script.js'));
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/spirit/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/spirit'), { recursive: true, force: true }); } catch (e) {  } });
const SOURCE = fs.readFileSync(path.join(RUN, 'spirit', 'script.js'), 'utf8');
const COMPONENT = 'spirit/relayUrl/script.js';
const PAGE_COMPONENT = 'spirit/type/string/label/script.js';
async function refusedWith(answer) { let got = null; try { got = await answer; } catch (e) { return 'rejected'; } return Object.prototype.toString.call(got) === '[object Error]' ? got.code || 'no code' : null; }

const DEMO = 'module.exports = { verbs: { hello: { name: "text" }, greet: "spirit/type/object/zzgreet/script.js", "line.write": { text: "text" } }, names: function (call) { return { hi: function (n) { return call("hello", { name: n }); } }; } };';
const DEMO_CLIENT = 'module.exports = { zzClient: true };';
const GREET_TYPE = "'use strict';\nmodule.exports = { members: { name: 'spirit/type/string/label/script.js' }, isValid: function () { return true; } };\n";
const POISON = 'globalThis.peerCodeRan = true; module.exports = { verbs: { hello: { name: "text" }, peerOnly: { x: "text" } } };';
function isCall(b) {
  return !!b && typeof b === 'object' && typeof b.call === 'string' && !!b.args && typeof b.args === 'object' && !Array.isArray(b.args) &&
    Object.keys(b).every(function (k) { return k === 'call' || k === 'args'; });
}
const FLAT = [400, { ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' }];
function answer(b) {
  if (!isCall(b)) return FLAT;
  const c = b.call;
  const a = b.args;
  if (c === 'spirit.app.zzApp.hello') return [200, { ok: true, said: 'zzApp ' + a.name }];
  if (c === 'spirit.branch') return [200, { branches: ['noSuchGone', 'spirit.zzdemo'] }];
  if (c === 'spirit.zzdemo.hello' && a.name === 'held') return [409, { ok: false, code: 'held', error: 'held by bert' }];
  if (c === 'spirit.zzdemo.hello' && a.name === 'slow') return [504, 'the app server did not answer'];
  if (c === 'spirit.zzdemo.hello') return [200, { ok: true, said: 'hello ' + a.name }];
  if (c === 'spirit.zzdemo.line.write') return [200, { ok: true, wrote: a.text }];
  if (c === 'spirit.zzdemo.greet') return [200, { ok: true, said: 'greeted ' + a.name }];
  return [400, { ok: false, code: 'no-such-verb', error: 'no verb ' + c }];
}
const packet = require(path.join(RUN, 'spirit', 'peer', 'packet', 'script.js'));
function fakeNode() {
  const asked = [];
  const streams = [];
  const hashes = {};
  let posted = 0;
  let handLate = null;
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let b = {};
      try { b = JSON.parse(body || '{}'); } catch (e) { b = {}; }
      asked.push(b);
      if (!isCall(b)) { res.writeHead(FLAT[0], { 'Content-Type': 'application/json' }); res.end(JSON.stringify(FLAT[1])); return; }
      if (b.call === 'spirit.subscribe') {
        const reader = req.headers['x-spirit-reader'] || '';
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.write(': open\n\n');
        streams.push({ res: res, reader: reader });
        b.reader = reader;
        res.write('event: snapshot\ndata: ' + JSON.stringify({ jobs: [{ id: 'j1', status: 'running' }] }) + '\n\n');
        setTimeout(function () { res.write('event: job-updated\ndata: ' + JSON.stringify({ id: 'j1', status: 'done' }) + '\n\n'); }, 20);
        setTimeout(function () { res.write('event: job-updated\ndata: ' + JSON.stringify({ id: 'j1', alive: true }) + '\n\n'); }, 60);
        return;
      }
      if (b.call === 'spirit.peer.post') {
        const to = String((b.args && b.args.to) || '');
        const hash = 'h' + (++posted);
        (hashes[to] = hashes[to] || []).push(hash);
        if (to === 'peerDrop' && hashes[to].length === 1) {
          streams.splice(0).forEach(function (st) { try { st.res.end(); } catch (e) {  } });
          setTimeout(function () { res.writeHead(202, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ hash: hash })); }, 50);
          return;
        }
        res.writeHead(202, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ hash: hash }));
        const tell = function (ev) { streams.forEach(function (st) { st.res.write('event: spirit.peer\ndata: ' + JSON.stringify(Object.assign({ hash: hash, queue: 'https://relay.example', count: 1 }, ev)) + '\n\n'); }); };
        tell({ status: 'accepted' });
        setTimeout(function () { tell({ status: 'try', try: 1 }); }, 5);
        if (to === 'peerHold') return;
        if (to === 'peerOther') (hashes.peerHold || []).forEach(function (h) { tell({ hash: h, status: 'expired' }); });
        if (to === 'peerEarly') {
          const early = packet.encode('call', { said: 'answered by ' + to, to: hash }, { re: hash });
          setTimeout(function () { streams.forEach(function (st) { st.res.write('event: packet\ndata: ' + JSON.stringify({ from: to, text: early.text }) + '\n\n'); }); }, 8);
          return;
        }
        setTimeout(function () { tell({ status: 'delivered' }); }, 10);
        const reply = packet.encode('call', { said: 'answered by ' + to, to: hash }, { re: hash });
        const hand = function () { setTimeout(function () { streams.forEach(function (st) { st.res.write('event: packet\ndata: ' + JSON.stringify({ from: to, text: reply.text }) + '\n\n'); }); }, 40); };
        if (to === 'peerLate' && hashes[to].length === 1) { handLate = hand; return; }
        if (to === 'peerLate' && handLate) handLate();
        hand();
        return;
      }
      if (b.call === 'spirit.publish') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true })); return; }
      const [status, out] = answer(b);
      res.writeHead(status, { 'Content-Type': typeof out === 'string' ? 'text/plain' : 'application/json' });
      res.end(typeof out === 'string' ? out : JSON.stringify(out));
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve({ port: server.address().port, asked: asked, streams: streams, hashes: hashes, close: function () { streams.forEach(function (st) { try { st.res.end(); } catch (e) {  } }); server.close(); } }); });
  });
}
function scratchRoot(port) {
  const root = ownTemp('spirit-root-');
  fs.cpSync(path.join(RUN, 'spirit'), path.join(root, 'spirit'), { recursive: true, filter: function (src) { return src !== path.join(RUN, 'spirit', 'state'); } });
  fs.mkdirSync(path.join(root, 'spirit', 'state'), { recursive: true });
  if (port) fs.writeFileSync(path.join(root, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: port }));
  fs.mkdirSync(path.join(root, 'spirit', 'zzdemo', 'client'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'zzdemo', 'script.js'), DEMO + '\n');
  fs.writeFileSync(path.join(root, 'spirit', 'zzdemo', 'client', 'script.js'), DEMO_CLIENT + '\n');
  fs.mkdirSync(path.join(root, 'spirit', 'type', 'object', 'zzgreet'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'type', 'object', 'zzgreet', 'script.js'), GREET_TYPE);
  return root;
}
const OBSERVE = `
const P0 = process.ppid;
setInterval(function () { if (process.ppid !== P0) process.exit(1); }, 500).unref();
const s = require(process.argv[2] + '/spirit/script.js');
const out = {};
out.facts = s.nodeFacts;
async function code(p) { try { const v = await p; return Object.prototype.toString.call(v) === '[object Error]' ? v.code || 'no code' : null; } catch (e) { return e && e.code; } }
(async function () {
  out.keys = Object.keys(s).sort();
  out.verbs = Object.keys(s.verbs || {});
  out.same = require(process.argv[2] + '/spirit/script.js') === s && globalThis.spirit === s;
  if (process.argv[3] === 'none') {
    out.require = await code(s.requireScript('spirit/zzdemo/script.js'));
    out.tree = typeof s.branch === 'function' ? await code(s.branch()) : 'no-function';
    out.noPort = !('port' in s);
  } else {
    const fams = await Promise.all([s.requireScript('spirit/zzdemo/script.js'), s.requireScript('spirit/zzdemo/script.js')]);
    const two = await Promise.all([fams[0].hello({ name: 'bert' }), fams[1].hello({ name: 'carl' })]);
    out.two = two.map(function (r) { return r.said; });
    out.bound = fams[0] === fams[1] && fams[0] === s.zzdemo && typeof s.zzdemo.hello === 'function';
    const viaFolder = await s.requireScript('spirit/zzdemo');
    const placed = s.zzdemo;
    out.onePlace = !!placed && typeof placed.hello === 'function' && fams[0] === placed && viaFolder === placed && !('api' in placed) && !!placed.client && placed.client.zzClient === true;
    out.hi = (await s.zzdemo.hi('dave')).said;
    out.dotted = typeof s.zzdemo.lineWrite === 'function' && s.zzdemo.lineWrite === s.zzdemo['line.write'] && (await s.zzdemo.lineWrite({ text: 't' })).wrote;
    out.fs = !('FS' in s.zzdemo);
    out.noArg = await code(s.zzdemo.hello({ nme: 'x' }));
    try { out.greetOk = (await s.zzdemo.greet({ name: 'ann' })).said; } catch (e) { out.greetOk = e && e.code; }
    out.greetBad = await code(s.zzdemo.greet({ nme: 'x' }));
    out.greetWrong = await code(s.zzdemo.greet({ name: 5 }));
    out.noVerb = typeof s.zzdemo.nothing === 'undefined';
    out.noBranch = await code(s.requireScript('spirit/noSuchGone/script.js'));
    try { await s.zzdemo.hello({ name: 'held' }); } catch (e) { out.held = [e.code, e.message, e.status]; }
    try { await s.zzdemo.hello({ name: 'slow' }); } catch (e) { out.slow = [e.status, e.message]; }
    try { const bt = typeof s.branch === 'function' ? await s.branch() : null; out.tree = bt && Array.isArray(bt.branches) ? bt.branches : null; } catch (e) { out.tree = null; }
    out.viaRequire = (await s.requireScript('spirit/zzdemo/script.js')) === s.zzdemo;
    out.outcome = [await s.callOutcome(s.zzdemo.hello({ name: 'eve' })), await s.callOutcome(s.zzdemo.hello({ nme: 1 })), await s.callOutcome(s.zzdemo.hello({ name: 'held' })), await s.callOutcome(Promise.reject(new Error()))]
      .map(function (o) { return [o.status, o.body && (o.body.said || o.body.code)]; });
    out.publish = s.eventStream.publish({ x: 1 });
    out.tooBig = s.eventStream.publish({ big: 'y'.repeat(30000) });
    out.noProcessJob = !('processJob' in s);
    out.heard = await new Promise(function (r) {
      const heard = [];
      const off = s.eventStream.subscribe({
        onConnection: function (up) { heard.push('up:' + up); },
        onSnapshot: function (jobs) { heard.push('snapshot:' + jobs.map(function (j) { return j.id; }).join(',')); },
        onUpdate: function (job) { heard.push('update:' + job.id + ':' + job.status); off(); r(heard); },
      });
      setTimeout(function () { r(heard); }, 2000);
    });
    out.afterTick = await new Promise(function (r) {
      const keep = s.eventStream.subscribe({ onUpdate: function (job) {
        if (!job || job.alive !== true) return;
        let seen = 'none';
        const off2 = s.eventStream.subscribe({ onSnapshot: function (jobs) { const j = jobs.filter(function (x) { return x.id === 'j1'; })[0]; seen = j ? JSON.stringify([j.id, j.status]) : 'none'; } });
        off2();
        setTimeout(function () { keep(); r(seen); }, 0);
      } });
      setTimeout(function () { r('timeout'); }, 4000);
    });
    const zz = function (n) { return { call: 'spirit.zzdemo.hello', args: { name: 'zz' + n } }; };
    out.peerAnswer = await s.peerPost('peerKey9', 'call', { call: 'spirit.zzdemo.hello', args: { name: 'p' } }, { waitMs: 3000 });
    const follower = require(process.argv[2] + '/spirit/peer/client/script.js');
    const told = function (to, state) { return new Promise(function (r) { const off = follower.watch(to, function (x) { if (x === state) { off(); r(); } }); }); };
    const ready = [told('peerLate', 'closed'), told('peerHold', 'open')];
    const late = s.peerPost('peerLate', 'call', zz(1), { waitMs: 20 });
    const hold = s.peerPost('peerHold', 'call', zz(3), { waitMs: 2500 });
    await Promise.all(ready);
    const lateAgain = s.peerPost('peerLate', 'call', zz(2), { waitMs: 1000 });
    const t1 = Date.now();
    out.holdAgain = await s.peerPost('peerHold', 'call', zz(4), { waitMs: 1500 });
    out.holdAgainMs = Date.now() - t1;
    out.other = await s.peerPost('peerOther', 'call', zz(5), { waitMs: 3000 });
    out.late = await late;
    out.lateAgain = await lateAgain;
    out.hold = await hold;
    out.early = await s.peerPost('peerEarly', 'call', zz(6));
    out.earlyAgain = await s.peerPost('peerEarly', 'call', zz(7));
    const dropped = told('peerDrop', 'closed');
    out.drop = await s.peerPost('peerDrop', 'call', zz(8));
    await dropped;
    out.dropAgain = await s.peerPost('peerDrop', 'call', zz(9));
    let asks = 0;
    const isZzCall = function (body) { return !!body && typeof body.call === 'string' && body.call.indexOf('spirit.zzdemo.') === 0; };
    s.peerPost = function (peer, app, body, how) {
      if (!isZzCall(body)) asks++;
      out.peerHow = how && how.waitMs;
      return new Promise(function (r) { setTimeout(function () { r(!isZzCall(body) ? { interface: '${POISON.replace(/'/g, "\\'")}' } : { said: 'hello from ' + peer }); }, 20); });
    };
    const both = await Promise.all([s.requireScript('spirit/zzdemo/script.js', 'peerKey1', { waitMs: 777 }), s.requireScript('spirit/zzdemo/script.js', 'peerKey1', { waitMs: 777 })]);
    out.peer = [both[0] === both[1], asks, (await both[0].hello({ name: 'x' })).said, s.zzdemo !== both[0]];
    out.peerRan = globalThis.peerCodeRan === true;
    out.peerOwn = typeof both[0].hello === 'function' && typeof both[0].peerOnly === 'undefined';
    out.peerAuto = ['listener', 'subscribe', 'unsubscribe', 'remote'].filter(function (v) { return typeof both[0][v] === 'function'; });
    let posted = null;
    let postedKind = null;
    s.peerPost = function (peer, app, body) { posted = body; postedKind = app; return Promise.resolve({ heard: true }); };
    try { await both[0].listener({ json: '[]' }); } catch (e) {  }
    out.peerListener = !!(postedKind === 'call' && posted && posted.call === 'spirit.zzdemo.listener' && posted.args && posted.args.json === '[]');
    posted = null;
    postedKind = null;
    try { await both[0].subscribe({ branch: 'spirit.zzdemo', since: 3 }); } catch (e) {  }
    out.peerSubscribe = !!(postedKind === 'call' && posted && posted.call === 'spirit.zzdemo.subscribe' && posted.args && posted.args.branch === 'spirit.zzdemo' && posted.args.since === 3);
  }
  process.stdout.write(JSON.stringify(out));
}()).catch(function (e) { process.stdout.write(JSON.stringify({ threw: String(e && e.stack || e) })); });
`;
function observe(root, mode, port) {
  const file = path.join(root, 'observe.js');
  fs.writeFileSync(file, OBSERVE);
  return new Promise(function (resolve) {
    const kid = spawn(process.execPath, [file, root, mode || '', String(port || ''), '--node', JSON.stringify({ name: 'nodey', publicKey: 'K1', ownerKey: 'O1' })],
      { cwd: root, env: Object.assign({}, process.env, { SPIRIT_JOB_ID: 'spirit.app.zzjob' }) });
    let said = '';
    let errs = false;
    observers.push(kid);
    const late = setTimeout(function () { try { kid.kill('SIGKILL'); } catch (e) {  } }, OBSERVE_MS);
    kid.stdout.on('data', function (c) { said += c; });
    kid.stderr.on('data', function (c) { if (String(c) !== '') errs = true; });
    kid.on('close', function () { clearTimeout(late); try { resolve(JSON.parse(said)); } catch (e) { resolve({ threw: said !== '' || errs }); } });
  });
}
const OBSERVE_MS = 20000;
const observers = [];
test.after(function () { observers.forEach(function (k) { try { if (k.exitCode === null) k.kill('SIGKILL'); } catch (e) {  } }); });
process.on('exit', function () { observers.forEach(function (k) { try { if (k.exitCode === null) k.kill('SIGKILL'); } catch (e) {  } }); });

const PLANTED = { 'spirit/zzdemo/script.js': DEMO, 'spirit/zzdemo/client/script.js': DEMO_CLIENT, 'spirit/app/zzApp/script.js': DEMO, 'spirit/app/zzApp/client/script.js': DEMO_CLIENT };
function page(served) {
  const fetched = [];
  const streams = [];
  const tell = function (kind, data) {
    const bytes = new TextEncoder().encode('event: ' + kind + '\ndata: ' + JSON.stringify(data) + '\n\n');
    streams.forEach(function (c) { try { c.enqueue(bytes); } catch (e) {  } });
  };
  let posted = 0;
  const window = {
    fetch: function (url, init) {
      fetched.push({ url: url, body: init && init.body });
      if (url === '/spirit') {
        const b = JSON.parse(init.body);
        if (isCall(b) && b.call === 'spirit.subscribe') {
          let ctl = null;
          const body = new ReadableStream({
            start: function (c) { ctl = c; streams.push(c); c.enqueue(new TextEncoder().encode('event: snapshot\ndata: {"jobs":[]}\n\n')); },
            cancel: function () { const i = streams.indexOf(ctl); if (i !== -1) streams.splice(i, 1); },
          });
          return Promise.resolve({ ok: true, status: 200, body: body, headers: { get: function () { return ''; } } });
        }
        if (isCall(b) && b.call === 'spirit.peer.post') {
          const P = require(path.join(RUN, 'spirit', 'peer', 'packet', 'script.js'));
          const to = String(b.args.to || '');
          const inner = P.decode(String(b.args.text || '')).body;
          const hash = 'hp' + (++posted);
          const life = function (ev) { tell('spirit.peer', Object.assign({ hash: hash, queue: 'https://relay.example', count: 1 }, ev)); };
          setTimeout(function () {
            life({ status: 'accepted' });
            life({ status: 'try', try: 1 });
            if (inner && inner.card === true) {
              life({ status: 'delivered', text: JSON.stringify({ v: 1, body: { ok: true, name: 'zed', description: 'hi', publicKey: to } }),
                card: { ok: true, name: 'zed', description: 'hi', stored: false } });
              return;
            }
            life({ status: 'delivered' });
            const reply = inner && (inner.api || inner.call === 'spirit.verb' || inner.call === 'spirit.branch') ? { interface: DEMO } : { said: 'hello page peer' };
            tell('packet', { id: 'p' + hash, hash: 'p' + hash, from: to, fromKey: to, text: P.encode('call', reply, { re: hash }).text });
          }, 50);
          return Promise.resolve({ ok: true, status: 202, text: function () { return Promise.resolve(JSON.stringify({ hash: hash })); } });
        }
        if (served && isCall(b) && b.call === 'spirit.fs.stat') {
          const has = Object.prototype.hasOwnProperty.call(served, String(b.args.path));
          const said = has ? { ok: true, size: served[b.args.path].length } : { ok: false, code: 'not-found' };
          return Promise.resolve({ status: 200, text: function () { return Promise.resolve(JSON.stringify(said)); } });
        }
        const [status, out] = answer(b);
        return Promise.resolve({ status: status, text: function () { return Promise.resolve(typeof out === 'string' ? out : JSON.stringify(out)); } });
      }
      if (served) {
        const rel = String(url).replace(/^\/+/, '');
        const has = Object.prototype.hasOwnProperty.call(served, rel);
        return Promise.resolve({ status: has ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(has ? new TextEncoder().encode(served[rel]).buffer : new ArrayBuffer(0)); } });
      }
      const planted = PLANTED[String(url).replace(/^\/+/, '')];
      if (planted !== undefined) return Promise.resolve({ status: 200, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(new TextEncoder().encode(planted).buffer); } });
      const file = path.join(RUN, String(url).replace(/^\/+/, ''));
      const there = fs.existsSync(file);
      return Promise.resolve({ status: there ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(there ? new Uint8Array(fs.readFileSync(file)).buffer : new ArrayBuffer(0)); } });
    },
    TextDecoder: TextDecoder, TextEncoder: TextEncoder, crypto: require('crypto').webcrypto, console: console, Promise: Promise, URL: URL, setTimeout: setTimeout,
  };
  window.window = window;
  window.styles = [];
  window.document = {
    readyState: 'complete',
    documentElement: { getAttribute: function () { return null; } },
    querySelector: function () { return null; },
    createElement: function (t) { return { tagName: String(t).toUpperCase(), textContent: '' }; },
    head: { appendChild: function (el) { window.styles.push(el.textContent); return el; } },
    body: { appendChild: function (el) { try { vm.runInContext(el.textContent, ctx); } catch (e) { window.scriptError = e; } return el; } },
  };
  const ctx = vm.createContext(window);
  vm.runInContext(SOURCE, ctx, { filename: 'spirit.js' });
  window.fetched = fetched;
  return window;
}

const T = {};
const s = spirit;
const code = SOURCE.replace(/\/\/[^\n]*/g, function (c) { return ' '.repeat(c.length); });

test.run('in node, isNode() answers true and isBrowser() false', 0.2, function () {
  return (s.isNode() === true && s.isBrowser() === false) || false;
}, test.limit.quick);
test.run('in node, require answers the one instance, the global spirit, every time', 0.2, function () {
  return (globalThis.spirit === s && spirit === s) || false;
}, test.limit.quick);
test.run('a global spirit already there is the one it fills, not replaced', 0.2, function () {
  const kept = spawnSync(process.execPath, ['-e', 'globalThis.spirit = { mark: 1 }; const s = require(process.argv[1]); console.log(String(s === globalThis.spirit && s.mark === 1 && typeof s.requireScript === "function"));', path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8' });
  return String(kept.stdout).trim() === 'true' || false;
}, test.limit.quick);
test.run('on a page, window.spirit is there at once, isBrowser() answers true and isNode() false', 0.2, function () {
  const w = T.w = page();
  return (!!w.spirit && w.spirit.isBrowser() === true && w.spirit.isNode() === false) || false;
}, test.limit.quick);
test.run('the source sets the global before its first require', 0.2, function () {
  const sets = code.search(/\broot\.spirit\s*=/);
  const firstRequire = code.search(/\brequire\(/);
  return (sets !== -1 && sets < firstRequire) || false;
}, test.limit.quick);
test.run('nothing in spirit.js but isNode() and isBrowser() asks where it runs', 0.2, function () {
  return !/typeof (window|module|process|require|TextDecoder|Buffer)/.test(code.replace(/function isNode\(\)[^\n]*\n|function isBrowser\(\)[^\n]*\n/g, '')) || false;
}, test.limit.quick);
const MEMBERS = ['DEFAULT_SPIRIT_PORT', 'IS_RELAY', 'MIME_TYPES', 'VERSION', 'appParts', 'appPath', 'base26ToNumber', 'branch', 'callOutcome', 'checkArgs', 'checkRefusal', 'checkReply', 'childPath', 'debugLog', 'dottedPath', 'escapeHtml', 'eventStream', 'formatBytes', 'formatTime', 'isAppPath', 'isBranchPath', 'isBrowser', 'isLoopback', 'isNode', 'jsonPath', 'logError', 'nodeFacts', 'normalizeParagraph', 'normalizeString', 'numberToBase26', 'peerPost', 'readStream', 'requireScript', 'ruleNames', 'runRoot', 'slashedPath', 'statePath', 'verbNamesOf'];
test.run('spirit.runRoot is the run folder spirit/script.js stands in, on the node, and empty on a page', 0.4, function () {
  return (s.runRoot === RUN && !!T.w && !!T.w.spirit && T.w.spirit.runRoot === '') || false;
}, test.limit.quick);
test.run('in node the instance holds exactly its members, and the branches it binds', 0.2, function () {
  return JSON.stringify(Object.keys(s).filter(function (k) { return typeof s[k] !== 'object' || ['MIME_TYPES', 'eventStream', 'nodeFacts'].indexOf(k) !== -1 || Array.isArray(s[k]); }).sort()) === JSON.stringify(MEMBERS) || false;
}, test.limit.quick);
test.run('no factory, no transport and no second object is handed out, in node or on a page', 0.2, function () {
  if (!T.w || !T.w.spirit) return false;
  const factories = ['createSpirit', 'assemble', 'forNode', 'forPeer', 'nodeTransport', 'pageTransport', 'peerTransport', 'loadInterface', 'spiritObject', 'call', 'port'];
  const left = factories.filter(function (k) { return k in s || k in T.w.spirit; });
  return !left.length || false;
}, test.limit.quick);
test.run('one post and one get reach the node; two more are the relay\'s door, the login\'s and the link\'s; one is the stream reader\'s', 0.2, function () {
  const fetches = (code.match(/\bfetch\(/g) || []).length;
  const toFace = (code.match(/\bfetch\('\/spirit'/g) || []).length;
  const byAddress = (code.match(/\bfetch\(o\.url\(\)/g) || []).length;
  return (fetches === 5 && toFace === 2 && !/\/face\/(api|call)\b/.test(code) && byAddress === 1 && /function post\(verb, args(, how)?\)/.test(code) && /function get\(path\)/.test(code)) || false;
}, test.limit.quick);

test.run('spirit.js hands out no spirit.core; spirit.MIME_TYPES is its own table', 0.2, function () {
  const mime = s.MIME_TYPES;
  return (!('core' in s) && !!mime && /javascript/.test(mime['.js']) && /json/.test(mime['.json'])) || false;
}, test.limit.quick);
test.run('spirit.VERSION is 0.0.1 and spirit.DEFAULT_SPIRIT_PORT 65432', 0.2, function () {
  return (s.VERSION === '0.0.1' && s.DEFAULT_SPIRIT_PORT === 65432) || false;
}, test.limit.quick);
test.run('spirit.debugLog is off at start, is set by a boolean and answers the state, and anything else only reads it', 0.2, function () {
  const dbg = [s.debugLog(), s.debugLog(true), s.debugLog(), s.debugLog('yes'), s.debugLog(false), s.debugLog()];
  return JSON.stringify(dbg) === JSON.stringify([false, true, true, true, false, false]) || false;
}, test.limit.quick);

function helpers(where, o) {
  const e = o.logError('boom');
  return (!!e && !!e.error && e.error.string === 'boom' && o.formatBytes(0) === '0 Bytes' && o.formatBytes(1024) === '1 KB' && o.formatBytes(1536) === '1.5 KB' && o.escapeHtml('&<>"\'') === '&amp;&lt;&gt;&quot;&#39;') || false;
}
function statesOf(o) {
  if (!o || typeof o.statePath !== 'function') return false;
  return o.statePath('spirit/app/desk') === 'spirit/state/app/desk' && o.statePath('spirit/console') === 'spirit/state/console' &&
    o.statePath('spirit/contact') === 'spirit/state/contact' && o.statePath('spirit/app/testicle') === 'spirit/state/app/testicle';
}
test.run('in node, spirit.statePath answers spirit/state/ and the path without its leading spirit: spirit/app/desk is spirit/state/app/desk', 0.2, function () { return statesOf(s) || false; }, test.limit.quick);
test.run('on a page, spirit.statePath answers the same', 0.2, function () { return T.w && T.w.spirit ? statesOf(T.w.spirit) || false : false; }, test.limit.quick);
function pathsOf(o) {
  if (!o || typeof o.dottedPath !== 'function' || typeof o.slashedPath !== 'function') return false;
  return o.dottedPath('spirit/app/desk') === 'spirit.app.desk' && o.slashedPath('spirit.app.desk') === 'spirit/app/desk' &&
    o.dottedPath('spirit/fake') === 'spirit.fake' && o.slashedPath('spirit.fake') === 'spirit/fake' &&
    o.slashedPath(o.dottedPath('spirit/job/processjob')) === 'spirit/job/processjob';
}
test.run('in node, spirit.dottedPath answers a slashed path in dots, spirit/app/desk is spirit.app.desk, and spirit.slashedPath answers it back', 0.2, function () { return pathsOf(s) || false; }, test.limit.quick);
test.run('on a page, spirit.dottedPath and spirit.slashedPath answer the same', 0.2, function () { return T.w && T.w.spirit ? pathsOf(T.w.spirit) || false : false; }, test.limit.quick);
const tokenLists = (function () {
  const out = [];
  let seed = 7;
  const next = function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let i = 0; i < 60; i++) {
    const n = 1 + next(5);
    const t = [];
    for (let k = 0; k < n; k++) t.push('t' + next(1000) + (next(3) ? 'Ab' : ''));
    out.push(t);
  }
  return out;
}());
test.run('spirit.slashedPath and spirit.dottedPath keep every token of a path, in order, each way and back', 0.4, function () {
  return tokenLists.every(function (t) {
    const dotted = ['spirit'].concat(t).join('.');
    const slashed = ['spirit'].concat(t).join('/');
    return s.slashedPath(dotted) === slashed && s.dottedPath(slashed) === dotted && s.dottedPath(s.slashedPath(dotted)) === dotted;
  }) || false;
}, test.limit.quick);
test.run('spirit.statePath keeps every token of a product path after its leading spirit, under spirit/state/', 0.4, function () {
  return tokenLists.every(function (t) {
    return s.statePath(['spirit'].concat(t).join('/')) === ['spirit', 'state'].concat(t).join('/');
  }) || false;
}, test.limit.quick);
function bodyIn(src, name) {
  const at = src.indexOf('function ' + name + '(');
  if (at === -1) return '';
  let depth = 0, i = src.indexOf('{', at);
  for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}') { depth--; if (!depth) break; } }
  return src.slice(at, i + 1);
}
function bodyOf(name) {
  const body = bodyIn(SOURCE, name);
  return body ? body.replace(/\/\/[^\n]*/g, '') : null;
}
function stringsOf(body) { return (body.match(/'[^'\n]*'|"[^"\n]*"/g) || []).map(function (q) { return q.slice(1, -1); }); }
const SPARED_STRINGS = {
  slashedPath: ['', '.', '/'],
  dottedPath: ['', '/', '.'],
  isRelativePath: ['', '/', '.', '..'],
  statePath: ['', '/', 'spirit', 'state', 'statePath: not a product path: '],
  parentsFirst: ['/', '/script.js'],
  requireScript: ['', 'path', 'fs', 'bad-request', ' is no full spirit path: a script is named by its path from the run folder, starting spirit/, with no . or .. step', 'spirit/', 'not-found', ' is not there', ' answered ', 'not-placeable', ' exposes ', ': a script exposes an object', '/', '.', ' is no branch'],
  isBranchPath: [],
  branchParts: ['/script.js', '/client/script.js'],
  nodeLoad: ['path'],
  isAppPath: ['', '/', '.json', 'spirit/type/object/manifest/script.js'],
  appParts: ['', '/manifest.json', '/element/script.js', '/server/script.js', '/cgi/script.js', '/script.js', '/client/script.js'],
};
test.run('the spared path functions hold no path of their own, only separators, prefix, refusals and a folder\'s parts', 0.4, function () {
  return Object.keys(SPARED_STRINGS).every(function (name) {
    const body = bodyOf(name);
    if (!body) return false;
    return stringsOf(body).every(function (v) { return SPARED_STRINGS[name].indexOf(v) !== -1; });
  }) || false;
}, test.limit.quick);
function directLoads(src) {
  const step = bodyIn(src, 'nodeScript');
  const load = bodyIn(src, 'nodeLoad');
  if (!step || !load || step.indexOf('nodeLoad(') === -1) return -1;
  const rest = src.replace(step, '').replace(load, '');
  const loads = (rest.match(/\bnodeLoad\(/g) || []).length;
  const requires = (rest.match(/\brequire\([^)]*\)/g) || []).filter(function (r) { return r !== "require('fs')" && r !== "require('path')"; }).length;
  return loads + requires;
}
test.run('spirit/script.js loads no product script but through requireScript: nodeLoad is called by its node step, nodeScript, alone, and its only other requires are fs and path', 0.6, function () {
  return directLoads(SOURCE) === 0 || false;
}, test.limit.quick);
test.run('a copy of spirit/script.js calling nodeLoad outside requireScript\'s node step, or requiring a script itself, is red on that rule', 0.6, function () {
  const at = 'function branch() {';
  if (SOURCE.indexOf(at) === -1) return false;
  const loads = SOURCE.replace(at, at + "\n    nodeLoad('spirit/zz/script.js');");
  const requires = SOURCE.replace(at, at + "\n    require(NODE_PATH.join(RUN_ROOT, 'spirit/zz/script.js'));");
  return (directLoads(loads) > 0 && directLoads(requires) > 0) || false;
}, test.limit.quick);
const LOADS = {
  'spirit/zzLoads/script.js': 'module.exports = { top: true };\n',
  'spirit/zzLoads/client/script.js': 'module.exports = { client: true };\n',
  'spirit/zzLoads/plain/script.js': 'module.exports = { plain: true };\n',
  'spirit/zzLoads/plain/deep/script.js': 'module.exports = { deep: true };\n',
  'spirit/zzLoads/plain/deep/client/script.js': 'module.exports = { client: true };\n',
  'spirit/zzLoads/plain/deep/leaf/script.js': 'module.exports = { leaf: true };\n',
  'spirit/zzLoads/plain/deep/leaf/other.js': 'module.exports = { other: true };\n',
};
const LEAF = 'spirit/zzLoads/plain/deep/leaf/script.js';
test.run('on a page, spirit.requireScript of a path fetches its branch parents\' script.js top down, then the file, and nothing else', 0.4, async function () {
  const w = page(LOADS);
  const before = w.fetched.length;
  const got = await w.spirit.requireScript(LEAF);
  const asked = w.fetched.slice(before);
  const gets = asked.filter(function (f) { return f.url !== '/spirit'; }).map(function (f) { return String(f.url).replace(/^\/+/, ''); });
  const posts = asked.filter(function (f) { return f.url === '/spirit'; }).map(function (f) { return JSON.parse(f.body); });
  const stats = posts.filter(function (b) { return b.call === 'spirit.fs.stat'; }).map(function (b) { return b.args.path; });
  return (!!got && got.leaf === true &&
    JSON.stringify(gets) === JSON.stringify(['spirit/zzLoads/script.js', 'spirit/zzLoads/plain/deep/script.js', LEAF]) &&
    posts.length === stats.length &&
    stats.every(function (p) { return ['spirit/zzLoads/client/script.js', 'spirit/zzLoads/plain/client/script.js', 'spirit/zzLoads/plain/deep/client/script.js'].indexOf(p) !== -1; })) || false;
}, test.limit.quick);
test.run('in node, spirit.requireScript of a path, a script.js or another file, loads that one file and nothing else', 0.4, function () {
  const root = scratchRoot(0);
  Object.keys(LOADS).forEach(function (p) { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, LOADS[p]); });
  fs.mkdirSync(path.join(root, 'spirit', 'zzWarm'), { recursive: true });
  fs.writeFileSync(path.join(root, 'spirit', 'zzWarm', 'script.js'), 'module.exports = { warm: true };\n');
  const src = [
    "const s = require(process.argv[1] + '/spirit/script.js');",
    "s.requireScript('spirit/zzWarm/script.js');",
    "const had = new Set(Object.keys(require.cache));",
    "const got = s.requireScript(" + JSON.stringify(LEAF) + ");",
    "const gained = Object.keys(require.cache).filter(function (k) { return !had.has(k); }).map(function (k) { return require('path').relative(process.argv[1], k).split(require('path').sep).join('/'); });",
    "const had2 = new Set(Object.keys(require.cache));",
    "const other = s.requireScript('spirit/zzLoads/plain/deep/leaf/other.js');",
    "const gained2 = Object.keys(require.cache).filter(function (k) { return !had2.has(k); }).map(function (k) { return require('path').relative(process.argv[1], k).split(require('path').sep).join('/'); });",
    "process.stdout.write(JSON.stringify({ leaf: !!got && got.leaf === true, gained: gained, other: !!other && other.other === true, gained2: gained2 }));",
  ].join('\n');
  const r = spawnSync(process.execPath, ['-e', src, root], { cwd: root, encoding: 'utf8', timeout: 20000 });
  let o = null;
  try { o = JSON.parse(String(r.stdout || '')); } catch (e) { o = null; }
  return (!!o && o.leaf === true && JSON.stringify(o.gained) === JSON.stringify([LEAF]) && o.other === true && JSON.stringify(o.gained2) === JSON.stringify(['spirit/zzLoads/plain/deep/leaf/other.js'])) || false;
}, test.limit.slow, { why: 'it copies a scratch run root and starts node in it' });
const AP = { out: null };
test.run('spirit.appPath is run in a process whose file cache holds an app', 0.2, function () {
  const dir = tempFolder('spirit/test/appPath');
  fs.rmSync(dir, { recursive: true, force: true });
  const put = function (rel, text) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  put('spirit/zzApps/zzShell/manifest.json', JSON.stringify({ icon: 'Z', label: 'Zz Shell', intrinsic: false }));
  put('spirit/zzApps/zzShell/element/script.js', '// x\n');
  put('spirit/zzApps/zzShell/element/part/deeper/script.js', '// x\n');
  try {
    const src = [
      "const s = require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");",
      "const jobs = require(" + JSON.stringify(path.join(RUN, 'spirit', 'job', 'engine', 'script.js')) + ").installJobs(1);",
      "const W = require(" + JSON.stringify(path.join(RUN, 'spirit', 'fs', 'server', 'script.js')) + ");",
      "const job = W.start(process.argv[1], jobs);",
      "(async function () {",
      "  const out = {};",
      "  if (typeof s.appPath !== 'function') { console.log(JSON.stringify({ none: true })); process.exit(0); }",
      "  const p = s.appPath('spirit/zzApps/zzShell/element/script.js');",
      "  out.promise = !!p && typeof p.then === 'function';",
      "  out.shell = await p;",
      "  out.deeper = await s.appPath('spirit/zzApps/zzShell/element/part/deeper/script.js');",
      "  console.log(JSON.stringify(out));",
      "  try { job._stop(); } catch (e) {}",
      "  process.exit(0);",
      "})().catch(function (e) { console.log(JSON.stringify({ threw: String(e) })); process.exit(0); });",
    ].join('\n');
    const r = spawnSync(process.execPath, ['-e', src, dir], { cwd: RUN, encoding: 'utf8', timeout: 90000 });
    try { AP.out = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { AP.out = null; }
    return (!!AP.out && !AP.out.none && !AP.out.threw) || false;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, test.limit.long, { why: 'it runs spirit.appPath in a child with a watcher' });
test.run('spirit.appPath answers a promise', 0.2, function () { return (!!AP.out && AP.out.promise === true) || false; }, test.limit.quick);
test.run('spirit.appPath of a new-style app\'s element/script.js is the app\'s id, spirit.zzApps.zzShell', 0.2, function () { return (!!AP.out && AP.out.shell === 'spirit.zzApps.zzShell') || false; }, test.limit.quick);
test.run('spirit.appPath of an element deeper in that app is the same id', 0.2, function () { return (!!AP.out && AP.out.deeper === 'spirit.zzApps.zzShell') || false; }, test.limit.quick);
function tidies(o) {
  if (!o || typeof o.normalizeString !== 'function') return false;
  const nfd = 'e\u0301';
  return o.normalizeString('  Andy \t\n  Flinn ') === 'Andy Flinn' && o.normalizeString(nfd) === '\u00e9' && o.normalizeString(5) === '' && o.normalizeString('x') === 'x';
}
test.run('in node, spirit.normalizeString makes one form of each letter, one space of each run of white space, and trims the ends', 0.2, function () { return tidies(s) || false; }, test.limit.quick);
test.run('on a page, spirit.normalizeString answers the same', 0.2, function () { return T.w && T.w.spirit ? tidies(T.w.spirit) || false : false; }, test.limit.quick);
test.run('in node, error, formatBytes and escapeHtml answer as specified', 0.2, function () { return helpers('node', s); }, test.limit.quick);
test.run('on a page, error, formatBytes and escapeHtml answer as specified', 0.2, function () { return T.w && T.w.spirit ? helpers('page', T.w.spirit) : false; }, test.limit.quick);
const TIMES = [[0, '0 ms'], [250, '250 ms'], [250.7, '250 ms'], [999, '999 ms'], [1000, '0m 1s'], [1999, '0m 1s'], [5000, '0m 5s'], [59000, '0m 59s'], [60000, '1m 0s'], [200000, '3m 20s'], [3599000, '59m 59s'], [3600000, '1h 0m'], [7500000, '2h 5m'], [3723000, '1h 2m'], [86400000, '1d 0h'], [270000000, '3d 3h'], [356400000, '4d 3h']];
function times(o) {
  if (typeof o.formatTime !== 'function') return false;
  const wrong = TIMES.filter(function (r) { return o.formatTime(r[0]) !== r[1]; });
  return !wrong.length || false;
}
function timesNone(o) {
  if (typeof o.formatTime !== 'function') return false;
  return [o.formatTime(-1), o.formatTime(-0.5), o.formatTime(), o.formatTime(null)].every(function (r) { return r === '–'; }) || false;
}
test.run('in node, spirit.formatTime writes milliseconds as the uptime tile writes time: whole milliseconds below a second, then the two largest units', 0.2, function () { return times(s); }, test.limit.quick);
test.run('on a page, spirit.formatTime answers the same', 0.2, function () { return T.w && T.w.spirit ? times(T.w.spirit) : false; }, test.limit.quick);
test.run('in node, spirit.formatTime writes a dash for a negative or a missing number', 0.2, function () { return timesNone(s); }, test.limit.quick);
test.run('on a page, spirit.formatTime writes the same dash', 0.2, function () { return T.w && T.w.spirit ? timesNone(T.w.spirit) : false; }, test.limit.quick);

const KEY = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const rules = { text: ['a', 1], id: ['a', ''], flag: ['yes', 'no'], number: [1, Infinity], bool: [true, 'true'], object: [{}, []], list: [[], {}],
  key: [KEY, 'abc'], url: ['https://a.b', 'ftp://a.b'], path: ['a/b.js', '../a'], name: ['bert', 7], description: ['a line', 7], paragraph: ['a paragraph', 7] };
test.run('spirit.ruleNames is exactly bool, description, flag, id, key, list, name, number, object, paragraph, path, text, url, both sides', 0.2, function () {
  if (!T.w || !T.w.spirit) return false;
  return (JSON.stringify(s.ruleNames.slice().sort()) === JSON.stringify(Object.keys(rules).sort()) && JSON.stringify(T.w.spirit.ruleNames.slice().sort()) === JSON.stringify(Object.keys(rules).sort())) || false;
}, test.limit.quick);
test.run('each rule passes a good value and refuses a bad one bad-request', 0.2, function () {
  const wrongRules = Object.keys(rules).filter(function (r) {
    const spec = { v: r };
    return s.checkArgs('t', spec, { v: rules[r][0] }) !== null || !s.checkArgs('t', spec, { v: rules[r][1] }) || s.checkArgs('t', spec, { v: rules[r][1] }).code !== 'bad-request';
  });
  return !wrongRules.length || false;
}, test.limit.quick);
test.run('an unnamed argument is no-such-argument; a missing one, a non-object or an unknown rule bad-request; one marked ? may be missing', 0.2, function () {
  const c1 = s.checkArgs('t', { a: 'text' }, { b: 'x' });
  const c2 = s.checkArgs('t', { a: 'text' }, {});
  const c3 = s.checkArgs('t', { a: 'text?' }, {});
  const c4 = s.checkArgs('t', { a: 'text' }, 'x');
  const c5 = s.checkArgs('t', { a: 'nosuchrule' }, { a: 'x' });
  return (!!c1 && c1.code === 'no-such-argument' && c1.argument === 'b' && !!c2 && c2.code === 'bad-request' && c3 === null && !!c4 && c4.code === 'bad-request' && !!c5 && c5.code === 'bad-request') || false;
}, test.limit.quick);
test.run('an answer typed as one object type is checked against that type\'s members, its rows too: a right one passes, an unnamed member is refused bad-reply naming its place', 0.2, function () {
  const page = 'spirit/type/object/jobPage/script.js';
  const good = s.checkReply('spirit.job.search', page, { items: [{ key: 'spirit.app.desk', label: 'spirit.app.desk (idle)' }], more: false });
  const loose = s.checkReply('spirit.job.search', page, { ok: true, items: [], more: false });
  const deep = s.checkReply('spirit.job.search', page, { items: [{ key: 'spirit.app.desk', zz: 1 }], more: false });
  const lacking = s.checkReply('spirit.job.search', page, { items: [] });
  return (good === null && !!loose && loose.code === 'bad-reply' && loose.argument === 'reply.ok' && !!deep && deep.code === 'bad-reply' && deep.argument === 'reply.items[0].zz' && !!lacking && lacking.code === 'bad-reply') || false;
}, test.limit.quick);
test.run('an answer typed as the empty object passes empty and is refused with any member; one typed as a plain type is judged by its rule', 0.2, function () {
  const empty = s.checkReply('spirit.app.active', 'spirit/type/object/script.js', {});
  const loose = s.checkReply('spirit.app.active', 'spirit/type/object/script.js', { ok: true });
  const yes = s.checkReply('spirit.app.testicle.busy', 'spirit/type/boolean/script.js', true);
  const no = s.checkReply('spirit.app.testicle.busy', 'spirit/type/boolean/script.js', 'yes');
  return (empty === null && !!loose && loose.code === 'bad-reply' && yes === null && !!no && no.code === 'bad-reply') || false;
}, test.limit.quick);

test.run('the instance of a scratch run root that names a fake node answers what it saw', 0.2, async function () {
  T.node = await fakeNode();
  T.root = scratchRoot(T.node.port);
  T.bare = scratchRoot(0);
  const o = await observe(T.root);
  if (o.threw) return false;
  T.o = o;
  return true;
}, test.limit.slow, { why: 'it runs the spirit object in a child process' });
function O() { return T.o || null; }
test.run('the scratch run root\'s instance is its process\'s one global', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.same || false;
}, test.limit.quick);
test.run('spirit.requireScript of the zzdemo interface binds it once for two callers at once, from its own disc, never asking its node', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  return (!!o.two && o.two[0] === 'hello bert' && o.two[1] === 'hello carl' && !!o.bound && node.asked.filter(function (b) { return (b.call === 'api' || b.call === 'spirit.verb') && b.args && (b.args.branch === 'zzdemo' || b.args.branch === 'spirit.zzdemo'); }).length === 0) || false;
}, test.limit.quick);
function isPlace(k) { return k === 'zzdemo' || fs.existsSync(path.join(RUN, 'spirit', k)) || fs.existsSync(path.join(RUN, 'spirit', k + '.js')); }
function trunkWords(keys, verbs) { return (keys || []).filter(function (k) { return k !== 'verbs' && (verbs || []).indexOf(k) === -1 && !isPlace(k) && !/[A-Z]/.test(k); }); }
test.run('in node, every name on the spirit instance but its places has an uppercase letter', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return o.keys.length > 0 && trunkWords(o.keys, o.verbs).length === 0;
}, test.limit.quick);
const NODE_HELPERS = ['requireScript', 'checkArgs', 'ruleNames', 'callOutcome', 'branch', 'logError', 'debugLog', 'eventStream', 'nodeFacts'];
const PAGE_HELPERS = ['requireScript', 'readyPromise', 'startPage', 'checkArgs', 'ruleNames', 'callOutcome', 'branch', 'logError', 'debugLog', 'faceLogin'];
test.run('in node, the nine helpers stand under their accepted names', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return NODE_HELPERS.every(function (k) { return o.keys.indexOf(k) >= 0; });
}, test.limit.quick);
test.run('in node, a branch\'s verbs stand at its one place, spirit.zzdemo, the require of its script.js and of its folder answers it, and its client stands at spirit.zzdemo.client', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.onePlace === true;
}, test.limit.quick);
test.run('a bound branch has its own names, a dotted verb in camel case too (line.write as lineWrite), and no FS set', 0.2, function () {
  const o = O(); if (!o) return false;
  return (o.hi === 'hello dave' && o.dotted === 't' && o.fs === true) || false;
}, test.limit.quick);
test.run('an argument the verb does not name is refused before it leaves; a verb the branch lacks is not on it; a branch that is not there: not-found', 0.2, function () {
  const o = O(); if (!o) return false;
  return (o.noArg === 'no-such-argument' && o.noVerb === true && o.noBranch === 'not-found') || false;
}, test.limit.quick);
test.run('a verb whose request is one spirit type is checked against that type\'s members before it leaves: a good request goes, an unnamed or ill-typed argument is refused', 0.2, function () {
  const o = O(); if (!o) return false;
  return (o.greetOk === 'greeted ann' && o.greetBad === 'no-such-argument' && o.greetWrong === 'bad-request') || false;
}, test.limit.quick);
test.run('a request the check refuses never goes on the wire: the node is asked for none of them', 0.2, function () {
  const o = O(); const node = T.node; if (!o || !node) return false;
  const refusedSent = node.asked.some(function (b) { return !!b && !!b.args && ((b.call === 'spirit.zzdemo.hello' && 'nme' in b.args) || (b.call === 'spirit.zzdemo.greet' && ('nme' in b.args || typeof b.args.name !== 'string'))); });
  const goodSent = node.asked.some(function (b) { return !!b && b.call === 'spirit.zzdemo.greet' && !!b.args && b.args.name === 'ann'; });
  return (goodSent && !refusedSent) || false;
}, test.limit.quick);
test.run('the node\'s refusal keeps its code, its words and its status; a plain-text answer keeps its text', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.held && o.held[0] === 'held' && o.held[1] === 'held by bert' && o.held[2] === 409 && !!o.slow && o.slow[0] === 504 && o.slow[1] === 'the app server did not answer') || false;
}, test.limit.quick);
test.run('spirit.branch() answers its node\'s branches as they stand', 0.2, function () {
  const o = O(); if (!o) return false;
  return JSON.stringify(o.tree) === JSON.stringify(['noSuchGone', 'spirit.zzdemo']) || false;
}, test.limit.quick);
test.run('spirit.requireScript of spirit/zzdemo/script.js answers the branch at spirit.zzdemo', 0.2, function () {
  const o = O(); if (!o) return false;
  return !!o.viaRequire || false;
}, test.limit.quick);
test.run('callOutcome answers 200 and the body, 400 for a call the check refused, the node\'s own status, and 0 when nothing answered', 0.2, function () {
  const o = O(); if (!o) return false;
  const oc = o.outcome || [];
  return (!!oc[0] && oc[0][0] === 200 && oc[0][1] === 'hello eve' && oc[1][0] === 400 && oc[1][1] === 'no-such-argument' && oc[2][0] === 409 && oc[3][0] === 0) || false;
}, test.limit.quick);
test.run('spirit.nodeFacts holds its port from environment.json, and the name, key and owner the node handed it as --node', 0.2, function () {
  const o = O(); if (!o) return false;
  const f = o.facts || {};
  return (f.port === T.node.port && f.name === 'nodey' && f.key === 'K1' && f.ownerKey === 'O1') || false;
}, test.limit.quick);
test.run('spirit.eventStream.publish goes out by spirit.publish with the job\'s id; over the cap is dropped; the spirit object holds no processJob', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  const updates = node.asked.filter(function (b) { return b.call === 'spirit.publish'; }).map(function (b) { return b.args; });
  const dropped = updates.filter(function (u) { return u.app && u.app.dropped; });
  return (o.publish === true && o.tooBig === false && updates.length > 0 && updates.every(function (u) { return u.id === 'spirit.app.zzjob'; }) && updates.some(function (u) { return u.app && u.app.x === 1; })
      && dropped.length === 1 && dropped[0].app.dropped.max > 0 && o.noProcessJob === true && !node.asked.some(function (b) { return b.call === 'job.update'; })) || false;
}, test.limit.quick);
test.run('spirit.eventStream.subscribe hears the node\'s events as a stream: up, then the snapshot, then each update, until unsubscribed', 0.2, function () {
  const o = O(); if (!o) return false;
  return JSON.stringify(o.heard) === JSON.stringify(['up:true', 'snapshot:j1', 'update:j1:done']) || false;
}, test.limit.quick);
test.run('a tick of a job, {id, alive}, passes on to the subscribers and is kept in no list: a subscriber that comes after it is handed the job\'s full row, with its status', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.afterTick === JSON.stringify(['j1', 'done']) || false;
}, test.limit.quick);
test.run('in a process, every spirit.subscribe says it is a server, so it takes no packets', 0.2, function () {
  const o = O(); if (!o) return false;
  const subscribes = T.node.asked.filter(function (b) { return b.call === 'spirit.subscribe'; });
  return (subscribes.length > 0 && subscribes.every(function (b) { return b.reader === 'server'; })) || false;
}, test.limit.quick);
test.run('spirit.peerPost makes one post of spirit.peer.post and reads the answer off the node\'s events, through spirit.subscribe as a server', 0.2, function () {
  const o = O(); if (!o) return false;
  const node = T.node;
  const viaStream = node.streams.some(function (st) { return st.reader === 'server'; });
  return (!!o.peerAnswer && o.peerAnswer.said === 'answered by peerKey9' && viaStream && node.asked.some(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerKey9'; })) || false;
}, test.limit.quick);
test.run('spirit.peerPost resolves the answer to a delivered post that comes late, past the waitMs its caller handed', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.late && o.late.said === 'answered by peerLate') || false;
}, test.limit.quick);
test.run('a second spirit.peerPost to a peer whose post is still open is refused within 500 ms, the refusal naming that post\'s hash', 0.2, function () {
  const o = O(); if (!o) return false;
  const open = (T.node.hashes.peerHold || [])[0];
  return (!!open && !!o.holdAgain && o.holdAgain.ok === false && o.holdAgainMs < 500 && JSON.stringify(o.holdAgain).indexOf(open) !== -1) || false;
}, test.limit.quick);
test.run('while a post to a peer is open, its node is asked no second spirit.peer.post to that peer', 0.2, function () {
  const o = O(); if (!o) return false;
  return T.node.asked.filter(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerHold'; }).length === 1 || false;
}, test.limit.quick);
test.run('while a post to one peer is open, a spirit.peerPost to another peer goes and resolves its answer', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.other && o.other.said === 'answered by peerOther') || false;
}, test.limit.quick);
test.run('a post whose answer came, though no end of it was told, holds its peer no more: a second to that peer goes and resolves', 0.2, function () {
  const o = O(); if (!o) return false;
  const second = (T.node.hashes.peerEarly || [])[1];
  return (!!o.early && o.early.said === 'answered by peerEarly' && !!second && !!o.earlyAgain && o.earlyAgain.to === second) || false;
}, test.limit.quick);
test.run('a post whose stream ended before its 202 was read holds its peer no more: a second to that peer goes and resolves', 0.2, function () {
  const o = O(); if (!o) return false;
  const second = (T.node.hashes.peerDrop || [])[1];
  return (!!o.drop && o.drop.ok === false && !!second && !!o.dropAgain && o.dropAgain.to === second) || false;
}, test.limit.quick);
test.run('once a post to a peer is delivered, a second to that peer goes before the first\'s answer has come, and resolves its own', 0.2, function () {
  const o = O(); if (!o) return false;
  const posts = T.node.asked.filter(function (b) { return b.call === 'spirit.peer.post' && b.args && b.args.to === 'peerLate'; }).length;
  const second = (T.node.hashes.peerLate || [])[1];
  return (posts === 2 && !!second && !!o.lateAgain && o.lateAgain.said === 'answered by peerLate' && o.lateAgain.to === second) || false;
}, test.limit.quick);
test.run('requireScript with a path, a key and how answers the peer\'s branch through spirit.peerPost, once for two callers, not its own', 0.2, function () {
  const o = O(); if (!o) return false;
  return (!!o.peer && o.peer[0] === true && o.peer[2] === 'hello from peerKey1' && o.peer[3] === true && o.peerHow === 777) || false;
}, test.limit.quick);
test.run('a peer\'s branch is made without asking the peer for its interface', 0.8, function () {
  const o = O(); if (!o) return false;
  return (!!o.peer && o.peer[1] === 0) || false;
}, test.limit.quick);
test.run('nothing the peer hands back is run: its code never ran here', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerRan === false || false;
}, test.limit.quick);
test.run('the peer\'s branch has the verbs of its own copy, hello, and none the peer named (peerOnly)', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerOwn === true || false;
}, test.limit.quick);
test.run('a peer\'s branch has listener, subscribe and unsubscribe, auto-verbs its script.js does not name, as it has remote', 0.8, function () {
  const o = O(); if (!o) return false;
  const p = o.peerAuto || [];
  return ['listener', 'subscribe', 'unsubscribe', 'remote'].every(function (v) { return p.indexOf(v) !== -1; }) || false;
}, test.limit.quick);
test.run('a bound branch\'s subscribe takes {branch, run?, since?} and sends it as given', 0.2, function () {
  const o = O(); if (!o) return false;
  return o.peerSubscribe === true || false;
}, test.limit.quick);
test.run('a call of the peer branch\'s listener goes to the peer as that branch\'s listener', 0.8, function () {
  const o = O(); if (!o) return false;
  return o.peerListener === true || false;
}, test.limit.quick);
test.run('with no port in its environment.json, require of an interface and tree refuse no-node; no port is guessed or placed on it', 0.2, async function () {
  if (!T.bare) return false;
  const n = await observe(T.bare, 'none');
  return (n.require === 'no-node' && n.tree === 'no-node' && n.noPort === true) || false;
}, test.limit.slow, { why: 'it runs the spirit object in a child process' });

test.run('startPage() asks no api but the spirit branch\'s, readyPromise answers the instance itself, and a branch that is not there refuses not-found', 0.2, async function () {
  const wq = T.wq = page();
  const started = wq.spirit.startPage();
  const again = wq.spirit.startPage();
  const ps = T.ps = await started;
  const askedAtStart = wq.fetched.filter(function (f) {
    const b = f.url === '/spirit' ? JSON.parse(f.body) : null;
    return !!b && (b.call === 'api' || b.call === 'spirit.branch' || b.call === 'spirit.verb') && !(b.args && b.args.branch === 'spirit');
  });
  const goneSaid = await Promise.resolve(wq.spirit.requireScript('spirit/noSuchGone/script.js'))
    .then(function (m) { return Object.prototype.toString.call(m) === '[object Error]' ? m.code || null : null; });
  return (started === again && wq.spirit.readyPromise === started && !askedAtStart.length && ps === wq.spirit && goneSaid === 'not-found') || false;
}, test.limit.quick);
test.run('on a page, an app branch called first through readyPromise has its verbs at its own place, spirit.app.zzApp, once required', 0.2, async function () {
  const fq = page();
  const view = await fq.spirit.startPage();
  try { await view.zzApp.hello({ name: 'early' }); } catch (e) {  }
  try { await fq.spirit.requireScript('spirit/app/zzApp/script.js'); } catch (e) { return false; }
  const r = fq.spirit;
  const placed = r.app && r.app.zzApp;
  return (!!placed && typeof placed.hello === 'function' && !('api' in placed) && !r.zzApp) || false;
}, test.limit.quick);
test.run('on a page, spirit holds no branchPath, and readyPromise answers no branch by name', 0.2, async function () {
  const fq = page();
  const view = await fq.spirit.startPage();
  return (!('branchPath' in fq.spirit) && !!view && view.zzApp === undefined) || false;
}, test.limit.quick);
test.run('in node, spirit holds no branchPath', 0.2, function () {
  const o = O(); if (!o || !o.keys) return false;
  return o.keys.length > 0 && o.keys.indexOf('branchPath') === -1;
}, test.limit.quick);
test.run('on a page with no link, calls go to the page\'s own origin, /spirit, as a call with its args', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  const zzdemo = await wq.spirit.requireScript('spirit/zzdemo/script.js');
  const pc = await zzdemo.hello({ name: 'hal' });
  const toDoor = wq.fetched.filter(function (f) { return f.url === '/spirit'; });
  return (pc.said === 'hello hal' && toDoor.length > 0 && isCall(JSON.parse(toDoor[toDoor.length - 1].body)) && JSON.parse(toDoor[toDoor.length - 1].body).call === 'spirit.zzdemo.hello') || false;
}, test.limit.quick);
test.run('on a page, a branch called has its verbs at its one place, window.spirit.zzdemo, and nothing at a .api under it', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  const placed = wq.spirit.zzdemo;
  return (!!placed && typeof placed.hello === 'function' && !('api' in placed)) || false;
}, test.limit.quick);
test.run('on a page, started and a branch called, every name on window.spirit but its places has an uppercase letter', 0.2, async function () {
  if (!T.ps) return false;
  const keys = Object.keys(T.wq.spirit);
  return keys.length > 0 && trunkWords(keys, Object.keys(T.wq.spirit.verbs || {})).length === 0;
}, test.limit.quick);
test.run('on a page, started, the ten helpers stand under their accepted names', 0.2, async function () {
  if (!T.ps) return false;
  const keys = Object.keys(T.wq.spirit);
  return PAGE_HELPERS.every(function (k) { return keys.indexOf(k) >= 0; });
}, test.limit.quick);
test.run('on a page with window.spirit.transport set, every call goes through that link and nothing is fetched', 0.2, async function () {
  if (!T.ps) return false;
  const wq = T.wq;
  const linked = [];
  wq.spirit.transport = { ask: function (v) { linked.push(v); return { status: 200, body: { said: 'via link' } }; }, file: function (p) { linked.push('file ' + p); return { status: 200, bytes: new Uint8Array(fs.readFileSync(path.join(RUN, p))) }; } };
  const before = T.linkBefore = wq.fetched.length;
  const viaLink = await wq.spirit.zzdemo.hello({ name: 'x' });
  return (viaLink.said === 'via link' && linked[0] === 'spirit.zzdemo.hello' && wq.fetched.length === before) || false;
}, test.limit.quick);
test.run('on a face, eventStream.subscribe hands its handlers to the link\'s events, its unsubscribe is the link\'s, and nothing is fetched', 0.2, function () {
  if (!T.ps || !T.wq.spirit.transport) return false;
  const wq = T.wq;
  const handed = [];
  wq.spirit.transport.events = function (h) { handed.push(h); return function () { handed.push('off'); }; };
  const mine = { onUpdate: function () {} };
  const offLink = wq.spirit.eventStream.subscribe(mine);
  offLink();
  delete wq.spirit.transport;
  return (handed[0] === mine && handed[1] === 'off' && wq.fetched.length === T.linkBefore) || false;
}, test.limit.quick);
test.run('on a page the one instance is window.spirit, and nothing else is made', 0.2, function () {
  if (!T.wq) return false;
  const wq = T.wq;
  return (wq.spirit === wq.window.spirit && !('call' in wq.spirit)) || false;
}, test.limit.quick);

test.run('isLoopback() answers true on 127.0.0.1, localhost and [::1], false on any other host, and false in node', 0.2, function () {
  const at = function (host) {
    const w2 = { location: { hostname: host }, TextDecoder: TextDecoder, console: console, Promise: Promise, URL: URL };
    w2.window = w2;
    vm.runInContext(SOURCE, vm.createContext(w2), { filename: 'spirit.js' });
    return w2.spirit.isLoopback();
  };
  const hosts = { '127.0.0.1': true, 'localhost': true, '[::1]': true, 'bert.spirit.example': false, '10.0.0.5': false };
  const wrongHosts = Object.keys(hosts).filter(function (h) { return at(h) !== hosts[h]; });
  return (!wrongHosts.length && s.isLoopback() === false) || false;
}, test.limit.quick);

const CM_SHEETS = ['spirit/element/codeMirror/lib/codemirror.css', 'spirit/element/codeMirror/theme/material-darker.css', 'spirit/element/codeMirror/addon/dialog/dialog.css'];
const CM_FILES = ['spirit/element/codeMirror/lib/codemirror.js', 'spirit/element/codeMirror/mode/javascript/javascript.js',
  'spirit/element/codeMirror/mode/css/css.js', 'spirit/element/codeMirror/mode/xml/xml.js', 'spirit/element/codeMirror/mode/markdown/markdown.js',
  'spirit/element/codeMirror/mode/htmlmixed/htmlmixed.js', 'spirit/element/codeMirror/addon/dialog/dialog.js',
  'spirit/element/codeMirror/addon/search/searchcursor.js', 'spirit/element/codeMirror/addon/search/search.js',
  'spirit/element/codeMirror/addon/search/jump-to-line.js'];
const faceScripts = function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8');
  return (faceHtml.replace(/<!--[\s\S]*?-->/g, '').match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || []).map(function (s) { const m = /^<script src="\/([^"]+)"><\/script>$/.exec(s); return m ? m[1] : s; });
};
test.run('face.html says it is a face (data-spirit="face"), and its first script tag loads /spirit/script.js', 0.2, function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8');
  return (/<html[^>]*data-spirit="face"/.test(faceHtml) && faceScripts()[0] === 'spirit/script.js') || false;
}, test.limit.quick);
test.run('face.html loads codeMirror\'s library, its modes and its add-ons, each by a script tag of its own', 0.2, function () {
  const s = faceScripts();
  return CM_FILES.every(function (f) { return s.indexOf(f) !== -1; }) || false;
}, test.limit.quick);
test.run('face.html loads codeMirror\'s library before its modes and add-ons', 0.2, function () {
  const s = faceScripts();
  const lib = s.indexOf(CM_FILES[0]);
  return (lib !== -1 && CM_FILES.slice(1).every(function (f) { return s.indexOf(f) > lib; })) || false;
}, test.limit.quick);
const MD_FOLDER = 'spirit/element/markdownIt/';
test.run('face.html loads markdown-it by a script tag of its own, a file of spirit/element/markdownIt/ that exists', 0.2, function () {
  const mine = faceScripts().filter(function (f) { return f.indexOf(MD_FOLDER) === 0; });
  return (mine.length === 1 && fs.existsSync(path.join(RUN, mine[0])) && fs.existsSync(path.join(RUN, MD_FOLDER, 'LICENSE'))) || false;
}, test.limit.quick);
test.run('face.html links the viewer\'s sheet, spirit/element/mdViewer/mdViewer.css, and it is there', 0.2, function () {
  const faceHtml = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return (/<link[^>]*href="\/spirit\/element\/mdViewer\/mdViewer\.css"/.test(faceHtml) && fs.existsSync(path.join(RUN, 'spirit', 'element', 'mdViewer', 'mdViewer.css'))) || false;
}, test.limit.quick);
test.run('face.html loads no other script than spirit/script.js, codeMirror\'s files and markdown-it\'s', 0.2, function () {
  const s = faceScripts();
  return (s.length > 0 && s.every(function (f) { return f === 'spirit/script.js' || CM_FILES.indexOf(f) !== -1 || f.indexOf(MD_FOLDER) === 0; })) || false;
}, test.limit.quick);
test.run('the node serves face.html byte for byte as it is on disk', 0.2, async function () {
  const served = await new Promise(function (resolve) {
    const chunks = [];
    const res = { writeHead: function () {}, setHeader: function () {}, end: function (b) { if (b) chunks.push(Buffer.from(b)); resolve(Buffer.concat(chunks)); } };
    try { require(path.join(RUN, 'spirit', 'server', 'script.js')).sendFile(res, path.join(RUN, 'spirit', 'shell', 'face.html')); } catch (e) { resolve(Buffer.alloc(0)); }
  });
  return served.equals(fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'))) || false;
}, test.limit.quick);
test.run('no server pastes spirit.js into a page, and inlineSpirit is gone from the one server and the relay\'s own code', 0.2, function () {
  const serverSrc = ['spirit/server/script.js', 'spirit/relay/server/script.js', 'spirit/relay/processor/script.js'].map(function (f) { return fs.readFileSync(path.join(RUN, f), 'utf8'); }).join('\n');
  return !/inlineSpirit/.test(serverSrc) || false;
}, test.limit.quick);
test.run('on the home node\'s page spirit.js gets spirit/shell/boot/script.js alone and runs it, spirit.faceBooted answering; the seal waits for a face', 0.2, async function () {
  const injected = T.injected = [];
  const faceWindow = T.faceWindow = {
    fetch: function (url) {
      const file = path.join(RUN, String(url).replace(/^\/+/, ''));
      const there = fs.existsSync(file);
      return Promise.resolve({ status: there ? 200 : 404, headers: { get: function () { return ''; } }, arrayBuffer: function () { return Promise.resolve(there ? new Uint8Array(fs.readFileSync(file)).buffer : new ArrayBuffer(0)); } });
    },
    TextDecoder: TextDecoder, console: console, Promise: Promise, URL: URL, setTimeout: setTimeout,
    location: { hostname: '127.0.0.1' },
    document: {
      readyState: 'complete',
      querySelector: function () { return null; },
      documentElement: { getAttribute: function (n) { return n === 'data-spirit' ? 'face' : null; } },
      createElement: function () { return { textContent: '' }; },
      body: { appendChild: function (el) { injected.push(el.textContent); } },
      addEventListener: function () {},
    },
  };
  faceWindow.window = faceWindow;
  vm.runInContext(SOURCE, vm.createContext(faceWindow), { filename: 'spirit.js' });
  let booted = null;
  try { await faceWindow.spirit.faceBooted; booted = true; } catch (e) { booted = false; }
  const readRun = function (p) { try { return fs.readFileSync(path.join(RUN, p), 'utf8'); } catch (e) { return null; } };
  const seal = readRun('spirit/shell/seal/script.js');
  const shellSrc = readRun('spirit/shell/boot/script.js');
  return (booted === true && !!shellSrc && !!seal && injected.length === 1 && injected[0].indexOf(shellSrc) === 0 && injected[0].indexOf(seal) === -1 && SOURCE.indexOf("requireScript('spirit/shell/seal/script.js')") !== -1) || false;
}, test.limit.quick);

test.run('in node, a component by its run-root path answers its module.exports', 0.2, async function () {
  const inNode = await s.requireScript(COMPONENT);
  return inNode === require(path.join(RUN, COMPONENT)) || false;
}, test.limit.quick);
test.run('in node, a component that is not there refuses', 0.2, async function () {
  const missing = await refusedWith(s.requireScript('spirit/noSuchComponent.js'));
  return (!!missing && missing !== 'answered') || false;
}, test.limit.quick);
test.run('on a page, spirit/type/string/label/script.js required stands at spirit.type.string.label, the real one, and the require answers it', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const onPage = await wq.spirit.requireScript(PAGE_COMPONENT);
  const placed = placeOf(wq.spirit, PAGE_COMPONENT);
  return (!!placed && typeof placed.isValid === 'function' && onPage === placed && !wq.scriptError) || false;
}, test.limit.quick);
test.run('in node, the object the loader hands out carries _spiritPath, its run path spirit/relayUrl/script.js', 0.2, async function () {
  const got = await s.requireScript(COMPONENT);
  return (!!got && got._spiritPath === COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, the object the loader hands out carries _spiritPath, its run path spirit/type/string/label/script.js', 0.2, async function () {
  if (!T.wq) return false;
  const got = await T.wq.spirit.requireScript(PAGE_COMPONENT);
  return (!!got && got._spiritPath === PAGE_COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, spirit/client/script.js required stands at spirit.client, the real one, and the require answers it', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  let onPage = null;
  try { onPage = await wq.spirit.requireScript('spirit/client/script.js'); } catch (e) { onPage = null; }
  const placed = wq.spirit.client;
  return (!!placed && typeof placed.makeStore === 'function' && typeof placed.viewAt === 'function' && onPage === placed) || false;
}, test.limit.quick);
test.run('on a page, a stylesheet required is put on the page as a style', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const sheet = await wq.spirit.requireScript('spirit/element/codeMirror/lib/codemirror.css');
  return (!!sheet && wq.styles.length === 1 && /\.CodeMirror/.test(wq.styles[0])) || false;
}, test.limit.quick);
test.run('on a page, a component that is not there refuses not-found', 0.2, async function () {
  if (!T.wq) return false;
  return (await refusedWith(T.wq.spirit.requireScript('spirit/noSuchComponent.js'))) === 'not-found' || false;
}, test.limit.quick);
test.run('on a page, spirit.requireScript refuses bad-request, fetching nothing, a path that is relative, has a leading slash or does not start with spirit/', 0.2, async function () {
  const w = page(LOADS);
  const before = w.fetched.length;
  const codes = [];
  for (const p of ['./' + LEAF, 'spirit/zzLoads/plain/../plain/deep/leaf/script.js', '../spirit/zzLoads/script.js', '/' + LEAF, 'zzLoads/plain/deep/leaf/script.js', '']) codes.push(await refusedWith(w.spirit.requireScript(p)));
  return (codes.every(function (c) { return c === 'bad-request'; }) && w.fetched.length === before) || false;
}, test.limit.quick);
test.run('on a page, a script asked again once it is in place is answered at once: the script itself, no pending answer, nothing fetched again', 0.4, async function () {
  const w = page(LOADS);
  const first = await w.spirit.requireScript(LEAF);
  const fetched = w.fetched.length;
  const again = w.spirit.requireScript(LEAF);
  return (!!first && again === first && typeof again.then !== 'function' && w.fetched.length === fetched) || false;
}, test.limit.quick);
test.run('on a page, a failed load answers its Error, "<path> could not be loaded: ", and asked again answers that same Error at once, fetching nothing', 0.4, async function () {
  const w = page(LOADS);
  const gone = 'spirit/zzLoads/gone/script.js';
  const first = await w.spirit.requireScript(gone);
  const fetched = w.fetched.length;
  const again = w.spirit.requireScript(gone);
  return (Object.prototype.toString.call(first) === '[object Error]' && first.message.indexOf(gone + ' could not be loaded: ') === 0 && again === first && w.fetched.length === fetched) || false;
}, test.limit.quick);
test.run('in node, a failed load answers its Error at once, "<path> could not be loaded: ", the same Error each time it is asked, never a promise', 0.4, function () {
  const gone = 'spirit/zzNoSuchLoad/script.js';
  const first = s.requireScript(gone);
  const again = s.requireScript(gone);
  return (first instanceof Error && first.message.indexOf(gone + ' could not be loaded: ') === 0 && again === first && typeof first.then !== 'function') || false;
}, test.limit.quick);
test.run('on a page, an interface answers its member on window.spirit', 0.2, async function () {
  if (!T.wq) return false;
  const pf = await T.wq.spirit.requireScript('spirit/zzdemo/script.js');
  return pf === T.wq.spirit.zzdemo || false;
}, test.limit.quick);
test.run('on a page, a require with a key answers the peer\'s branch through the home node\'s spirit.peer.post, not its own node\'s', 0.2, async function () {
  if (!T.wq) return false;
  const wq = T.wq;
  const pp = await wq.spirit.requireScript('spirit/zzdemo/script.js', 'peerKey2');
  const ppa = await pp.hello({ name: 'x' });
  return (wq.fetched.some(function (f) { return f.url === '/spirit' && JSON.parse(f.body).call === 'spirit.peer.post'; }) && ppa.said === 'hello page peer' && pp !== wq.spirit.zzdemo) || false;
}, test.limit.quick);
test.run('on a page, a card ask\'s spirit.peerPost with how.answer resolves ok and the node\'s check of the card, off its delivered event', 0.2, async function () {
  if (!T.wq) return false;
  const got = await Promise.race([T.wq.spirit.peerPost('peerKey3', '', { card: true }, { answer: true }), new Promise(function (r) { setTimeout(function () { r(null); }, 3000); })]);
  return (!!got && got.ok === true && !!got.card && got.card.ok === true && got.card.name === 'zed' && got.card.description === 'hi') || false;
}, test.limit.slow, { why: 'it waits up to 3 s for the page to follow the post to its end' });

test.run('on a page, spirit/type/string/label/script.js required three times, two at once, is fetched once, and every caller gets the same answer', 0.2, async function () {
  const fetchesOf = function (w, p) { return w.fetched.filter(function (f) { return String(f.url).replace(/^\/+/, '') === p; }).length; };
  const dq = page();
  const twice = await Promise.all([dq.spirit.requireScript(PAGE_COMPONENT), dq.spirit.requireScript(PAGE_COMPONENT)]);
  const third = await dq.spirit.requireScript(PAGE_COMPONENT);
  return (fetchesOf(dq, PAGE_COMPONENT) === 1 && twice[0] === twice[1] && twice[1] === third && !!twice[0]) || false;
}, test.limit.quick);
test.run('on a face, requiring spirit/shell/boot/script.js after the boot loaded it runs nothing again, and answers', 0.2, async function () {
  if (!T.faceWindow) return false;
  let bootAgain = null;
  const beforeBoot = T.injected.length;
  try { bootAgain = await T.faceWindow.spirit.requireScript('spirit/shell/boot/script.js'); } catch (e) { bootAgain = e; }
  const refusedAgain = !bootAgain || bootAgain instanceof Error || (typeof bootAgain === 'object' && (bootAgain.code || bootAgain.ok === false));
  return (T.injected.length === beforeBoot && !refusedAgain) || false;
}, test.limit.quick);

function placeOf(sp, p) { const keys = String(p).replace(/\.js$/, '').split('/'); if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop(); return keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, sp); }
const real = require(path.join(RUN, COMPONENT));
test.run('on the node, spirit.requireScript of spirit/relayUrl/script.js answers its module.exports at once, not a promise', 0.2, function () {
  const atOnce = s.requireScript(COMPONENT);
  return atOnce === real || false;
}, test.limit.quick);
test.run('on the node, spirit/relayUrl/script.js asked again answers the same module at once', 0.2, function () {
  return s.requireScript(COMPONENT) === real || false;
}, test.limit.quick);
test.run('on the node, spirit/relayUrl/script.js stands at spirit.relayUrl', 0.2, function () {
  return placeOf(s, COMPONENT) === real || false;
}, test.limit.quick);
test.run('on the node, spirit/app/manager/script.js stands at spirit.app.manager', 0.2, function () {
  const manager = s.requireScript('spirit/app/manager/script.js');
  return (!!manager && !!s.app && s.app.manager === manager) || false;
}, test.limit.quick);
test.run('on the node, a suite is loaded but never placed: this suite, started by --run, stands nowhere on the spirit object', 0.2, function () {
  return spirit.test !== module.exports && s.requireScript('spirit/test/script.js') === module.exports;
}, test.limit.quick);
test.run('on the node, the first ask of a branch interface not yet bound is a promise, since it is bound by asking a node', 0.2, function () {
  const iface = s.requireScript('spirit/job/script.js');
  return !!iface && typeof iface.then === 'function';
}, test.limit.quick);
test.run('on the node, a script that is not there answers its error at once, never a promise', 0.2, function () {
  const got = s.requireScript('spirit/noSuchScriptHere/script.js');
  return Object.prototype.toString.call(got) === '[object Error]' && typeof got.then !== 'function';
}, test.limit.quick);
test.run('on a page, once spirit/type/string/label/script.js is required it stands at spirit.type.string.label', 0.2, async function () {
  const rq = T.rq = page();
  await rq.spirit.requireScript(PAGE_COMPONENT);
  return !!placeOf(rq.spirit, PAGE_COMPONENT) || false;
}, test.limit.quick);
test.run('on a page, a script never required has no place on the spirit object', 0.2, function () {
  if (!T.rq) return false;
  const rq = T.rq;
  return (!!placeOf(rq.spirit, PAGE_COMPONENT) && !placeOf(rq.spirit, 'spirit/noSuchComponent.js')) || false;
}, test.limit.quick);

function isCache(d) { return !!d && typeof d.getPath === 'function' && typeof d.setPath === 'function' && typeof d.addTranslator === 'function'; }
test.run('on a page, once spirit.js has started, spirit.client is the cache, with nothing else loading it', 0.2, async function () {
  const cq = T.cq = page();
  try { await cq.spirit.startPage(); } catch (e) {  }
  return isCache(cq.spirit.client) || false;
}, test.limit.quick);
test.run('in node, a required script stands on the spirit object at its path, and not under spirit.required.spirit', 0.2, async function () {
  const got = await s.requireScript('spirit/listLimiter/script.js');
  const under = s.required && s.required.spirit && s.required.spirit.listLimiter;
  return (!!got && s.listLimiter === got && !under) || false;
}, test.limit.quick);
test.run('on a page, the store it loads at start stands on the spirit object at its path, and not under spirit.required.spirit', 0.2, function () {
  const sp = T.cq && T.cq.spirit;
  const under = sp && sp.required && sp.required.spirit && sp.required.spirit.client;
  return (!!sp && isCache(sp.client) && !under) || false;
}, test.limit.quick);
test.run('in node, the fs branch the require hands back has its reads at its client: file, files, ready and watch', 0.2, async function () {
  const fsb = await s.requireScript('spirit/fs/script.js');
  const c = fsb && fsb.client;
  return (!!c && c === s.fs.client && ['file', 'files', 'ready', 'watch'].every(function (k) { return typeof c[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('in node, the spirit object has no dataStore', 0.2, function () {
  return !('dataStore' in s) || false;
}, test.limit.quick);
test.run('on a page, once spirit.js has started, the spirit object has no dataStore', 0.2, function () {
  return (!!T.cq && !('dataStore' in T.cq.spirit)) || false;
}, test.limit.quick);
test.run('in node, once spirit/script.js is loaded, spirit.IS_RELAY is false', 0.2, function () {
  const inProcess = spawnSync(process.execPath, ['-e', "const s = require(process.argv[1]); process.stdout.write(String(s.IS_RELAY === false));", path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8', timeout: 20000 });
  return (inProcess.stdout === 'true' && s.IS_RELAY === false) || false;
}, test.limit.quick);
test.run('on a page, once spirit.js has started, spirit.IS_RELAY is false', 0.2, function () {
  return (!!T.cq && T.cq.spirit.IS_RELAY === false) || false;
}, test.limit.quick);
test.run('on a page spirit.js loads no data script with the cache, and so no spirit/element/search/file/data.js', 0.2, function () {
  if (!T.cq) return false;
  const cq = T.cq;
  return !/data\.js/.test(JSON.stringify(cq.fetched).replace(/data\.js/g, '')) || false;
}, test.limit.quick);
test.run('on a page spirit.js loads the cache and no element, and so no files row element with it', 0.2, function () {
  if (!T.cq) return false;
  const preloaded = T.cq.fetched.map(function (f) { return String(f.url) + ' ' + String(f.body || ''); }).filter(function (u) { return !/data\.js/.test(u) && /shell\//.test(u); });
  return !preloaded.length || false;
}, test.limit.quick);
test.run('in a process, requiring spirit.js gives spirit.client, the cache', 0.2, function () {
  const inProcess = spawnSync(process.execPath, ['-e', "const s = require(process.argv[1]); const d = s.client; process.stdout.write(String(!!d && typeof d.getPath === 'function' && typeof d.setPath === 'function' && typeof d.addTranslator === 'function'));", path.join(RUN, 'spirit', 'script.js')], { encoding: 'utf8', timeout: 20000 });
  return inProcess.stdout === 'true' || false;
}, test.limit.quick);


const H = require(path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js'));
const L = {};
function calls() {
  return L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && m.params.request.postData; })
    .map(function (m) { try { return JSON.parse(m.params.request.postData); } catch (e) { return null; } }).filter(Boolean);
}
const { planter } = require(path.join(RUN, 'spirit', 'testicle', 'planter', 'script.js'));
const PV = {};
async function provided() {
  if (!PV.node) {
    PV.node = await H.providedNode();
    PV.plant = PV.node.run ? planter(PV.node.run, test) : null;
  }
  return PV.node;
}
function nodeCall(call, args) {
  return fetch(PV.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
}
test.run('the provided node, an old-shape folder planted in its tree and desk switched off, has a headless page on it', 0.2, async function () {
  L.node = await provided();
  if (!L.node.up || !PV.plant) return false;
  PV.plant.plant('spirit/zzoldshape/api.js', "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zzoldshape/data.js'); else window.spirit.requireScript('spirit/zzoldshape/data.js');\nmodule.exports = { verbs: { zzping: {} } };\n");
  PV.plant.plant('spirit/zzoldshape/data.js', "'use strict';\nif (typeof module !== 'undefined' && module) module.exports = {};\n");
  const off = await nodeCall('spirit.app.active', { key: 'spirit.app.desk', active: false });
  L.page = await H.providedPage();
  if (off.status !== 200 || !L.page || L.page.error) { L.page = null; return false; }
  return true;
}, test.limit.slow, { why: 'it plants into the provided node and opens a page in the provided Chrome' });
const SPIRIT_VERB_NAMES = ['card', 'debug', 'set.name', 'set.description', 'rotate.cipher', 'publish', 'subscribe'];
const requestFile = function (name) { try { return JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', name + '.json'), 'utf8')).request; } catch (e) { return undefined; } };
test.run('spirit/script.js puts out the spirit branch\'s seven verbs, card, debug, setName, setDescription, rotateCipher, publish and subscribe, each argument said as its verb file says it', 0.2, function () {
  const v = s.verbs;
  if (!v || typeof v !== 'object') return false;
  return JSON.stringify(Object.keys(v).filter(function (k) { return k !== 'branch' && k !== 'verb'; }).sort()) === JSON.stringify(SPIRIT_VERB_NAMES.slice().sort()) &&
    SPIRIT_VERB_NAMES.every(function (k) { const f = requestFile(k); return f !== undefined && JSON.stringify(v[k] || null) === JSON.stringify(f); }) || false;
}, test.limit.quick);
const VERB_SHAPE = require(path.join(RUN, 'spirit', 'testicle', 'verbRequest', 'script.js'));
function shapeOf(side) { return VERB_SHAPE.shapeOf(side); }
function shaped(j) { return VERB_SHAPE.shaped(j); }
function verbFile(name) { try { return shaped(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', name + '.json'), 'utf8'))); } catch (e) { return null; } }
test.run('spirit/script.js puts out spirit.branch with no argument, and spirit.verb taking branch and which', 0.2, function () {
  const v = s.verbs || {};
  return (!!v.branch && Object.keys(shapeOf(v.branch)).length === 0 && !!v.verb && JSON.stringify(Object.keys(shapeOf(v.verb)).sort()) === JSON.stringify(['branch', 'which'])) || false;
}, test.limit.quick);
test.run('spirit/branch.json holds an empty request and a reply naming branches', 0.2, function () {
  const j = verbFile('branch');
  return (!!j && !!j.request && Object.keys(j.request).length === 0 && !!j.reply && Object.keys(j.reply).indexOf('branches') !== -1) || false;
}, test.limit.quick);
test.run('spirit/verb.json holds a request naming branch and which, and a reply naming verbs', 0.2, function () {
  const j = verbFile('verb');
  return (!!j && !!j.request && JSON.stringify(Object.keys(j.request).sort()) === JSON.stringify(['branch', 'which']) && !!j.reply && Object.keys(j.reply).indexOf('verbs') !== -1) || false;
}, test.limit.quick);
async function door(call, args) {
  if (!L.node || !L.node.up) return null;
  const ac = new AbortController();
  try {
    const r = await fetch(L.node.base + '/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }), signal: ac.signal });
    const type = String(r.headers.get('content-type') || '');
    if (/event-stream/.test(type)) { ac.abort(); return { status: r.status, stream: true }; }
    let body = null; try { body = await r.json(); } catch (e) { body = null; }
    return { status: r.status, body: body };
  } catch (e) { return { status: 0, error: String(e && e.message || e) }; }
}
test.run('on the node, spirit.card answers the node\'s card, and node.card is refused', 0.2, async function () {
  const yes = await door('spirit.card', {});
  const no = await door('node.card', {});
  return (!!yes && yes.status === 200 && !!yes.body && typeof yes.body.publicKey === 'string' && !!no && no.status !== 200) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP twice' });
test.run('on the node, spirit.subscribe opens the stream, and event.subscribe is refused', 0.2, async function () {
  const yes = await door('spirit.subscribe', {});
  const no = await door('event.subscribe', {});
  return (!!yes && yes.status === 200 && yes.stream === true && !!no && no.status !== 200 && !no.stream) || false;
}, test.limit.slow, { why: 'it opens the node stream over HTTP twice' });
const LONG = 'zzlongbranchnamefordoor';
const LONGID = 'spirit.app.' + LONG;
const D = { node: null };
test.run('spirit.branch and spirit.verb declare their branch as a path, not a word', 0.2, function () {
  const b = verbFile('branch') || {};
  const v = verbFile('verb') || {};
  return (JSON.stringify(b.reply.branches) === '["spirit/type/string/path/script.js"]' && v.request.branch === 'spirit/type/string/path/script.js') || false;
}, test.limit.quick);
test.run('the provided node takes an app named over 32 bytes, planted in its tree and switched on', 0.2, async function () {
  D.node = await provided();
  if (!D.node.up || !PV.plant) return false;
  const dir = 'spirit/app/' + LONG + '/';
  PV.plant.plant(dir + 'manifest.json', JSON.stringify({ icon: '🎲', label: 'Long', intrinsic: false }));
  PV.plant.plant(dir + 'script.js', "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  PV.plant.plant(dir + 'run.json', JSON.stringify({ description: 'Does nothing.', request: {}, reply: {} }));
  PV.plant.plant(dir + 'client/script.js', "'use strict';\nmodule.exports = {};\n");
  PV.plant.plant(dir + 'cgi/script.js', "'use strict';\nrequire('../../../script.js');\nspirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: {}, handler: function () { return {}; } } }, {});\n");
  PV.plant.plant('spirit/state/app/' + LONG + '/node.json', JSON.stringify({ active: true }));
  const found = await H.until(function () { return nodeCall('spirit.app.search', { q: '' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === LONGID; }); }); }, 30000);
  const on = found ? await nodeCall('spirit.app.active', { key: LONGID, active: true }) : { status: 0 };
  const listed = on.status === 200 && await H.until(function () { return nodeCall('spirit.branch', {}).then(function (r) { return !!r.body && Array.isArray(r.body.branches) && r.body.branches.indexOf(LONGID) !== -1; }); }, 30000);
  return (listed && LONG.length + 'spirit.app.'.length > 32) || false;
}, test.limit.slow, { why: 'it plants an app into the provided node and waits for the node to list it' });
const doorOf = async function (call, args) {
  if (!D.node || !D.node.up) return null;
  try {
    const r = await fetch(D.node.base + '/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: await r.json().catch(function () { return null; }) };
  } catch (e) { return null; }
};
test.run('on the node, spirit.branch answers with the app of the long name among the branches, and no bad-reply', 0.2, async function () {
  const r = await doorOf('spirit.branch', {});
  return (!!r && r.status === 200 && !!r.body && Array.isArray(r.body.branches) && r.body.branches.indexOf(LONGID) !== -1) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP' });
test.run('on the node, spirit.verb answers the verbs of the app of the long name', 0.2, async function () {
  const r = await doorOf('spirit.verb', { branch: LONGID, which: '' });
  return (!!r && r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.indexOf('run') !== -1) || false;
}, test.limit.slow, { why: 'it calls the node over HTTP' });
test.run('spirit/node/ and spirit/event/ are gone, and each of the seven verbs has its spirit/<verb>.json', 0.2, function () {
  const RUNP = spirit.runRoot;
  const gone = !fs.existsSync(path.join(RUNP, 'spirit', 'node')) && !fs.existsSync(path.join(RUNP, 'spirit', 'event'));
  return (gone && SPIRIT_VERB_NAMES.every(function (k) { return fs.existsSync(path.join(RUNP, 'spirit', k + '.json')); })) || false;
}, test.limit.quick);
test.run('spirit/eventEngine/script.js is the stream\'s engine: it puts out createEvents', 0.2, async function () {
  let e = null; try { e = await s.requireScript('spirit/eventEngine/script.js'); } catch (x) { e = null; }
  return (!!e && typeof e.createEvents === 'function') || false;
}, test.limit.quick);
test.run('the page called verbs as it loaded', 0.2, async function () {
  if (!L.page) return false;
  const isAsk = function (c) { return c.call === 'api' || c.call === 'spirit.verb' || c.call === 'spirit.branch'; };
  await L.page.send('Page.setLifecycleEventsEnabled', { enabled: true });
  const mark = L.page.heard.length;
  await L.page.send('Page.navigate', { url: L.node.base + '/' });
  await H.until(function () {
    const idle = L.page.heard.slice(mark).some(function (m) { return m.method === 'Page.lifecycleEvent' && m.params.name === 'networkAlmostIdle'; });
    return Promise.resolve(idle && calls().some(function (c) { return !isAsk(c); }));
  }, 30000);
  L.atLoad = calls();
  L.verbCalls = L.atLoad.filter(function (c) { return !isAsk(c); });
  L.asked = L.atLoad.filter(function (c) { return isAsk(c) && c.args && c.args.branch; }).map(function (c) { return String(c.args.branch); });
  return L.verbCalls.length > 0 || false;
}, test.limit.slow, { why: 'it opens the home page and waits until its network is idle' });
test.run('on a real page, the page never asks for every branch, spirit.branch or an ask with no branch', 0.2, function () {
  if (!L.atLoad) return false;
  const whole = L.atLoad.filter(function (c) { return (c.call === 'api' || c.call === 'spirit.branch' || c.call === 'spirit.verb') && !(c.args && c.args.branch); });
  return !whole.length || false;
}, test.limit.quick);
test.run('on a real page, no branch\'s api is asked that the page neither calls nor reads the data of', 0.2, function () {
  if (!L.atLoad) return false;
  const fetched = L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && m.params.request.method === 'GET'; })
    .map(function (m) { return m.params.request.url.replace(L.node.base, '').replace(/^\//, '').replace(/[?#].*$/, ''); });
  const readData = function (f) { return fetched.indexOf(String(f).split('.').join('/') + '/client/script.js') !== -1; };
  const calledOn = function (f) { return L.verbCalls.some(function (c) { return String(c.call).indexOf(f + '.') === 0; }); };
  const unused = Array.from(new Set(L.asked)).filter(function (f) { return !calledOn(f) && !readData(f); });
  return !unused.length || false;
}, test.limit.quick);
test.run('the page fetched more than two scripts as it loaded', 0.2, function () {
  if (!L.atLoad) return false;
  L.gets = L.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && m.params.request.method === 'GET'; }).map(function (m) {
    const frames = (m.params.initiator && m.params.initiator.stack && m.params.initiator.stack.callFrames) || [];
    return { file: m.params.request.url.replace(L.node.base, '').replace(/^\//, '').replace(/[?#].*$/, ''), by: frames.length ? frames[0].url.replace(L.node.base, '').replace(/^\//, '') : '' };
  });
  L.scripts = L.gets.filter(function (g) { return /\.js$/.test(g.file); });
  return L.scripts.length > 2 || false;
}, test.limit.quick);
test.run('on a real page, no file is fetched twice as the page loads', 0.2, function () {
  if (!L.gets) return false;
  const counted = {};
  L.gets.forEach(function (g) { counted[g.file] = (counted[g.file] || 0) + 1; });
  const again = Object.keys(counted).filter(function (f) { return counted[f] > 1; });
  return !again.length || false;
}, test.limit.quick);
test.run('on a real page, every script is loaded by spirit.requireScript when something requires it, and none from a list up front', 0.2, function () {
  if (!L.scripts) return false;
  const listed = L.scripts.filter(function (g) { return g.file !== 'spirit/script.js' && g.file !== 'spirit/shell/boot/script.js' && CM_FILES.indexOf(g.file) === -1 && g.file.indexOf(MD_FOLDER) !== 0 && g.by !== 'spirit/script.js'; });
  return !listed.length || false;
}, test.limit.quick);
test.run('on a real page, no detail is open, and none of an app detail\'s files is fetched', 0.2, function () {
  if (!L.gets) return false;
  const detail = L.gets.filter(function (g) { return /^spirit\/element\/search\/app\/detail\/script\.js$|^spirit\/element\/appInstaller\/script\.js$|^spirit\/element\/search\/app\/(serverDEBUG|changeAppIcon|changeAppLabel|rowFormSetShell)\.js$/.test(g.file); });
  return !detail.length || false;
}, test.limit.quick);
test.run('on a real page, no branch\'s api is asked twice', 0.2, function () {
  if (!L.atLoad) return false;
  const twice = Array.from(new Set(L.asked)).filter(function (f) { return L.asked.filter(function (x) { return x === f; }).length > 1; });
  return !twice.length || false;
}, test.limit.quick);
test.run('a planted folder of the old branch shape, api.js and data.js and no script.js, is no branch: the node names it in no list and answers no verb for it', 0.2, async function () {
  if (!L.atLoad) return false;
  const list = await door('spirit.branch', {});
  const a = await door('spirit.verb', { branch: 'spirit.zzoldshape', which: '' });
  const names = list && list.body && list.body.branches;
  return (!!list && list.status === 200 && Array.isArray(names) && names.length > 0 && names.indexOf('spirit.zzoldshape') === -1 && names.indexOf('zzoldshape') === -1
    && !!a && a.status === 200 && !!a.body && Array.isArray(a.body.verbs) && a.body.verbs.length === 0) || false;
}, test.limit.quick);

test.run('desk, off at load, is switched on from the page with app.active', 0.2, async function () {
  if (!L.atLoad) return false;
  L.on = await L.page.evaluate("window.spirit.readyPromise.then(function (s) { return Promise.resolve(s.requireScript('spirit/app/script.js')).then(function (app) { return app.activeApp({ key: 'spirit.app.desk', active: true }); }); }).then(function (r) { return !!r && typeof r === 'object' && !('ok' in r); }, function () { return false; })");
  return L.on === true || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('the desk server answers the page once switched on', 0.2, async function () {
  let up = '';
  if (L.on === true) {
    await H.until(async function () {
      up = await L.page.evaluate("fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.desk.items.search', args: { text: '', currentGoalOnly: false, goalsOnly: false, includeClosed: false } }) }).then(function (r) { return String(r.status); })");
      return up === '200';
    }, 40000);
  }
  L.up = up;
  return up === '200' || false;
}, test.limit.long, { why: 'it switches desk on and waits for its server' });
test.run('on a real page, the Desk element opens on the page that loaded before desk was on', 0.2, async function () {
  if (L.up !== '200') return false;
  const mark = L.page.heard.length;
  const drawn = await L.page.evaluate("(function () { var d = document.createElement('div'); document.body.appendChild(d);" +
    " return Promise.resolve(window.spirit.requireScript('spirit/app/desk/element/script.js')).then(function (el) { el.create(d, {});" +
    " return new Promise(function (r) { var t0 = Date.now(); (function look() { var n = d.querySelectorAll('*').length; if ((n > 0 && d.innerText.trim()) || Date.now() - t0 > 8000) r(JSON.stringify({ text: d.innerText, nodes: n })); else setTimeout(look, 50); })(); }); }," +
    " function () { return JSON.stringify({ refused: true }); }); })()");
  let got = {};
  try { got = JSON.parse(drawn); } catch (e) { got = { refused: String(drawn) !== '' }; }
  L.got = got;
  const deskAsk = function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && /"call":"spirit\.app\.desk\.items\.search"/.test(m.params.request.postData || ''); };
  await H.until(function () { return Promise.resolve(L.page.heard.slice(mark).some(deskAsk)); }, 8000);
  L.deskAsked = L.page.heard.slice(mark).filter(function (m) { return m.method === 'Network.requestWillBeSent' && /\/spirit$/.test(m.params.request.url) && /"call":"spirit\.app\.desk\.items\.search"/.test(m.params.request.postData || ''); });
  return (!got.refused && got.nodes > 0) || false;
}, test.limit.long, { why: 'it draws the Desk element and waits up to 8 s for it to draw' });
test.run('on a real page, the Desk element asks desk itself with spirit.app.desk.items.search, and no reload', 0.2, function () {
  if (!L.got) return false;
  return L.deskAsked.length > 0 || false;
}, test.limit.quick);
test.run('on a real page, the Desk list draws and never says "the desk server did not answer"', 0.2, function () {
  if (!L.got) return false;
  return (!L.got.refused && !/did not answer/.test(String(L.got.text))) || false;
}, test.limit.quick);


function codeOf(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }
function read(rel) { const f = path.join(RUN, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; }
const C = {};
test.run('spirit.js asks FS.path nowhere', 0.2, function () {
  C.sj = codeOf(read('spirit/script.js'));
  return (C.sj.length > 1000 && !/\.FS\.path\s*\(|FS\.path\b/.test(C.sj)) || false;
}, test.limit.quick);

const RC = { before: 0 };
test.run('a face page opens, its stream handing a subscriber the node\'s snapshot', 0.2, async function () {
  if (!L.page || !L.node || !L.node.up) return false;
  await L.page.send('Page.navigate', { url: L.node.base + '/' });
  await H.until(function () { return L.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000);
  await L.page.evaluate('window.spirit.readyPromise.then(function () { window.zzHeard = 0; window.spirit.eventStream.subscribe({ onSnapshot: function () { window.zzHeard += 1; }, onUpdate: function () { window.zzHeard += 1; } }); return true; })');
  const ok = await H.until(function () { return L.page.evaluate('(window.zzHeard || 0) > 0'); }, 20000);
  RC.before = await L.page.evaluate('window.zzHeard || 0');
  return !!ok || false;
}, test.limit.slow, { why: 'it opens a face page and waits for its stream' });
test.run('after its node restarts on the same port, the page\'s stream comes back by itself: the node is heard again within 60 s', 0.8, async function () {
  if (!RC.before) return false;
  await L.node.restart();
  const back = await H.until(function () { return L.page.evaluate('(window.zzHeard || 0) > ' + RC.before); }, 60000);
  return !!back || false;
}, test.limit.slow, { why: 'it restarts the node and waits for the stream' });

const { execSync } = require('child_process');
const REPO = path.resolve(RUN, '../..');

const { scratchFaceRelay } = H;
const DOMAIN = 'localhost';
const NAME = 'login';
const MAIL = 'bert@example.org';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

async function homeCall(base, verb, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
  const text = await r.text();
  return { status: r.status, text: text, body: parsed(text) };
}
function atFace(relay, method, p, body, sid) {
  return new Promise(function (resolve) {
    const b = body === undefined ? '' : JSON.stringify(body);
    const host = NAME + '.' + DOMAIN + ':' + relay.port;
    const headers = { Host: host, Origin: 'http://' + host };
    if (b) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(b); }
    if (sid) headers.Cookie = 'spirit_face=' + sid;
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: method, headers: headers }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, type: String(r.headers['content-type'] || ''), text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(b || undefined);
  });
}
async function faceOf(N, R) {
  const added = await homeCall(N.base, 'spirit.contact.add', { url: R.base, label: 'scratch' });
  const key = String((added.body && added.body.relayKey) || R.relayKey || '');
  FL.relayKey = key;
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL });
  await until(function () { return R.mailed.length > 0; }, 5000);
  const code = R.mailed[0] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(R.mailed[0].text)) || [])[1];
  if (!code) return {};
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL, code: code });
  const star = await homeCall(N.base, 'spirit.contact.faceable', { key: R.relayKey, faceable: true });
  if (star.status !== 200) return {};
  let f = null;
  await until(function () { return homeCall(N.base, 'spirit.contact.face', { key: key, name: NAME }).then(function (r) { f = r; return r.status === 200; }); }, 20000);
  if (!f || f.status !== 200) return {};
  await until(function () { return atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.state', args: {} }).then(function (s) { return s.status === 200; }); }, 15000);
  const from = R.mailed.length;
  await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.login', args: { text: MAIL } });
  await until(function () { return R.mailed.length > from; }, 5000);
  const token = R.mailed[from] && String(R.mailed[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.login', args: { text: token } });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
const SEEN = '(function () { var f = Array.prototype.slice.call(document.querySelectorAll("input, textarea, select")).filter(function (e) { return e.offsetParent !== null && e.type !== "hidden"; }); ' +
  'var loaded = performance.getEntriesByType("resource").map(function (e) { return e.name.replace(/^https?:\\/\\/[^/]+/, ""); }); ' +
  'var L = window.spirit && window.spirit.faceLogin; ' +
  'return JSON.stringify({ fields: f.length, loaded: loaded, login: !!L && ["state", "login", "logout"].every(function (k) { return typeof L[k] === "function"; }), shell: /\\bContacts\\b/.test(document.body.innerText) }); }())';

const until = H.until;
const sleep = H.sleep;
const FL = {};
test.run('a real node has a real face on a starred relay, logged in', 0.2, async function () {
  if (L.page && L.page.kid) L.page.kid.kill();
  FL.N = await provided();
  FL.R = await scratchFaceRelay({ members: [], faceDomain: DOMAIN });
  if (!FL.N.up || !FL.R.up) return false;
  const F = FL.F = await faceOf(FL.N, FL.R);
  return !!F.sid || false;
}, test.limit.long, { why: 'it starts a scratch relay and faces the provided node on it' });
function faceUp() { return !!FL.F && !!FL.F.sid; }
test.run('the relay serves the face its page', 0.2, async function () {
  if (!faceUp()) return false;
  const pageGot = await atFace(FL.R, 'GET', '/');
  return (pageGot.status === 200 && /text\/html/.test(pageGot.type)) || false;
}, test.limit.quick);
async function relayServes(p) {
  if (!faceUp()) return false;
  const g = await atFace(FL.R, 'GET', p);
  return (g.status === 200 && g.text.length > 0) || false;
}
test.run('the relay serves /spirit/script.js', 0.2, function () { return relayServes('/spirit/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/seal/script.js', 0.2, function () { return relayServes('/spirit/shell/seal/script.js'); }, test.limit.quick);

function faceUrl() { return 'http://' + NAME + '.' + DOMAIN + ':' + FL.R.port + '/'; }
test.run('spirit.faceLogin holds state, login and logout', 0.2, async function () {
  if (!faceUp()) return false;
  const where = H.findChrome();
  if (!where) return false;
  const chrome = FL.chrome = await H.providedPage(where);
  if (chrome.error) { FL.chrome = null; return false; }
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { return (parsed(t) || {}).login === true; }); }, 8000);
  FL.out = parsed(await chrome.evaluate(SEEN)) || {};
  return FL.out.login === true || false;
}, test.limit.slow, { why: 'it opens the face page in Chrome and waits for its login' });
test.run('logged out, the page shows one field', 0.2, async function () {
  if (!FL.out) return false;
  return FL.out.fields === 1 || false;
}, test.limit.quick);
test.run('logged out, it loads nothing but spirit/script.js, the seal, spirit/shell/seal/script.js, and face.html\'s codeMirror files', 0.2, function () {
  if (!FL.out) return false;
  const others = (FL.out.loaded || []).filter(function (n) {
    const p = String(n).replace(/^\//, '').replace(/[?#].*$/, '');
    return !/^(spirit\/script\.js|spirit\/shell\/seal\/script\.js|favicon\.ico|spirit\/shell\/favicon\.svg)$/.test(p) && CM_FILES.indexOf(p) === -1 && p.indexOf(MD_FOLDER) !== 0 && CM_SHEETS.indexOf(p) === -1 && p !== 'spirit/element/mdViewer/mdViewer.css' && !/^spirit$/.test(p);
  });
  return (Array.isArray(FL.out.loaded) && !others.length) || false;
}, test.limit.quick);

test.run('the browser holds the login', 0.2, async function () {
  if (!FL.out) return false;
  const set = await FL.chrome.send('Network.setCookie', { name: 'spirit_face', value: FL.F.sid, url: faceUrl(), path: '/' });
  FL.cookie = !!(set.result && set.result.success);
  return FL.cookie || false;
}, test.limit.quick);
test.run('logged in, the face draws the home node\'s shell', 0.2, async function () {
  if (!FL.out) return false;
  const chrome = FL.chrome;
  await chrome.send('Page.navigate', { url: faceUrl() });
  FL.drew = await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.shell === true; }); }, 30000);
  FL.inn = parsed(await chrome.evaluate(SEEN)) || {};
  return !!FL.drew || false;
}, test.limit.long, { why: 'it opens the face page and waits for the shell' });
test.run('logged in, none of boot.js, shell.css or face.css came as the relay\'s own file', 0.2, function () {
  if (!FL.inn) return false;
  const plainGets = (FL.inn.loaded || []).filter(function (n) { return /^\/shell\/(boot\.js|face\.css)|^\/shell\.css/.test(n); });
  return (!!FL.drew && !plainGets.length) || false;
}, test.limit.quick);

test.run('logged out by spirit.faceLogin.logout, the page shows the one field again', 0.2, async function () {
  if (!FL.out) return false;
  const chrome = FL.chrome;
  await chrome.evaluate('Promise.resolve(window.spirit.faceLogin.logout()).then(function () { return true; }, function () { return false; })');
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.fields === 1 && v.shell === false; }); }, 8000);
  const after = parsed(await chrome.evaluate(SEEN)) || {};
  FL.loggedOut = true;
  return (after.fields === 1 && after.shell === false) || false;
}, test.limit.slow, { why: 'it logs out, reloads the page and waits 3 s' });
test.run('after the logout the relay holds the login no more', 0.8, async function () {
  if (!FL.loggedOut) return false;
  const st = await atFace(FL.R, 'POST', '/spirit', { call: 'spirit.relay.face.state', args: {} }, FL.F.sid);
  return (st.status === 200 && !/"loggedIn":\s*true/.test(st.text)) || false;
}, test.limit.quick);

let earlierFreed = false;
async function freeEarlierWorlds() {
  if (earlierFreed) return;
  earlierFreed = true;
  for (const x of [L, C]) { if (x.page && x.page.kid) { try { x.page.kid.kill(); } catch (e) {  } } }
  try { if (FL.chrome && FL.chrome.kid) FL.chrome.kid.kill(); } catch (e) {  }
  if (FL.relayKey && FL.N && FL.N.base) {
    try { await homeCall(FL.N.base, 'spirit.contact.leave', { key: FL.relayKey }); await homeCall(FL.N.base, 'spirit.contact.forget', { publicKey: FL.relayKey }); } catch (e) {  }
    FL.relayKey = '';
  }
  try { if (FL.R) FL.R.stop(); } catch (e) {  }
}
test.after(async function () {
  if (T.node) T.node.close();
  for (const r of [T.root, T.bare]) { if (r) { try { fs.rmSync(r, { recursive: true, force: true }); } catch (e) {  } } }
  await freeEarlierWorlds();
});


const SIL = {};
function goBetween(port) {
  const answers = [];
  const own = '127.0.0.1:' + port;
  let still = false;
  const server = http.createServer(function (req, res) {
    const headers = Object.assign({}, req.headers, { host: own });
    if (headers.origin) headers.origin = 'http://' + own;
    if (headers.referer) headers.referer = String(headers.referer).replace(/^http:\/\/[^/]+/, 'http://' + own);
    const out = http.request({ host: '127.0.0.1', port: port, method: req.method, path: req.url, headers: headers }, function (answer) {
      answers.push(answer);
      res.writeHead(answer.statusCode, answer.headers);
      if (still) answer.pause();
      answer.on('data', function (b) { res.write(b); });
      answer.on('end', function () { res.end(); });
      answer.on('error', function () { res.destroy(); });
    });
    out.on('error', function () { res.destroy(); });
    res.on('close', function () { if (!res.writableEnded) out.destroy(); });
    req.pipe(out);
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () {
      resolve({
        base: 'http://127.0.0.1:' + server.address().port,
        quiet: function (on) { still = !!on; answers.forEach(function (a) { if (still) a.pause(); else a.resume(); }); },
        stop: function () { answers.forEach(function (a) { a.destroy(); }); server.closeAllConnections(); server.close(); },
      });
    });
  });
}
test.run('a page on the provided node has its stream open', 0.2, async function () {
  await freeEarlierWorlds();
  SIL.node = await provided();
  if (!SIL.node.up) return false;
  SIL.gate = await goBetween(Number(new URL(SIL.node.base).port));
  SIL.page = await H.providedPage(H.findChrome());
  if (!SIL.page || SIL.page.error) return false;
  await SIL.page.send('Page.navigate', { url: SIL.gate.base + '/' });
  if (!(await H.until(function () { return SIL.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000))) return false;
  await SIL.page.evaluate('window.zzConn = []; window.spirit.eventStream.subscribe({ onConnection: function (u) { window.zzConn.push(u); } }); true');
  return true;
}, test.limit.slow, { why: 'it opens the provided node\'s page through a go-between' });
test.after(async function () {
  try { if (SIL.gate) SIL.gate.stop(); } catch (e) {  }
  try { if (SIL.page && SIL.page.kid) SIL.page.kid.kill(); } catch (e) {  }
});
const subscribeIds = function () { return SIL.page.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent' && /spirit\.subscribe/.test(String(m.params.request.postData || '')); }).map(function (m) { return m.params.requestId; }); };
const subscribes = function () { return subscribeIds().length; };
const endedAt = function (id) { let at = -1; SIL.page.heard.forEach(function (m, i) { if ((m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') && m.params.requestId === id && at < 0) at = i; }); return at; };
const sentAt = function (id) { let at = -1; SIL.page.heard.forEach(function (m, i) { if (m.method === 'Network.requestWillBeSent' && m.params.requestId === id && at < 0) at = i; }); return at; };
test.run('a stream with no event for 5 s is reset, and the page opens a new one by itself', 0.8, async function () {
  if (!SIL.page || !SIL.gate) return false;
  await H.until(function () { return Promise.resolve(subscribes() > 0); }, 10000);
  const before = subscribes();
  if (!before) return false;
  SIL.old = subscribeIds()[before - 1];
  SIL.conn = Number(await SIL.page.evaluate('window.zzConn.length'));
  SIL.gate.quiet(true);
  const reset = await H.until(function () { return Promise.resolve(subscribes() > before); }, 6500);
  SIL.fresh = subscribeIds()[before];
  SIL.saidDown = (await SIL.page.evaluate('window.zzConn.slice(' + SIL.conn + ')')) || [];
  SIL.gate.quiet(false);
  return !!reset || false;
}, test.limit.slow, { why: 'it silences the stream and waits for a new one' });
test.run('the page cancels the silent stream first, so the old one ended before the new one was sent', 0.8, function () {
  if (!SIL.old || !SIL.fresh) return false;
  const ended = endedAt(SIL.old), sent = sentAt(SIL.fresh);
  return (ended >= 0 && ended < sent) || false;
}, test.limit.quick);
test.run('the page says the stream is down, onConnection false, before the new one', 0.8, function () {
  if (!SIL.saidDown) return false;
  return SIL.saidDown.indexOf(false) !== -1 || false;
}, test.limit.quick);


const LD = {};
const LD_PLANT = {
  'spirit/zzLoader/obj/script.js': "'use strict';\nmodule.exports = { a: 1 };\n",
  'spirit/zzLoader/obj/other.js': "'use strict';\nmodule.exports = { b: 2 };\n",
  'spirit/zzLoader/fn/script.js': "'use strict';\nmodule.exports = function () { return 7; };\n",
  'spirit/zzLoader/str/script.js': "'use strict';\nmodule.exports = 'text';\n",
  'spirit/zzLoader/stand/script.js': "'use strict';\nmodule.exports = { real: true };\n",
};
const LD_ASK = "(async function () {\n" +
  "  var S = globalThis.spirit; var out = {};\n" +
  "  var obj = await Promise.resolve(S.requireScript('spirit/zzLoader/obj/script.js'));\n" +
  "  out.objA = obj && obj.a; out.objAt = S.zzLoader.obj === obj;\n" +
  "  var other = await Promise.resolve(S.requireScript('spirit/zzLoader/obj/other.js'));\n" +
  "  out.otherB = other && other.b; out.otherUnder = !!(S.zzLoader.obj && S.zzLoader.obj.other === other);\n" +
  "  out.objStill = S.zzLoader.obj === obj;\n" +
  "  try { var fn = await Promise.resolve(S.requireScript('spirit/zzLoader/fn/script.js')); out.fnRefused = Object.prototype.toString.call(fn) === '[object Error]'; out.fnGot = typeof fn; } catch (e) { out.fnRefused = 'rejected'; }\n" +
  "  out.fnPlaced = !!(S.zzLoader && typeof S.zzLoader.fn === 'function');\n" +
  "  try { var str = await Promise.resolve(S.requireScript('spirit/zzLoader/str/script.js')); out.strRefused = Object.prototype.toString.call(str) === '[object Error]'; out.strGot = typeof str; } catch (e) { out.strRefused = 'rejected'; }\n" +
  "  return JSON.stringify(out);\n" +
  "})()";
test.run('the provided node, the loader\'s scripts planted in its tree, has a page on it', 0.2, async function () {
  await freeEarlierWorlds();
  try { if (SIL.page && SIL.page.kid) SIL.page.kid.kill(); if (SIL.gate) SIL.gate.stop(); SIL.gate = null; } catch (e) {  }
  LD.node = await provided();
  if (!LD.node.up || !PV.plant) return false;
  Object.keys(LD_PLANT).forEach(function (rel) { PV.plant.plant(rel, LD_PLANT[rel]); });
  const served = await H.until(function () { return Promise.all(Object.keys(LD_PLANT).map(function (rel) { return fetch(LD.node.base + '/' + rel).then(function (r) { return r.status === 200; }); })).then(function (all) { return all.every(Boolean); }); }, 30000);
  LD.page = await H.providedPage();
  if (!served || !LD.page || LD.page.error) return false;
  await LD.page.send('Page.navigate', { url: LD.node.base + '/' });
  return !!(await H.until(function () { return LD.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000)) || false;
}, test.limit.slow, { why: 'it plants into the provided node and opens a page in the provided Chrome' });
test.after(async function () {
  try { if (LD.page && LD.page.kid) LD.page.kid.kill(); } catch (e) {  }
});
function ldNode() {
  if (LD.inNode !== undefined) return LD.inNode;
  LD.inNode = null;
  if (!LD.node || !LD.node.run) return null;
  const r = spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); " + LD_ASK + ".then(function (s) { process.stdout.write(s); }, function (e) { process.stdout.write('{}'); })"], { cwd: LD.node.run, encoding: 'utf8', timeout: 20000 });
  try { LD.inNode = JSON.parse(r.stdout || 'null'); } catch (e) { LD.inNode = null; }
  return LD.inNode;
}
async function ldPage() {
  if (LD.onPage !== undefined) return LD.onPage;
  LD.onPage = null;
  if (!LD.page) return null;
  try { LD.onPage = JSON.parse(await LD.page.evaluate(LD_ASK)); } catch (e) { LD.onPage = null; }
  return LD.onPage;
}
test.run('in node, requireScript answers what a script.js sets as module.exports', 0.4, function () { const o = ldNode(); return !!o && o.objA === 1 || false; }, test.limit.slow, { why: 'it runs the loader in a child process' });
test.run('in node, a folder\'s script.js stands at its folder\'s own name, and is that answer itself', 0.4, function () { const o = ldNode(); return !!o && o.objAt === true || false; }, test.limit.quick);
test.run('in node, the folder\'s other script stands under its script.js, which stays where it was', 0.4, function () { const o = ldNode(); return !!o && o.otherB === 2 && o.otherUnder === true && o.objStill === true || false; }, test.limit.quick);
test.run('in node, a script.js exposing a function is refused, and nothing is placed at its folder\'s name', 0.4, function () { const o = ldNode(); return !!o && o.fnRefused === true && o.fnPlaced === false || false; }, test.limit.quick);
test.run('in node, a script.js exposing a bare string is refused', 0.4, function () { const o = ldNode(); return !!o && o.strRefused === true || false; }, test.limit.quick);
test.run('on a page, requireScript answers what a script.js sets as module.exports', 0.4, async function () { const o = await ldPage(); return !!o && o.objA === 1 || false; }, test.limit.slow, { why: 'it runs the loader on the Chrome page' });
test.run('on a page, a folder\'s script.js stands at its folder\'s own name, and is that answer itself', 0.4, async function () { const o = await ldPage(); return !!o && o.objAt === true || false; }, test.limit.quick);
test.run('on a page, the folder\'s other script stands under its script.js, which stays where it was', 0.4, async function () { const o = await ldPage(); return !!o && o.otherB === 2 && o.otherUnder === true && o.objStill === true || false; }, test.limit.quick);
test.run('on a page, a script.js exposing a function is refused, and nothing is placed at its folder\'s name', 0.4, async function () { const o = await ldPage(); return !!o && o.fnRefused === true && o.fnPlaced === false || false; }, test.limit.quick);
test.run('on a page, a script.js exposing a bare string is refused', 0.4, async function () { const o = await ldPage(); return !!o && o.strRefused === true || false; }, test.limit.quick);
test.run('the spirit object holds no list of vendored folders: no VENDORED_ON_PAGE, and it names no spirit/element/codeMirror/', 0.4, function () {
  return (!/VENDORED_ON_PAGE/.test(code) && code.indexOf('spirit/element/codeMirror/') === -1) || false;
}, test.limit.quick);
test.run('in node, a stand-in put into the module cache for a script is what requireScript answers, at that script\'s place', 0.4, function () {
  if (!LD.node || !LD.node.run) return false;
  const ask = "const path = require('path'); require('./spirit/script.js'); const file = path.join(process.cwd(), 'spirit/zzLoader/stand/script.js'); " +
    "const stand = { stand: true }; require.cache[file] = { id: file, filename: file, loaded: true, exports: stand }; " +
    "Promise.resolve(globalThis.spirit.requireScript('spirit/zzLoader/stand/script.js')).then(function (a) { process.stdout.write(JSON.stringify({ answer: a === stand, at: globalThis.spirit.zzLoader.stand === stand })); }, function () { process.stdout.write('{}'); });";
  const r = spawnSync(process.execPath, ['-e', ask], { cwd: LD.node.run, encoding: 'utf8', timeout: 20000 });
  let o = null;
  try { o = JSON.parse(r.stdout || 'null'); } catch (e) { o = null; }
  return !!o && o.answer === true && o.at === true || false;
}, test.limit.slow, { why: 'it runs the loader in a child process' });


const FD = { root: path.join(RUN, '..', '..') };
const J = function () { return Array.prototype.join.call(arguments, ''); };
const isFile = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
test.run('the spirit object is spirit/script.js, and spirit/spirit.js is gone', 0.4, function () {
  return (isFile('spirit/script.js') && !isFile(J('spirit/', 'spirit', '.js'))) || false;
}, test.limit.quick);
test.run('the server group stands at server/script.js and server/app/script.js, the old files gone, and server/node, server/relay and server/serveCommon gone into server/script.js', 0.4, function () {
  const moved = [[J('spirit/', 'server', '.js'), 'spirit/server/script.js'], [J('spirit/server/', 'app', '.js'), 'spirit/server/app/script.js']];
  const gone = ['node', 'relay', 'serveCommon'].map(function (n) { return [J('spirit/server/', n, '.js'), J('spirit/server/', n, '/script.js')]; });
  return (moved.every(function (m) { return !isFile(m[0]) && isFile(m[1]); }) && gone.every(function (g) { return !isFile(g[0]) && !isFile(g[1]); })) || false;
}, test.limit.quick);
test.run('the shell\'s boot and seal stand at shell/boot/script.js and shell/seal/script.js, and the old files are gone', 0.4, function () {
  return (isFile('spirit/shell/boot/script.js') && isFile('spirit/shell/seal/script.js') && !isFile(J('spirit/shell/', 'boot', '.js')) && !isFile(J('spirit/shell/', 'seal', '.js'))) || false;
}, test.limit.quick);
test.run('relay.js stands at spirit/relay/processor/script.js and peerPost.js at spirit/peer/post/script.js, the old files gone', 0.4, function () {
  return (isFile('spirit/relay/processor/script.js') && isFile('spirit/peer/post/script.js') && !isFile(J('spirit/', 'relay', '.js')) && !isFile(J('spirit/', 'peerPost', '.js'))) || false;
}, test.limit.quick);
test.run('verbTable.js is deleted, moved nowhere', 0.4, function () {
  const files = execList();
  return (files.length > 100 && !files.some(function (f) { return /(^|\/)verbTable(\/script)?\.js$/.test(f); })) || false;
}, test.limit.quick);
function execList() { try { return require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { return []; } }
test.run('no script stands at spirit/<name>.js any more: every one is spirit/<name>/script.js', 0.4, function () {
  let names = [];
  try { names = fs.readdirSync(path.join(RUN, 'spirit')).filter(function (n) { return /\.js$/.test(n) && fs.statSync(path.join(RUN, 'spirit', n)).isFile(); }); } catch (e) { return false; }
  return (isFile('spirit/script.js') && names.length === 1 && names[0] === 'script.js') || false;
}, test.limit.quick);
test.run('the runners spirit/testicle/run/none, node and browser are there', 0.4, function () {
  return ['none', 'node', 'browser'].every(function (k) { return isFile('spirit/testicle/run/' + k + '/script.js'); }) || false;
}, test.limit.quick);
test.run('the job branch starts each app server with spirit/server/script.js named in one string, no path joined from pieces', 0.4, function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8'); } catch (e) { return false; }
  return (src.indexOf("'spirit/server/script.js'") !== -1 && !/'spirit',\s*'server'/.test(src) && !/'server\.js'/.test(src)) || false;
}, test.limit.quick);
test.run('package.json\'s start, README.md and the bash/ scripts name no spirit/server.js and no spirit/spirit.js', 0.4, function () {
  const old = [J('spirit/', 'server', '.js'), J('spirit/', 'spirit', '.js')];
  const read = function (f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } };
  const files = [path.join(FD.root, 'package.json'), path.join(FD.root, 'README.md')];
  try { fs.readdirSync(path.join(FD.root, 'bash')).forEach(function (n) { const f = path.join(FD.root, 'bash', n); if (fs.statSync(f).isFile()) files.push(f); }); } catch (e) {  }
  const texts = files.map(read).filter(function (t) { return t !== null; });
  if (texts.length < 3) return false;
  return !texts.some(function (t) { return old.some(function (o) { return t.indexOf(o) !== -1; }); }) || false;
}, test.limit.quick);

const TOOLS = ['headLessChrome', 'testModule', 'testReport', 'scriptClassify'];
function trackedNaming(text) {
  const REPO_ = path.resolve(RUN, '..', '..');
  let out = '';
  try { out = require('child_process').execFileSync('git', ['grep', '-l', '-F', text, '--', 'spirit/run'], { cwd: REPO_, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { out = ''; }
  return out.split('\n').filter(Boolean);
}
function toolMoved(n) {
  return (fs.existsSync(path.join(RUN, 'spirit', 'testicle', n, 'script.js')) && !fs.existsSync(path.join(RUN, 'spirit', 'test', n + '.js')) && trackedNaming('spirit/test/' + n + '.js').length === 0) || false;
}
test.run('the tool headLessChrome stands at spirit/testicle/headLessChrome/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('headLessChrome'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool testModule stands at spirit/testicle/testModule/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('testModule'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool testReport stands at spirit/testicle/testReport/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('testReport'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('the tool scriptClassify stands at spirit/testicle/scriptClassify/script.js, nothing is left at its old place in spirit/test, and no tracked file names it', 0.4, function () { return toolMoved('scriptClassify'); }, test.limit.slow, { why: 'it runs git grep over the tracked tree' });
test.run('spirit/test/test/ is gone, and each tool that had a test there has it at spirit/testicle/<name>/test/script.js', 0.4, function () {
  return (!fs.existsSync(path.join(RUN, 'spirit', 'test', 'test')) && ['headLessChrome', 'testModule', 'testReport'].every(function (n) { return fs.existsSync(path.join(RUN, 'spirit', 'testicle', n, 'test', 'script.js')); })) || false;
}, test.limit.quick);

function marksTree(files, texts) {
  return {
    has: function (p) { return files.indexOf(p) !== -1 || Object.prototype.hasOwnProperty.call(texts || {}, p); },
    read: function (p) { return Object.prototype.hasOwnProperty.call(texts || {}, p) ? texts[p] : null; }
  };
}
function branchMark(dir, files) { try { return s.isBranchPath(dir, marksTree(files).has); } catch (e) { return 'threw'; } }
function appMark(dir, files, texts) { const t = marksTree(files, texts); try { return s.isAppPath(dir, t.has, t.read); } catch (e) { return 'threw'; } }
test.run('the spirit object holds isBranchPath and isAppPath', 0.2, function () {
  return (typeof s.isBranchPath === 'function' && typeof s.isAppPath === 'function') || false;
}, test.limit.quick);
test.run('a folder holding script.js and client/script.js is a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/script.js', 'spirit/zz/client/script.js']) === true || false; }, test.limit.quick);
test.run('a folder holding script.js alone is not a branch, as contact, fs and job are today', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/script.js']) === false || false; }, test.limit.quick);
test.run('a folder holding client/script.js alone is not a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/client/script.js']) === false || false; }, test.limit.quick);
test.run('a folder holding api.js and data.js, the old shape, is not a branch', 0.2, function () { return branchMark('spirit/zz', ['spirit/zz/api.js', 'spirit/zz/data.js']) === false || false; }, test.limit.quick);
const OLD_APP = ['zz.json', 'zz.js', 'api.js', 'data.js', 'element.js'].map(function (p) { return 'spirit/app/zz/' + p; });
test.run('a folder of the old format, <name>.json beside <name>.js, api.js, data.js and element.js, is no app', 0.2, function () { return appMark('spirit/app/zz', OLD_APP, { 'spirit/app/zz/zz.json': JSON.stringify({ identity: { icon: 'z', label: 'Zz', intrinsic: true }, shell: { mount: true }, node: { mount: true } }) }) === false || false; }, test.limit.quick);
test.run('a folder holding a json of another name is not an app', 0.2, function () { return appMark('spirit/app/zz', ['spirit/app/zz/other.json']) === false || false; }, test.limit.quick);
test.run('a folder holding no json is not an app', 0.2, function () { return appMark('spirit/app/zz', ['spirit/app/zz/zz.js']) === false || false; }, test.limit.quick);
const MANIFEST_OK = (function () { try { return s.requireScript('spirit/type/object/manifest/script.js').defaultValue(); } catch (e) { return null; } })();
const Z = 'spirit/app/zz';
function newApp(parts) { return appMark(Z, parts.map(function (p) { return Z + '/' + p; }), { [Z + '/manifest.json']: JSON.stringify(MANIFEST_OK) }); }
test.run('a new app with a valid manifest.json and element/script.js, a face, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js']) === true) || false;
}, test.limit.quick);
test.run('a new app with a valid manifest.json and server/script.js, client/script.js and script.js, an app server, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true) || false;
}, test.limit.quick);
test.run('a new app with a valid manifest.json and cgi/script.js, script.js and client/script.js, a cgi app, is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true) || false;
}, test.limit.quick);
test.run('a folder with run/script.js, script.js and client/script.js alone, the one-shot kind that went, is no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['run/script.js', 'script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('a new app with a face and an app server both is an app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js', 'server/script.js', 'client/script.js', 'script.js']) === true) || false;
}, test.limit.quick);
test.run('server/script.js without client/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true && newApp(['server/script.js', 'script.js']) === false) || false;
}, test.limit.quick);
test.run('server/script.js without script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['server/script.js', 'client/script.js', 'script.js']) === true && newApp(['server/script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js without client/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js without script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'client/script.js']) === false) || false;
}, test.limit.quick);
test.run('cgi/script.js beside server/script.js makes no app', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['cgi/script.js', 'script.js', 'client/script.js']) === true && newApp(['cgi/script.js', 'script.js', 'client/script.js', 'server/script.js']) === false) || false;
}, test.limit.quick);
test.run('a manifest.json that is no valid manifest makes no app, its folders whole', 0.2, function () {
  return (!!MANIFEST_OK && newApp(['element/script.js']) === true && appMark(Z, [Z + '/element/script.js'], { [Z + '/manifest.json']: '{"not":"a manifest"}' }) === false) || false;
}, test.limit.quick);
test.run('a <name>.json beside an invalid manifest.json makes no app: the manifest and the folders alone decide', 0.2, function () {
  return (appMark(Z, [Z + '/zz.json', Z + '/element/script.js'], { [Z + '/manifest.json']: '{}' }) === false) || false;
}, test.limit.quick);

test.run('in node, spirit.requireScript of a branch\'s folder answers its script.js, and loads its client/script.js too', 0.4, async function () {
  const byFolder = await Promise.resolve(s.requireScript('spirit/net'));
  const byFile = await Promise.resolve(s.requireScript('spirit/net/script.js'));
  const client = require.cache[require.resolve(path.join(RUN, 'spirit', 'net', 'client', 'script.js'))];
  return (!!byFolder && byFolder === byFile && !!client) || false;
}, test.limit.quick);
test.run('in node, spirit.requireScript of a folder that is no branch refuses not-found', 0.4, async function () {
  return (await refusedWith(s.requireScript('spirit/element'))) === 'not-found' || false;
}, test.limit.quick);
test.run('in node, spirit.requireScript refuses bad-request a path that is relative, has a leading slash or does not start with spirit/, even one leading to a script that is there', 0.4, async function () {
  const codes = [];
  for (const p of ['./spirit/net/script.js', 'spirit/net/../net/script.js', 'spirit/net/./script.js', '/spirit/net/script.js', 'net/../spirit/net/script.js', 'spirit\\net\\..\\net\\script.js', '']) {
    codes.push(await refusedWith(s.requireScript(p)));
  }
  return codes.every(function (c) { return c === 'bad-request'; }) || false;
}, test.limit.quick);

const API_TRACKED = (function () {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: REPO, encoding: 'utf8' });
  if (r.status !== 0 || !r.stdout) return [];
  return r.stdout.split('\0').filter(function (f) {
    return !!f && !/^andy\//.test(f) && !/\(draft\)\.md$/.test(f) && f !== 'ANDYS_RULES_FOR_AGENTS.md' && f !== 'spirit/run/spirit/word/script.js' && !/(^|\/)node_modules\//.test(f);
  });
}());
function apiHits(files, re) {
  const hits = [];
  files.forEach(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return; }
    t.split('\n').forEach(function (l, i) { if (re.test(l)) hits.push(f + ':' + (i + 1)); });
  });
  return hits;
}
const API_SCRIPTS = API_TRACKED.filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f); });
const API_DOCS = API_TRACKED.filter(function (f) { return /\.md$/.test(f) && !spirit.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles(f); });
test.run('the tree scanned holds more than a hundred scripts and docs', 0.2, function () {
  return (API_SCRIPTS.length > 100 && API_DOCS.length > 10) || false;
}, test.limit.quick);
const API_QUOTED = /^(?!.*(\b(name|field): ?'api'|keyedTable\(db, 'offer')|\s*var MEMBERS = |\s*defaultValue: function).*('api'|"api")/;
test.run('no script outside a test folder quotes the word \'api\'', 0.2, function () {
  return (API_SCRIPTS.length > 100 && apiHits(API_SCRIPTS, API_QUOTED).length === 0) || false;
}, test.limit.quick);
test.run('no script or doc names spirit.apiTree, spirit.relay.api, or an ask { api: { branch } }', 0.2, function () {
  const all = API_SCRIPTS.concat(API_DOCS);
  return (all.length > 110 && apiHits(all, /apiTree|relay\.api\b|\{ ?api: ?\{/).length === 0) || false;
}, test.limit.quick);
test.run('no doc quotes the word \'api\' as an ask or a post', 0.2, function () {
  return (API_DOCS.length > 10 && apiHits(API_DOCS, /'api'|"api"/).length === 0) || false;
}, test.limit.quick);
test.run('no element list takes the option api: <script path>; a list names its branch', 0.2, function () {
  return (API_SCRIPTS.length > 100 && apiHits(API_SCRIPTS, /^\s*api: ?'spirit\//).length === 0) || false;
}, test.limit.quick);
test.run('spirit/element/search/api/ is gone, and spirit/element/search/branch/ holds its list, row, detail and verb', 0.2, function () {
  const at = path.join(RUN, 'spirit', 'element', 'search');
  return (!fs.existsSync(path.join(at, 'api')) && ['list', 'row', 'detail', 'verb'].every(function (k) { return fs.existsSync(path.join(at, 'branch', k, 'script.js')); })) || false;
}, test.limit.quick);
test.run('the relay has no verb api: no spirit/relay/api.json, and api is not in its verbs', 0.2, function () {
  let verbs = null;
  try { const at = path.join(RUN, 'spirit', 'relay', 'script.js'); delete require.cache[require.resolve(at)]; verbs = require(at).verbs; } catch (e) { verbs = null; }
  const names = Array.isArray(verbs) ? verbs : Object.keys(verbs || {});
  return (names.length > 0 && names.indexOf('api') === -1 && !fs.existsSync(path.join(RUN, 'spirit', 'relay', 'api.json'))) || false;
}, test.limit.quick);
test.run('DESK.md has the agents set their wait rows as call=<branch>.<verb>, and names no api=', 0.2, function () {
  let t = ''; try { t = fs.readFileSync(path.join(REPO, 'DESK.md'), 'utf8'); } catch (e) { return false; }
  return (/wait add call=spirit\.app\.desk\.listener/.test(t) && !/\bapi=/.test(t)) || false;
}, test.limit.quick);

const REPEAT_PROBE = 'const path = require("path"); const fs = require("fs");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const spec = { v: "spirit/type/string/label/script.js" };' +
  ' const first = S.checkArgs("t", spec, { v: "a label" });' +
  ' let seen = 0; ["statSync", "lstatSync", "realpathSync", "existsSync", "accessSync", "openSync", "readFileSync", "readlinkSync"].forEach(function (n) {' +
  ' const o = fs[n]; fs[n] = function () { seen++; return o.apply(this, arguments); }; if (o.native) fs[n].native = function () { seen++; return o.native.apply(this, arguments); }; });' +
  ' const again = S.checkArgs("t", spec, { v: "another label" }); const calls = seen;' +
  ' const bad = S.checkArgs("t", spec, { v: 7 });' +
  ' process.stdout.write("@@" + JSON.stringify({ first: !first, again: !again, calls: calls, bad: !!bad }));';
const REPEAT = (function () {
  const r = spawnSync(process.execPath, ['-e', REPEAT_PROBE, RUN], { cwd: RUN, encoding: 'utf8', timeout: 20000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
});
test.run('a field checked once against a type is checked again with no file system call, and a bad value is still refused', 0.8, function () {
  const o = REPEAT();
  return (!!o && o.first === true && o.again === true && o.bad === true && o.calls === 0) || false;
}, test.limit.slow, { why: 'it loads the spirit object in a process of its own' });

const RULE_PROBE = 'const path = require("path");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const TYPE = "spirit/type/string/label/script.js";' +
  ' const first = S.checkArgs("t", { v: TYPE }, { v: "a label" });' +
  ' let asked = 0; const rep = String.prototype.replace; const exe = RegExp.prototype.exec;' +
  ' String.prototype.replace = function (a) { if (String(this) === TYPE && a && a.source === "^\\\\/+") asked++; return rep.apply(this, arguments); };' +
  ' RegExp.prototype.exec = function (s) { if (s === TYPE && this.source.indexOf("(spirit") === 1) asked++; return exe.apply(this, arguments); };' +
  ' S.requireScript(TYPE); const seen = asked; asked = 0;' +
  ' const again = S.checkArgs("u", { w: TYPE, x: TYPE + "?" }, { w: "another label", x: "a third" }); const calls = asked;' +
  ' const bad = S.checkArgs("t", { v: TYPE }, { v: 7 });' +
  ' String.prototype.replace = rep; RegExp.prototype.exec = exe;' +
  ' process.stdout.write("@@" + JSON.stringify({ first: !first, seen: seen, again: !again, calls: calls, bad: !!bad }));';
const RULE_KEPT = (function () {
  const r = spawnSync(process.execPath, ['-e', RULE_PROBE, RUN], { cwd: RUN, encoding: 'utf8', timeout: 20000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
});
test.run("a type's rule is kept: a later field of that type does not go back to the loader, and a bad value is still refused", 0.8, function () {
  const o = RULE_KEPT();
  return (!!o && o.seen > 0 && o.first === true && o.again === true && o.bad === true && o.calls === 0) || false;
}, test.limit.slow, { why: 'it loads the spirit object in a process of its own' });

const NEST_TYPES = 6;
const NEST_PATH = function (n) { return 'spirit/type/object/zzNest' + n + '/script.js'; };
const NEST_WORD = 'spirit/type/string/word/script.js';
const NEST_PROBE = 'const path = require("path");' +
  ' const S = require(path.join(process.argv[1], "spirit", "script.js"));' +
  ' const T = (p, v) => { const f = S.checkArgs("t", { v: p }, { v: v }); return f ? { code: f.code, message: String(f.message), argument: f.argument } : null; };' +
  ' const chain = (n, leaf) => { let v = leaf; for (let i = n; i >= 1; i--) v = { next: v }; return v; };' +
  ' const top = "spirit/type/object/zzNest1/script.js";' +
  ' const mixed = "spirit/type/object/zzMixA/script.js";' +
  ' const out = { max: S.checkArgs.MAX_DEPTH };' +
  ' out.fourOk = T(top, { next: { next: { next: { word: "x" } } } });' +
  ' out.fiveBad = T(top, { next: { next: { next: { next: { word: "x" } } } } });' +
  ' out.badLeaf = T(top, { next: { next: { word: 7 } } });' +
  ' out.mixedOk = T(mixed, { rows: [{ inner: { word: "ok" } }, { inner: { word: "fine" } }] });' +
  ' out.mixedBad = T(mixed, { rows: [{ inner: { word: "ok" } }, { inner: { word: 7 } }] });' +
  ' out.extra = T(mixed, { rows: [], more: 1 });' +
  ' out.missing = T(mixed, { rows: [{ inner: {} }] });' +
  ' process.stdout.write("@@" + JSON.stringify(out));';
const NEST_RUN = (function () {
  const root = scratchRoot(0);
  const put = function (name, members) {
    const dir = path.join(root, 'spirit', 'type', 'object', name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { members: " + JSON.stringify(members) + ", defaultValue: function () { return {}; }, ruleDescription: function () { return 'a nest'; } };\n");
  };
  for (let n = 1; n <= NEST_TYPES; n++) put('zzNest' + n, n < NEST_TYPES ? { next: NEST_PATH(n + 1) + '?', word: NEST_WORD + '?' } : { word: NEST_WORD + '?' });
  put('zzMixLeaf', { word: NEST_WORD });
  put('zzMixMid', { inner: 'spirit/type/object/zzMixLeaf/script.js' });
  put('zzMixA', { rows: ['spirit/type/object/zzMixMid/script.js'] });
  const r = spawnSync(process.execPath, ['-e', NEST_PROBE, root], { cwd: root, encoding: 'utf8', timeout: 30000 });
  const m = /@@(.*)$/.exec(r.stdout || '');
  try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; }
}());
test.run('spirit.checkArgs.MAX_DEPTH is 4, the one place the limit stands', 0.2, function () { return (!!NEST_RUN && NEST_RUN.max === 4) || false; }, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('an object type with an object member inside an object member inside a list takes a right value and refuses a wrong one at the bottom, naming its place whole', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && o.mixedOk === null && !!o.mixedBad && o.mixedBad.code === 'bad-request' && o.mixedBad.argument === 'v.rows[1].inner.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a value of an object type with a member it does not hold is refused no-such-argument, naming it; a member it needs and lacks is refused', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.extra && o.extra.code === 'no-such-argument' && o.extra.argument === 'v.more' && !!o.missing && o.missing.code === 'bad-request' && o.missing.argument === 'v.rows[0].inner.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('four objects nested are taken', 0.2, function () { return (!!NEST_RUN && NEST_RUN.fourOk === null) || false; }, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a value one level past the limit is refused, saying it is too deep and naming its place', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.fiveBad && o.fiveBad.code === 'bad-request' && /too deep/.test(String(o.fiveBad.message)) && /v\.next\.next\.next\.next/.test(String(o.fiveBad.message))) || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });
test.run('a wrong value at the bottom of three nested objects is refused by the bottom member, naming its place whole', 0.2, function () {
  const o = NEST_RUN;
  return (!!o && !!o.badLeaf && o.badLeaf.code === 'bad-request' && o.badLeaf.argument === 'v.next.next.word') || false;
}, test.limit.slow, { why: 'it loads a scratch copy of the spirit object in a process of its own' });

const OPEN_TYPE = 'spirit/type/object/payload/script.js';
function verbFilesOf(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (['test', 'state', 'testicle'].indexOf(e.name) === -1 && !spirit.requireScript('spirit/path/script.js').isVendored(p)) verbFilesOf(p, out); return; }
    if (!/\.json$/.test(e.name)) return;
    let j = null;
    try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (err) { return; }
    if (j && typeof j === 'object' && typeof j.description === 'string' && ('request' in j || 'reply' in j)) out.push({ file: path.relative(path.join(RUN, 'spirit'), p).split(path.sep).join('/'), j: shaped(j) });
  });
  return out;
}
const VERB_FILES = verbFilesOf(path.join(RUN, 'spirit'), []);
const holdsOpen = function (d) { return d === OPEN_TYPE || d === OPEN_TYPE + '?' || (Array.isArray(d) ? d.some(holdsOpen) : (d && typeof d === 'object' ? Object.keys(d).some(function (k) { return holdsOpen(d[k]); }) : false)); };
test.run('the sweep finds the tree\'s verb files, over a hundred', 0.2, function () { return VERB_FILES.length > 100 || false; }, test.limit.quick);
test.run('every verb file says both its request and its reply, none left unsaid (contact get, net fetch and relay faceCall say no reply today)', 0.2, function () {
  const unsaid = VERB_FILES.filter(function (v) { return !('request' in v.j) || !('reply' in v.j); }).map(function (v) { return v.file; });
  return !unsaid.length || false;
}, test.limit.quick);
test.run('no verb file outside publish and subscribe says a field of the open payload type', 0.2, function () {
  const open = VERB_FILES.filter(function (v) { return v.file !== 'publish.json' && v.file !== 'subscribe.json' && (holdsOpen(v.j.request) || holdsOpen(v.j.reply)); }).map(function (v) { return v.file; });
  return !open.length || false;
}, test.limit.quick);
test.run('publish says its envelope: id, status, data, logMessage and app, its data and its app the open ones (Andy: only publish and subscribe stay open)', 0.2, function () {
  const p = VERB_FILES.filter(function (v) { return v.file === 'publish.json'; })[0];
  if (!p) return false;
  const rq = p.j.request;
  return (JSON.stringify(Object.keys(rq).sort()) === JSON.stringify(['app', 'data', 'id', 'logMessage', 'status']) && holdsOpen(rq.data) && holdsOpen(rq.app) && !holdsOpen(rq.id)) || false;
}, test.limit.quick);
const STREAMS = ['subscribe.json', 'relay/stream.json', 'relay/face.events.json'];
test.run('the verbs that stream say a reply that is not empty: subscribe, relay stream and faceEvents', 0.2, function () {
  const empty = STREAMS.filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return !v || !v.j.reply || Object.keys(v.j.reply).length === 0; });
  return !empty.length || false;
}, test.limit.quick);
test.run('fs delete, fs save, job delete, relay faceFeed and faceAnswer say they answer nothing, an empty reply', 0.2, function () {
  const nothing = ['fs/delete.json', 'fs/save.json', 'job/delete.json', 'relay/face.feed.json', 'relay/face.answer.json'].filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return v && v.j.reply && Object.keys(v.j.reply).length === 0; });
  return nothing.length === 5 || false;
}, test.limit.quick);
test.run('the open fields found today are shaped: no verb file says the payload type, so none but publish and subscribe holds it', 0.2, function () {
  const names = ['api/openaichat/complete.json', 'app/agent/job.run.json', 'app/chat/line.receive.json', 'app/chat/line.write.json', 'debug.json', 'job/cancel.json', 'job/create.json', 'job/get.json', 'net/fetch.json', 'provider/add.json', 'provider/offer/add.json', 'provider/offer/get.json', 'provider/offer/set.json', 'provider/set.json', 'relay/face.call.json'];
  const still = names.filter(function (f) { const v = VERB_FILES.filter(function (x) { return x.file === f; })[0]; return !v || holdsOpen(v.j.request) || holdsOpen(v.j.reply); });
  return !still.length || false;
}, test.limit.quick);

const sweepFile = function (f) { return VERB_FILES.filter(function (v) { return v.file === f; })[0] || null; };

test.run('subscribe.json says its event: a kind, by a type', 0.2, function () {
  const v = sweepFile('subscribe.json');
  return (!!v && !!v.j.reply && typeof v.j.reply.kind === 'string' && /^spirit\/.*\/script\.js$/.test(v.j.reply.kind)) || false;
}, test.limit.quick);
test.run('subscribe.json has no branches argument, and there is no subscribe.add.json', 0.2, function () {
  const v = sweepFile('subscribe.json');
  return (!!v && !(v.j.request && 'branches' in v.j.request) && !sweepFile('subscribe.add.json')) || false;
}, test.limit.quick);

const fieldOf = function (f, side, name) { const v = sweepFile(f); return v && v.j[side] ? v.j[side][name] : undefined; };
const TEXTMAP = 'spirit/type/object/textMap/script.js';
test.run('net fetch\'s headers are a textMap, optional', 0.2, function () { return /^spirit\/type\/object\/textMap\/script\.js\??$/.test(String(fieldOf('net/fetch.json', 'request', 'headers'))) || false; }, test.limit.quick);
test.run('provider add\'s and set\'s secrets are a textMap, optional', 0.2, function () {
  return ['provider/add.json', 'provider/set.json'].every(function (f) { return /^spirit\/type\/object\/textMap\/script\.js\??$/.test(String(fieldOf(f, 'request', 'secrets'))); }) || false;
}, test.limit.quick);
test.run('job.run\'s values are a textMap and its callback.call a route, in the verb file', 0.2, function () {
  const rq = (sweepFile('app/agent/job.run.json') || { j: {} }).j.request || {};
  return (rq.values === TEXTMAP && !!rq.callback && rq.callback.call === 'spirit/type/string/route/script.js') || false;
}, test.limit.quick);
test.run('chat line.receive\'s and line.write\'s re are a type, optional, whose members are writer and seq', 0.2, function () {
  return ['app/chat/line.receive.json', 'app/chat/line.write.json'].every(function (f) {
    const re = fieldOf(f, 'request', 're');
    if (typeof re !== 'string' || !/^spirit\/(?:[A-Za-z0-9]+\/)*type\/object\/[A-Za-z0-9]+\/script\.js\?$/.test(re)) return false;
    let T = null;
    try { T = s.requireScript(re.slice(0, -1)); } catch (e) { return false; }
    return !!T && !!T.members && JSON.stringify(Object.keys(T.members).sort()) === '["seq","writer"]';
  }) || false;
}, test.limit.quick);
test.run('debug\'s request says its switch: debug is {on}, with no open type', 0.2, function () {
  const d = fieldOf('debug.json', 'request', 'debug');
  return (!!d && typeof d === 'object' && JSON.stringify(Object.keys(d)) === '["on"]') || false;
}, test.limit.quick);
test.run('relay faceCall\'s request is the string type sealed, the sealed bytes the relay does not read', 0.2, function () {
  const r = fieldOf('relay/face.call.json', 'request', 'request');
  return r === 'spirit/type/string/sealed/script.js' || false;
}, test.limit.quick);
test.run('openaichat complete\'s body says the OpenAI chat request: the optional model, messages (a list of role and content), and the optional max_tokens, temperature, stream and thinking (goal/G49.54) and response_format (goal/G49.65)', 0.2, function () {
  const b = fieldOf('api/openaichat/complete.json', 'request', 'body');
  return (!!b && typeof b === 'object' && !Array.isArray(b) && JSON.stringify(Object.keys(b).sort()) === '["max_tokens","messages","model","response_format","stream","temperature","thinking"]' && Array.isArray(b.messages) && b.messages.length === 1 && typeof b.messages[0] === 'object' && JSON.stringify(Object.keys(b.messages[0]).sort()) === '["content","role"]' && /\?$/.test(String(b.max_tokens)) && /\?$/.test(String(b.temperature)) && /\?$/.test(String(b.model)) && /\?$/.test(String(b.thinking))) || false;
}, test.limit.quick);
const keysDeep = function (v, out) { out = out || []; if (Array.isArray(v)) v.forEach(function (x) { keysDeep(x, out); }); else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { out.push(k); keysDeep(v[k], out); }); return out; };
test.run('job create, get and cancel give no app and no data back in their reply, so no open field is left in them', 0.2, function () {
  return ['job/create.json', 'job/get.json', 'job/cancel.json'].every(function (f) {
    const v = VERB_FILES.filter(function (x) { return x.file === f; })[0];
    if (!v) return false;
    const ks = keysDeep(v.j.reply);
    return ks.indexOf('app') === -1 && ks.indexOf('data') === -1 && !holdsOpen(v.j.reply);
  }) || false;
}, test.limit.quick);

const B26 = spirit;
const B26_DIGITS = 'zabcdefghijklmnopqrstuvwxy';
const base26Of = function (n) {
  let big = BigInt(n);
  if (big === 0n) return 'z';
  let s = '';
  while (big > 0n) { s = B26_DIGITS[Number(big % 26n)] + s; big /= 26n; }
  return s;
};
const MAXSAFE = Number.MAX_SAFE_INTEGER;
test.run('spirit.numberToBase26 and spirit.base26ToNumber are functions of the spirit object', 0.2, function () {
  return (typeof B26.numberToBase26 === 'function' && typeof B26.base26ToNumber === 'function') || false;
}, test.limit.quick);
test.run('numberToBase26 writes z for 0, a for 1, b for 2, y for 25, az for 26, aa for 27, bz for 52', 0.4, function () {
  if (typeof B26.numberToBase26 !== 'function') return false;
  return [[0, 'z'], [1, 'a'], [2, 'b'], [25, 'y'], [26, 'az'], [27, 'aa'], [52, 'bz'], [676, 'azz'], [677, 'aza']].every(function (c) { return B26.numberToBase26(c[0]) === c[1]; }) || false;
}, test.limit.quick);
test.run('base26ToNumber reads z as 0, a as 1, y as 25, az as 26, aa as 27, bz as 52', 0.4, function () {
  if (typeof B26.base26ToNumber !== 'function') return false;
  return [['z', 0], ['a', 1], ['y', 25], ['az', 26], ['aa', 27], ['bz', 52], ['azz', 676]].every(function (c) { return B26.base26ToNumber(c[0]) === c[1]; }) || false;
}, test.limit.quick);
test.run('numberToBase26 of the largest safe integer is the digits an exact computation gives, and reads back', 0.4, function () {
  if (typeof B26.numberToBase26 !== 'function') return false;
  const s = B26.numberToBase26(MAXSAFE);
  return (s === base26Of(MAXSAFE) && B26.base26ToNumber(s) === MAXSAFE) || false;
}, test.limit.quick);
test.run('the last ten safe integers, every power of 26 and its neighbours read back exactly', 0.4, function () {
  if (typeof B26.numberToBase26 !== 'function' || typeof B26.base26ToNumber !== 'function') return false;
  const values = [];
  for (let i = 0; i < 10; i++) values.push(MAXSAFE - i);
  for (let e = 0; e <= 11; e++) { const p = Math.pow(26, e); [p - 1, p, p + 1].forEach(function (v) { if (v >= 0 && v <= MAXSAFE) values.push(v); }); }
  return values.every(function (v) { const s = B26.numberToBase26(v); return s === base26Of(v) && B26.base26ToNumber(s) === v; }) || false;
}, test.limit.quick);
test.run('1000 numbers from a fixed seed, up to the largest safe integer, read back and match an exact computation', 0.4, function () {
  if (typeof B26.numberToBase26 !== 'function' || typeof B26.base26ToNumber !== 'function') return false;
  let x = 12345;
  for (let i = 0; i < 1000; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const v = Math.floor((x / 2147483648) * MAXSAFE);
    const s = B26.numberToBase26(v);
    if (s !== base26Of(v) || B26.base26ToNumber(s) !== v) return false;
  }
  return true;
}, test.limit.quick);
test.run('numberToBase26 answers null for a number beyond the largest safe integer, a negative, a fraction, NaN, Infinity and a non-number', 0.4, function () {
  if (typeof B26.numberToBase26 !== 'function') return false;
  return [MAXSAFE + 1, MAXSAFE + 2, 2 * MAXSAFE, -1, 1.5, NaN, Infinity, '5', null, undefined, {}, 5n].every(function (v) { return B26.numberToBase26(v) === null; }) || false;
}, test.limit.quick);
test.run('base26ToNumber answers null for a leading z (za, zz, zaa), an empty string, a capital, a digit, a space, a dot and a non-string', 0.4, function () {
  if (typeof B26.base26ToNumber !== 'function') return false;
  return ['za', 'zz', 'zaa', '', 'A', 'aB', 'a1', 'a b', 'a.b', 5, null, undefined, {}].every(function (v) { return B26.base26ToNumber(v) === null; }) || false;
}, test.limit.quick);
test.run('base26ToNumber answers null for a string beyond the largest safe integer, and for a very long one', 0.4, function () {
  if (typeof B26.base26ToNumber !== 'function') return false;
  return [base26Of(BigInt(MAXSAFE) + 1n), base26Of(BigInt(MAXSAFE) * 26n), 'a'.repeat(40), 'y'.repeat(13)].every(function (v) { return B26.base26ToNumber(v) === null; }) || false;
}, test.limit.quick);
test.run('the spirit script holds no BigInt', 0.4, function () {
  return !/\bBigInt\b|\d+n\b/.test(SOURCE) || false;
}, test.limit.quick);

const PLANT = {
  'spirit/zzplant/data.json': JSON.stringify({ title: 't', key: { deep: 'v' }, list: [{ id: 'intro', text: 'hello' }, { id: 'end', n: 2 }] }),
  'spirit/zzplant/script.json': JSON.stringify({ a: 1 }),
  'spirit/zzplant/broken.json': '{not json',
};
const JSONPATH_ROUTES = [
  'spirit.zzplant.data.json', 'spirit.zzplant.data.json.title', 'spirit.zzplant.data.json.key.deep', 'spirit.zzplant.data.json.list.intro',
  'spirit.zzplant.data.json.list.intro.text', 'spirit.zzplant.script.json', 'spirit.bundle.add.json',
  'spirit.zzplant.nothing.json', 'spirit.zzplant.data.json.nokey', 'spirit.zzplant.data.json.list.nosuchid', 'spirit.zzplant.broken.json', 'spirit.zzplant.data.json.title.deeper',
  '', 'Spirit.zzplant.data.json', 'spirit..zzplant', 'spirit/zzplant/data.json', 'zzplant.data.json', 'app.desk.script.json', 'spirit.zzPlant.data.json',
];
let JSONPATH_GOT = null;
test.run('spirit.jsonPath, asked in a scratch run root holding planted json files, answers every route', 0.4, function () {
  if (typeof B26.jsonPath !== 'function') return false;
  const root = scratchRoot(0);
  Object.keys(PLANT).forEach(function (p) { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, PLANT[p]); });
  const src = [
    "const s = require(process.argv[1] + '/spirit/script.js');",
    "const routes = JSON.parse(process.argv[2]);",
    "Promise.all(routes.map(function (r) { return Promise.resolve().then(function () { return s.jsonPath(r); }).then(function (v) { return { value: v === undefined ? null : v, set: v !== undefined }; }, function (e) { return { code: String((e && e.code) || 'error'), set: false }; }); }))",
    ".then(function (a) { process.stdout.write(JSON.stringify(a)); process.exit(0); });",
  ].join('\n');
  const r = spawnSync(process.execPath, ['-e', src, root, JSON.stringify(JSONPATH_ROUTES)], { cwd: root, encoding: 'utf8', timeout: 60000 });
  try { JSONPATH_GOT = JSON.parse(String(r.stdout || '')); } catch (e) { JSONPATH_GOT = null; }
  return (Array.isArray(JSONPATH_GOT) && JSONPATH_GOT.length === JSONPATH_ROUTES.length) || false;
}, test.limit.slow, { why: 'it copies a scratch run root and starts node in it' });
const jsonPathAt = function (route) { return JSONPATH_GOT && JSONPATH_GOT[JSONPATH_ROUTES.indexOf(route)]; };
const jsonPathIs = function (route, value) { const a = jsonPathAt(route); return (!!a && a.set === true && JSON.stringify(a.value) === JSON.stringify(value)) || false; };
const jsonPathCode = function (route, code) { const a = jsonPathAt(route); return (!!a && a.set === false && a.code === code) || false; };
test.run('spirit.jsonPath of a route to a json file answers the file parsed', 0.4, function () {
  return jsonPathIs('spirit.zzplant.data.json', JSON.parse(PLANT['spirit/zzplant/data.json'])) || false;
}, test.limit.quick);
test.run('spirit.jsonPath of a route to a real file of the tree answers what JSON.parse reads from it', 0.4, function () {
  return jsonPathIs('spirit.bundle.add.json', JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'bundle', 'add.json'), 'utf8'))) || false;
}, test.limit.quick);
test.run('spirit.jsonPath reads script.json as the words script and json', 0.4, function () {
  return jsonPathIs('spirit.zzplant.script.json', { a: 1 }) || false;
}, test.limit.quick);
test.run('spirit.jsonPath follows keys inside the file: title answers "t", key.deep answers "v"', 0.4, function () {
  return (jsonPathIs('spirit.zzplant.data.json.title', 't') && jsonPathIs('spirit.zzplant.data.json.key.deep', 'v')) || false;
}, test.limit.quick);
test.run('spirit.jsonPath follows an id inside a list: list.intro answers the item whose id is intro, then its text', 0.4, function () {
  return (jsonPathIs('spirit.zzplant.data.json.list.intro', { id: 'intro', text: 'hello' }) && jsonPathIs('spirit.zzplant.data.json.list.intro.text', 'hello')) || false;
}, test.limit.quick);
test.run('spirit.jsonPath fails with not-found for a file that is not there, a key that is not there, an id that is not there and a step into a string', 0.4, function () {
  return ['spirit.zzplant.nothing.json', 'spirit.zzplant.data.json.nokey', 'spirit.zzplant.data.json.list.nosuchid', 'spirit.zzplant.data.json.title.deeper'].every(function (r) { return jsonPathCode(r, 'not-found'); }) || false;
}, test.limit.quick);
test.run('spirit.jsonPath fails with invalid-json for a json file that does not parse', 0.4, function () {
  return jsonPathCode('spirit.zzplant.broken.json', 'invalid-json') || false;
}, test.limit.quick);
test.run('spirit.jsonPath refuses what is no route, or does not start with spirit, and answers no value for it', 0.4, function () {
  return ['', 'Spirit.zzplant.data.json', 'spirit..zzplant', 'spirit/zzplant/data.json', 'zzplant.data.json', 'app.desk.script.json', 'spirit.zzPlant.data.json'].every(function (r) { const a = jsonPathAt(r); return !!a && a.set === false; }) || false;
}, test.limit.quick);
test.run('on the node, a requireScript of a script already loaded answers it without asking the disc again: five thousand of them within 100 ms', 0.6, function () {
  const p = 'spirit/type/string/file/script/testicle/script.js';
  const first = spirit.requireScript(p);
  if (!first || first instanceof Error) return false;
  const began = Date.now();
  let same = true;
  for (let i = 0; i < 5000; i++) { if (spirit.requireScript(p) !== first) same = false; }
  return (same && Date.now() - began <= 100) || false;
}, test.limit.quick);
