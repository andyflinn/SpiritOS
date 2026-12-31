'use strict';

const jobRun = spirit.requireScript('spirit/job/run/script.js');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
const R = spirit.requireScript('spirit/testicle/restart/script.js');

test.forScript('spirit/testicle/headLessChrome/script.js', function () {
const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const nodeChild = function (args, o) {
  const kid = childNode.start(Object.assign({ args: args }, o || {}));
  kid.out = '';
  kid.onLine(function (l) { kid.out += l + '\n'; });
  return kid;
};
const gitSays = function (args, cwd) { const d = jobRun.runSync({ command: 'git', args: args, cwd: cwd }); if (d.exitCode !== 0) throw new Error('git ' + args[0]); return d.stdout; };
const REPO = path.resolve(RUN, '..', '..');
const LAB_NODES = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES;
const LOAD_H = 'require(' + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");';
const until = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').until;
const under = function (p, dir) { const rel = path.relative(dir, String(p || '')); return !!p && !!rel && rel.indexOf('..') !== 0 && !path.isAbsolute(rel); };
const tempCopies = function () { try { return fs.readdirSync(os.tmpdir()).filter(function (n) { return /^spirit-(shell-child|relay-child|relay-face)-/.test(n); }).length; } catch (e) { return -1; } };
const within = function (p, ms) { let t = null; return Promise.race([p.then(function (v) { clearTimeout(t); return v; }), new Promise(function (r) { t = setTimeout(function () { r('waiting'); }, ms); })]); };
const W = { first: null, head: gitSays(['rev-parse', 'HEAD'], REPO).trim(), branch: gitSays(['rev-parse', '--abbrev-ref', 'HEAD'], REPO).trim() };
const tree = function () { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').scratchTree(); };
test.run('scratchTree hands out a lab node\'s tree, starting no program: its tree lies under the node folder of labNodes', 0.4, async function () {
  const before = tempCopies();
  const t = await tree();
  W.first = { root: t.root, run: t.run };
  W.copies = tempCopies() - before;
  t.release();
  return under(W.first.root, LAB_NODES) || false;
}, { setup: true, why: 'it takes the lab node the next checks read' });
test.run('no copy of the tree is made for the lab node in the temp folder', 0.4, function () {
  if (!W.first) return false;
  return W.copies === 0 || false;
});
test.run('its repo has no github remote, and the checkout\'s branch and HEAD are untouched', 0.4, function () {
  if (!W.first) return false;
  let remotes = '';
  try { remotes = gitSays(['remote', '-v'], W.first.root); } catch (e) { return false; }
  const head = gitSays(['rev-parse', 'HEAD'], REPO).trim();
  const branch = gitSays(['rev-parse', '--abbrev-ref', 'HEAD'], REPO).trim();
  if (/github\.com/i.test(remotes)) return false;
  if (W.head && (head !== W.head || branch !== W.branch)) return false;
  return true;
});
test.run('lab resets a node before each hand-out: a file a test left in its spirit/state/ is gone when the node is handed out again', 0.4, async function () {
  const l = await tree();
  try { fs.mkdirSync(path.join(l.run, 'spirit', 'state'), { recursive: true }); fs.writeFileSync(path.join(l.run, 'spirit', 'state', 'zzLeftByATest.txt'), 'left by a test'); } catch (e) { l.release(); return false; }
  const root = l.root;
  l.release();
  for (let i = 0; i < 6; i++) {
    const n = await tree();
    const same = n.root === root;
    const gone = !fs.existsSync(path.join(n.run, 'spirit', 'state', 'zzLeftByATest.txt'));
    n.release();
    if (same) return gone || false;
  }
  return false;
});
function inChild(code, ms, env) {
  const kid = nodeChild(['-e', LOAD_H + '(async function () { ' + code + ' }());'], { cwd: RUN, env: Object.assign({}, process.env, env || {}) });
  kid.closeInput();
  return within(new Promise(function (r) { kid.done.then(function () { const m = /@@(.*)/.exec(kid.out); try { r(m ? JSON.parse(m[1]) : { error: true }); } catch (e) { r({ error: true }); } }); }), ms);
}
const NOTED = function () { try { return fs.readdirSync(LAB_NODES).filter(function (n) { return /^(personal|relay)\d+\.pid$/.test(n); }); } catch (e) { return []; } };
const notedPids = function (n) { try { return fs.readFileSync(path.join(LAB_NODES, n), 'utf8').trim().split(/\s+/).map(Number); } catch (e) { return []; } };
const living = function (pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
test.run('scratchTree takes one lab node and no more, writing no lock file, and a node asked after it is another one', 0.4, async function () {
  const r = await inChild('const fs = require("fs"); const t = await H.scratchTree(); const locks = fs.existsSync(require("path").join(' + JSON.stringify(LAB_NODES) + ', t.name + ".lock")) ? [t.name] : []; H.scratchNode({ start: false }).then(function (n) { console.log("@@" + JSON.stringify({ tree: t.root, locks: locks.length, node: n.root })); process.exit(0); });', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (r.locks === 0 && under(r.tree, LAB_NODES) && under(r.node, LAB_NODES) && r.tree !== r.node) || false;
}, { why: 'a child process takes a lab tree and a node' });
test.run('freeTree frees the lab node and deletes nothing: its tree is still there, and the next scratchTree of the process takes it again', 0.4, async function () {
  const r = await inChild('const t = await H.scratchTree(); H.freeTree({ root: t.root, run: t.run }); const tree = require("fs").existsSync(require("path").join(t.run, "spirit", "script.js")); const again = await H.scratchTree();' +
    ' console.log("@@" + JSON.stringify({ first: t.name, again: again.name, tree: tree })); setTimeout(function () { process.exit(0); }, 200);', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (!!r.first && r.again === r.first && r.tree === true) || false;
}, { why: 'a child process takes and frees a lab tree' });
test.run('no lab node is left running once its holder ended', 0.2, async function () {
  const others = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').OTHERS.node;
  const left = function () { return NOTED().filter(function (n) { return others.indexOf(n.replace(/\.pid$/, '')) !== -1 && living(notedPids(n)[0]); }); };
  return !!(await until(function () { return Promise.resolve(left().length === 0); }, 5000)) || false;
});
const LAB_GIT = path.join(SPIRIT.requireScript('spirit/testicle/labNodes/script.js').LAB_REPO, '.git');
const planted = [];
const plantLock = function (at) { try { if (fs.existsSync(path.dirname(at)) && !fs.existsSync(at)) { fs.writeFileSync(at, ''); planted.push(at); return true; } } catch (e) {  } return false; };
const unplant = function () { planted.splice(0).forEach(function (at) { try { fs.rmSync(at, { force: true }); } catch (e) {  } }); };
test.after(unplant);
test.run('with a git lock left in lab\'s repo and no git running, lab still hands out a node, and the lock is gone', 0.4, async function () {
  const at = path.join(LAB_GIT, 'index.lock');
  if (!plantLock(at)) { unplant(); return false; }
  const r = await inChild('const t = await H.scratchTree(); console.log("@@" + JSON.stringify({ name: t.name || "" })); setTimeout(function () { process.exit(0); }, 200);', 120000, { SPIRIT_LAB_SHA: '' });
  const gone = !fs.existsSync(at);
  unplant();
  return (!!r && r !== 'waiting' && !r.error && !!r.name && gone) || false;
}, { why: 'a child process asks lab for a tree' });
const heldByOthers = function (n) {
  if ((process.env.SPIRIT_MOUNT_RUN || '').split(/[\\/]/).indexOf(n) !== -1) return true;
  return living(notedPids(n + '.pid')[0]);
};
test.run('a git lock left in every free personal node\'s repo: lab still hands one out, its lock gone; held nodes are not touched', 0.4, async function () {
  const P = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').POOLS;
  const names = ((P && P.node) || []).filter(function (n) { return !heldByOthers(n); });
  const mine = names.filter(function (n) { return plantLock(path.join(LAB_GIT, 'worktrees', n, 'index.lock')); });
  if (!mine.length || mine.length !== names.length) { unplant(); return false; }
  const r = await inChild('const t = await H.scratchTree(); console.log("@@" + JSON.stringify({ name: t.name || "" })); setTimeout(function () { process.exit(0); }, 200);', 120000);
  const gone = !!r && !!r.name && !fs.existsSync(path.join(LAB_GIT, 'worktrees', r.name, 'index.lock'));
  unplant();
  return (gone && r !== 'waiting' && !r.error) || false;
}, { why: 'a child process asks lab for a tree' });
});
test.forScript('spirit/testicle/headLessChrome/script.js', function () {
const fs = require('fs');
const path = require('path');
const nodeChild = function (args, o) {
  const kid = childNode.start(Object.assign({ args: args }, o || {}));
  kid.out = '';
  kid.onLine(function (l) { kid.out += l + '\n'; });
  return kid;
};
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const LAB_NODES = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES;
const HELPER = path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js');
const LOAD_H = 'require(' + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");';
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const until = require(HELPER).until;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const under = function (p, dir) { const rel = path.relative(dir, String(p || '')); return !!p && !!rel && rel.indexOf('..') !== 0 && !path.isAbsolute(rel); };
function ask(what, holdMs, plant, from) {
  const fromRun = from || RUN;
  const code = 'process.on("SIGTERM", function () { process.exit(0); }); require(' + JSON.stringify(path.join(fromRun, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");' +
    '(async function () { const n = await H.' + (what === 'relay' ? 'scratchRelay({ debug: true })' : what === 'tree' ? 'scratchTree()' : what === 'secondTree' ? 'scratchTree().then(function () { return H.scratchTree(); })' : 'scratchNode()') + ';' +
    ' const run = n.run || (n.root ? require("path").join(n.root, "spirit", "run") : "");' +
    (plant ? ' try { require("fs").mkdirSync(require("path").join(run, "spirit", "state"), { recursive: true }); require("fs").writeFileSync(require("path").join(run, "spirit", "state", ' + JSON.stringify(plant) + '), "left by a test"); } catch (e) {}' : '') +
    ' process.stdout.write("\\n@@" + JSON.stringify({ root: n.root || "", run: run, base: n.base || "", up: !!n.up, debug: !!n.debug }) + "\\n");' +
    ' setTimeout(function () { process.exit(0); }, ' + Number(holdMs || 0) + '); }()).catch(function () { process.stdout.write("\\n@@" + JSON.stringify({ error: true }) + "\\n"); process.exit(1); });';
  const kid = nodeChild(['-e', code], { cwd: fromRun });
  kid.closeInput();
  const got = new Promise(function (resolve) {
    kid.onLine(function () { const m = /\n@@(.*)\n/.exec(kid.out); if (m) { try { resolve(JSON.parse(m[1])); } catch (e) { resolve({ error: true }); } } });
    kid.done.then(function () { resolve(null); });
  });
  const ended = kid.done;
  return { got: got, ended: ended, kid: kid };
}
const within = function (p, ms) { let t = null; return Promise.race([p.then(function (v) { clearTimeout(t); return v; }), new Promise(function (r) { t = setTimeout(function () { r('waiting'); }, ms); })]); };
function inChild(code, ms, env) {
  const kid = nodeChild(['-e', LOAD_H + '(async function () { ' + code + ' }());'], { cwd: RUN, env: Object.assign({}, process.env, env || {}) });
  kid.closeInput();
  return within(new Promise(function (r) { kid.done.then(function () { const m = /@@(.*)/.exec(kid.out); try { r(m ? JSON.parse(m[1]) : { error: true }); } catch (e) { r({ error: true }); } }); }), ms);
}
test.run('startNodeOn starts a node on a tree lab handed out, and refuses a run it did not hand out', 0.4, async function () {
  const r = await inChild('const t = await H.scratchTree(); let refused = ""; try { H.startNodeOn(' + JSON.stringify(RUN) + ', 1); } catch (e) { refused = e.message; }' +
    ' H.freePort().then(function (port) { const c = H.startNodeOn(t.run, port); return H.until(function () { return fetch("http://127.0.0.1:" + port + "/spirit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.branch", args: {} }) }).then(function (x) { return x.status === 200; }); }, 60000).then(function (up) { c.kill(); console.log("@@" + JSON.stringify({ up: up, refused: refused })); process.exit(0); }); });', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (r.up === true && /no lab node/.test(r.refused)) || false;
}, { why: 'a child process starts a node on a lab tree' });
test.run('asked from inside a lab node\'s tree, scratchNode hands out another node in line with it: its new file there, its removed gone', 0.4, async function () {
  const host = ask('secondTree', 90000);
  const h = await within(host.got, 120000);
  if (!h || h === 'waiting' || h.error) { host.kid.kill(); return false; }
  const planted = path.join(h.run, 'spirit', 'zzFromLabTree.js');
  const gone = path.join(h.run, 'spirit', 'word', 'script.js');
  try { fs.writeFileSync(planted, "'use strict';\n// planted in a lab node's tree\n"); fs.rmSync(gone, { force: true }); } catch (e) { host.kid.kill(); return false; }
  const inner = ask('node', 500, '', h.run);
  const n = await within(inner.got, 120000);
  try { process.kill(inner.kid.pid, 'SIGTERM'); } catch (e) {  }
  await inner.ended;
  host.kid.kill();
  await host.ended;
  if (!n || n === 'waiting' || n.error) return false;
  if (n.root === h.root) return false;
  if (!fs.existsSync(path.join(n.run, 'spirit', 'zzFromLabTree.js'))) return false;
  if (fs.existsSync(path.join(n.run, 'spirit', 'word', 'script.js'))) return false;
  return true;
}, { why: 'it asks lab for a node, then one inside it' });
test.run('two relays asked for at the same moment are two different relays, both from the lab\'s own folder', 0.4, async function () {
  const H = require(HELPER);
  await H.lendRelays();
  let ra = null, rb = null;
  try {
    const two = await inChild('const r = await Promise.all([H.scratchRelay({ debug: true }), H.scratchRelay({ debug: true })]); console.log("@@" + JSON.stringify(r.map(function (x) { return { root: x.root }; }))); await Promise.all(r.map(function (x) { return x.release(); })); process.exit(0);', 120000);
    if (Array.isArray(two)) { ra = two[0]; rb = two[1]; }
  } finally { await H.takeRelaysBack(); }
  if ([ra, rb].some(function (r) { return !r || r === 'waiting' || r.error; })) return false;
  return (under(ra.root, LAB_NODES) && under(rb.root, LAB_NODES) && ra.root !== rb.root) || false;
}, { why: 'it asks lab for two relays at once' });
const PUB = { H: null, node: null };
const jobOf = function (id) { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobOf(PUB.node.base, id, { ms: 600 }); };
const callApp = function (verb, args) {
  return PUB.H.labCall(PUB.node.port, verb, args).then(function (r) { return r.body; });
};
test.after(function () { try { if (PUB.node) return PUB.node.release(); } catch (e) {  } });
test.run('standIn stands an app\'s server in on a scratch node: its verb answers the fixed answer given', 0.4, async function () {
  PUB.H = require(HELPER);
  PUB.node = await PUB.H.scratchNode({ servers: ['spirit.app.testicle'], before: function (run) { PUB.H.standIn(run, 'spirit.app.testicle', { preferences: { preferences: { interactive: false, scriptJson: false } } }); } });
  if (!PUB.node || !PUB.node.up) return false;
  const ok = await PUB.H.until(function () { return callApp('spirit.app.testicle.preferences', {}).then(function (p) { const v = p && (p.body || p); return !!v && !!v.preferences && v.preferences.interactive === false; }); }, 30000);
  return !!ok || false;
}, { why: 'it starts a scratch node with a stood-in server' });
test.run('publisher plays its steps through spirit.publish: each lands on the app\'s job, in order, before the next is sent', 0.4, async function () {
  if (!PUB.node || !PUB.node.up) return false;
  const pub = PUB.H.publisher(PUB.node, 'spirit.app.testicle');
  const seen = [];
  const got = await pub.play([1, 2].map(function (n) {
    return { app: { zz: { step: n } }, landed: function () { return jobOf('spirit.app.testicle').then(function (j) { const s = j && j.app && j.app.zz && j.app.zz.step; if (s === n && seen[seen.length - 1] !== n) seen.push(n); return s === n; }); } };
  }));
  return (got.length === 2 && got.every(Boolean) && seen.join(',') === '1,2') || false;
}, { why: 'it publishes twice and reads the job back' });
test.run('a node reader on spirit.subscribe hears what publisher sends, on the app\'s job', 0.4, async function () {
  if (!PUB.node || !PUB.node.up) return false;
  const ctrl = new AbortController();
  let heard = false;
  try {
    const r = await fetch(PUB.node.base + '/spirit', { method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    const reading = (async function () {
      for (;;) {
        const c = await reader.read();
        if (c.done) return;
        buf += dec.decode(c.value, { stream: true });
        if (/event: job-updated\ndata: [^\n]*"id":"spirit\.app\.testicle"[^\n]*"zzNode":3/.test(buf)) { heard = true; return; }
      }
    }());
    await PUB.H.until(function () { return Promise.resolve(buf.length > 0); }, 5000);
    await PUB.H.publisher(PUB.node, 'spirit.app.testicle').send({ zz: { zzNode: 3 } });
    let over = false;
    reading.then(function () { over = true; }, function () { over = true; });
    await PUB.H.until(function () { return Promise.resolve(over); }, 10000);
  } catch (e) {  } finally { ctrl.abort(); }
  const was = PUB.node;
  PUB.node = null;
  await was.release();
  return heard || false;
}, { why: 'it reads the node\'s stream while it publishes, then releases the node' });
const ASKED = {};
async function askedWorld() {
  if (ASKED.said) return ASKED;
  const path = require('path');
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const w = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/headLessChrome/script.js', ['--world']), cwd: RUN });
  ASKED.kid = w;
  ASKED.buf = '';
  w.onLine(function (l) { ASKED.buf += l + '\n'; });
  await H.until(function () { return /@@WORLD (.*)\n/.test(ASKED.buf); }, 60000);
  ASKED.said = JSON.parse((/@@WORLD (.*)\n/.exec(ASKED.buf) || [])[1] || '{}');
  ASKED.left = path.join(String(ASKED.said.run || ''), 'spirit', 'state', 'zzLeft.json');
  ASKED.plant = function () { require('fs').writeFileSync(ASKED.left, '{}'); };
  ASKED.there = function () { return require('fs').existsSync(ASKED.left); };
  ASKED.by = function (mark) { return fetch(ASKED.said.ask, { method: 'POST', body: mark }).then(function (r) { return r.json(); }, function () { return {}; }); };
  return ASKED;
}
test.after(function () { if (ASKED.kid) ASKED.kid.closeInput(); });
test.run('the world hands its node out on asking: the first run to ask gets it as it stands, and asking again in that run leaves it alone', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask) return false;
  w.plant();
  const first = await w.by('run one');
  const again = await w.by('run one');
  return first.up === true && again.up === true && w.there();
}, { setup: true, why: 'it starts a world of its own' });
test.run('the next run to ask gets the same node process as it stands, not reset and not started again, and it answers', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask || !w.there()) return false;
  const note = require('path').join(LAB_NODES, require('path').basename(require('path').dirname(require('path').dirname(w.said.run))) + '.pid');
  const before = require('fs').readFileSync(note, 'utf8').trim();
  const next = await w.by('run two');
  const after = require('fs').readFileSync(note, 'utf8').trim();
  const answers = await fetch(w.said.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"call":"spirit.branch","args":{}}' }).then(function (x) { return x.status; }, function () { return 0; });
  return (next.up === true && !!before && before === after && answers === 200 && w.there()) || false;
});
test.run('a node that does not answer when a run asks for it is said on the world\'s output as one line, with the run that asked and the run before it', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask) return false;
  const note = require('path').join(LAB_NODES, require('path').basename(require('path').dirname(require('path').dirname(w.said.run))) + '.pid');
  const pid = Number(require('fs').readFileSync(note, 'utf8').trim().split(/\s+/)[0]);
  if (!pid) return false;
  try { process.kill(pid, 'SIGKILL'); } catch (e) { return false; }
  const got = await w.by('run three');
  const said = JSON.parse((/@@BROKEN (.*)\n/.exec(w.buf) || [])[1] || '{}');
  return (got.up === false && said.run === 'run three' && said.after === 'run two') || false;
}, { why: 'it kills the world\'s node and asks it' });
test.run('the world, told reset, starts its node again on the same address with spirit/state cleared but its key pair and its port', 0.6, async function () {
  const fs = require('fs');
  const path = require('path');
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const w = await askedWorld();
  if (!w.said.base) return false;
  const state = path.join(w.said.run, 'spirit', 'state');
  const id = fs.readFileSync(path.join(state, 'identity.json'), 'utf8');
  fs.writeFileSync(path.join(state, 'zzLeft.json'), '{}');
  const from = w.buf.length;
  w.kid.write('reset\n');
  const said = function () { return /@@RESET (.*)\n/.exec(w.buf.slice(from)); };
  await H.until(function () { return Promise.resolve(!!said()); }, 30000);
  const r = JSON.parse((said() || [])[1] || 'null');
  const answers = await fetch(w.said.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"call":"spirit.branch","args":{}}' }).then(function (x) { return x.status; }, function () { return 0; });
  const kid = ASKED.kid;
  ASKED.kid = null;
  kid.closeInput();
  await kid.done;
  return (!!r && r.up === true && r.base === w.said.base && answers === 200 && !fs.existsSync(path.join(state, 'zzLeft.json')) && fs.readFileSync(path.join(state, 'identity.json'), 'utf8') === id) || false;
}, { why: 'it plants state in the world it started, resets it, then closes the world' });
const HANDED = {};
test.run('a node and a Chrome are ready to hand on', 0.2, async function () {
  const H = require(HELPER);
  HANDED.node = await H.scratchNode();
  if (!HANDED.node.up) return false;
  const port = Number(process.env.SPIRIT_CHROME_PORT) || 0;
  if (!port) return false;
  HANDED.chrome = { port: port, close: function () {} };
  return true;
}, { why: 'it starts a scratch node and takes the one Chrome testicle provides' });
test.after(async function () { try { if (HANDED.chrome && HANDED.chrome.close) HANDED.chrome.close(); } catch (e) {  } try { if (HANDED.node && HANDED.node.release) await HANDED.node.release(); } catch (e) {  } });
test.run('handed a node and a Chrome, scratchNode and providedPage start neither, and answer the handed ones with the tree and servers', 0.4, async function () {
  if (!HANDED.node || !HANDED.node.up || !HANDED.chrome || HANDED.chrome.error) return false;
  const code = LOAD_H + '(async function () { const n = await H.scratchNode({ shared: true, servers: ["spirit.app.testicle"] });' +
    ' const p = await H.providedPage(H.findChrome());' +
    ' const served = await H.until(function () { return fetch(n.base + "/spirit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.verb", args: { branch: "spirit.app.testicle", which: "" } }) }).then(function (r) { return r.json(); }).then(function (b) { return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; }, function () { return false; }); }, 30000);' +
    ' const title = p && p.evaluate ? await p.evaluate("1 + 1") : null;' +
    ' console.log("@@" + JSON.stringify({ base: n.base, run: n.run || "", root: n.root || "", served: served, page: title === 2, port: p && p.port })); try { p.kid.kill(); } catch (e) {} process.exit(0); }());';
  const kid = nodeChild(['-e', code], { cwd: RUN, env: Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: HANDED.node.base, SPIRIT_MOUNT_RUN: HANDED.node.run, SPIRIT_CHROME_PORT: String(HANDED.chrome.port) }) });
  kid.closeInput();
  const own = { nodes: new Set(), chromes: new Set() };
  let ended = false;
  const done = kid.done.then(function () { ended = true; });
  const t0 = Date.now();
  while (!ended && Date.now() - t0 < 60000) {
    try {
      const rows = jobRun.runSync({ command: 'ps', args: ['-eo', 'pid=,ppid=,args='] }).stdout.split('\n');
      const kids = {}, args = {};
      rows.forEach(function (l) { const m = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l); if (m) { (kids[m[2]] = kids[m[2]] || []).push(m[1]); args[m[1]] = m[3]; } });
      const walk = function (p) { (kids[p] || []).forEach(function (k) { if (/spirit\/server\/script\.js --port/.test(args[k])) own.nodes.add(k); else if (/chrome/.test(args[k]) && /--headless/.test(args[k]) && !/--type=/.test(args[k])) own.chromes.add(k); walk(k); }); };
      walk(String(kid.pid));
    } catch (e) {  }
    await sleep(50);
  }
  if (!ended) { kid.kill(); await done; }
  const was = HANDED.node;
  HANDED.node = null;
  await was.release();
  const m = /@@(.*)/.exec(kid.out);
  let r = null; try { r = m ? JSON.parse(m[1]) : null; } catch (e) { r = null; }
  if (!r) return false;
  if (own.nodes.size) return false;
  if (own.chromes.size) return false;
  if (r.base !== was.base) return false;
  if (path.resolve(String(r.run || '.')) !== path.resolve(was.run)) return false;
  if (!r.served) return false;
  if (!r.page || String(r.port) !== String(HANDED.chrome.port)) return false;
  return true;
}, { why: 'a child process asks a node and a page, watched, then the node is released' });
});

