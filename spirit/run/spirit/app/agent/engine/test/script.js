'use strict';


const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/agent/test/nodeAgent/' + name + tempAsked); }
const appClient = SPIRIT.requireScript('spirit/app/adapter/script.js');

const DIR = path.join(__dirname, '..', '..');
const SERVER = path.join(DIR, 'server', 'script.js');
const CODE = path.join(DIR, 'engine', 'script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } }

const X = { branch: null, scratch: '', state: '', pipe: '', client: null, kid: null, up: false, db: '' };
const API = path.join(DIR, 'script.js');
const ask = function (verb, args) { const q = {}; q[verb] = args; return X.client.ask({ 'spirit.app.agent': q }, { owner: true, key: 'MCowBQYDK2VwAyEAagentTestOwnerAAAAAAAAAAAAAAAAAAAAAAAAA=', label: 'andy' }).then(function (r) { return r || {}; }, function (e) { return { refused: e && (e.code || e.message) }; }); };
const stop = function () { return new Promise(function (r) { const kid = X.kid; X.kid = null; if (!kid || kid.exitCode !== null) return r(); kid.once('exit', r); kid.kill(); setTimeout(r, 3000); }); };
test.after(async function () {
  await stop();
  try { if (X.scratch) fs.rmSync(X.scratch, { recursive: true, force: true }); } catch (e) {  }
});

test.run('the agent is a server the node runs by its folders: server/script.js, client/script.js and script.js, its manifest valid and saying no node', 0.2, function () {
  if (!fs.existsSync(SERVER) || !fs.existsSync(path.join(DIR, 'client', 'script.js')) || !fs.existsSync(API)) return false;
  const manifest = readJson(path.join(DIR, 'manifest.json'));
  let valid = false;
  try { valid = SPIRIT.requireScript('spirit/type/object/manifest/script.js').isValid(manifest) === true; } catch (e) { valid = false; }
  return valid && !('node' in manifest) && !('kind' in manifest) && !('operated' in manifest) ? true : false;
}, test.limit.quick);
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

const { DatabaseSync } = require('node:sqlite');
const T = { look: null, tables: [] };
const tableOf = function (name) { return T.tables.filter(function (t) { return new RegExp('^' + name + 's?$', 'i').test(t); })[0] || ''; };
const colsOf = function (t) { return t ? T.look.prepare('PRAGMA table_info(' + JSON.stringify(t) + ')').all() : []; };
const KEYSET = [/^id$/, /^privateKey$/, /^sealPublicKey$/, /^sealPrivateKey$/, /^label$/];
const WANT = {
  model: KEYSET.concat([/^offer$/, /^capabilities$/, /^useProbability$/]),
  persona: KEYSET.concat([/^persona$/, /^model$/, /^temperature$/]),
  job: KEYSET.concat([/^job$/, /^maxTokens$/, /^temperature$/]),
};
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
test.run('there is no job table: a job is a file <branch>/cognitive/job/<name>.json', 0.2, function () { return !!T.look && T.tables.length > 0 && !tableOf('job') || false; }, test.limit.quick);
test.after(function () { try { if (T.look) T.look.close(); } catch (e) {  } });

const TABLES = ['model', 'persona'];
const GONE = ['model', 'persona', 'job'];
const ACTIONS = ['persona.add', 'persona.set', 'persona.delete', 'persona.get', 'persona.search',
  'model.add', 'model.set', 'model.delete', 'model.get', 'model.search', 'model.fill',
  'job.run'];
const V = { verbs: {} };
test.run('the agent\'s interface declares a verb for each action of model, persona and job, and no provider and no grant', 0.2, function () {
  const fam = X.branch;
  const verbs = V.verbs = (fam && fam.verbs) || {};
  return ACTIONS.every(function (v) { return verbs[v] && typeof verbs[v] === 'object'; }) && !Object.keys(verbs).some(function (v) { return /^(grant|provider)\b/.test(v); }) ? true : false;
}, test.limit.quick);
test.run('persona.add takes a model, a key the call may leave out, and no provider; there is no job.add, no job.set, no job.delete, no job.get and no job.search', 0.2, function () {
  const p = V.verbs['persona.add'];
  return p && /^spirit\/type\/string\/IDNew\/script\.js\??$/.test(String(p.model || '')) && !('provider' in p) && ['job.add', 'job.set', 'job.delete', 'job.get', 'job.search'].every(function (v) { return !(v in V.verbs); }) ? true : false;
}, test.limit.quick);
test.run('each table has a folder of its own name under spirit/app/agent with its script.js, and its list and row each a folder with its script.js', 0.2, function () {
  if (fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', 'table'))) return false;
  const files = [];
  TABLES.forEach(function (t) { files.push(path.join('spirit', 'app', 'agent', t, 'script.js')); ['list', 'row'].forEach(function (f) { files.push(path.join('spirit', 'element', 'table', t, f, 'script.js')); }); });
  const absent = files.filter(function (f) { return !fs.existsSync(path.join(RUN, f)); });
  return !absent.length ? true : false;
}, test.limit.quick);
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
  R.secrets = row ? [row.privateKey, row.sealPrivateKey].filter(Boolean).map(String) : [];
  return !!row && row.label === 'A reviewer' && row.persona === 'You review code.' && R.secrets.length === 2 && !!row.sealPublicKey ? true : false;
}, test.limit.quick);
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
test.run('a model row holds useProbability, 0 when none was given', 0.2, function () {
  if (!isKey(R.mid) || !R.look2) return false;
  const mrow = rowOf(tableOf('model'), R.mid);
  return !!mrow && mrow.useProbability === 0 ? true : false;
}, test.limit.quick);
test.run('a persona row holds temperature, -1 when none was given', 0.2, function () {
  if (!isKey(R.pid) || !R.look2) return false;
  const p = rowOf(tableOf('persona'), R.pid);
  return !!p && p.temperature === -1 ? true : false;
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
test.run('the server serves no verb persona, model or job any more, whatever op it is handed', 0.2, async function () {
  if (!X.up) return false;
  const served = (await ask('DEBUG', {})).status === 200;
  const answers = [];
  for (const t of GONE) answers.push(await ask(t, { op: 'search', text: '' }));
  if (R.look2) R.look2.close();
  return served && answers.every(function (a) { return a.status !== 200 || (a.body && a.body.ok === false); }) ? true : false;
}, test.limit.quick);
test.run('the table servers publish their rows to the stream', 0.2, async function () {
  const srvCode = TABLES.map(function (t) { try { return fs.readFileSync(path.join(RUN, 'spirit', 'app', 'agent', t, 'script.js'), 'utf8'); } catch (e) { return ''; } }).filter(Boolean).join('\n');
  await stop();
  return srvCode.length > 0 && /publish\(/.test(srvCode + fs.readFileSync(CODE, 'utf8')) ? true : false;
}, test.limit.quick);

const code = function () { return fs.readFileSync(CODE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); };
test.run('the agent serves with a publisher whose bootstrap hands a subscriber its state', 0.2, function () {
  const c = code();
  return (/serve\([^]*publisher\s*:/).test(c) && /bootstrap/.test(c) ? true : false;
}, test.limit.quick);
test.run('the agent\'s api.js declares subscribe and unsubscribe, which the publisher serves', 0.2, function () {
  const declared = (X.branch && X.branch.verbs) || {};
  return !!declared.subscribe && !!declared.unsubscribe ? true : false;
}, test.limit.quick);
test.run('there is no read verb: the page reads the state from the stream', 0.2, function () {
  return !/['"]state['"]\s*:\s*\{|\bstate\s*:\s*\{\s*request/.test(code()) ? true : false;
}, test.limit.quick);

test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/agent/test/nodeAgent'), { recursive: true, force: true }); } catch (e) {  } });
