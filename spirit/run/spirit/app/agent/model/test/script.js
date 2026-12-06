'use strict';

// spirit/run/spirit/app/agent/model/test/script.js
// The tests of the model table, spirit/app/agent/model/, its script.js, and of its list and row elements as the page loads
// them (spec: ./script.md; goal/G41.4, goal/G41.18, goal/G49.48). What the tables share is tested in ../../test/, each
// element in its own folder, and filling from the providers on a scratch node in ../../test/. The server is made on a
// scratch agent.db as the app's server makes it; the page files run in node on a window of their own.

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
require(path.join(RUN, 'spirit', 'script.js'));
// A TABLE OF A BRANCH'S OWN STORE, BY ITS WHOLE PATH (goal/G49.39, box v12: "a branch's rows live at spirit.<branch path>.client, as
// table and row"; no level per node): read through that branch's view, viewAt(branch path).branch(table).
const tableAt = function (D, p) { const s = String(p); const i = s.lastIndexOf('/'); const v = D.viewAt(s.slice(0, i)); return v ? v.branch(s.slice(i + 1)) : {}; };
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// IT EXPOSES AN OBJECT, NEVER A BARE FUNCTION (goal/G49.16, Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING
// OBJECT. PERIOD!"; box v4: "spirit/app/agent/model/script.js { table }"): asked in a process of its own, spirit.requireScript answers an
// object holding table, each a function.
test.run('spirit/app/agent/model/script.js exposes an object holding table, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/app/agent/model/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['table'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/agent/table/model/test/server/' + name + tempAsked); }
const { DatabaseSync } = require('node:sqlite');

// One test.run per test (goal/G47.2).
const DIR = path.join(__dirname, '..');
// Its list and editor are the agent app's elements, in spirit/app/agent/element/table/model/ since goal/G43.32 (rule 5).
const EL = path.join(__dirname, '..', '..', 'element', 'table', 'model');
// The page's own node, as node.card answers it: a public key in base64, its + and / kept, so the data set names it in
// base64url (the store's nodeId).
const HOME_KEY = 'MCowBQYDK2VwAyEA+home/node+key/for+the+page/test0000000=';
// The page's store as the loader hands it back (goal/G49.23: no spirit.required; it stands at spirit.client).
let STORE = null;
function call(verb, a) { try { return verb.handler(a); } catch (e) { return { refusal: e.refusal, why: (e.extra && e.extra.why) || e.message }; } }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };
const AGENT = 'spirit/app/agent/script.js';
// What the tests make, for the tests after them.
const X = { scratch: '', db: null, ctx: null, t: null, published: [], cols: [], added: null, made: null, E: {}, list: null, o: null, r: null, AD: null, BRANCH: '' };
test.after(function () { try { if (X.scratch) fs.rmSync(X.scratch, { recursive: true, force: true }); } catch (e) { /* the scratch folder is the system's to clear */ } });

// ── its files ──
test.run('it has server.js, and list.js and row.js in the app\'s element folder', 0.2, function () {
  const files = [path.join(DIR, 'script.js'), path.join(EL, 'list', 'script.js'), path.join(EL, 'row', 'script.js')];
  return files.every(function (f) { return fs.existsSync(f); }) ? true : false;
}, test.limit.quick);

