'use strict';

const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const http = require('http');
const Module = require('module');
const { spawn } = require('child_process');
const RUN = spirit.runRoot;
const CGI = path.join(RUN, 'spirit', 'job', 'peerbranchsearch', 'cgi', 'script.js');
const CHILD = process.argv[2] === '--child';

const key = function (word) { return 'MCowBQYDK2VwAyEA' + (word + 'A'.repeat(43)).slice(0, 43) + '='; };
const SELF = key('KEYSELF');
const SILENT = key('KEYSILENT');
const OPEN = key('KEYOPEN');
const OWNERONLY = key('KEYOWNERONLY');
const NOGRANT = key('KEYNOGRANT');
const OLD = key('KEYOLD');
const CHOSEN = key('KEYCHOSEN');
const CONTACTS = [SILENT, OPEN, OWNERONLY, NOGRANT];

function child() {
  const tmp = process.argv[3];
  const pipe = process.argv[4];
  const note = function (what) { fs.appendFileSync(path.join(tmp, 'seen.jsonl'), JSON.stringify(what) + '\n'); };
  const face = function (peer, p) {
    return {
      remote: function () {
        note({ asked: peer, script: p, at: Date.now() });
        if (peer === SILENT) return new Promise(function () {});
        if (peer === OPEN) return Promise.resolve({ current: peer, items: [], more: false });
        return Promise.reject({ status: 403, body: { ok: false, code: peer === OWNERONLY ? 'owner-only' : 'not-granted' } });
      },
    };
  };
  const fake = Object.create(LOADER);
  fake.nodeFacts = { key: SELF, label: 'this node' };
  fake.eventStream = { publish: function () {}, subscribe: function () {} };
  fake.processJob = { report: function (r) { note({ reported: r }); return Promise.resolve({ ok: true }); } };
  fake.requireScript = function (p, peer) {
    const q = String(p);
    if (peer) return (face(String(peer), q));
    if (/spirit\/contact\/script\.js$/.test(q)) {
      return ({ search: function () { return Promise.resolve({ items: CONTACTS.map(function (k) { return { key: k, name: k.slice(16, 24) }; }), more: false }); } });
    }
    if (/spirit\/grant\/script\.js$/.test(q)) return ({ add: function () { return Promise.resolve({ ok: true }); }, search: function () { return Promise.resolve({ items: [], more: false }); } });
    if (/spirit\/job\/processjob\/script\.js$/.test(q)) {
      return { watch: function () {}, settled: function () { return Promise.resolve(); }, report: fake.processJob.report };
    }
    return LOADER.requireScript.apply(LOADER, arguments);
  };
  const realLoad = Module._load;
  const SPIRIT_FILE = path.join(RUN, 'spirit', 'script.js');
  Module._load = function (request, parent) {
    if (parent && /script\.js$/.test(request)) {
      let at = '';
      try { at = Module._resolveFilename(request, parent); } catch (e) { at = ''; }
      if (at === SPIRIT_FILE) { globalThis.spirit = fake; return fake; }
    }
    return realLoad.apply(this, arguments);
  };
  LOADER.requireScript('spirit/job/processjob/script.js').report = fake.processJob.report;
  globalThis.spirit = fake;
  process.argv = [process.argv[0], CGI, '--pipe', pipe, '--state', path.join(tmp, 'state', 'job', 'peerbranchsearch', 'data')];
  require(CGI);
}

if (CHILD) child();
else parent();