const RS = {};
const HANDOFF = [];
const keyIn = function (run) { try { return JSON.parse(require('fs').readFileSync(require('path').join(run, 'spirit', 'state', 'identity.json'), 'utf8')).publicKey || ''; } catch (e) { return ''; } };
const pidOf = function (n) { const L = spirit.requireScript('spirit/testicle/labNodes/script.js'); try { return require('fs').readFileSync(require('path').join(L.NODES, require('path').basename(n.root) + '.pid'), 'utf8').trim().split(/\s+/)[0]; } catch (e) { return ''; } };
const answersAt = function (base) { return H.labCall(new URL(base).port, 'spirit.branch').then(function (r) { return r.status === 200; }); };
test.after(async function () {
  if (!RS.n || !RS.n.base) return;
  if (RS.busy) { try { await RS.busy; } catch (e) {  } }
  if (!(await answersAt(RS.n.base))) await RS.r.start();
});
test.run('the provided node\'s stop leaves its address answering nothing', 0.4, async function () {
  RS.n = await H.providedNode({});
  if (!RS.n.up) return false;
  RS.r = R.restarter(RS.n);
  RS.pid = pidOf(RS.n);
  RS.stopped = await (RS.busy = RS.r.stop());
  return (RS.stopped && !(await answersAt(RS.n.base))) || false;
}, { why: 'it stops the provided node and waits until its address answers nothing' });
test.run('the provided node\'s start brings it back on the same address', 0.4, async function () {
  if (!RS.stopped) return false;
  RS.started = await (RS.busy = RS.r.start());
  return (RS.started && (await answersAt(RS.n.base))) || false;
}, { why: 'it starts the provided node again and waits until it answers' });
test.run('the node started again is noted as the lab node\'s, so the world\'s release stops it', 0.4, function () {
  if (!RS.started) return false;
  const now = pidOf(RS.n);
  return (!!now && now !== RS.pid) || false;
});
const RC = { before: 0 };
test.run('a face page opens, its stream handing a subscriber the node\'s snapshot', 0.2, async function () {
  RC.node = await H.providedNode({});
  RC.page = await H.providedPage(H.findChrome());
  if (!RC.node.up || !RC.page || RC.page.error) return false;
  await RC.page.send('Page.navigate', { url: RC.node.base + '/' });
  await H.until(function () { return RC.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 30000);
  await RC.page.evaluate('window.spirit.readyPromise.then(function () { window.zzHeard = 0; window.spirit.eventStream.subscribe({ onSnapshot: function () { window.zzHeard += 1; }, onUpdate: function () { window.zzHeard += 1; } }); return true; })');
  const ok = await H.until(function () { return RC.page.evaluate('(window.zzHeard || 0) > 0'); }, 20000);
  RC.before = await RC.page.evaluate('window.zzHeard || 0');
  return !!ok || false;
}, { why: 'it opens a face page and waits for its stream' });
test.run('after its node restarts on the same port, the page\'s stream comes back by itself: the node is heard again within 60 s', 0.8, async function () {
  if (!RC.before) return false;
  await RC.node.restart();
  const back = await H.until(function () { return RC.page.evaluate('(window.zzHeard || 0) > ' + RC.before); }, 60000);
  return !!back || false;
}, { why: 'it restarts the node and waits for the stream' });
const parentOf = function (pid) {
  try {
    if (process.platform === 'win32') return Number(jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-Command', '(Get-CimInstance Win32_Process -Filter "ProcessId=' + pid + '").ParentProcessId'] }).stdout.trim());
    return Number(require('fs').readFileSync('/proc/' + pid + '/stat', 'utf8').replace(/^.*\)\s+\S+\s+/, '').split(' ')[0]);
  } catch (e) { return NaN; }
};
const envOf = function (pid) {
  if (process.platform === 'win32') return null;
  try { return require('fs').readFileSync('/proc/' + pid + '/environ', 'latin1'); } catch (e) { return null; }
};
test.run('the node started again is no process the suite left: its parent is not the suite, and where its environment can be read it holds no SPIRIT_ variable', 0.4, function () {
  if (!RS.started) return false;
  const pid = Number(pidOf(RS.n));
  const p = parentOf(pid);
  const e = envOf(pid);
  const clean = e === null ? process.platform === 'win32' : e.split('\0').every(function (kv) { return !/^SPIRIT_/.test(kv); });
  return (Number.isFinite(p) && p !== process.pid && clean) || false;
}, { why: 'on Windows it asks PowerShell for the parent' });
test.run('the provided node\'s restart stops it and brings it back on the same address', 0.4, async function () {
  if (!RS.started) return false;
  const before = pidOf(RS.n);
  const up = await (RS.busy = RS.r.restart());
  return (up && (await answersAt(RS.n.base)) && pidOf(RS.n) !== before) || false;
}, { why: 'it restarts the provided node and waits until it answers' });

{
  let node, chrome, made, asked0 = 0;
  test.run('a search on the provided node\'s face page, asking through its own search and refreshed as its mounter does, draws its first answer', 0.2, async function () {
    node = await H.providedNode();
    chrome = await H.providedPage(H.findChrome());
    if (!node.up || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await H.until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/script.js"); }).then(function () { ' +
      'window.__r = { asked: 0, up: false }; spirit.eventStream.subscribe({ onConnection: function (u) { if (u) window.__r.up = true; } }); var b = document.createElement("div"); b.id = "zz-r"; b.style.cssText = "width:400px;height:300px"; document.body.appendChild(b); ' +
      'window.__r.h = spirit.element.search.create(b, { verb: "zz.search", columns: [{ field: "name", label: "Name" }], name: function (r) { return r.name; }, ' +
      '  search: function () { window.__r.asked += 1; var n = window.__r.asked; return Promise.resolve({ status: 200, body: { items: [{ key: "k" + n, label: JSON.stringify({ name: "answer " + n }) }], more: false } }); } }); ' +
      'window.__r.h.refresh(); return "made"; }, function () { return null; })');
    if (made !== 'made') return false;
    const first = await H.until(function () { return chrome.evaluate('window.__r.asked >= 1 && document.body.innerText.indexOf("answer 1") !== -1'); }, 10000);
    const linked = await H.until(function () { return chrome.evaluate('window.__r.up === true'); }, 15000);
    asked0 = await chrome.evaluate('window.__r.asked');
    return (!!first && !!linked) || false;
  }, { setup: true, why: 'it opens Chrome on the provided node and waits for the stream' });
  test.run('when the node restarts under the search and the stream is back, the search asks once more by itself, nothing typed', 0.8, async function () {
    if (made !== 'made') return false;
    await (RS.busy = R.restarter(node).restart());
    if (!node.up) return false;
    const again = await H.until(function () { return chrome.evaluate('window.__r.asked > ' + asked0); }, 15000);
    return !!again || false;
  }, { why: 'it restarts the node and waits for the search' });
  test.run('the new answer is merged, so the row the search held and the row it brought are both drawn', 0.8, async function () {
    if (made !== 'made') return false;
    const text = String(await chrome.evaluate('document.body.innerText'));
    return (text.indexOf('answer 1') !== -1 && text.indexOf('answer 2') !== -1) || false;
  }, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (chrome && chrome.kid) chrome.kid.kill();
  };
  test.after(free);
}

const AGENT = 'spirit.app.agent';
const call = function (base, verb, args) { return H.labCall(new URL(base).port, verb, args); };
const debugAnswers = function (r) { return r.status === 200 && !!r.body && typeof r.body.debug === 'boolean'; };
const serverUp = function (base) { return H.until(function () { return call(base, AGENT + '.debug', {}).then(debugAnswers); }, 30000); };
test.after(async function () {
  if (!RS.n || !RS.n.base || RS.agentWasOn !== false) return;
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: false });
});
test.after(async function () {
  if (!RS.n || !RS.n.base || !RS.persona) return;
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: true });
  await serverUp(RS.n.base);
  await call(RS.n.base, AGENT + '.persona.delete', { id: RS.persona });
  if (RS.agentWasOn === false) await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: false });
});
test.run('a persona row is made before the restart', 0.2, async function () {
  if (!RS.started) return false;
  RS.agentWasOn = debugAnswers(await call(RS.n.base, AGENT + '.debug', {}));
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: true });
  await serverUp(RS.n.base);
  const made = await call(RS.n.base, AGENT + '.persona.add', { icon: '🧙', label: 'zzPersona', persona: 'zz' });
  RS.persona = made.body && made.body.id;
  return !!RS.persona || false;
}, { setup: true, why: 'it switches the agent on and waits for its server' });
test.run('a restarted node starts the active agent\'s server', 0.2, async function () {
  if (!RS.started) return false;
  if (RS.agentWasOn === undefined) RS.agentWasOn = debugAnswers(await call(RS.n.base, AGENT + '.debug', {}));
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: true });
  await serverUp(RS.n.base);
  return (await (RS.busy = RS.r.restart()) && await serverUp(RS.n.base)) ? true : false;
}, { why: 'it restarts the provided node' });
test.run('after the restart, the agent\'s tile opens the app', 0.2, async function () {
  if (!RS.persona) return false;
  const r = await call(RS.n.base, AGENT + '.persona.search', { text: '' });
  return (r.status === 200 && !!r.body && Array.isArray(r.body.items)) || false;
});
test.run('the persona row made before the restart is there', 0.2, async function () {
  if (!RS.persona) return false;
  const r = await call(RS.n.base, AGENT + '.persona.search', { text: 'zzPersona' });
  return (r.status === 200 && !!r.body && (r.body.items || []).some(function (i) { return i.key === RS.persona || String(i.label).indexOf('zzPersona') !== -1; })) || false;
});
test.run('the server starts with DEBUG on after the node restarts too', 0.2, async function () {
  if (!RS.persona) return false;
  await call(RS.n.base, AGENT + '.debug', { on: true });
  if (!(await (RS.busy = RS.r.restart()))) return false;
  await serverUp(RS.n.base);
  const on = (((await call(RS.n.base, AGENT + '.debug', {})).body) || {}).debug === true;
  await call(RS.n.base, AGENT + '.debug', { on: false });
  return on || false;
}, { why: 'it restarts the node and waits for the server' });