// ── script.js: the table in agent.db ──
test.run('script.js, handed a context, answers the model table with its verbs add, set, delete, get, search and fill, and has', 0.2, function () {
  if (!fs.existsSync(path.join(DIR, 'script.js'))) return false;
  X.scratch = ownTemp('spirit-model');
  const db = X.db = new DatabaseSync(path.join(X.scratch, 'agent.db'));
  const ctx = X.ctx = { db: db, dbFile: path.join(X.scratch, 'agent.db'), tables: {}, publish: function (x) { X.published.push(x); } };
  const t = X.t = ctx.tables.model = SPIRIT.requireScript('spirit/app/agent/model/script.js').table(ctx);
  X.cols = db.prepare('PRAGMA table_info("model")').all().map(function (c) { return c.name; });
  return t && t.verbs && ['add', 'set', 'delete', 'get', 'search', 'fill'].every(function (v) { return !!t.verbs[v] && typeof t.verbs[v].handler === 'function'; }) && typeof t.has === 'function' ? true : false;
}, test.limit.quick);
// goal/G49.48, box v7: "model: id, icon, label (model name as provider lists it), offer (in place of providerId), capabilities".
// One check per column, each its own plain title (goal/G45.6: a title names no value built into it).
const has = function (c) { return X.cols.indexOf(c) !== -1 ? true : false; };
test.run('the model table has an id column', 0.2, function () { return has('id'); }, test.limit.quick);
test.run('the model table has a privateKey column', 0.2, function () { return has('privateKey'); }, test.limit.quick);
test.run('the model table has a sealPublicKey column', 0.2, function () { return has('sealPublicKey'); }, test.limit.quick);
test.run('the model table has a sealPrivateKey column', 0.2, function () { return has('sealPrivateKey'); }, test.limit.quick);
test.run('the model table has an icon column', 0.2, function () { return has('icon'); }, test.limit.quick);
test.run('the model table has a label column', 0.2, function () { return has('label'); }, test.limit.quick);
test.run('the model table has an offer column, the pairing it came from', 0.2, function () { return has('offer'); }, test.limit.quick);
test.run('the model table has a capabilities column', 0.2, function () { return has('capabilities'); }, test.limit.quick);
test.run('the model table has a task column, the provider\'s word for the model\'s task', 0.2, function () { return has('task'); }, test.limit.quick);
// goal/G49.51, box v15, point 1: "A model row gets a new column, useProbability, that Andy fills out for each model."
test.run('the model table has a useProbability column', 0.2, function () { return has('useProbability'); }, test.limit.quick);
test.run('the model table has no other column: no providerId, no model name, and no offerIcon, which is shown, not kept', 0.2, function () {
  return X.cols.length === 10 ? true : false;
}, test.limit.quick);