function parent() {
  const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
  const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
  const pipePathFor = LOADER.requireScript('spirit/app/adapter/script.js').pipePathFor;
  const tick = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const kids = [];
  let asked = 0;
  test.after(function () {
    kids.forEach(function (k) { try { k.kill('SIGKILL'); } catch (e) {  } });
    try { fs.rmSync(tempFolder.path('spirit/test/peerbranchsearch'), { recursive: true, force: true }); } catch (e) {  }
  });

  function post(pipe, body, owner) {
    return new Promise(function (resolve) {
      const headers = Object.assign({ 'Content-Type': 'application/json', 'X-Spirit-Caller': owner ? SELF : OPEN }, owner ? { 'X-Spirit-Owner': '1', 'X-Spirit-Loopback': '1' } : {});
      const req = http.request({ socketPath: pipe, path: '/', method: 'POST', headers: headers }, function (res) {
        const chunks = [];
        res.on('data', function (c) { chunks.push(c); });
        res.on('end', function () { let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; } resolve({ status: res.statusCode, body: b }); });
      });
      req.on('error', function () { resolve({ status: 0, body: null }); });
      req.end(JSON.stringify(body));
    });
  }

  async function search(targetBranch, targetFolder, owner) {
    asked += 1;
    const tmp = tempFolder('spirit/test/peerbranchsearch/' + asked);
    const pipe = pipePathFor(tmp, 'spirit/job/peerbranchsearch', process.platform);
    const file = path.join(tmp, 'state', targetFolder, 'remote.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ current: CHOSEN, known: [{ key: OLD, label: 'Old' }] }));
    const out = { file: file, ino: fs.statSync(file).ino, answer: null, ms: -1, left: false, held: null, seen: [] };
    if (!fs.existsSync(CGI)) return out;
    const kid = spawn(process.execPath, [path.join(RUN, 'spirit', 'server', 'script.js'), '--run', 'spirit/job/peerbranchsearch/cgi/test/script.js', '--child', tmp, pipe], { stdio: 'ignore' });
    kids.push(kid);
    let code = null;
    kid.on('exit', function (c) { code = c; });
    const read = function () { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } };
    let from = Date.now();
    for (let i = 0; i < 100 && code === null; i++) {
      from = Date.now();
      const a = await post(pipe, { run: { targetBranch: targetBranch } }, owner);
      if (a.status !== 0) { out.answer = a; break; }
      await tick(50);
    }
    while (out.answer && code === null && Date.now() - from < 9000) await tick(50);
    out.ms = Date.now() - from;
    out.left = code === 0;
    out.held = read();
    try { out.seen = fs.readFileSync(path.join(tmp, 'seen.jsonl'), 'utf8').trim().split('\n').map(function (l) { return JSON.parse(l); }); } catch (e) { out.seen = []; }
    return out;
  }

  const keys = function (o) { return ((o && o.held && o.held.known) || []).map(function (r) { return r.key; }).sort(); };
  const WANT = [OPEN, OWNERONLY].sort();
  const T = {};
  const slow = { why: 'it runs the job in a child process and waits for a contact that never answers' };

  test.run('run {targetBranch} writes targetBranch\'s remote.json: the contacts that let this node in, one that says owner-only among them', 0.2, async function () {
    T.cgi = await search('spirit.app.icons', path.join('app', 'icons'), true);
    return JSON.stringify(keys(T.cgi)) === JSON.stringify(WANT) || false;
  }, test.limit.slow, slow);
  test.run('a run replaces the list: a node known before that did not answer is gone', 0.2, function () {
    return !!T.cgi && keys(T.cgi).length > 0 && keys(T.cgi).indexOf(OLD) === -1 || false;
  }, test.limit.quick);
  test.run('a run keeps the choice remote.json holds', 0.2, function () {
    return !!T.cgi && keys(T.cgi).indexOf(OPEN) !== -1 && T.cgi.held.current === CHOSEN || false;
  }, test.limit.quick);
  test.run('the job writes remote.json by rename, never over the standing file', 0.2, function () {
    return !!T.cgi && keys(T.cgi).indexOf(OPEN) !== -1 && fs.statSync(T.cgi.file).ino !== T.cgi.ino || false;
  }, test.limit.quick);
  test.run('each contact is asked remote on targetBranch, all at once: none waits for the silent one before it', 0.2, function () {
    const q = ((T.cgi && T.cgi.seen) || []).filter(function (s) { return s.asked; });
    if (q.length !== CONTACTS.length) return false;
    const at = q.map(function (s) { return s.at; });
    return q.every(function (s) { return /spirit\/app\/icons\/script\.js$/.test(s.script); }) && Math.max.apply(null, at) - Math.min.apply(null, at) < 1000 || false;
  }, test.limit.quick);
  test.run('the run ends within 5 seconds though a contact never answers, and the job leaves by itself', 0.2, function () {
    return !!T.cgi && T.cgi.left === true && T.cgi.ms <= 6000 && keys(T.cgi).indexOf(OPEN) !== -1 || false;
  }, test.limit.quick);
  test.run('the new list is published under targetBranch', 0.2, function () {
    return ((T.cgi && T.cgi.seen) || []).some(function (s) {
      const t = JSON.stringify(s.reported || null);
      return t.indexOf('"spirit.app.icons"') !== -1 && t.indexOf('"remote"') !== -1 && t.indexOf(OPEN) !== -1;
    }) || false;
  }, test.limit.quick);
  test.run('a server app as targetBranch gets the same list as a cgi app', 0.2, async function () {
    T.server = await search('spirit.app.desk', path.join('app', 'desk'), true);
    return JSON.stringify(keys(T.server)) === JSON.stringify(WANT) && JSON.stringify(keys(T.server)) === JSON.stringify(keys(T.cgi)) || false;
  }, test.limit.slow, slow);
  test.run('run is the owner\'s: a peer is refused and the list stays', 0.2, async function () {
    const o = await search('spirit.app.icons', path.join('app', 'icons'), false);
    return !!o.answer && o.answer.status === 403 && JSON.stringify(keys(o)) === JSON.stringify([OLD]) || false;
  }, test.limit.slow, slow);
}
