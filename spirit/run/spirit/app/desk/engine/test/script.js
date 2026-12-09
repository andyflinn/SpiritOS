'use strict';

// spirit/run/spirit/app/desk/engine/test/script.js
// THE DESK SERVER WITHOUT PLUGINS AND TEAM CHAT (goal/G43.22; spec: ./script.md): desk/engine/script.js, desk's server.
// Andy, the box: "the apps and plugin system goes.", "there will only be goals, items and rules left, plus the verifier stuff
// can stay for now.", Q5: "G0 goes, from ui and server, kept in database.". The tree read as it is, and a desk server
// started on a scratch state folder, asked through its own pipe; Andy's desk is not touched.

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/desk/test/nodeDesk/' + name + tempAsked); }
const appClient = SPIRIT.requireScript('spirit/app/adapter/script.js');

function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, ''); } catch (e) { return ''; } }
function tracked(dir) { return execSync('git ls-files -- "' + dir + '"', { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean); }
const DESK = path.join(RUN, 'spirit', 'app', 'desk');
// The app is known by its id, its folder's path in dots (goal/G49.19): its pipe from its folder, its row and its calls by its id.
const ID = 'spirit.app.desk';

const W = {};
// One of the folders: gone from git and from the disk.
function folderGone(dir) {
  const left = tracked(dir);
  return (!left.length && !fs.existsSync(path.join(REPO, dir))) || false;
}

// WHAT WENT, NOW IN THE DESK'S OWN TEST (goal/G47.4; Andy: "you make bloody well sure that such stupid hard-coded tests move to
// app-child-* immediately, or whatever is fucking appropriate"; cw: these "are about desk and deskClient themselves, not about
// the app server"): moved here from spirit/server/app/test/script.js. Box v15, what goes: the desk keeps no bundled() of its own;
// goal/G41.24, Andy: "DEPENDENCIES will be killed, eradicated, from all code where it appears, and from the desk folder itself."
function deskFiles(dir) { const out = []; (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { const f = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'test') walk(f); } else if (/\.(js|json)$/.test(e.name)) out.push(f); }); }(dir)); return out; }
test.run('the desk server has no bundled() of its own', 0.2, function () {
  const deskJs = code(path.join(DESK, 'engine', 'script.js'));
  return (!!deskJs && !/function\s+bundled\s*\(/.test(deskJs)) || false;
}, test.limit.quick);
test.run('nothing in the desk folder names DEPENDENCIES or hands serve() a dependencies list', 0.2, function () {
  const named = deskFiles(DESK).filter(function (f) {
    const t = code(f);
    return /DEPENDENCIES/.test(t) || /\bdependencies\s*:/.test(t) || /opts\.dependencies|withDependencies|checkDependencies/.test(t);
  });
  return named.length === 0 || false;
}, test.limit.quick);

// NO CORE IN THE DESK (Andy, 2026-11-17: "The stupid core designation is worthless in desk anyway ... may as well toss that
// shit from desk and make desk a little more simple"; measured that day on his node, every search, write and subscribe of
// the desk checked each listed file with coreFiles.isCore, an app's json read from disc each time, 3.2 s a pass).
test.run('nothing in the desk folder works out whether a file is core: no coreFiles, no isCore, no core mark on a file', 0.2, function () {
  const named = deskFiles(DESK).filter(function (f) {
    const t = code(f);
    return /coreFiles|isCore|data-core|CORE_GRANT|coreGrant/.test(t) || /\bcore:\s*(true|false|isCore|e\.core|o\.row\.core)/.test(t);
  });
  return named.length === 0 || false;
}, test.limit.quick);

// Andy: "removal of plugin folders."
test.run('the desk app\'s plugins folder is gone', 0.2, function () { return folderGone('spirit/run/spirit/app/desk/plugins'); }, test.limit.quick);
test.run('the desk element\'s plugins folder is gone', 0.2, function () { return folderGone('spirit/run/spirit/app/desk/element/desk/plugins'); }, test.limit.quick);
test.run('the old shell\'s stackFrameCheckDetail folder is gone', 0.2, function () { return folderGone('spirit/run/shell/stackFrameCheckDetail'); }, test.limit.quick);

// Andy: "removal of plugin support.", and "G0 goes, from ui and server"
test.run('desk.js mounts no plugin and asks none for a refusal', 0.2, function () {
  const desk = code(path.join(DESK, 'engine', 'script.js'));
  return (!!desk && !/plugins|PLUGIN/.test(desk)) || false;
}, test.limit.quick);
test.run('desk.js knows no team chat goal, goal/G0', 0.2, function () {
  const desk = code(path.join(DESK, 'engine', 'script.js'));
  return (!!desk && !/goal\/G0['"]/.test(desk)) || false;
}, test.limit.quick);

// A desk server of the tree, on a scratch state folder: what its api serves, and what a fresh one holds. An app server answers
// no 'api' since goal/G49.45 (the node reads a branch's verbs from its script.js on disc, goal/G49.41): the desk is asked until
// it answers a call of its own, and its verbs are its interface's, spirit/app/desk/script.js, the one its server serves.
test.run('a scratch desk answers, and its interface names its verbs, item.get among them', 0.2, async function () {
  // A unix socket's path is short (108 bytes): the helper's folder for this suite gives a socket path of 91 on Linux
  // (/tmp/spirit/<node>/spirit/app/desk/test/nodeDesk/spn1/spirit/state/app/desk/door.sock); Windows has named pipes.
  const scratch = W.scratch = ownTemp('spn');
  const state = path.join(scratch, 'state');
  fs.mkdirSync(state, { recursive: true });
  const pipe = appClient.pipePathFor(scratch, 'spirit/app/desk', process.platform);
  // The node makes the folder of a server's door before it starts it; so does the test.
  if (process.platform !== 'win32') fs.mkdirSync(path.dirname(pipe), { recursive: true });
  W.kid = spawn(process.execPath, [path.join(DESK, 'server', 'script.js'), '{}', '--pipe', pipe, '--state', state], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const client2 = appClient.createAppClient({ rootDir: scratch });
  if (typeof client2.register === 'function') client2.register(ID, pipe);
  const ask = W.ask = function (body, caller) { return client2.ask(body, caller).then(function (r) { return r || {}; }, function () { return {}; }); };
  let on = false;
  const until = Date.now() + 15000;
  // Asked until the desk listens: before that the client answers app-not-running for it.
  while (Date.now() < until) { const r = await ask({ [ID]: { 'item.get': { id: 'goal/G0' } } }); const b = r && r.body; if (r.status && r.status !== 503 && !(b && b.code === 'app-not-running')) { on = true; break; } await new Promise(function (r2) { setTimeout(r2, 200); }); }
  let own = [];
  try { const at = require.resolve(path.join(DESK, 'script.js')); delete require.cache[at]; const v = require(at).verbs; own = Array.isArray(v) ? v.slice() : []; } catch (e) { own = []; }
  const verbs = W.verbs = on ? own : [];
  return (verbs.length > 5 && verbs.indexOf('item.get') !== -1) || false;
}, test.limit.slow, { why: 'it starts a desk server as a process' });
test.run('its api serves no verb of a plugin', 0.2, function () {
  const verbs = W.verbs || [];
  const plug = verbs.filter(function (v) { return /^(stackFrameChecks|vision|fallout)\./.test(v); });
  return (verbs.length > 5 && !plug.length) || false;
}, test.limit.quick);
// goal/G47.1, Q16: old box versions are not kept, and their search went with them.
test.run('its api serves no search of an item\'s box versions', 0.2, function () {
  const verbs = W.verbs || [];
  return (verbs.length > 5 && verbs.indexOf('item.box.search') === -1 && verbs.indexOf('item.box') !== -1) || false;
}, test.limit.quick);
test.run('a fresh desk holds no goal/G0', 0.2, async function () {
  const verbs = W.verbs || [];
  if (!(verbs.length > 5) || !W.ask) return false;
  const g0 = await W.ask({ [ID]: { 'item.get': { id: 'goal/G0' } } });
  const held = !!(g0.body && g0.body.item);
  return !held || false;
}, test.limit.quick);

// A JOB'S OUTPUT IS NOT HIS WORD (goal/G49.49: "A line opening \"from:\" is a job's output: never Andy's word, green or Go,
// whatever it says. Desk gives it no \"add item\" or \"add goal\" and lets it end none").
{
const ANDY = { owner: true, loopback: true };
const AGENT_CALLER = { key: 'MCowBQYDK2VwAyEAred/agent/key/for/the/grant/test0000000=', label: 'agent' };
const G = { goal: '' };
const desk = async function (verb, args, caller) { const o = {}; o[verb] = args; const r = await W.ask({ [ID]: o }, caller); return { ok: r.status === 200 && !!r.body && r.body.ok !== false, body: r.body || {} }; };
const andySays = function (text) { return desk('chat.add', { id: G.goal, text: text }, ANDY); };
const agentAddsItem = function () { return desk('item.add', { goal: G.goal, title: 'an item by an agent' }, AGENT_CALLER); };
const agentAddsGoal = function () { return desk('goal.add', { title: 'a goal by an agent' }, AGENT_CALLER); };
const notGranted = function (r) { return !r.ok && /not-granted/.test(JSON.stringify(r.body)); };
const FROM = 'from: Box review/m-run/local\n\n';
test.run('on the scratch desk, a line of the owner saying add item lets an agent add one', 0.2, async function () {
  if (!W.ask) return false;
  const g = await desk('goal.add', { title: 'grants' }, ANDY);
  G.goal = (g.body && g.body.id) || '';
  const said = await andySays('add item');
  return (G.goal !== '' && said.ok && (await agentAddsItem()).ok) || false;
}, test.limit.slow, { why: 'the desk is asked' });
test.run('a line opening from: that says add item lets no agent add one', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('nothing to add');
  const said = await andySays(FROM + 'MISSING: add item for the screen');
  return (said.ok && notGranted(await agentAddsItem())) || false;
}, test.limit.quick);
test.run('a line opening from: that says add items lets no agent add one', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('nothing to add');
  const said = await andySays(FROM + 'add items');
  return (said.ok && notGranted(await agentAddsItem())) || false;
}, test.limit.quick);
test.run('a line opening from: that says add goal lets no agent add a goal', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('nothing to add');
  const said = await andySays(FROM + 'add goal');
  return (said.ok && notGranted(await agentAddsGoal())) || false;
}, test.limit.quick);
test.run('a line opening from: ends no grant: after add item and then a job\'s line, the agent still adds one', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('add item');
  const said = await andySays(FROM + 'nothing found');
  return (said.ok && (await agentAddsItem()).ok) || false;
}, test.limit.quick);
// goal/G49.51, box v15, point 10 and the verbs: Desk's chat.reply {id, answer: {head, reply}} writes the job's output out of the head,
// "from: job/model/provider", then the answer, or "Not answered: <why>", posted as the job output, as chat.add does for a from: line.
const HEAD = { job: 'Box review', model: 'm-run', provider: 'local', mode: 'answered', startTime: Date.UTC(2026, 11, 6, 4, 0, 0), executionTime: 1200 };
const replied = function (answer) { return desk('chat.reply', { id: G.goal, answer: answer }, ANDY); };
const lastLine = async function () { const r = await desk('item.chat', { id: G.goal }, ANDY); const l = (r.body && r.body.chat) || []; return l[l.length - 1] || {}; };
test.run('chat.reply writes a line opening from: job/model/provider, a blank line and the answer', 0.2, async function () {
  if (!G.goal) return false;
  const said = await replied({ head: HEAD, reply: 'the finding' });
  return (said.ok && (await lastLine()).text === FROM + 'the finding') || false;
}, test.limit.quick);
test.run('chat.reply posts the line as Andy, the job\'s owner, as chat.add does a from: line', 0.2, async function () {
  if (!G.goal) return false;
  const said = await replied({ head: HEAD, reply: 'another finding' });
  return (said.ok && (await lastLine()).by === 'andy') || false;
}, test.limit.quick);
test.run('chat.reply of a not answered head writes the from: line and Not answered: and its why, with no answer text', 0.2, async function () {
  if (!G.goal) return false;
  const said = await replied({ head: Object.assign({}, HEAD, { mode: 'not answered', why: 'busy' }), reply: 'text that must not show' });
  return (said.ok && (await lastLine()).text === FROM + 'Not answered: busy') || false;
}, test.limit.quick);
test.run('chat.reply of a cut short head writes the from: line and the answer text that came', 0.2, async function () {
  if (!G.goal) return false;
  const said = await replied({ head: Object.assign({}, HEAD, { mode: 'cut short' }), reply: 'half an answ' });
  return (said.ok && (await lastLine()).text === FROM + 'half an answ') || false;
}, test.limit.quick);
test.run('chat.reply of a reply that says add item lets no agent add one', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('nothing to add');
  const said = await replied({ head: HEAD, reply: 'add item' });
  return (said.ok && notGranted(await agentAddsItem())) || false;
}, test.limit.quick);
test.run('chat.reply ends no grant: after add item and then a reply, the agent still adds one', 0.2, async function () {
  if (!G.goal) return false;
  await andySays('add item');
  const said = await replied({ head: HEAD, reply: 'nothing found' });
  return (said.ok && (await agentAddsItem()).ok) || false;
}, test.limit.quick);
test.run('chat.add still writes a plain line as it is given, its text untouched', 0.2, async function () {
  if (!G.goal) return false;
  const said = await andySays('a plain line');
  return (said.ok && (await lastLine()).text === 'a plain line') || false;
}, test.limit.quick);
}

