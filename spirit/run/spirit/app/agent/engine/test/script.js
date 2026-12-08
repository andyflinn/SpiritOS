'use strict';

// spirit/run/spirit/app/agent/engine/test/script.js
// The tests of spirit/app/agent/engine/script.js, the agent server, and of no other module (spec: ./server/server.md; goal/G41.1).
// The server is started as the node starts it, through agent.js, on a pipe of the test's own and a scratch --state
// folder, and asked through the pipe. It is
// started without a job id, so what it publishes reaches no node. One test.run per test (goal/G47.2).

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/agent/test/nodeAgent/' + name + tempAsked); }
// Its folder is removed by the last after of this file, once its databases are closed and its servers stopped: on
// Windows a folder holding an open database cannot be removed, and the suite was red on 'it leaves no temp folder behind'.
const appClient = SPIRIT.requireScript('spirit/app/adapter/script.js');

const DIR = path.join(__dirname, '..', '..');
const SERVER = path.join(DIR, 'server', 'script.js');
// The server's own code: agent.js only loads it in a node (goal/G43.13).
const CODE = path.join(DIR, 'engine', 'script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } }

// What the tests make, for the tests after them.
const X = { branch: null, scratch: '', state: '', pipe: '', client: null, kid: null, up: false, db: '' };
const API = path.join(DIR, 'script.js');
// The agent is known by its id, spirit.app.agent, its pipe by its folder, spirit/app/agent (goal/G49.19).
const ask = function (verb, args) { const q = {}; q[verb] = args; return X.client.ask({ 'spirit.app.agent': q }, { owner: true, key: 'MCowBQYDK2VwAyEAagentTestOwnerAAAAAAAAAAAAAAAAAAAAAAAAA=', label: 'andy' }).then(function (r) { return r || {}; }, function (e) { return { refused: e && (e.code || e.message) }; }); };
const stop = function () { return new Promise(function (r) { const kid = X.kid; X.kid = null; if (!kid || kid.exitCode !== null) return r(); kid.once('exit', r); kid.kill(); setTimeout(r, 3000); }); };
test.after(async function () {
  await stop();
  try { if (X.scratch) fs.rmSync(X.scratch, { recursive: true, force: true }); } catch (e) { /* the scratch folder is the system's to clear */ }
});

// ── its files ──
// A SERVER THE NODE RUNS IS SAID BY ITS FOLDERS (goal/G49.29, box v15: "if there is an <appFolder>/server/script.js, then there also
// must be an <appFolder>/client/script.js AND an <appFolder>/script.js. this is a spirit.server.app"; goal/G49.30): its manifest a
// valid one with no node, kind or operated, and the three files there.
test.run('the agent is a server the node runs by its folders: server/script.js, client/script.js and script.js, its manifest valid and saying no node', 0.2, function () {
  if (!fs.existsSync(SERVER) || !fs.existsSync(path.join(DIR, 'client', 'script.js')) || !fs.existsSync(API)) return false;
  const manifest = readJson(path.join(DIR, 'manifest.json'));
  let valid = false;
  try { valid = SPIRIT.requireScript('spirit/type/object/manifest/script.js').isValid(manifest) === true; } catch (e) { valid = false; }
  return valid && !('node' in manifest) && !('kind' in manifest) && !('operated' in manifest) ? true : false;
}, test.limit.quick);
// Its branch is at its top, beside agent.js, as spirit/<branch>/ has it (goal/G43.27), each verb with its <verb>.json.
// goal/G43.15, the box: "The agent's own debug verb and its config.json go. Its switch is serverDEBUG, like any server's."
// ITS VERBS AS EVERY CALLER GETS THEM (goal/G49.42, the one place): its script.js names them, the loader puts the table from each
// <verb>.json in their place; spirit.requireScript hands that table.
test.run('the agent\'s interface declares no debug verb of its own', 0.2, async function () {
  try { X.branch = await SPIRIT.requireScript('spirit/app/agent/script.js'); } catch (e) { X.branch = null; }
  const branch = X.branch;
  return !!branch && !!branch.verbs && !('debug' in branch.verbs) ? true : false;
}, test.limit.quick);
test.run('the agent\'s debug.json is gone', 0.2, function () {
  return !fs.existsSync(path.join(path.dirname(API), 'debug.json')) ? true : false;
}, test.limit.quick);
test.run('no api folder is left in the agent\'s folder', 0.2, function () {
  return !fs.existsSync(path.join(DIR, 'api')) ? true : false;
}, test.limit.quick);
test.run('each verb of the agent has a json file named after it, with a description', 0.2, function () {
  const branch = X.branch;
  const verbFiles = Object.keys((branch && branch.verbs) || {}).filter(function (v) { const j = readJson(path.join(DIR, v + '.json')); return j && typeof j.description === 'string' && j.description.length > 0; });
  return !!branch && verbFiles.length === Object.keys(branch.verbs).length ? true : false;
}, test.limit.quick);

// ── it starts on the node's pipe and its --state folder ──
test.run('the agent server starts and answers on its pipe', 0.2, async function () {
  if (!fs.existsSync(SERVER)) return false;
  const scratch = X.scratch = ownTemp('spirit-agent');
  const state = X.state = path.join(scratch, 'state');
  fs.mkdirSync(state, { recursive: true });
  const pipe = X.pipe = process.platform === 'win32' ? appClient.pipePathFor(scratch, 'spirit/app/agent', 'win32') : path.join(scratch, 'door.sock');
  X.client = appClient.createAppClient({ rootDir: scratch });
  X.client.register('spirit.app.agent', pipe);
  const env = Object.assign({}, process.env); delete env.SPIRIT_JOB_ID;
  const kid = X.kid = spawn(process.execPath, [SERVER, '{}', '--pipe', pipe, '--state', state], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'], env: env });
  kid.stderr.resume();
  for (let i = 0; i < 60; i++) {
    await sleep(150);
    const r = await ask('DEBUG', {});
    if (r.status === 200 && r.body && r.body.ok !== false) { X.up = true; break; }
  }
  X.db = path.join(state, 'agent.db');
  return X.up ? true : false;
}, test.limit.quick);
test.run('agent.db is created in the agent\'s state folder as an SQLite database', 0.2, function () {
  if (!X.up) return false;
  const head = fs.existsSync(X.db) ? fs.readFileSync(X.db).subarray(0, 16).toString('latin1') : '';
  return head === 'SQLite format 3\u0000' ? true : false;
}, test.limit.quick);
// goal/G43.15: its DEBUG is appServer's own, as every server's; no debug verb and no config.json of its own.
// ── the box: "The agent's own debug verb and its config.json go" ──
test.run('a debug call of the agent\'s own, turning debug on, is no verb any more', 0.2, async function () {
  if (!X.up) return false;
  const own = await ask('debug', { on: true });
  return !(own.status === 200 && own.body && own.body.ok !== false) ? true : false;
}, test.limit.quick);
test.run('appServer\'s DEBUG switches the agent, as for any server', 0.2, async function () {
  if (!X.up) return false;
  const d1 = await ask('DEBUG', { on: true });
  return d1.status === 200 && d1.body && d1.body.debug === true ? true : false;
}, test.limit.quick);
test.run('no config.json is written in the agent\'s state folder', 0.2, async function () {
  if (!X.up) return false;
  const verdict = !fs.existsSync(path.join(X.state, 'config.json')) ? true : false;
  await ask('DEBUG', { on: false });
  return verdict;
}, test.limit.quick);

// ── goal/G41.4: THE DATA SET OF agent.db (box v22) ─────────────────────────────────────────────────────────────────
// Andy: "a provider table ... a model table ... a persona table ... a job table ... an grant/auth table, keyed by
// job-ID, structured exactly like the auth table in node"; each "keyed by ID same as the shadow-roll".
// goal/G41.21 (box v17): "agent.grant is removed altogether"; the provider gains model, the job bundle, provider and
// persona.
// goal/G49.48, box v7: agent's own provider table goes; model keeps offer; persona and job take model.
// ── goal/G41.4, G49.48: agent.db holds the three tables, each with its fields, and no grant table ──
const { DatabaseSync } = require('node:sqlite');
const T = { look: null, tables: [] };
const tableOf = function (name) { return T.tables.filter(function (t) { return new RegExp('^' + name + 's?$', 'i').test(t); })[0] || ''; };
const colsOf = function (t) { return t ? T.look.prepare('PRAGMA table_info(' + JSON.stringify(t) + ')').all() : []; };
// The columns, as cw named them for the build: camelCase as the shadow-roll is, every table's id the public key and
// the rest of its key set beside it.
// goal/G41.21, Andy: "ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS.", "ALL, from all agent-tables I mean...".
const KEYSET = [/^id$/, /^privateKey$/, /^sealPublicKey$/, /^sealPrivateKey$/, /^label$/];
const WANT = {
  model: KEYSET.concat([/^offer$/, /^capabilities$/, /^useProbability$/]),
  persona: KEYSET.concat([/^persona$/, /^model$/, /^temperature$/]),
  job: KEYSET.concat([/^job$/, /^maxTokens$/, /^temperature$/]),
};
// One table at a time, each check its own plain title (goal/G45.6: a title has no value built into it).
function tableSays(name) {
  const t = tableOf(name);
  const cols = colsOf(t).map(function (c) { return c.name; });
  const missing = WANT[name].filter(function (re) { return !cols.some(function (c) { return re.test(c); }); });
  const pk = colsOf(t).filter(function (c) { return c.pk > 0; }).map(function (c) { return c.name; });
  return { has: !!t && !missing.length, keyed: !!t && pk.length === 1 && /^id$/i.test(pk[0]) };
}
const hasTable = function (name) { if (!T.look) return false; const s = tableSays(name); return s.has ? true : false; };
const keyedTable = function (name) { if (!T.look) return false; const s = tableSays(name); return s.keyed ? true : false; };
test.run('no agent table has a description column', 0.2, function () {
  if (!X.up) return false;
  T.look = new DatabaseSync(X.db, { readOnly: true });
  T.tables = T.look.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(function (r) { return r.name; });
  return Object.keys(WANT).every(function (name) { return colsOf(tableOf(name)).every(function (c) { return c.name !== 'description'; }); })
    ? true : false;
}, test.limit.quick);
test.run('there is no provider table', 0.2, function () { return !!T.look && T.tables.length > 0 && !tableOf('provider') || false; }, test.limit.quick);
test.run('there is a model table, with its keys, label, offer, capabilities and useProbability', 0.2, function () { return hasTable('model'); }, test.limit.quick);
test.run('the model table is keyed by its id alone', 0.2, function () { return keyedTable('model'); }, test.limit.quick);
test.run('there is a persona table, with its keys, label, persona, model and temperature', 0.2, function () { return hasTable('persona'); }, test.limit.quick);
test.run('the persona table is keyed by its id alone', 0.2, function () { return keyedTable('persona'); }, test.limit.quick);
test.run('there is a job table, with its keys, label, job, maxTokens and temperature', 0.2, function () { return hasTable('job'); }, test.limit.quick);
// goal/G49.51, box v15, point 2: "A cognitive job loses its model field. A persona keeps its model."
test.run('the job table has no model column', 0.2, function () { return !!T.look && colsOf(tableOf('job')).length > 0 && colsOf(tableOf('job')).every(function (c) { return c.name !== 'model'; }) ? true : false; }, test.limit.quick);
test.run('the job table is keyed by its id alone', 0.2, function () { return keyedTable('job'); }, test.limit.quick);
test.after(function () { try { if (T.look) T.look.close(); } catch (e) { /* closed */ } });

// ── goal/G41.4, G49.48, G49.50: one verb for each action of a table, in its branch interface, each table in its own folder; grant gone ──
const TABLES = ['model', 'persona', 'job'];
const ACTIONS = ['persona.add', 'persona.set', 'persona.delete', 'persona.get', 'persona.search',
  'model.add', 'model.set', 'model.delete', 'model.get', 'model.search', 'model.fill',
  'job.add', 'job.set', 'job.delete', 'job.get', 'job.search', 'job.run'];
const V = { verbs: {} };
test.run('the agent\'s interface declares a verb for each action of model, persona and job, and no provider and no grant', 0.2, function () {
  const fam = X.branch;
  const verbs = V.verbs = (fam && fam.verbs) || {};
  return ACTIONS.every(function (v) { return verbs[v] && typeof verbs[v] === 'object'; }) && !Object.keys(verbs).some(function (v) { return /^(grant|provider)\b/.test(v); }) ? true : false;
}, test.limit.quick);
// goal/G49.48: a persona's model is a key the call may leave out; a key is spirit.type.string.IDNew (goal/G48.4, Q13, Andy: "for
// now, use IDNew.js for them."). goal/G49.51, box v15, point 2: a job has none.
test.run('persona.add takes a model, a key the call may leave out, and no provider; job.add takes no model and no provider', 0.2, function () {
  const p = V.verbs['persona.add'], j = V.verbs['job.add'];
  return p && j && /^spirit\/type\/string\/IDNew\/script\.js\??$/.test(String(p.model || '')) && !('provider' in p) && !('provider' in j) && !('model' in j) ? true : false;
}, test.limit.quick);
// goal/G49.30, box v19: "<app>/table/job/server.js --> <app>/job/script.js" and the elements by the standard rule.
test.run('each table has a folder of its own name under spirit/app/agent with its script.js, and its list and row each a folder with its script.js', 0.2, function () {
  if (fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', 'table'))) return false;
  const files = [];
  TABLES.forEach(function (t) { files.push(path.join('spirit', 'app', 'agent', t, 'script.js')); ['list', 'row'].forEach(function (f) { files.push(path.join('spirit', 'element', 'table', t, f, 'script.js')); }); });
  const absent = files.filter(function (f) { return !fs.existsSync(path.join(RUN, f)); });
  return !absent.length ? true : false;
}, test.limit.quick);
// goal/G41.21: "With it go its folder (spirit/app/agent/table/grant)".
test.run('the grant table\'s folder spirit/app/agent/table/grant is gone', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', 'table', 'grant')) ? true : false;
}, test.limit.quick);
test.run('the server serves a verb for each action of each table', 0.2, async function () {
  if (!X.up) return false;
  const served = (await ask('DEBUG', {})).status === 200;
  const answers = [];
  for (const v of ACTIONS) answers.push(await ask(v, {}));
  return served && answers.every(function (a) { return !(a.body && a.body.code === 'no-such-verb') && !/no.such.verb|unknown verb/i.test(short(a)); }) ? true : false;
}, test.limit.slow, { why: 'it asks every action of every table, one after another, of a server' });

// ONE VERB PER ACTION (goal/G49.50, box v2, point 1: "No verb switches on an argument. Each action is its own verb").
// ── goal/G41.4: add makes a row with its key set; set changes it; delete removes it ──
// The shadow-roll's kind of ID: an ed25519 public key, SPKI DER in base64 (spirit/relayAuth/script.js generateIdentity).
const isKey = function (k) { return typeof k === 'string' && /^MCowBQYDK2VwAyEA[A-Za-z0-9+/]{43}=$/.test(k); };
const R = { added: null, pid: '', look2: null, secrets: [], jid: '', mid: '' };
const leaks = function (r) { const s = JSON.stringify(r || {}); return R.secrets.filter(function (x) { return x && s.indexOf(x) !== -1; }).length; };
const rowOf = function (t, id) { return t && isKey(id) ? R.look2.prepare('SELECT * FROM ' + JSON.stringify(t) + ' WHERE id = ?').get(id) : null; };
test.run('adding a persona answers the new row\'s id, an ed25519 public key as the shadow-roll keys a row', 0.2, async function () {
  if (!X.up) return false;
  const added = R.added = await ask('persona.add', { icon: '🎭', label: 'A reviewer', persona: 'You review code.' });
  R.pid = added.body && added.body.id;
  R.look2 = new DatabaseSync(X.db, { readOnly: true });
  T.tables = R.look2.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(function (r) { return r.name; });
  return added.status === 200 && isKey(R.pid) ? true : false;
}, test.limit.quick);
test.run('the persona\'s row holds its fields and the private halves of its key set', 0.2, function () {
  if (!R.look2) return false;
  const row = rowOf(tableOf('persona'), R.pid);
  // Andy: "The private halves of that set stay in the agent process".
  R.secrets = row ? [row.privateKey, row.sealPrivateKey].filter(Boolean).map(String) : [];
  return !!row && row.label === 'A reviewer' && row.persona === 'You review code.' && R.secrets.length === 2 && !!row.sealPublicKey ? true : false;
}, test.limit.quick);
// A secret in an answer leaves the agent process.
test.run('the add\'s answer carries no private key', 0.8, function () {
  if (!R.added) return false;
  return isKey(R.pid) && R.secrets.length === 2 && leaks(R.added) === 0 ? true : false;
}, test.limit.quick);
test.run('setting a persona changes the field it names, keeps the rest, and answers no private key', 0.8, async function () {
  if (!isKey(R.pid)) return false;
  const changed = await ask('persona.set', { id: R.pid, label: 'A reviewer, renamed' });
  const row2 = rowOf(tableOf('persona'), R.pid);
  return changed.status === 200 && !!row2 && row2.label === 'A reviewer, renamed' && row2.persona === 'You review code.' && leaks(changed) === 0 ? true : false;
}, test.limit.quick);
test.run('adding a model keys its own row', 0.2, async function () {
  if (!isKey(R.pid)) return false;
  const modelAdd = await ask('model.add', { label: 'test-model-1', capabilities: JSON.stringify(['text']) });
  R.mid = modelAdd.body && modelAdd.body.id;
  const mrow = rowOf(tableOf('model'), R.mid);
  return isKey(R.mid) && R.mid !== R.pid && !!mrow && mrow.label === 'test-model-1' ? true : false;
}, test.limit.quick);
// A job holds no model (goal/G49.51, box v15, point 2); its loop and persona went with goal/G49.49, its bundle with goal/G49.39 (box v12).
test.run('a job holds no model, bundle, loop or persona, and setting a model on it is refused, the row kept', 0.2, async function () {
  if (!isKey(R.mid)) return false;
  const jobAdd = await ask('job.add', { icon: '📋', label: 'Code review', job: 'Review the diff.' });
  R.jid = jobAdd.body && jobAdd.body.id;
  if (!isKey(R.jid)) return false;
  const jSet = await ask('job.set', { id: R.jid, model: R.mid });
  const jrow = rowOf(tableOf('job'), R.jid);
  return jSet.status !== 200 && !!jrow && !('bundle' in jrow) && !('loop' in jrow) && !('persona' in jrow) && !('model' in jrow) && jrow.job === 'Review the diff.' ? true : false;
}, test.limit.quick);
// The model's use probability is a column, a number from 0 to 1, 0 when none is given (box v15, points 1 and 6).
test.run('a model row holds useProbability, 0 when none was given', 0.2, function () {
  if (!isKey(R.mid) || !R.look2) return false;
  const mrow = rowOf(tableOf('model'), R.mid);
  return !!mrow && mrow.useProbability === 0 ? true : false;
}, test.limit.quick);
// A job's and a persona's temperature is a column, a number from 0 to 2 or -1 for none, -1 when none is given (box v18, point 11).
test.run('a persona row and a job row hold temperature, -1 when none was given', 0.2, function () {
  if (!isKey(R.pid) || !isKey(R.jid) || !R.look2) return false;
  const p = rowOf(tableOf('persona'), R.pid), j = rowOf(tableOf('job'), R.jid);
  return !!p && !!j && p.temperature === -1 && j.temperature === -1 ? true : false;
}, test.limit.quick);
test.run('getting a persona answers the row without the private halves of its keys', 0.8, async function () {
  if (!isKey(R.pid)) return false;
  const got = await ask('persona.get', { id: R.pid });
  return got.status === 200 && got.body && got.body.label === 'A reviewer, renamed' && R.secrets.length === 2 && leaks(got) === 0 && !('privateKey' in got.body) && !('sealPrivateKey' in got.body) ? true : false;
}, test.limit.quick);
test.run('searching personas answers items and more, as every search does, with the row among them and no private key', 0.8, async function () {
  if (!isKey(R.pid)) return false;
  const found = await ask('persona.search', { text: 'renamed' });
  return found.status === 200 && found.body && Array.isArray(found.body.items) && typeof found.body.more === 'boolean' && found.body.items.some(function (i) { return i && i.key === R.pid; }) && R.secrets.length === 2 && leaks(found) === 0
    ? true : false;
}, test.limit.quick);
test.run('deleting a persona removes its row', 0.2, async function () {
  if (!isKey(R.pid)) return false;
  const gone = await ask('persona.delete', { id: R.pid });
  return gone.status === 200 && !rowOf(tableOf('persona'), R.pid) ? true : false;
}, test.limit.quick);
// goal/G49.50, point 3: "The old verbs go, with no alias".
test.run('the server serves no verb persona, model or job any more, whatever op it is handed', 0.2, async function () {
  if (!X.up) return false;
  const served = (await ask('DEBUG', {})).status === 200;
  const answers = [];
  for (const t of TABLES) answers.push(await ask(t, { op: 'search', text: '' }));
  if (R.look2) R.look2.close();
  return served && answers.every(function (a) { return a.status !== 200 || (a.body && a.body.ok === false); }) ? true : false;
}, test.limit.quick);
// What the server publishes: read in its code, since a test server's stream reaches no node.
test.run('the table servers publish their rows to the stream', 0.2, async function () {
  const srvCode = TABLES.map(function (t) { try { return fs.readFileSync(path.join(RUN, 'spirit', 'app', 'agent', t, 'script.js'), 'utf8'); } catch (e) { return ''; } }).filter(Boolean).join('\n');
  await stop();
  return srvCode.length > 0 && /publish\(/.test(srvCode + fs.readFileSync(CODE, 'utf8')) ? true : false;
}, test.limit.quick);

// ── it streams its state ──
const code = function () { return fs.readFileSync(CODE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); };
test.run('the agent serves with a publisher whose bootstrap hands a subscriber its state', 0.2, function () {
  const c = code();
  return (/serve\([^]*publisher\s*:/).test(c) && /bootstrap/.test(c) ? true : false;
}, test.limit.quick);
// goal/G43.32: what the publisher serves, its api.js declares (Andy: "for now, it needs to declare them in api.js").
test.run('the agent\'s api.js declares subscribe and unsubscribe, which the publisher serves', 0.2, function () {
  const declared = (X.branch && X.branch.verbs) || {};
  return !!declared.subscribe && !!declared.unsubscribe ? true : false;
}, test.limit.quick);
test.run('there is no read verb: the page reads the state from the stream', 0.2, function () {
  return !/['"]state['"]\s*:\s*\{|\bstate\s*:\s*\{\s*request/.test(code()) ? true : false;
}, test.limit.quick);

// THE LAST AFTER: its temp folder, once everything in it is closed (see the top of this file).
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/agent/test/nodeAgent'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