const R_RESTART = R;
test.forScript('spirit/element/search/icon/list/script.js', function () {
const fs = require('fs');
const path = require('path');
const http = require('http');
const RUN = spirit.runRoot;
const LOADER = spirit;
const { providedNode, providedRelay, providedPage, findChrome, until, labCall } = H;
const SET = 'spirit/iconSet.json';
const OWN = 'spirit/state/app/icons/data/iconSet.json';
const DOMAIN = 'localhost';
const NAME = 'icons';
const MAIL = 'bert@example.org';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function source(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } }

async function home(base, verb, args) {
  return labCall(new URL(base).port, verb, args);
}
function facePost(relay, p, body, sid) {
  return new Promise(function (resolve) {
    const b = JSON.stringify(body);
    const host = NAME + '.' + DOMAIN + ':' + relay.port;
    const headers = { Host: host, Origin: 'http://' + host, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) };
    if (sid) headers.Cookie = 'spirit_face=' + sid;
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: 'POST', headers: headers }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(b);
  });
}
async function faceOf(N, R) {
  const seats = await home(N.base, 'spirit.contact.search', { q: '', relay: true, seated: true });
  for (const it of (seats.body && seats.body.items) || []) {
    let row = {};
    try { row = JSON.parse(it.label); } catch (e) { row = {}; }
    const url = String(row.url || '').replace(/\/+$/, '');
    if (/^http:\/\/127\.0\.0\.1:\d+$/.test(url) && url !== String(R.base).replace(/\/+$/, '')) await home(N.base, 'spirit.contact.leave', { key: it.key });
  }
  await home(N.base, 'spirit.contact.leave', { key: R.relayKey });
  await home(N.base, 'spirit.contact.forget', { publicKey: R.relayKey });
  await home(N.base, 'spirit.contact.add', { url: R.base, label: 'scratch' });
  let mail = await R.mails();
  const before = mail.length;
  await home(N.base, 'spirit.contact.join', { key: R.relayKey, email: MAIL });
  await until(function () { return R.mails().then(function (m) { mail = m; return m.length > before; }); }, 5000);
  const code = mail[before] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(mail[before].text)) || [])[1];
  if (!code) return {};
  await home(N.base, 'spirit.contact.join', { key: R.relayKey, email: MAIL, code: code });
  let f = null;
  await until(function () { return home(N.base, 'spirit.contact.face', { key: R.relayKey, name: NAME }).then(function (r) { f = r; return r.status === 200; }); }, 20000);
  if (!f || f.status !== 200) return {};
  await until(function () { return facePost(R, '/spirit', { call: 'spirit.relay.face.state', args: {} }).then(function (s) { return s.status === 200; }); }, 15000);
  const from = (await R.mails()).length;
  await facePost(R, '/spirit', { call: 'spirit.relay.face.login', args: { text: MAIL } });
  await until(function () { return R.mails().then(function (m) { mail = m; return m.length > from; }); }, 5000);
  const token = mail[from] && String(mail[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await facePost(R, '/spirit', { call: 'spirit.relay.face.login', args: { text: token } });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}

const MAKE = '(function () {' +
  ' return window.spirit.readyPromise.then(function () { if (window.__asks) return null; window.__asks = []; window.__watches = [];' +
  '  return Promise.resolve(window.spirit.requireScript("spirit/fs/script.js")).then(function (f) {' +
  '  window.__fs = f; var read = f.loadFile; f.loadFile = function (p) { window.__asks.push(String(p)); return read.apply(this, arguments); }; }); }).then(function () {' +
  '  return window.spirit.requireScript("spirit/element/search/icon/list/script.js"); }).then(function () { var F = window.__fs.client;' +
  '   if (!F.__kept) { F.__kept = true; var watch = F.watch; F.watch = function (p) { window.__watches.push(typeof p === "function" ? "the tree" : String(p)); return watch.apply(this, arguments); }; }' +
  '   var box = document.body.appendChild(document.createElement("div")); box.style.cssText = "position:fixed;left:0;top:0;width:600px;height:400px;display:flex;flex-direction:column;background:#fff;z-index:99999";' +
  '   window.__list = window.spirit.element.search.icon.list.create(box, { face: "pane" }); window.__box = box; return "made"; }); })';
const SEEN = 'JSON.stringify({ asks: (window.__asks || []).filter(function (p) { return /iconSet\\.json$/.test(p); }), watches: (window.__watches || []).filter(function (p) { return /iconSet\\.json$/.test(p) || p === "the tree"; }), SET: window.spirit.element.search.icon.list.SET })';
const FINDS = function (word) {
  return '(function () { var i = [].filter.call(window.__box.querySelectorAll("input"), function (x) { return x.getClientRects().length && x.type !== "checkbox"; })[0]; i.value = ' + JSON.stringify(word) + '; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()';
};

let tracked = [], set = {}, glyphs = [], PLANTED = '', N, R, chrome, open, made, seen, lastOnly, lastWord, shows, lacks, one, atHome, F, FACE;
test.after(async function () {
  if (chrome && chrome.kid) chrome.kid.kill();
  if (R && R.stop) await R.stop();
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
});
test.run('the provided node, the provided relay and Chrome come up', 0.2, async function () {
  const where = findChrome();
  if (!where) return false;
  set = parsed(source(SET)) || {};
  glyphs = Object.keys(set);
  for (let c = 0x1F980; c < 0x1FB00 && !PLANTED; c++) { const g = String.fromCodePoint(c); if (!glyphs.includes(g)) PLANTED = g; }
  if (!PLANTED || !glyphs.length) return false;
  N = await providedNode({});
  R = await providedRelay();
  if (!N.up || !R.up || R.domain !== DOMAIN) return false;
  const own = path.join(N.root, 'spirit', 'run', OWN);
  fs.mkdirSync(path.dirname(own), { recursive: true });
  fs.writeFileSync(own, JSON.stringify({ [PLANTED]: ['planted'] }));
  const c = await providedPage(where);
  if (c.error) { if (c.kid) chrome = c; return false; }
  chrome = c;
  open = async function (url) {
    await chrome.send('Page.navigate', { url: url });
    await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  };
  made = async function () { return chrome.evaluate(MAKE + '()').catch(function () { return null; }); };
  seen = function () { return chrome.evaluate(SEEN).then(parsed); };
  const words = {};
  glyphs.forEach(function (g) { set[g].forEach(function (w) { words[w] = (words[w] || 0) + 1; }); });
  lastOnly = glyphs.slice().reverse().filter(function (g) { return set[g].some(function (w) { return words[w] === 1 && /^[a-z]{4,}$/.test(w); }); })[0];
  lastWord = set[lastOnly].filter(function (w) { return words[w] === 1 && /^[a-z]{4,}$/.test(w); })[0];
  shows = async function (word, glyph) {
    await chrome.evaluate(FINDS(word));
    return !!(await until(function () { return chrome.evaluate('window.__box.innerText').then(function (x) { return String(x).indexOf(glyph) !== -1; }); }, 6000));
  };
  lacks = async function (word, glyph) {
    await chrome.evaluate(FINDS(word));
    return !!(await until(function () { return chrome.evaluate('window.__box.innerText').then(function (x) { return String(x).indexOf(lastOnly) === -1 && String(x).indexOf(glyph) === -1; }); }, 6000));
  };
  return true;
}, { setup: true, why: 'it asks the provided node, is handed the provided relay and opens Chrome' });

test.run('the list is made', 0.2, async function () {
  if (!open) return false;
  await open(N.base + '/');
  one = await made();
  return one === 'made' ? true : false;
}, { why: 'it opens the face page and makes the list' });
test.run('it finds the file\'s last icon by its word', 0.2, async function () {
  if (one !== 'made') return false;
  return (await shows(lastWord, lastOnly)) ? true : false;
}, { why: 'it waits for the list to find the word' });
test.run('it does not find the glyph of the Icons app\'s own file', 0.2, async function () {
  if (one !== 'made') return false;
  return (await lacks('planted', PLANTED)) ? true : false;
}, { why: 'it searches and waits for the rows before to go' });
test.run('its file is spirit/iconSet.json', 0.2, async function () {
  if (one !== 'made') return false;
  atHome = await seen();
  return atHome.SET === SET ? true : false;
});
test.run('it reads that file and no other, through spirit.fs.api.loadFile', 0.2, function () {
  if (!atHome) return false;
  return JSON.stringify(atHome.asks) === JSON.stringify([SET]) ? true : false;
});

test.run('the list watches the file\'s row, and the fs tree for a reconnect', 0.2, function () {
  if (!atHome) return false;
  return JSON.stringify(atHome.watches.slice().sort()) === JSON.stringify([SET, 'the tree']) ? true : false;
});
test.run('the rows stay after the stream connects', 0.2, async function () {
  if (one !== 'made') return false;
  await chrome.evaluate('window.__sameLoad = true; window.__back = 0; new Promise(function (r) { window.spirit.eventStream.subscribe({ onSnapshot: function () { r(1); }, onReconnect: function () { window.__back += 1; } }); })');
  return (await shows(lastWord, lastOnly)) ? true : false;
}, { why: 'it waits for the stream, then for the list to find the word' });
test.run('a second list on the page has them too', 0.2, async function () {
  if (one !== 'made') return false;
  const two = await made();
  return two === 'made' && await shows(lastWord, lastOnly) ? true : false;
}, { why: 'it makes a second list and waits for its rows' });
test.run('the file was read once for both lists', 0.2, async function () {
  if (one !== 'made') return false;
  const asks = (await seen()).asks;
  return asks.length === 1 ? true : false;
});
test.run('the node goes away and comes back while the page stays open', 0.2, async function () {
  if (one !== 'made') return false;
  const RN = R_RESTART.restarter(N);
  const stopped = await (RS.busy = RN.stop());
  if (!stopped) return false;
  await (RS.busy = RN.start());
  const back = await until(function () { return home(N.base, 'spirit.card').then(function (r) { return r.status === 200; }, function () { return false; }); }, 30000);
  return !!back ? true : false;
}, { why: 'it stops the provided node and waits for it to start again' });
test.run('the rows are still there after the reconnect', 0.2, async function () {
  if (one !== 'made') return false;
  if (!(await until(function () { return chrome.evaluate('window.__back > 0'); }, 20000))) return false;
  return (await shows(lastWord, lastOnly)) ? true : false;
}, { why: 'it waits for the stream to come back, then for the list to find the word' });
test.run('after the reconnect the file is not read again, since the page kept the set', 0.2, async function () {
  if (one !== 'made') return false;
  const asks = (await seen()).asks;
  return asks.length === 1 ? true : false;
});
test.run('all of this happens on the one load of the page', 0.2, async function () {
  if (one !== 'made') return false;
  return (await chrome.evaluate('window.__sameLoad === true')) === true ? true : false;
});

test.run('the open page has the changed file with no reload', 0.2, async function () {
  if (one !== 'made') return false;
  fs.writeFileSync(path.join(N.root, 'spirit', 'run', SET), JSON.stringify(Object.assign({}, set, { [PLANTED]: ['committedword'] })));
  return (await shows('committedword', PLANTED)) ? true : false;
}, { why: 'it waits for the changed file to reach the page' });
test.run('the changed file arrives on the same load of the page', 0.2, async function () {
  if (one !== 'made') return false;
  return (await chrome.evaluate('window.__sameLoad === true')) === true ? true : false;
});
test.run('with the file put back, the page has the planted glyph no more', 0.2, async function () {
  if (one !== 'made') return false;
  fs.writeFileSync(path.join(N.root, 'spirit', 'run', SET), JSON.stringify(set));
  await chrome.evaluate(FINDS('committedword'));
  return !!(await until(function () { return chrome.evaluate('window.__box.innerText').then(function (x) { return String(x).indexOf(PLANTED) === -1; }); }, 6000)) ? true : false;
}, { why: 'it waits for the file put back to reach the page' });

test.run('a real node has a real face, logged in', 0.2, async function () {
  if (!open) return false;
  F = await faceOf(N, R);
  return !!F.sid ? true : false;
}, { why: 'it logs a face in through the provided relay' });
test.run('a relay not faceable gives no face that reads the set file', 0.8, async function () {
  if (!F || !F.sid) return false;
  FACE = 'http://' + NAME + '.' + DOMAIN + ':' + R.port + '/';
  await chrome.send('Network.setCookie', { name: 'spirit_face', value: F.sid, url: FACE, path: '/' });
  const r = await facePost(R, '/spirit', { call: 'spirit.fs.load', args: { path: SET } }, F.sid);
  return r.status >= 400 && r.status < 500 && r.text.indexOf('"text"') === -1 ? true : false;
}, { why: 'it asks the relay as the face' });

test.run('the relay is made faceable at home', 0.2, async function () {
  if (!FACE) return false;
  const faceable = await home(N.base, 'spirit.contact.faceable', { key: R.relayKey, faceable: true });
  return faceable.status === 200 ? true : false;
}, { why: 'it asks the node to make the relay faceable' });
test.run('a fresh face, once faceable, has the set too', 0.2, async function () {
  if (!FACE) return false;
  await open(FACE);
  return (await made()) === 'made' && await shows(lastWord, lastOnly) ? true : false;
}, { why: 'it opens the face and waits for the rows' });
test.run('the faces get the set through one read of the file', 0.2, async function () {
  if (!FACE) return false;
  const asks = (await seen()).asks;
  return JSON.stringify(asks) === JSON.stringify([SET]) ? true : false;
});
});