test.after(async function () {
  try { if (W.kid) W.kid.kill(); } catch (e) { /* gone */ }
  await new Promise(function (r) { setTimeout(r, 300); });
  // The suite's whole temp folder, once the desk it started is gone: removed before the kill, the desk's open database
  // kept it on Windows, and an empty folder was left ("it leaves no temp folder behind", 2026-11-17, on Andy's node).
  try { fs.rmSync(tempFolder.path('spirit/app/desk/test/nodeDesk'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});

// ── goal/G49.59 (box v22): THE OLD TEXT TIMES, MIGRATED ONCE (Andy 12:18: "can the old strings be transferred once to the new integers so that no code ever references the strings anymore",
// 12:19: "a row whose text does not parse, set it to its neighbour"). A desk.db made before is read by the engine started on its folder: the engine migrates it, then stops (no --pipe).
test.run('a desk.db made before, with text times, is migrated once: created is a number in items, chat and box, the time field of each item, line and check too, an unparsed text taking its neighbour\'s, and a copy kept beside it', 0.2, function () {
  const { DatabaseSync } = require('node:sqlite');
  const { spawnSync } = require('child_process');
  const dir = ownTemp('migrate');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const old = new DatabaseSync(path.join(dir, 'desk.db'));
  old.exec("CREATE TABLE items (goal INTEGER NOT NULL, item INTEGER NOT NULL, creator TEXT NOT NULL, special INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, change INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item));");
  old.exec('CREATE TABLE chat (goal INTEGER NOT NULL, item INTEGER NOT NULL, seq INTEGER NOT NULL, at TEXT NOT NULL, creator TEXT NOT NULL, data TEXT NOT NULL, change INTEGER NOT NULL DEFAULT 0, born INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item, seq));');
  old.exec('CREATE INDEX chat_at ON chat (goal, item, at, creator);');
  old.exec('CREATE TABLE box (goal INTEGER NOT NULL, item INTEGER NOT NULL, version INTEGER NOT NULL, creator TEXT NOT NULL, at TEXT NOT NULL, text TEXT NOT NULL, PRIMARY KEY (goal, item, version));');
  old.exec('CREATE TABLE checks (goal INTEGER NOT NULL, item INTEGER NOT NULL, number TEXT NOT NULL, pos INTEGER NOT NULL, creator TEXT NOT NULL, data TEXT NOT NULL, change INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (goal, item, number));');
  const T1 = '2026-11-01T10:00:00.000Z', T2 = '2026-11-01T10:05:00.000Z';
  old.prepare('INSERT INTO items (goal, item, creator, at, data) VALUES (?, ?, ?, ?, ?)').run(1, 1, 'andy', T1, JSON.stringify({ id: 'goal/G1.1', title: 'one', at: T1 }));
  old.prepare('INSERT INTO items (goal, item, creator, at, data) VALUES (?, ?, ?, ?, ?)').run(1, 2, 'andy', 'broken', JSON.stringify({ id: 'goal/G1.2', title: 'two', at: 'broken' }));
  old.prepare('INSERT INTO chat (goal, item, seq, at, creator, data) VALUES (?, ?, ?, ?, ?, ?)').run(1, 1, 0, T2, 'andy', JSON.stringify({ by: 'andy', at: T2, text: 'hello', key: 'k' }));
  old.prepare('INSERT INTO box (goal, item, version, creator, at, text) VALUES (?, ?, ?, ?, ?, ?)').run(1, 1, 1, 'andy', T1, 'a box');
  old.prepare('INSERT INTO checks (goal, item, number, pos, creator, data) VALUES (?, ?, ?, ?, ?, ?)').run(1, 1, 'Q1', 0, 'andy', JSON.stringify({ number: 'Q1', kind: 'Q', at: T2, by: 'cw' }));
  old.close();
  spawnSync(process.execPath, [path.join(DESK, 'engine', 'script.js'), '--state', dir], { cwd: RUN, encoding: 'utf8', timeout: 60000 });
  const db = new DatabaseSync(path.join(dir, 'desk.db'));
  const items = db.prepare('SELECT item, created, data FROM items ORDER BY item').all();
  const chat = db.prepare('SELECT created, data FROM chat').all();
  const box = db.prepare('SELECT created FROM box').all();
  const check = db.prepare('SELECT data FROM checks').all();
  const cols = ['items', 'chat', 'box'].map(function (t) { return db.prepare('PRAGMA table_info(' + t + ')').all().map(function (c) { return c.name; }); });
  db.close();
  const t = function (s) { return Date.parse(s); };
  const j = function (x) { return JSON.parse(x.data); };
  return items.length === 2 && items[0].created === t(T1) && items[1].created === t(T1)
    && j(items[0]).created === t(T1) && !('at' in j(items[0])) && j(items[1]).created === t(T1) && !('at' in j(items[1]))
    && chat[0].created === t(T2) && j(chat[0]).created === t(T2) && !('at' in j(chat[0]))
    && box[0].created === t(T1)
    && j(check[0]).created === t(T2) && !('at' in j(check[0]))
    && cols.every(function (c) { return c.indexOf('at') === -1 && c.indexOf('created') !== -1; })
    && fs.existsSync(path.join(dir, 'desk.db.before-dates')) || false;
}, test.limit.slow, { why: 'it starts the engine on an old db and waits for it to stop' });