// Rows with no pairing: reading one asks the node for nothing. A model with a pairing, and its offerIcon, are judged on a
// scratch node (../../test/).
test.run('a model keeps its label, the model name, and its capabilities as a list', 0.2, async function () {
  if (!X.t) return false;
  X.added = call(X.t.verbs.add, { label: 'unsloth/Qwen3-30B-A3B-Instruct-GGUF', capabilities: JSON.stringify(['text', 'tools']) });
  const got = X.added.id ? await call(X.t.verbs.get, { id: X.added.id }) : null;
  return got && got.label === 'unsloth/Qwen3-30B-A3B-Instruct-GGUF' && JSON.stringify(got.capabilities) === '["text","tools"]' ? true : false;
}, test.limit.quick);
test.run('capabilities that are not a list of words are refused', 0.2, function () {
  if (!X.t) return false;
  return call(X.t.verbs.add, { label: 'Lost', capabilities: '{"text":true}' }).refusal === 'bad-request' ? true : false;
}, test.limit.quick);
test.run('a model naming a providerId is refused', 0.2, function () {
  if (!X.t) return false;
  const gone = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  return !!call(X.t.verbs.add, { label: 'Old', providerId: gone }).refusal || false;
}, test.limit.quick);
// goal/G49.48, box v10: "fill takes provider or nothing", and nothing besides.
test.run('fill with any other argument is refused', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  return !!call(X.t.verbs.fill, { provider: X.added.id, id: X.added.id }).refusal || false;
}, test.limit.quick);
test.run('a model with no pairing is got with an empty offerIcon', 0.2, async function () {
  if (!X.added || !X.added.id) return false;
  const got = await call(X.t.verbs.get, { id: X.added.id });
  return got && got.offerIcon === '' ? true : false;
}, test.limit.quick);
// goal/G41.18, Andy: "only the ID and the fields shown in a table, that's all it needs".
test.run('a search answers the id, the label, offerIcon, task and useProbability, nothing else', 0.2, async function () {
  if (!X.t) return false;
  const r = await call(X.t.verbs.search, { text: 'Qwen' });
  let found = null;
  try { found = Object.assign({ id: r.items[0].key }, JSON.parse(r.items[0].label)); } catch (e) { found = null; }
  return found && found.id === X.added.id && JSON.stringify(Object.keys(found).sort()) === '["id","label","offerIcon","task","useProbability"]' ? true : false;
}, test.limit.quick);
// goal/G49.51, box v15, points 4 and 6: useProbability is of the type spirit.type.number.probability, "a number from 0 to 1, default 0".
test.run('a model added with no useProbability is got with 0', 0.2, async function () {
  if (!X.added || !X.added.id) return false;
  const got = await call(X.t.verbs.get, { id: X.added.id });
  return got && got.useProbability === 0 ? true : false;
}, test.limit.quick);
test.run('a model keeps the useProbability it is set, 0 and 1 included', 0.2, async function () {
  if (!X.added || !X.added.id) return false;
  const seen = [];
  for (const v of [0.25, 1, 0]) { call(X.t.verbs.set, { id: X.added.id, useProbability: v }); seen.push((await call(X.t.verbs.get, { id: X.added.id })).useProbability); }
  return JSON.stringify(seen) === '[0.25,1,0]' ? true : false;
}, test.limit.quick);
test.run('a useProbability below 0, above 1 or no number is refused, by add and by set, and the row keeps its own', 0.2, async function () {
  if (!X.added || !X.added.id) return false;
  call(X.t.verbs.set, { id: X.added.id, useProbability: 0.5 });
  const refusals = [-0.5, 1.5, 'high'].map(function (v) { return call(X.t.verbs.set, { id: X.added.id, useProbability: v }).refusal; });
  const added = [-0.5, 1.5, 'high'].map(function (v) { return call(X.t.verbs.add, { label: 'zz-bad-prob', useProbability: v }); });
  const got = await call(X.t.verbs.get, { id: X.added.id });
  return refusals.every(function (r) { return !!r; }) && added.every(function (r) { return !!r.refusal && !r.id; }) && got.useProbability === 0.5 ? true : false;
}, test.limit.quick);
test.run('a model added with a useProbability keeps it', 0.2, async function () {
  if (!X.t) return false;
  const r = call(X.t.verbs.add, { label: 'zz-rated', useProbability: 0.9 });
  const got = r.id ? await call(X.t.verbs.get, { id: r.id }) : null;
  return got && got.useProbability === 0.9 ? true : false;
}, test.limit.quick);
test.run('a search narrows to the rows holding the useProbability it names', 0.2, async function () {
  if (!X.t) return false;
  call(X.t.verbs.add, { label: 'zz-narrow-a', useProbability: 0.3 });
  call(X.t.verbs.add, { label: 'zz-narrow-b', useProbability: 0.6 });
  const r = await call(X.t.verbs.search, { text: 'zz-narrow', useProbability: 0.6 });
  const labels = (r.items || []).map(function (i) { try { return JSON.parse(i.label).label; } catch (e) { return ''; } });
  return labels.length === 1 && labels[0] === 'zz-narrow-b' ? true : false;
}, test.limit.quick);
// goal/G49.54, Andy: "the mark needs to be indexed, so the server side can deliver them first in a search (and the default search)":
// a page of answers holds only so many rows, so a rated model added last must still lead, the better rated first.
test.run('a search with no words, over more models than one answer holds, delivers the rated models first, the better rated first', 0.2, async function () {
  if (!X.t) return false;
  for (let i = 0; i < 100; i++) call(X.t.verbs.add, { label: 'zz-fill-' + i + '-' + 'x'.repeat(40) });
  const low = call(X.t.verbs.add, { label: 'zz-rated-low', useProbability: 0.98 });
  const high = call(X.t.verbs.add, { label: 'zz-rated-high', useProbability: 0.99 });
  const r = await call(X.t.verbs.search, { text: '' });
  const items = r.items || [];
  const ids = items.map(function (i) { return i.key; });
  const rates = items.map(function (i) { try { return Number(JSON.parse(i.label).useProbability) || 0; } catch (e) { return 0; } });
  // The test may run more than once on the same table, so ties with an earlier run's rows are allowed: the rates only never rise,
  // and both new rows are among the rated ones at the head.
  const falls = rates.every(function (v, k) { return k === 0 || rates[k - 1] >= v; });
  const head = rates.filter(function (v) { return v > 0; }).length;
  return !!r.more && falls && ids.indexOf(high.id) >= 0 && ids.indexOf(high.id) < head && ids.indexOf(low.id) >= 0 && ids.indexOf(low.id) < head && ids.indexOf(high.id) < ids.indexOf(low.id) ? true : false;
}, test.limit.quick);
test.run('each model row the server publishes carries offerIcon', 0.2, function () {
  if (!X.t) return false;
  X.published.length = 0;
  call(X.t.verbs.add, { label: 'second' });
  const pub = X.published.filter(function (x) { return x.agent && x.agent.table === 'model' && x.agent.row; })[0];
  return pub && pub.agent.row.offerIcon === '' ? true : false;
}, test.limit.quick);

