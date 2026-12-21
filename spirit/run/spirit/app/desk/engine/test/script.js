'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const RUN = spirit.runRoot;
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/desk/test/nodeDesk/' + name + tempAsked); }
const appClient = SPIRIT.requireScript('spirit/app/adapter/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, ''); } catch (e) { return ''; } }
function tracked(dir) { return jobRun.output({ command: 'git', args: ['ls-files', '--', dir], cwd: REPO }).split('\n').filter(Boolean); }
const DESK = path.join(RUN, 'spirit', 'app', 'desk');
const ID = 'spirit.app.desk';

const W = {};
function folderGone(dir) {
  const left = tracked(dir);
  return (!left.length && !fs.existsSync(path.join(REPO, dir))) || false;
}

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

test.run('nothing in the desk folder works out whether a file is core: no coreFiles, no isCore, no core mark on a file', 0.2, function () {
  const named = deskFiles(DESK).filter(function (f) {
    const t = code(f);
    return /coreFiles|isCore|data-core|CORE_GRANT|coreGrant/.test(t) || /\bcore:\s*(true|false|isCore|e\.core|o\.row\.core)/.test(t);
  });
  return named.length === 0 || false;
}, test.limit.quick);

test.run('the desk app\'s plugins folder is gone', 0.2, function () { return folderGone('spirit/run/spirit/app/desk/plugins'); }, test.limit.quick);
test.run('the desk element\'s plugins folder is gone', 0.2, function () { return folderGone('spirit/run/spirit/app/desk/element/desk/plugins'); }, test.limit.quick);
test.run('the old shell\'s stackFrameCheckDetail folder is gone', 0.2, function () { return folderGone('spirit/run/shell/stackFrameCheckDetail'); }, test.limit.quick);

test.run('desk.js mounts no plugin and asks none for a refusal', 0.2, function () {
  const desk = code(path.join(DESK, 'engine', 'script.js'));
  return (!!desk && !/plugins|PLUGIN/.test(desk)) || false;
}, test.limit.quick);
test.run('desk.js knows no team chat goal, goal/G0', 0.2, function () {
  const desk = code(path.join(DESK, 'engine', 'script.js'));
  return (!!desk && !/goal\/G0['"]/.test(desk)) || false;
}, test.limit.quick);

test.run('a scratch desk answers, and its interface names its verbs, item.get among them', 0.2, async function () {
  const scratch = W.scratch = ownTemp('spn');
  const state = path.join(scratch, 'state');
  fs.mkdirSync(state, { recursive: true });
  const pipe = appClient.pipePathFor(scratch, 'spirit/app/desk', process.platform);
  if (process.platform !== 'win32') fs.mkdirSync(path.dirname(pipe), { recursive: true });
  W.kid = spawn(process.execPath, [path.join(RUN, 'spirit', 'server', 'script.js'), '--app', 'spirit/app/desk/server/script.js', '{}', '--pipe', pipe, '--state', state], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const client2 = appClient.createAppClient({ rootDir: scratch });
  if (typeof client2.register === 'function') client2.register(ID, pipe);
  const ask = W.ask = function (body, caller) { return client2.ask(body, caller).then(function (r) { return r || {}; }, function () { return {}; }); };
  let on = false;
  const until = Date.now() + 15000;
  while (Date.now() < until) { const r = await ask({ [ID]: { 'item.get': { id: 'goal/G0' } } }); const b = r && r.body; if (r.status && r.status !== 503 && !(b && b.code === 'app-not-running')) { on = true; break; } await new Promise(function (r2) { setTimeout(r2, 50); }); }
  let own = [];
  try { const at = require.resolve(path.join(DESK, 'script.js')); delete require.cache[at]; const v = require(at).verbs; own = Array.isArray(v) ? v.slice() : []; } catch (e) { own = []; }
  const verbs = W.verbs = on ? own : [];
  return (verbs.length > 5 && verbs.indexOf('item.get') !== -1) || false;
}, test.limit.slow, { why: 'it starts a desk server as a process' });
test.run('a desk.db holding the old tables claims, agents and files has them dropped at start, and keeps the items table', 0.2, async function () {
  const scratch = ownTemp('dead');
  const state = path.join(scratch, 'state');
  fs.mkdirSync(state, { recursive: true });
  const { DatabaseSync } = require('node:sqlite');
  const old = new DatabaseSync(path.join(state, 'desk.db'));
  old.exec("CREATE TABLE claims (k TEXT, at TEXT); INSERT INTO claims VALUES ('a', 'x'); CREATE TABLE agents (k TEXT, at TEXT); INSERT INTO agents VALUES ('a', 'x'); CREATE TABLE files (k TEXT); INSERT INTO files VALUES ('a');");
  old.close();
  const pipe = appClient.pipePathFor(scratch, 'spirit/app/desk', process.platform);
  if (process.platform !== 'win32') fs.mkdirSync(path.dirname(pipe), { recursive: true });
  const kid = spawn(process.execPath, [path.join(RUN, 'spirit', 'server', 'script.js'), '--app', 'spirit/app/desk/server/script.js', '{}', '--pipe', pipe, '--state', state], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  let names = [];
  const until = Date.now() + 15000;
  while (Date.now() < until) {
    await new Promise(function (r) { setTimeout(r, 50); });
    try { const d = new DatabaseSync(path.join(state, 'desk.db'), { readOnly: true }); names = d.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(function (x) { return x.name; }); d.close(); } catch (e) { names = []; }
    if (names.indexOf('items') !== -1) break;
  }
  try { kid.kill(); } catch (e) {  }
  return (names.indexOf('items') !== -1 && ['claims', 'agents', 'files'].every(function (n) { return names.indexOf(n) === -1; })) || false;
}, test.limit.slow, { why: 'it starts a desk server on an old db' });
test.run('its api serves no verb of a plugin', 0.2, function () {
  const verbs = W.verbs || [];
  const plug = verbs.filter(function (v) { return /^(stackFrameChecks|vision|fallout)\./.test(v); });
  return (verbs.length > 5 && !plug.length) || false;
}, test.limit.quick);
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
  try { if (W.kid) W.kid.kill(); } catch (e) {  }
  if (W.kid) await H.until(function () { return W.kid.exitCode !== null || W.kid.signalCode !== null; }, 3000);
  try { fs.rmSync(tempFolder.path('spirit/app/desk/test/nodeDesk'), { recursive: true, force: true }); } catch (e) {  }
});