test.forScript('spirit/relay/server/script.js', function () {
const path = require('path');
const LOADER = spirit;
const http = require('http');
const net = require('net');
const { sleep, until: when, scratchRelay, scratchFaceRelay, scratchNode, providedNode, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const FP = { R: null };
function own() { return 'https://' + FP.R.members.harbour.host; }
const ASK_MS = 10000;
let HOST = '';
function raw(base, head, body, opts) {
  const u = new URL(base);
  const o = opts || {};
  return new Promise(function (resolve) {
    let got = '';
    let done = false;
    const s = net.connect(Number(u.port), u.hostname);
    const finish = function (r) { if (done) return; done = true; s.destroy(); resolve(r); };
    when(function () { return done; }, o.ms || ASK_MS).then(function (came) { if (!came) finish(got ? answer() : { hung: true }); });
    function answer() { const m = /^HTTP\/1\.[01] (\d{3})/.exec(got); return { status: m ? Number(m[1]) : 0, text: got.slice(got.indexOf('\r\n\r\n') + 4, got.indexOf('\r\n\r\n') + 304) }; }
    s.on('connect', function () { s.write(head); if (body) s.write(body); });
    s.on('data', function (d) { got += d.toString('latin1'); if (/\r\n\r\n/.test(got) && o.keepOpen) finish(answer()); });
    s.on('end', function () { finish(got ? answer() : { status: 0, text: '' }); });
    s.on('error', function (e) { finish(got ? answer() : { error: true }); });
  });
}
function postHead(p, len, type, host, extra) {
  return 'POST ' + p + ' HTTP/1.1\r\nHost: ' + (host || HOST) + '\r\nConnection: close\r\n' + (type === null ? '' : 'Content-Type: ' + (type || 'application/json') + '\r\n') + (extra || '') + 'Content-Length: ' + len + '\r\n\r\n';
}
function callBody(d, body) {
  const g = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
  return d.upload ? g : Buffer.concat([Buffer.from('{"call":"spirit.relay.' + d.verb + '","args":', 'utf8'), g, Buffer.from('}', 'utf8')]);
}
function callHead(d, len, type, host, extra) { return postHead('/spirit', len, type, host, (d.upload ? 'X-Spirit-Call: spirit.relay.' + d.verb + '\r\n' : '') + (extra || '')); }
function call(base, d, body, host, extra, opts) { const b = callBody(d, body); return raw(base, callHead(d, b.length, undefined, host, extra), b, opts); }
function post(base, verb, args, host) { return call(base, { verb: verb }, args, host); }
const G = { relay: null, base: '', plain: null, list: null, verbs: {}, RAWS: [], ASKS: [], killer: false, hungAfter: [], thrown: false };
function signed(id, text) {
  const A = G.relay.auth;
  const m = A.postMessage(id.publicKey, '', text);
  return { from: id.publicKey, to: '', text: text, sig: A.sign(id.privateKey, m) };
}
const OWN = LOADER.requireScript('spirit/relay/server/script.js').OWN;
function asked(id, e) {
  const body = (e && e.body) || {};
  const v = typeof body === 'object' ? (Object.keys(body)[0] || '') : '';
  const verb = OWN.indexOf(v) !== -1 ? v : 'card';
  const args = v === 'card' ? { card: body.card } : body[v];
  const packet = signed(id, JSON.stringify({ call: 'spirit.relay.' + verb, args: args }));
  delete packet.to;
  return { verb: verb, args: packet };
}
const BA = { R: null, got: {} };
async function answered(headers) {
  const R = BA.R;
  const m = R.members.harbour;
  const from = R.lines.length;
  const viewer = new Promise(function (resolve) {
    const b = JSON.stringify({ call: 'spirit.relay.face.call', args: { request: JSON.stringify({ call: 'spirit.card', args: {} }) } });
    const q = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: { Host: m.host, Origin: 'https://' + m.host, Cookie: 'spirit_face=' + m.sid, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) { r.resume(); resolve(r.statusCode); });
    q.setTimeout(3000, function () { resolve(0); q.destroy(); });
    q.on('error', function () { resolve(0); });
    q.end(b);
  });
  let line = null;
  for (let i = 0; i < 100 && !line; i++) { await sleep(20); line = R.lines.slice(from).filter(function (l) { return /^event: face\n/.test(l.line); })[0]; }
  const id = line ? (/"id":"([^"]+)"/.exec(line.line) || [])[1] : '';
  if (!id) return { viewer: 0, noCall: true };
  const sig = R.auth.sign(m.privateKey, R.auth.faceMessage(m.publicKey, R.relayKey, id));
  let head = 'POST /spirit HTTP/1.1\r\nHost: ' + new URL(R.base).host + '\r\nConnection: close\r\nX-Spirit-Call: spirit.relay.face.answer\r\nX-Spirit-Id: ' + id + '\r\nX-Spirit-From: ' + m.publicKey + '\r\nX-Spirit-Sig: ' + sig + '\r\n';
  Object.keys(headers).forEach(function (k) { head += k + ': ' + headers[k] + '\r\n'; });
  head += 'Content-Length: 1\r\n\r\n';
  await raw(R.base, head, 'x', { ms: 3000 });
  return { viewer: await viewer };
}
const HN = { R: null, R2: null, plain: null, hinted: null };

const NA = { a: null, relay: null, ka: '', rk: '', stream: null, card: null, own: null, relayTree: null };
test.after(async function () {
  try { if (NA.stream) NA.stream.close(); } catch (e) {  }
  for (const n of [NA.a, NA.relay]) { try { if (n) await n.release(); } catch (e) {  } }
});
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const relayAuth = LOADER.requireScript('spirit/relayAuth/script.js');
const trunkNA = function (names) {
  return (Array.isArray(names) ? names : []).filter(function (k) { return /^spirit\./.test(k) && !/^spirit\.app(\.|$)/.test(k); });
};
const parsedNA = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function askNA(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  return labCall(n.port, call, args);
}
function claimed(n, args) { return when(function () { return askNA(n, 'spirit.contact.claim', args).then(function (r) { return r.status === 201; }); }, 15000); }
function listenNA(n) {
  const out = { events: [], close: function () {} };
  const ctl = new AbortController();
  out.close = function () { ctl.abort(); };
  fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal })
    .then(async function (r) {
      const dec = new TextDecoder();
      let buf = '';
      for await (const chunk of r.body) {
        buf += dec.decode(chunk, { stream: true });
        let cut = buf.indexOf('\n\n');
        while (cut !== -1) {
          const block = buf.slice(0, cut);
          buf = buf.slice(cut + 2);
          const kind = (block.match(/^event: (.*)$/m) || [])[1];
          const data = (block.match(/^data: (.*)$/m) || [])[1];
          if (kind) out.events.push({ kind: kind, data: parsedNA(data) });
          cut = buf.indexOf('\n\n');
        }
      }
    }).catch(function () {  });
  return out;
}
test.run('a scratch node seated as the owner of a scratch relay comes up', 0.2, async function () {
  for (const k of ['R', 'R2']) { const r = HN[k]; HN[k] = null; try { if (r && r.release) await r.release(); else if (r && r.stop) await r.stop(); } catch (e) {  } }
  NA.a = await scratchNode({ start: false });
  if (!NA.a) return false;
  if (!relayAuth.loadIdentity(NA.a.run)) relayAuth.saveIdentity(NA.a.run, relayAuth.generateIdentity(''));
  const owner = relayAuth.loadIdentity(NA.a.run);
  if (!owner) return false;
  NA.ka = owner.publicKey;
  await LOADER.requireScript('spirit/testicle/headLessChrome/script.js').lendRelays();
  const both = await Promise.all([NA.a.start(), scratchRelay({ owner: owner })]);
  NA.relay = both[1];
  if (!both[0] || !NA.relay || !NA.relay.up) return false;
  NA.rk = keyIn(NA.relay.run);
  if ((await askNA(NA.a, 'spirit.contact.add', { url: NA.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  NA.stream = listenNA(NA.a);
  if (!(await claimed(NA.a, { key: NA.rk, name: 'zzown' }))) return false;
  const ownB = (await askNA(NA.a, 'spirit.branch', {})).body;
  NA.own = ownB && Array.isArray(ownB.branches) ? ownB.branches : null;
  return Array.isArray(NA.own) || false;
}, { setup: true, why: 'it starts a scratch relay and a scratch node and seats it; every relay check after it runs on them' });
test.run('the relay answers the plain card ask as a node does: its receipt carries its node card, signed by the relay', 0.4, async function () {
  if (!NA.rk || !NA.stream) return false;
  const r = await askNA(NA.a, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ v: 1, body: { card: true } }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return false;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = NA.stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(50);
  }
  const fields = end && end.data.status === 'delivered' && typeof end.data.text === 'string' ? nodeCard.verify(end.data.text) : null;
  return (!!fields && fields.publicKey === NA.rk) || false;
}, { why: 'it waits up to 15 s for the card post to end' });
async function peerAskNA(call, args, to) {
  const body = { call: call, args: args || {} };
  const code = 'const S = require(' + JSON.stringify(path.join(NA.a.run, 'spirit', 'script.js')) + ');' +
    'Promise.resolve(S.peerPost(' + JSON.stringify(to || NA.rk) + ', "call", ' + JSON.stringify(body) + ')).then(function (r) { process.stdout.write("\\n@@" + JSON.stringify(r === undefined ? null : r) + "\\n"); process.exit(0); }, function () { process.stdout.write("\\n@@null\\n"); process.exit(0); });';
  const out = (await childNode.runAsync({ args: ['-e', code], cwd: NA.a.run, limitMs: 25000 })).stdout;
  const m = /\n@@(.*)\n/.exec(out);
  return m ? parsedNA(m[1]) : null;
}
test.run('the relay answers spirit.branch, as introSpector asks any peer, with its branch names', 0.4, async function () {
  if (!NA.rk || !NA.a) return false;
  const got = await peerAskNA('spirit.branch', {});
  NA.relayTree = got && Array.isArray(got.branches) ? got.branches : null;
  return (!!NA.relayTree && NA.relayTree.length > 0 && NA.relayTree.every(function (n) { return typeof n === 'string'; })) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('the relay\'s branch names hold spirit.relay, one more branch beside a node\'s', 0.4, function () {
  return (!!NA.relayTree && NA.relayTree.indexOf('spirit.relay') !== -1) || false;
});
test.run('the relay\'s branch names hold every trunk branch a peer may reach that a node\'s own answer names, answered by the node\'s own code', 0.4, function () {
  if (!NA.relayTree || !NA.own) return false;
  const trunk = trunkNA(NA.own).filter(function (k) { return k !== 'spirit.peer'; });
  return (trunk.length > 0 && trunk.every(function (k) { return NA.relayTree.indexOf(k) !== -1; })) || false;
});
test.run('asked spirit.verb for spirit.relay, the relay answers its owner every verb of spirit/relay/script.js, sorted, nothing else', 0.4, async function () {
  if (!NA.rk || !NA.a) return false;
  const got = await peerAskNA('spirit.verb', { branch: 'spirit.relay', which: '' });
  let own = [];
  try { const v = ((await Promise.resolve(LOADER.requireScript('spirit/relay/script.js'))) || {}).verbs; own = (Array.isArray(v) ? v.slice() : Object.keys(v || {})).sort(); } catch (e) { own = []; }
  const verbs = got && Array.isArray(got.verbs) ? got.verbs : null;
  return (own.length > 0 && !!verbs && JSON.stringify(verbs) === JSON.stringify(own)) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
const nodeStore = LOADER.requireScript('spirit/nodeStore/script.js');
const ONE = { b: null, kb: '', streamB: null, labelled: null, seated: false };
test.after(async function () {
  try { if (ONE.streamB) ONE.streamB.close(); } catch (e) {  }
  try { if (ONE.b) await ONE.b.release(); } catch (e) {  }
});
function relayRow(key) {
  if (!NA.relay || !key) return null;
  let s = null;
  try {
    s = nodeStore.open(NA.relay.run);
    return s && s.contact && typeof s.contact.get === 'function' ? s.contact.get(key) : null;
  } catch (e) { return null; } finally { try { if (s && typeof s.close === 'function') s.close(); } catch (e) {  } }
}
async function rowUntil(key, fit, ms) {
  const until = Date.now() + ms;
  let r = relayRow(key);
  while (!(r && fit(r)) && Date.now() < until) { await sleep(50); r = relayRow(key); }
  return (r && fit(r)) ? r : null;
}
async function relayAsk(n, stream, body) {
  const r = await askNA(n, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ app: 'relay', body: body }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return null;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(50);
  }
  const text = (r.body && typeof r.body.text === 'string' && r.body.text) || (end && end.data.status === 'delivered' && end.data.text) || '';
  return text ? { text: text, body: parsedNA(text) } : null;
}
test.run('a second scratch node, zzbee, comes up with the relay on its list and no seat there', 0.2, async function () {
  if (!NA.relay || !NA.relay.up) return false;
  ONE.b = await scratchNode();
  if (!ONE.b || !ONE.b.up) return false;
  ONE.kb = relayAuth.loadIdentity(ONE.b.run).publicKey;
  if ((await askNA(ONE.b, 'spirit.contact.add', { url: NA.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  ONE.streamB = listenNA(ONE.b);
  return true;
}, { setup: true, why: 'it starts a scratch node and adds the relay to its list' });
test.run('a claim on the relay writes the member\'s row in the relay\'s contact table, flagged member', 0.6, async function () {
  return !!(await rowUntil(NA.ka, function (x) { return x.member === true; }, 5000)) || false;
}, { why: 'it reads the relay\'s node.db for up to 5 s' });
test.run('spirit.contact answers its owner the same verbs on the relay as on his own node', 0.4, async function () {
  if (!NA.a || !NA.rk) return false;
  const own = await askNA(NA.a, 'spirit.verb', { branch: 'spirit.contact', which: '' });
  const there = await peerAskNA('spirit.verb', { branch: 'spirit.contact', which: '' });
  const mine = own && own.body && Array.isArray(own.body.verbs) ? own.body.verbs.slice().sort() : null;
  const theirs = there && Array.isArray(there.verbs) ? there.verbs.slice().sort() : null;
  return (!!mine && mine.length > 0 && !!theirs && JSON.stringify(mine) === JSON.stringify(theirs)) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('on the relay, a member row\'s label is the name the member sent', 0.4, function () {
  const r = relayRow(NA.ka);
  return (!!r && r.label === 'zzown') || false;
});
test.run('the owner gives a member his own name on the relay he owns', 0.2, async function () {
  if (!NA.a || !NA.rk) return false;
  ONE.labelled = await peerAskNA('spirit.contact.label', { publicKey: NA.ka, myLabel: 'Zzsecret' });
  return (!!ONE.labelled && ONE.labelled.ok !== false) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('the owner\'s search on his relay matches his own name for a member', 0.4, async function () {
  if (!ONE.labelled) return false;
  const got = await peerAskNA('spirit.contact.search', { q: 'Zzsecret' });
  const items = got && Array.isArray(got.items) ? got.items : [];
  return items.some(function (i) { return i && i.key === NA.ka; }) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('zzbee takes a seat on the relay by the owner\'s invite, and the owner holds a row for it', 0.2, async function () {
  if (!ONE.streamB || !NA.stream) return false;
  const inv = await relayAsk(NA.a, NA.stream, { invite: { label: 'zzbee', days: 1 } });
  const token = (inv && inv.body && inv.body.body && inv.body.body.invite && inv.body.body.invite.token) || '';
  if (!token) return false;
  if (!(await claimed(ONE.b, { key: NA.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' }))) return false;
  ONE.seated = await when(function () { return askNA(NA.a, 'spirit.peer.acquire', { publicKey: ONE.kb, publicLabel: 'Zz Bee' }).then(function (r) { return r.status === 201; }); }, 10000);
  return ONE.seated || false;
}, { why: 'it mints an invite through the relay and seats the second node' });
test.run('a stranger\'s search on the relay finds a member by the name the member sent', 0.4, async function () {
  if (!ONE.seated) return false;
  return !!(await when(async function () {
    ONE.byOwn = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'zzown' } });
    return !!ONE.byOwn && ONE.byOwn.text.indexOf(NA.ka) !== -1;
  }, 15000)) || false;
}, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });
test.run('a stranger\'s search on the relay is ranked by the members\' own names alone: the owner\'s own name for a member neither raises it nor is answered, nor are the face logins, the email or emailVerified', 0.6, async function () {
  if (!ONE.labelled || !ONE.byOwn || ONE.byOwn.text.indexOf(NA.ka) === -1) return false;
  const byMine = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'Zzsecret' } });
  let matches = null;
  try { matches = JSON.parse(byMine.text).body.matches; } catch (e) { matches = null; }
  if (!Array.isArray(matches) || !matches.length) return false;
  const publicOnly = matches.map(function (m) { return { publicKey: m.publicKey, publicLabel: m.publicLabel, claimedAt: Number(m.claimed) || 0, via: null }; });
  const expected = LOADER.requireScript('spirit/relay/peerRank/script.js').rank(publicOnly, 'Zzsecret').rows.map(function (r) { return r.publicKey; });
  const got = matches.map(function (m) { return m.publicKey; });
  return (JSON.stringify(got) === JSON.stringify(expected) && !/Zzsecret|faceLogins|"email"|emailVerified|myLabel/.test(byMine.text + ONE.byOwn.text)) || false;
}, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });
test.run('the owner names zzbee on his home node', 0.2, async function () {
  if (!ONE.seated) return false;
  return (await askNA(NA.a, 'spirit.contact.label', { publicKey: ONE.kb, myLabel: 'Zzbeemine' })).status === 200 || false;
});
test.run('the owner\'s own name for a contact reaches the relay he owns that holds the key', 0.6, async function () {
  if (!ONE.seated) return false;
  return !!(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzbeemine'; }, 15000)) || false;
}, { why: 'it reads the relay\'s node.db for up to 15 s' });
test.run('the name the member sent stays beside it on the relay, never overwritten', 0.4, function () {
  const r = relayRow(ONE.kb);
  return (!!r && r.label === 'zzbee' && r.myLabel === 'Zzbeemine') || false;
});
test.run('at the owner\'s next connect to his relay, his own names are sent again', 0.6, async function () {
  if (!ONE.kb || !relayRow(ONE.kb)) return false;
  const stale = await peerAskNA('spirit.contact.label', { publicKey: ONE.kb, myLabel: 'Zzstale' });
  if (!stale || stale.ok === false || !(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzstale'; }, 5000))) return false;
  await NA.a.restart();
  return !!(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzbeemine'; }, 20000)) || false;
}, { why: 'it restarts the owner\'s node and reads the relay\'s node.db for up to 20 s' });
test.run('on a relay an application for a face name is refused as a relay, where a node refuses it otherwise', 0.6, async function () {
  if (!ONE.seated) return false;
  const node = await askNA(NA.a, 'spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const there = await peerAskNA('spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const notListed = /no relay on this node/;
  return (node.status === 404 && !!node.body && notListed.test(String(node.body.error || '')) && !!there && there.ok === false &&
    there.argument !== 'key' && there.error === 'a relay applies for no face name' && (there.status === undefined || there.status === 403)) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
const P11 = { relay: null, rk: '', seated: false };
HANDOFF.push(async function () { const r = P11.relay; P11.relay = null; if (r) await r.release(); });
test.after(async function () { try { if (P11.relay) await P11.relay.release(); } catch (e) {  } });
test.run('a relay of one seat, owned by the same node, takes its owner\'s claim into that seat', 0.2, async function () {
  if (!NA.a || !NA.stream) return false;
  const first = NA.relay;
  NA.relay = null;
  if (first) { await first.release(); relayAuth.saveIdentity(first.run, relayAuth.generateIdentity('relay')); }
  P11.relay = await scratchRelay({ owner: relayAuth.loadIdentity(NA.a.run), ramLimitMB: 1 });
  if (!P11.relay || !P11.relay.up) return false;
  P11.rk = keyIn(P11.relay.run);
  if ((await askNA(NA.a, 'spirit.contact.add', { url: P11.relay.base, label: 'Zz One Seat' })).status !== 200) return false;
  NA.stream = listenNA(NA.a);
  P11.seated = await claimed(NA.a, { key: P11.rk, name: 'zzone' });
  return P11.seated || false;
}, { setup: true, why: 'it stops the first scratch relay, gives its tree a new key, starts one of one seat and seats its owner\'s node in it' });
test.run('past its one seat, the relay refuses the owner\'s invite as full', 0.6, async function () {
  if (!P11.seated) return false;
  const r = await askNA(NA.a, 'spirit.peer.post', { to: P11.rk, text: JSON.stringify({ app: 'relay', body: { invite: { label: 'zztwo', days: 1 } } }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return false;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = NA.stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(50);
  }
  const text = (r.body && typeof r.body.text === 'string' && r.body.text) || (end && end.data.status === 'delivered' && end.data.text) || '';
  const body = parsedNA(text);
  const said = body && body.body ? body.body : body;
  return (!!said && said.ok === false && said.status === 507 && /^this relay is full/.test(String(said.error || ''))) || false;
}, { why: 'it posts an invite to the relay and waits up to 15 s for its receipt' });
test.run('a node that only asked the full relay\'s card has a row there, kept by nobody: the shadow', 0.2, async function () {
  if (!P11.seated || !ONE.b || !ONE.kb) return false;
  if ((await askNA(ONE.b, 'spirit.contact.add', { url: P11.relay.base, label: 'Zz One Seat' })).status !== 200) return false;
  const until = Date.now() + 10000;
  let r = null;
  while (!r && Date.now() < until) {
    let s = null;
    try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) {  } }
    if (!r) await sleep(50);
  }
  P11.shadow = !!r && r.keep !== true && r.member !== true;
  return P11.shadow || false;
}, { why: 'it lists the relay on the second node and reads the relay\'s node.db for up to 10 s' });
test.run('past its one seat, the owner\'s add-contact on his relay is refused relay-full, and the key is not kept', 0.6, async function () {
  if (!P11.shadow) return false;
  const said = await peerAskNA('spirit.contact.accept', { publicKey: ONE.kb }, P11.rk);
  let r = null;
  let s = null;
  try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) {  } }
  return (!!said && said.ok === false && /^this relay is full/.test(String(said.error || '')) && (said.status === undefined || said.status === 507) &&
    !!r && r.keep !== true && r.member !== true) || false;
}, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
});

test.forScript('spirit/peer/server/script.js', function () {
const LOADER = spirit;
const { scratchNode, until, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const NAME = 'spirit.peer';
const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function ask(call, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null };
  return labCall(W.node.port, call, args);
}
const auth = LOADER.requireScript('spirit/relayAuth/script.js');
const W = { declared: [], node: null, own: '', relays: [] };
const { scratchRelay } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');

const T = { a: null, b: null, relay: null, ka: '', kb: '', rk: '', streamA: null, streamB: null, plain: null, card: null };
test.after(async function () {
  for (const s of [T.streamA, T.streamB]) { try { if (s) s.close(); } catch (e) {  } }
  for (const n of [T.a, T.b, T.relay]) { try { if (n) await n.release(); } catch (e) {  } }
});
const pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function askAt(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  return labCall(n.port, call, args);
}
function listen(n) {
  const out = { events: [], close: function () {} };
  const ctl = new AbortController();
  out.close = function () { ctl.abort(); };
  fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal })
    .then(async function (r) {
      const dec = new TextDecoder();
      let buf = '';
      for await (const chunk of r.body) {
        buf += dec.decode(chunk, { stream: true });
        let cut = buf.indexOf('\n\n');
        while (cut !== -1) {
          const block = buf.slice(0, cut);
          buf = buf.slice(cut + 2);
          const kind = (block.match(/^event: (.*)$/m) || [])[1];
          const data = (block.match(/^data: (.*)$/m) || [])[1];
          if (kind) out.events.push({ kind: kind, data: parsed(data), at: Date.now() });
          cut = buf.indexOf('\n\n');
        }
      }
    }).catch(function () {  });
  return out;
}
function lifeOf(hash) {
  return ((T.streamA && T.streamA.events) || []).filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash; });
}
const ENDS = ['delivered', 'failed', 'expired'];
async function ended(hash, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (lifeOf(hash).some(function (e) { return ENDS.indexOf(e.data.status) !== -1; })) return true;
    await pause(50);
  }
  return false;
}
async function postFromA(args, ms) {
  const at = Date.now();
  const r = await askAt(T.a, NAME + '.post', args);
  const answeredAt = Date.now();
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (hash) await ended(hash, ms);
  return { r: r, at: at, answeredAt: answeredAt, hash: hash, life: hash ? lifeOf(hash) : [] };
}
test.run('two scratch nodes come up seated on one scratch relay, A its owner and B a member by A\'s invite', 0.2, async function () {
  for (const free of HANDOFF.splice(0)) { try { await free(); } catch (e) {  } }
  const two = await Promise.all([scratchNode({ start: false }), scratchNode({ start: false })]);
  T.a = two[0];
  T.b = two[1];
  if (!T.a || !T.b) return false;
  for (const n of [T.a, T.b]) { if (!auth.loadIdentity(n.run)) auth.saveIdentity(n.run, auth.generateIdentity('')); }
  const owner = auth.loadIdentity(T.a.run);
  const up = await Promise.all([T.a.start(), T.b.start(), scratchRelay({ owner: owner })]);
  T.relay = up[2];
  if (!up[0] || !up[1] || !T.relay || !T.relay.up) return false;
  T.ka = owner.publicKey;
  T.kb = auth.loadIdentity(T.b.run).publicKey;
  T.rk = keyIn(T.relay.run);
  const adds = async function (n) { return (await askAt(n, 'spirit.contact.add', { url: T.relay.base, label: 'Zz Relay' })).status === 200; };
  if (!(await adds(T.a))) return false;
  T.streamA = listen(T.a);
  T.streamB = listen(T.b);
  const made = function (n, call, args) { return until(async function () { return (await askAt(n, call, args)).status === 201; }, 10000); };
  if (!(await made(T.a, 'spirit.contact.claim', { key: T.rk, name: 'zzay' }))) return false;
  const invited = function () { return postFromA({ to: T.rk, text: JSON.stringify({ app: 'relay', body: { invite: { label: 'zzbee', days: 1 } } }) }, 15000); };
  let token = '';
  await until(async function () {
    const inv = await invited();
    const delivered = inv.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
    const receipt = (inv.r.body && typeof inv.r.body.text === 'string' && inv.r.body.text) || (delivered && delivered.data.text) || '';
    const said = parsed(receipt) || {};
    token = (said.body && said.body.invite && said.body.invite.token) || '';
    return token !== '';
  }, 10000);
  if (!token || !(await adds(T.b))) return false;
  if (!(await made(T.b, 'spirit.contact.claim', { key: T.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' }))) return false;
  if (!(await made(T.a, NAME + '.acquire', { publicKey: T.kb, publicLabel: 'Zz Bee' }))) return false;
  if (!(await made(T.b, NAME + '.acquire', { publicKey: T.ka, publicLabel: 'Zz Ay' }))) return false;
  return await until(function () { return T.streamB.events.some(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.status === 'delivered'; }); }, 10000) || false;
}, { setup: true, why: 'it starts a scratch relay and two scratch nodes, restarts A and seats both, B once it holds its invite; every peer check after it runs on them' });
test.run('A\'s spirit.subscribe and B\'s are open, as a face of each opens it, each having heard its snapshot', 0.2, function () {
  return [T.streamA, T.streamB].every(function (s) { return !!s && s.events.some(function (e) { return e.kind === 'snapshot'; }); }) || false;
});
test.run('a card asked of B answers 202 with the post\'s hash, a string', 0.2, async function () {
  if (!T.kb || !T.streamA) return false;
  T.card = await postFromA({ to: T.kb, text: JSON.stringify({ v: 1, body: { card: true } }) }, 15000);
  return (T.card.r.status === 202 && typeof T.card.r.body.hash === 'string' && T.card.r.body.hash.length > 0) || false;
}, { why: 'it waits up to 15 s for the card post to end' });
test.run('the card post\'s life on A\'s stream is accepted, try 1, delivered, in that order', 0.2, function () {
  if (!T.card || !T.card.hash) return false;
  const st = T.card.life.map(function (e) { return e.data.status; });
  const tryOne = T.card.life.filter(function (e) { return e.data.status === 'try'; });
  return (same(st, ['accepted', 'try', 'delivered']) && tryOne.length === 1 && tryOne[0].data.try === 1) || false;
});
test.run('the card post\'s delivered event carries B\'s card, signed by B, as its text', 0.2, function () {
  if (!T.card || !T.card.hash) return false;
  const end = T.card.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  const fields = end && typeof end.data.text === 'string' ? nodeCard.verify(end.data.text) : null;
  return (!!fields && fields.publicKey === T.kb) || false;
});
test.run('a post to B answers 202 with its hash before its delivered event is on A\'s stream', 0.2, async function () {
  if (!T.kb || !T.streamA) return false;
  T.plain = await postFromA({ to: T.kb, text: JSON.stringify({ zz: 1 }) }, 15000);
  const end = T.plain.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  return (T.plain.r.status === 202 && !!T.plain.hash && !!end && end.at >= T.plain.answeredAt) || false;
}, { why: 'it waits up to 15 s for the post to end' });
test.run('the post\'s life on A\'s stream is accepted, try 1, delivered, in that order', 0.2, function () {
  if (!T.plain || !T.plain.hash) return false;
  const st = T.plain.life.map(function (e) { return e.data.status; });
  const tryOne = T.plain.life.filter(function (e) { return e.data.status === 'try'; });
  return (same(st, ['accepted', 'try', 'delivered']) && tryOne.length === 1 && tryOne[0].data.try === 1) || false;
});
test.run('every event of the post names its queue, the scratch relay\'s url, and carries its queue\'s count of posts, a number', 0.2, function () {
  if (!T.plain || !T.plain.life.length) return false;
  return T.plain.life.every(function (e) {
    return e.data.queue === T.relay.base && typeof e.data.count === 'number' && Number.isInteger(e.data.count) && e.data.count >= 0;
  }) || false;
});
test.run('the post\'s delivered event carries no text, B\'s receipt being empty', 0.2, function () {
  if (!T.plain || !T.plain.hash) return false;
  const end = T.plain.life.filter(function (e) { return e.data.status === 'delivered'; })[0];
  return (!!end && !end.data.text) || false;
});
test.run('post with via is refused 400 no-such-argument, naming via', 0.2, async function () {
  if (!T.kb) return false;
  const r = await askAt(T.a, NAME + '.post', { to: T.kb, text: JSON.stringify({ zz: 1 }), via: T.relay.base });
  return (r.status === 400 && !!r.body && r.body.code === 'no-such-argument' && r.body.argument === 'via') || false;
});
test.run('a post to a key A cannot seal to is refused, and its answer holds no hash', 0.2, async function () {
  const stranger = auth.generateIdentity('zzStranger').publicKey;
  if ((await askAt(T.a, NAME + '.acquire', { publicKey: stranger, publicLabel: 'Zz Stranger' })).status !== 201) return false;
  const r = await askAt(T.a, NAME + '.post', { to: stranger, text: JSON.stringify({ zz: 1 }) });
  return (r.status >= 400 && !!r.body && !('hash' in r.body)) || false;
}, { why: 'the node asks the stranger for its card before it refuses' });
async function askOfA(ask) {
  if (!T.streamB) return null;
  const from = T.streamB.events.length;
  const r = await askAt(T.b, NAME + '.post', { to: T.ka, text: JSON.stringify({ v: 1, app: 'call', body: ask }) });
  if (!r.status || r.status >= 400) return null;
  const until = Date.now() + 15000;
  while (Date.now() < until) {
    const got = T.streamB.events.slice(from).filter(function (e) { return e.kind === 'packet' && e.data && e.data.fromKey === T.ka; })
      .map(function (e) { return parsed(e.data.text); }).filter(function (p) { return p && p.app === 'call' && p.re; })[0];
    if (got) return got.body;
    await pause(50);
  }
  return null;
}
test.run('B, granted spirit.peer by A, asking A for spirit.peer.post is refused', 0.2, async function () {
  if (!T.streamB || !T.kb) return false;
  const g = await askAt(T.a, 'spirit.grant.add', { key: T.kb, path: 'spirit.peer' });
  if (g.status !== 200 && g.status !== 201) return false;
  const said = await askOfA({ call: 'spirit.peer.post', args: { to: T.rk, text: JSON.stringify({ app: 'relay', body: { card: true } }) } });
  return (!!said && said.ok === false) || false;
}, { why: 'B posts its ask to A through the scratch relay and waits up to 15 s for A\'s answer' });
test.run('B, granted spirit by A, asking A for spirit.subscribe is refused', 0.2, async function () {
  if (!T.streamB || !T.kb) return false;
  const g = await askAt(T.a, 'spirit.grant.add', { key: T.kb, path: 'spirit' });
  if (g.status !== 200 && g.status !== 201) return false;
  const said = await askOfA({ call: 'spirit.subscribe', args: {} });
  return (!!said && said.ok === false) || false;
}, { why: 'B posts its ask to A through the scratch relay and waits up to 15 s for A\'s answer' });
test.run('with B stopped, a post to B with patienceMs 300 answers 202 and ends expired, 0.29 to 0.6 s after it was accepted', 0.2, async function () {
  if (!T.b || !T.kb || !T.streamA) return false;
  try { if (T.streamB) T.streamB.close(); } catch (e) {  }
  T.streamB = null;
  await T.b.stop();
  const p = await postFromA({ to: T.kb, text: JSON.stringify({ zz: 2 }), patienceMs: 300 }, 4000);
  const acc = p.life.filter(function (e) { return e.data.status === 'accepted'; })[0];
  const end = p.life.filter(function (e) { return ENDS.indexOf(e.data.status) !== -1; })[0];
  return (p.r.status === 202 && !!acc && !!end && end.data.status === 'expired' && end.at - acc.at >= 290 && end.at - acc.at <= 600) || false;
}, { why: 'it waits for the post to expire' });
});

test.forScript('spirit/server/script.js', function () {
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const PLANTER = spirit.requireScript('spirit/testicle/planter/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const L = { kids: [], node: null, down: false };
const common = async function () { if (!L.node) L.node = await H.providedNode(); return L.node; };
function launch(run, args) {
  const env = Object.assign({}, process.env);
  Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
  const kid = childNode.start({ args: ['spirit/server/script.js'].concat(args), cwd: run, env: env });
  kid.closeInput();
  const r = { kid: kid, code: null };
  kid.done.then(function (d) { r.code = d.exitCode; });
  L.kids.push(kid);
  return r;
}
async function launchOnCommon(args) {
  const n = await common();
  if (!n.run) return null;
  if (!L.down) { if (!(await n.stop())) return null; L.down = true; }
  return { n: n, port: n.port, r: launch(n.run, args.concat(['--port', String(n.port)])) };
}
function answers(port) { return fetch('http://127.0.0.1:' + port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.branch', args: {} }) }).then(function (r) { return r.status === 200; }, function () { return false; }); }
async function nodeComesUp(modeArgs) {
  const l = await launchOnCommon(modeArgs);
  if (!l) return false;
  const up = await H.until(function () { return l.r.code !== null ? Promise.resolve(false) : answers(l.port); }, 60000);
  await done(l);
  return !!up;
}
async function done(l) {
  try { if (l.r.code === null) l.r.kid.kill(); } catch (e) {  }
  await H.until(function () { return l.r.code !== null; }, 15000);
  return true;
}
test.after(async function () {
  L.kids.forEach(function (k) { try { k.kill(); } catch (e) {  } });
  if (L.down && L.node && !(await answers(L.node.port))) await L.node.start();
});
test.run('A node asserts its identity (key) at boot-time, no node listens without a public key.', 0.6, async function () {
  const n = await common();
  if (!n.run) return false;
  const rel = 'spirit/state/identity.json';
  const file = path.join(n.run, ...rel.split('/'));
  const P = PLANTER.planter(n.run);
  P.remove(rel);
  const before = fs.existsSync(file);
  const l = await launchOnCommon([]);
  if (!l) { P.restore(); return false; }
  const keyNow = function () { try { return String(JSON.parse(fs.readFileSync(file, 'utf8')).publicKey || ''); } catch (e) { return ''; } };
  const accepts = function () { return new Promise(function (res) { const s = require('net').connect(l.port, '127.0.0.1'); s.once('connect', function () { s.destroy(); res(true); }); s.once('error', function () { res(false); }); }); };
  let keyAtListen = null;
  const up = await H.until(function () { return l.r.code !== null ? Promise.resolve(false) : accepts().then(function (ok) { if (ok && keyAtListen === null) keyAtListen = keyNow(); return ok; }); }, 60000);
  await done(l);
  P.restore();
  return (before === false && !!up && /^MCowBQYDK2VwAyEA/.test(keyAtListen || '')) || false;
}, { why: 'it stops the provided node, starts a node on its tree with no identity, reads its key the moment it first listens, and puts the identity back' });
test.run('the launcher, spirit/server/script.js, with no mode and --port, starts a node on that port', 0.4, async function () {
  return (await nodeComesUp([])) || false;
}, { why: 'it stops the provided node, launches it again in its tree and waits for it' });
test.run('the launcher, spirit/server/script.js, with --node and --port, starts a node on that port', 0.4, async function () {
  return (await nodeComesUp(['--node'])) || false;
}, { why: 'it stops the provided node, launches it again in its tree and waits for it' });
const debugCall = function (port, on) {
  return fetch('http://127.0.0.1:' + port + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.debug', args: { debug: on === undefined ? {} : { on: on } } }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
};
test.run('a node started with --no-debug refuses spirit.debug turning debug on, and a read still answers debug false', 0.9, async function () {
  const l = await launchOnCommon(['--no-debug']);
  if (!l) return false;
  const port = l.port;
  const up = await H.until(function () { return l.r.code !== null ? Promise.resolve(false) : answers(port); }, 60000);
  const on = up ? await debugCall(port, true) : null;
  const read = up ? await debugCall(port) : null;
  await done(l);
  return (!!up && !!on && !(on.status === 200 && on.body && on.body.debug === true) && !!read && read.status === 200 && read.body && read.body.debug === false) || false;
}, { why: 'it stops the provided node, launches it again in its tree and waits for it' });
test.run('--no-debug is a known option: the launcher accepts it, and --help names it', 0.6, function () {
  const out = childNode.run({ args: ['spirit/server/script.js', '--help'], cwd: RUN, limitMs: 30000 });
  return (out.exitCode === 0 && /--no-debug/.test(String(out.stdout) + String(out.stderr))) || false;
}, { why: 'it starts the launcher for its help text' });
const runWith = function (args) { return childNode.run({ args: ['spirit/server/script.js'].concat(args), cwd: RUN, limitMs: 60000 }); };
test.run('--run stands first: after another word it is refused', 0.6, function () {
  const out = runWith(['--port', '1', '--run', 'spirit/path/script.js']);
  return (out.exitCode > 0 && /--run stands first/.test(String(out.stderr))) || false;
}, { why: 'it starts the server script as a process' });
test.run('the launcher refuses a mode it does not know: it exits, with a code that is not 0, and serves nothing', 0.8, async function () {
  const l = await launchOnCommon(['--zznosuchmode']);
  if (!l) return false;
  await H.until(function () { return Promise.resolve(l.r.code !== null); }, 15000);
  const served = await answers(l.port);
  const code = l.r.code;
  await done(l);
  return (code !== null && code !== 0 && !served) || false;
}, { why: 'it stops the provided node, launches the server in its tree and waits for it to exit' });
test.run('a relay the launcher starts with --relay, whose store cannot open, exits 78 for systemd', 0.8, async function () {
  const n = await common();
  if (!n.run || !(await n.stop())) return false;
  const p = PLANTER.planter(n.run, test);
  p.remove('spirit/state/node.db-wal');
  p.remove('spirit/state/node.db-shm');
  p.remove('spirit/state/node.db-journal');
  p.plant('spirit/state/node.db', 'not a database at all, so the store refuses to open');
  const l = { n: n, port: n.port, r: launch(n.run, ['--relay', '--port', String(n.port)]) };
  await H.until(function () { return Promise.resolve(l.r.code !== null); }, 30000);
  const code = l.r.code;
  try { if (l.r.code === null) l.r.kid.kill(); } catch (e) {  }
  await H.until(function () { return l.r.code !== null; }, 15000);
  ['spirit/state/node.db-wal', 'spirit/state/node.db-shm', 'spirit/state/node.db-journal'].forEach(function (j) { p.remove(j); });
  p.restore();
  await n.start();
  return code === 78 || false;
}, { why: 'it stops the provided node, launches a relay in its tree on a broken store and waits for it to exit' });
});

test.forScript('spirit/server/script.js', function () {
const S = spirit;
const fs = require('fs');
const path = require('path');
const net = require('net');
const RUN = spirit.runRoot;
function branchList(b) { return b && Array.isArray(b.branches) ? b.branches : null; }
const SERVERS = (function () {
  const apps = path.join(RUN, 'spirit', 'app');
  return fs.readdirSync(apps).filter(function (n) {
    try { const m = JSON.parse(fs.readFileSync(path.join(apps, n, n + '.json'), 'utf8')); return !!(m && m.node && m.node.mount === true) && fs.existsSync(path.join(apps, n, n + '.js')); }
    catch (e) { return false; }
  });
}());
const SERVER_IDS = SERVERS.map(function (n) { return S.dottedPath('spirit/app/' + n); });
const ASK_MS = 10000;
const PLAIN_MS = 3000;
const BATCH = 20;
const LANES = 4;
let HOST = '127.0.0.1';
function raw(base, head, body, opts) {
  const u = new URL(base);
  const o = opts || {};
  let stop = function () {};
  const p = new Promise(function (resolve) {
    let got = '';
    let done = false;
    const s = net.connect(Number(u.port), u.hostname);
    const finish = function (r) { if (done) return; done = true; clearTimeout(timer); s.destroy(); resolve(r); };
    const timer = setTimeout(function () { finish(got ? answer() : { hung: true }); }, o.ms || ASK_MS);
    stop = function () { finish(got ? answer() : { hung: true }); };
    function answer() { const m = /^HTTP\/1\.[01] (\d{3})/.exec(got); const at = got.indexOf('\r\n\r\n') + 4; let body = got.slice(at, at + 400); if (/\r\ntransfer-encoding:\s*chunked/i.test(got.slice(0, at))) body = body.replace(/^[0-9a-fA-F]+\r\n/, ''); return { status: m ? Number(m[1]) : 0, text: body.slice(0, 300) }; }
    s.on('connect', function () { s.write(head); if (body) s.write(body); });
    s.on('data', function (d) { got += d.toString('latin1'); if (/\r\n\r\n/.test(got) && o.keepOpen) { clearTimeout(timer); finish(answer()); } });
    s.on('end', function () { clearTimeout(timer); finish(got ? answer() : { status: 0, text: '' }); });
    s.on('error', function (e) { clearTimeout(timer); finish(got ? answer() : { error: true }); });
  });
  p.stop = function () { stop(); return p; };
  return p;
}
async function upNode() {
  const node = await H.providedNode({ servers: SERVERS.map(function (n) { return S.dottedPath('spirit/app/' + n); }) });
  if (!node.up) return { node: node, base: '', plain: null };
  const base = node.base;
  const host = new URL(base).host;
  const plain = async function () { const r = await raw(base, 'POST /spirit HTTP/1.1\r\nHost: ' + host + '\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: 34\r\n\r\n', '{"call":"spirit.branch","args":{}}', { ms: PLAIN_MS }); return r && r.status === 200; };
  let t = null;
  await H.until(async function () {
    t = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.branch', args: {} }) }).then(function (r) { return r.json(); }).catch(function () { return null; });
    return SERVER_IDS.every(function (s) { return branchList(t) && branchList(t).indexOf(s) !== -1; });
  }, 30000);
  const missing = SERVER_IDS.filter(function (s) { return !(branchList(t) && branchList(t).indexOf(s) !== -1); });
  return { node: node, base: base, plain: plain, missing: missing };
}
const G = { node: null, tree: null };
let B = null;
test.run('the node, restarted for the verbs that act, comes up, with every app server it turned on named in its api', 0.2, async function () {
  G.node = await H.providedNode({ servers: SERVER_IDS }); G.tree = G.node.up ? true : null;
  if (!G.tree) return false;
  if (!(await G.node.restart())) return false;
  B = await upNode();
  if (!B.plain) return false;
  HOST = new URL(B.base).host;
  return !B.missing.length || false;
}, { why: 'it restarts the node and turns its app servers on' });
});

test.forScript('spirit/app/testicle/pages/script.js', function () {
const http = require('http');
const PAGE = 'spirit/app/testicle/pages/mount.html';
const MODULE = 'spirit/element/panel/script';
let P = null;
try { P = spirit.requireScript('spirit/app/testicle/pages/script.js'); } catch (e) { P = null; }
const fs = require('fs');
const path = require('path');
const PLANTED = [];
const held = async function (files) {
  const n = await H.providedNode({});
  if (!n.up || !n.root) return null;
  Object.keys(files).forEach(function (rel) { const at = path.join(n.root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, files[rel]); PLANTED.push(path.dirname(at)); });
  return n;
};
test.after(function () { PLANTED.forEach(function (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } }); });
const get = function (url) {
  return new Promise(function (resolve) {
    http.get(url, function (res) {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (d) { body += d; });
      res.on('end', function () { resolve({ status: res.statusCode, type: String(res.headers['content-type'] || ''), body: body }); });
    }).on('error', function () { resolve({ status: 0, type: '', body: '' }); });
  });
};
test.run('a held lab node serves the mount page itself, as 200 text/html', 0.9, async function () {
  if (!P) return false;
  const s = await held({});
  if (!s) return false;
  const page = await get(P.url(s.port, MODULE));
  return (page.status === 200 && /^text\/html/.test(page.type) && /mount-box/.test(page.body)) || false;
}, { why: 'a real node takes seconds to start' });

const opened = async function (wants) {
  if (!P || !H) return false;
  const chrome = H.findChrome();
  if (!chrome) return false;
  const s = await held({});
  if (!s) return false;
  for (const w of wants) {
    const page = await H.providedPage(chrome);
    if (page.error) return false;
    try {
      await page.send('Page.navigate', { url: P.url(s.port, w[0]) || ('http://127.0.0.1:' + s.port + '/' + PAGE + '?module=' + w[0]) });
      const state = function () { return page.evaluate('(function () { var b = document.getElementById("mount-box"); return b && b.report ? b.report.state : ""; }())'); };
      await H.until(async function () { const v = await state(); return v === 'mounted' || v === 'failed'; }, 30000);
      if ((await state()) !== w[1]) return false;
    } finally { try { page.sock.close(); } catch (e) { } try { page.kid.kill(); } catch (e) { } }
  }
  return true;
};
test.run('a page opened on a held lab node mounts the module of its query: the box reports mounted', 0.9, function () {
  return opened([[MODULE, 'mounted']]);
}, { why: 'it starts a real node and a Chrome page' });
test.run('a page opened with a module that has no file reports failed, and so does one that climbs out of spirit/', 0.9, async function () {
  return opened([['spirit/element/zzNoSuchElement/script', 'failed'], ['spirit/../server/script', 'failed']]);
}, { why: 'it starts a real node and two Chrome pages' });
const reported = async function (files, module) {
  if (!P || !H) return null;
  const chrome = H.findChrome();
  if (!chrome) return null;
  const s = await held(files);
  if (!s) return null;
  const page = await H.providedPage(chrome);
  if (page.error) return null;
  try {
    await page.send('Page.navigate', { url: P.url(s.port, module) });
    const look = function () { return page.evaluate('(function () { var b = document.getElementById("mount-box"); var r = b && b.report; return JSON.stringify(r ? { state: r.state, loaded: r.loaded, exposed: r.exposed, loadErrors: r.loadErrors, error: r.error } : null); }())').then(function (t) { return JSON.parse(t); }); };
    await H.until(async function () { const v = await look(); return !!v && v.state !== 'loading'; }, 30000);
    return await look();
  } finally { try { page.sock.close(); } catch (e) { } try { page.kid.kill(); } catch (e) { } }
};
test.run('the report of a mounted element says it was required and names what the script hands out, create among them, with no load error', 0.9, async function () {
  const r = await reported({}, MODULE);
  return (!!r && r.state === 'mounted' && r.loaded === true && Array.isArray(r.exposed) && r.exposed.indexOf('create') !== -1 && Array.isArray(r.loadErrors) && r.loadErrors.length === 0) || false;
}, { why: 'it starts a real node and a Chrome page' });
test.run('the report of a script that is no element says it was required and names what it hands out, though the mount failed', 0.9, async function () {
  const r = await reported({ 'spirit/run/spirit/zzNoElement/script.js': "'use strict';\nmodule.exports = { zzOne: 1, zzTwo: 2 };\n" }, 'spirit/zzNoElement/script');
  return (!!r && r.state === 'failed' && r.loaded === true && JSON.stringify(r.exposed) === JSON.stringify(['zzOne', 'zzTwo'])) || false;
}, { why: 'it starts a real node and a Chrome page' });
test.run('the report of a script that throws while it loads holds that error among its load errors, and hands nothing out', 0.9, async function () {
  const r = await reported({ 'spirit/run/spirit/zzThrows/script.js': "'use strict';\nthrow new Error('zz load fails');\n" }, 'spirit/zzThrows/script');
  return (!!r && Array.isArray(r.loadErrors) && r.loadErrors.some(function (m) { return /zz load fails/.test(m); }) && JSON.stringify(r.exposed) === '[]') || false;
}, { why: 'it starts a real node and a Chrome page' });
});

test.after(function () { try { if (RC.page && RC.page.sock) RC.page.sock.close(); } catch (e) {  } });

test.forScript('spirit/testicle/headLessChrome/script.js', function () {
test.run('standInOn stands an app\'s server in on the provided node and puts the real one back after: its verb answers the fixed answer, then the file is as before and the verb gone', 0.6, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const node = await H.providedNode({});
  if (!node.up) return false;
  const fs = require('fs');
  const path = require('path');
  const file = path.join(node.run, 'spirit', 'app', 'chat', 'server', 'script.js');
  const was = fs.readFileSync(file, 'utf8');
  const ask = function (call) { return H.labCall(node.port, call).then(function (r) { return r.text; }); };
  const s = await H.standInOn(node, 'spirit.app.chat', { 'chats.search': { items: [{ key: 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=', label: '"zzstood"' }], more: false } });
  const said = await ask('spirit.app.chat.chats.search');
  await s.undo();
  const after = await ask('spirit.app.chat.chats.search');
  return (s.up && /zzstood/.test(said) && fs.readFileSync(file, 'utf8') === was && !/zzstood/.test(after)) || false;
}, { why: 'it stands a server in on the provided node, asks it, and puts the real one back' });
});
test.forScript('spirit/app/testicle/job/headlessbrowser/script.js', function () {
const LOADER = spirit;
const SUBJECT = 'spirit/app/testicle/job/headlessbrowser/script.js';
const HANDED = process.env.SPIRIT_CHROME_PORT || '';
let B = null;
const answers = function (port) { return fetch('http://127.0.0.1:' + port + '/json/version').then(function (r) { return r.status === 200; }, function () { return false; }); };
test.run('spirit/app/testicle/job/headlessbrowser/script.js exists and loads, handing out ensure, newPage, isUp and stop', 0.2, function () {
  try { B = LOADER.requireScript(SUBJECT); } catch (e) { B = null; }
  return (!!B && ['ensure', 'newPage', 'isUp', 'stop'].every(function (k) { return typeof B[k] === 'function'; })) || false;
});
test.run('with a Chrome handed in SPIRIT_CHROME_PORT, ensure answers that port and starts no browser of its own, and stop leaves the handed one up', 0.9, async function () {
  if (!B || !HANDED) return false;
  const b = await B.ensure();
  await B.stop();
  return (String(b.port) === HANDED && b.pid === 0 && await answers(HANDED)) || false;
});
});
test.after(async function () { try { await spirit.requireScript('spirit/testicle/headLessChrome/script.js').takeRelaysBack(); } catch (e) {  } });