// ── the page: list.js and row.js ──
const detail = { open: function () {}, look: function (t2) { return { icon: '🧠', name: 'Model', title: 'Models', table: t2 }; } };
test.run('list.js and row.js place the agent app\'s model list and model row elements on the spirit object', 0.2, function () {
  const made = X.made = { tables: [], rows: [], required: [] };
  const STAND = {
    agentTable: { create: function (c, o) { made.tables.push({ c: c, o: o }); return { say: function () {}, refresh: function () { made.refreshed = true; }, destroy: function () { made.destroyed = true; } }; } },
    agentRow: { create: function (c, o) { made.rows.push({ c: c, o: o }); return { destroy: function () {} }; } },
  };
  global.window = { spirit: { element: {}, app: { agent: { element: { table: { list: STAND.agentTable, row: STAND.agentRow } } } } } };
  global.spirit = global.window.spirit;
  // The list draws its Ask row on the page it runs on (goal/G49.48, box point 11): its own test judges that row.
  global.document = { createElement: function () { return { style: {} }; } };
  const ANSWERS = { 'spirit/element/rowForm/script.js': { create: function () { return { span: {} }; } }, 'spirit/element/search/provider/script.js': { create: function () { return { value: '', destroy: function () {} }; } }, 'spirit/app/agent/element/table/list/script.js': STAND.agentTable, 'spirit/app/agent/element/table/row/script.js': STAND.agentRow };
  const ran = {};
  global.window.spirit.requireScript = function (p) {
    made.required.push(String(p));
    // The store, run below as the page's loader runs it, handed as the answer (goal/G49.23).
    if (p === 'spirit/client/script.js') return Promise.resolve(STORE);
    // A BRANCH'S script.js ASKED BRINGS ITS client/script.js (goal/G49.30), as the real loader does.
    const branchOf = (/^(spirit\/(?:app\/)?[^/]+)\/script\.js$/.exec(String(p)) || [])[1];
    if (branchOf && !ran[branchOf] && fs.existsSync(path.join(RUN, branchOf, 'client', 'script.js'))) { ran[branchOf] = true; PAGE_LOAD.runAsPage(path.join(RUN, branchOf, 'client', 'script.js')); }
    return Promise.resolve(Object.prototype.hasOwnProperty.call(ANSWERS, p) ? ANSWERS[p] : {});
  };
  // A page's spirit (spirit/testicle/headLessChrome/script.js pageSpirit), so each file is placed at its path as it runs.
  SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  STORE = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'client', 'script.js'));
  global.window.spirit.nodeFacts = { key: HOME_KEY };
  ['list/script.js', 'row/script.js'].forEach(function (f) { ANSWERS[path.relative(RUN, path.join(EL, f)).split(path.sep).join('/')] = PAGE_LOAD.runAsPage(path.join(EL, f)); });
  const T = global.window.spirit.app.agent.element.table.model || {};
  X.E = { modelTable: T.list, modelRow: T.row };
  return X.E.modelTable && typeof X.E.modelTable.create === 'function' && X.E.modelRow && typeof X.E.modelRow.create === 'function' ? true : false;
}, test.limit.quick);
test.run('list.js requires the shared element and its own row element', 0.2, async function () {
  if (!X.E.modelTable || !X.E.modelRow) return false;
  X.list = X.E.modelTable.create({ innerHTML: '', querySelector: function () { return null; } }, detail);
  await settle();
  const made = X.made;
  return made.required.indexOf('spirit/app/agent/element/table/list/script.js') !== -1 && made.required.indexOf('spirit/app/agent/element/table/model/row/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('the model list builds on agentTable, in its box, for the model table, with the detail pane, no api and no Add button', 0.2, function () {
  if (!X.list) return false;
  const made = X.made;
  const o = X.o = made.tables[0] && made.tables[0].o;
  return made.tables.length === 1 && !!made.tables[0].c && o.table === 'model' && !('api' in o) && o.detail === detail && o.add === false ? true : false;
}, test.limit.quick);
test.run('the model list\'s refresh and destroy are the shared element\'s', 0.2, function () {
  if (!X.list) return false;
  X.list.refresh(); X.list.destroy();
  return X.made.refreshed && X.made.destroyed ? true : false;
}, test.limit.quick);
test.run('a row it opens is a modelRow, built on agentRow, in the box it is handed, with its id and added, no api', 0.2, async function () {
  if (!X.o) return false;
  const made = X.made;
  const into = { innerHTML: '' };
  X.o.row(into, 'KM', false);
  await settle();
  const r = X.r = made.rows[0] && made.rows[0].o;
  return made.rows.length === 1 && made.rows[0].c === into && r.table === 'model' && !('api' in r) && r.id === 'KM' && r.added === false ? true : false;
}, test.limit.quick);
test.run('its title row has the model table\'s look', 0.2, function () {
  const r = X.r;
  return r && r.look && r.look.icon === '🧠' && r.look.table === 'model' ? true : false;
}, test.limit.quick);
// goal/G41.21, Andy: "In model, the fucking <provider> field is OUTPUT ONLY. I NEVER ordered a fucking picker for
// that.............": the pairing it came from is shown, never picked.
test.run('the model editor\'s fields beside useProbability are all shown, never picked: its label, its offer and its capabilities; useProbability is edited, not shown', 0.2, function () {
  const r = X.r;
  const rest = r ? r.fields.filter(function (f) { return f.field !== 'useProbability'; }) : [];
  const rate = r ? r.fields.filter(function (f) { return f.field === 'useProbability'; })[0] : null;
  return !!r && !!rate && rate.kind !== 'output' && JSON.stringify(rest.map(function (f) { return [f.field, f.kind, f.pick || '']; })) === JSON.stringify([['label', 'output', ''], ['offer', 'output', ''], ['capabilities', 'output', '']])
    ? true : false;
}, test.limit.quick);

// ── row.js requires the agent branch's api.js, whose data.js takes the model table's rows from the stream (goal/G41.16, G41.28) ──
// Andy: "get rid of thos FUCKING data.js scripts, DIDN't WE INSIST on the PROPER way to do this shit?": what the stream
// means for this table, a data.js of its own until G41.16, is the agent branch's data.js's
// (spirit/app/agent/client/script.js, goal/G41.28), which only its api.js requires (goal/G47.1); it files the rows under the
// node that served them, and is read at its path, spirit.app.agent.client, the branch named by the app's id (goal/G49.19; goal/G49.23: the store hands out no
// branch by name).
const job = function (agent, module) { return { id: 'job-agent', module: module || 'spirit.app.agent', data: {}, app: { agent: agent } }; };
test.run('its page files require no data script', 0.2, function () {
  if (!X.made) return false;
  return !X.made.required.some(function (p) { return (/data\.js$/).test(p); }) ? true : false;
}, test.limit.quick);
test.run('the page files require spirit/app/agent/script.js, and its model branch is the home node\'s spirit.app.agent/model branch', 0.2, function () {
  if (!X.made || X.made.required.indexOf('spirit/app/agent/script.js') === -1) return false;
  const DATA = STORE;
  const AD = X.AD = (((global.window.spirit || {}).app || {}).agent || {}).client;
  X.BRANCH = 'spirit.app.agent/model';
  return !!AD && typeof AD.branch === 'function' && AD.branch('model') === X.BRANCH ? true : false;
}, test.limit.quick);
test.run('a model row on the stream lands at spirit.app.agent/model/<id>, and the branch\'s watcher hears it', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD, BRANCH = X.BRANCH;
  const heard = [];
  const off = DATA.watchPath(BRANCH, function (p) { heard.push(p); });
  DATA.takeJob(job({ table: 'model', row: { id: 'KT', label: 'First', extra: 1 } }));
  off();
  return AD.row('model', 'KT') && AD.row('model', 'KT').label === 'First' && heard.indexOf(BRANCH + '/KT') !== -1 ? true : false;
}, test.limit.quick);
test.run('a changed row is merged: what it names changes, what it does not stays', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD;
  DATA.takeJob(job({ table: 'model', row: { id: 'KT', label: 'Renamed' } }));
  return AD.row('model', 'KT') && AD.row('model', 'KT').label === 'Renamed' && AD.row('model', 'KT').extra === 1 ? true : false;
}, test.limit.quick);
test.run('a row removed, by its id, is gone', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD;
  DATA.takeJob(job({ table: 'model', id: 'KT', removed: true }));
  return !AD.row('model', 'KT') && !('KT' in tableAt(DATA, X.BRANCH)) ? true : false;
}, test.limit.quick);
test.run('another table\'s rows, another module\'s, and a row with no id write nothing here', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE;
  const before = JSON.stringify(tableAt(DATA, X.BRANCH));
  DATA.takeJob(job({ table: 'job', row: { id: 'KO', label: 'another table' } }));
  DATA.takeJob(job({ table: 'model', row: { id: 'KX', label: 'from the desk' } }, 'spirit.app.desk'));
  DATA.takeJob(job({ table: 'model', row: { label: 'no id' } }));
  return JSON.stringify(tableAt(DATA, X.BRANCH)) === before ? true : false;
}, test.limit.quick);
// ITS FOLDER GOES LAST, ITS DATABASE CLOSED FIRST (Andy, of the 0.7s: 'it leaves no temp folder behind' on his Windows node):
// on Windows a folder holding an open database cannot be removed, so the database is closed, then the folder removed.
test.after(function () {
  try { if (X.db) X.db.close(); } catch (e) { /* closed */ }
  try { require('fs').rmSync(tempFolder.path('spirit/app/agent/table/model/test/server'), { recursive: true, force: true }); } catch (e) { /* a door still closing */ }
});
