'use strict';

// spirit/run/spirit/app/agent/job/test/script.js
// The tests of spirit/app/agent/table/job/, its server.js, elementTable.js and elementRow.js, and of no other module
// (spec: ./server.md; goal/G41.4). What the tables share is tested in ../../test/. The server is made on a scratch
// agent.db as agent/server/server.js makes it; the page files run in node on a window of their own, the shared elements stubs that
// keep what they were handed. One test.run per test (goal/G47.2).

const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = S.requireScript('spirit/testicle/headLessChrome/script.js');
// A TABLE OF A BRANCH'S OWN STORE, BY ITS WHOLE PATH (goal/G49.39, box v12: "a branch's rows live at spirit.<branch path>.client, as
// table and row"; no level per node): read through that branch's view, viewAt(branch path).branch(table).
const tableAt = function (D, p) { const s = String(p); const i = s.lastIndexOf('/'); const v = D.viewAt(s.slice(0, i)); return v ? v.branch(s.slice(i + 1)) : {}; };
const test = S.requireScript('spirit/testicle/testReport/script.js');
// IT EXPOSES AN OBJECT, NEVER A BARE FUNCTION (goal/G49.16, Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING
// OBJECT. PERIOD!"; box v4: "spirit/app/agent/job/script.js { table }"): asked in a process of its own, spirit.requireScript answers an
// object holding table, each a function.
test.run('spirit/app/agent/job/script.js exposes an object holding table, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/app/agent/job/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['table'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/agent/table/job/test/server/' + name + tempAsked); }
const { DatabaseSync } = require('node:sqlite');

const DIR = path.join(__dirname, '..');
// Its list and editor are the agent app's elements, in spirit/app/agent/element/table/job/ since goal/G43.32 (rule 5).
const EL = path.join(__dirname, '..', '..', 'element', 'table', 'job');
// The page's own node, as node.card answers it: a public key in base64, its + and / kept, so the data set names it in
// base64url (the store's nodeId).
const HOME_KEY = 'MCowBQYDK2VwAyEA+home/node+key/for+the+page/test0000000=';
// The page's store as the loader hands it back (goal/G49.23: no spirit.required; it stands at spirit.client).
let STORE = null;
function call(verb, a) { try { return verb.handler(a); } catch (e) { return { refusal: e.refusal || true, why: (e.extra && e.extra.why) || e.message }; } }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };

// What the tests make, for the tests after them.
const X = { scratch: '', db: null, t: null, dropped: [], cols: [], added: null, made: null, E: {}, list: null, o: null, r: null, AD: null, BRANCH: '' };
test.after(function () { try { if (X.scratch) fs.rmSync(X.scratch, { recursive: true, force: true }); } catch (e) { /* the scratch folder is the system's to clear */ } });

// ── its files ──
test.run('it has server.js, and elementTable.js and elementRow.js in the app\'s element folder', 0.2, function () {
  const files = [path.join(DIR, 'script.js'), path.join(EL, 'elementTable', 'script.js'), path.join(EL, 'elementRow', 'script.js')];
  return files.every(function (f) { return fs.existsSync(f); }) ? true : false;
}, test.limit.quick);

// ── server.js: the table in agent.db ──
test.run('server.js, given its context, answers the table, its verb and has', 0.2, function () {
  if (!fs.existsSync(path.join(DIR, 'script.js'))) return false;
  X.scratch = ownTemp('spirit-job');
  const db = X.db = new DatabaseSync(path.join(X.scratch, 'agent.db'));
  const ctx = { db: db, dbFile: path.join(X.scratch, 'agent.db'), tables: {}, publish: function () {} };
  ctx.tables.grant = { dropJob: function (id) { X.dropped.push(id); } };
  const t = X.t = ctx.tables.job = S.requireScript('spirit/app/agent/job/script.js').table(ctx);
  X.cols = db.prepare('PRAGMA table_info("job")').all().map(function (c) { return c.name; });
  return t && t.verb && typeof t.verb.handler === 'function' && typeof t.has === 'function' ? true : false;
}, test.limit.quick);
// Andy, box v22: "with Label and Description, boolean loop-flag (not for the model, for the agent-app), and a codeMirror-field for the
// job-description that may come with a prompt".
// goal/G41.21 (box v17): "The job table gains a field, bundle", "a second field, provider", "a third field, persona". The
// description went in goal/G41.21 ("ALL, drop the description for ALL tables.").
// One check per column, each its own plain title (goal/G45.6: a title names no value built into it).
const has = function (c) { return X.cols.indexOf(c) !== -1 ? true : false; };
test.run('the job table has an id column', 0.2, function () { return has('id'); }, test.limit.quick);
test.run('the job table has a privateKey column', 0.2, function () { return has('privateKey'); }, test.limit.quick);
test.run('the job table has a sealPublicKey column', 0.2, function () { return has('sealPublicKey'); }, test.limit.quick);
test.run('the job table has a sealPrivateKey column', 0.2, function () { return has('sealPrivateKey'); }, test.limit.quick);
test.run('the job table has an icon column', 0.2, function () { return has('icon'); }, test.limit.quick);
test.run('the job table has a label column', 0.2, function () { return has('label'); }, test.limit.quick);
test.run('the job table has a loop column', 0.2, function () { return has('loop'); }, test.limit.quick);
test.run('the job table has a job column', 0.2, function () { return has('job'); }, test.limit.quick);
// THE BUNDLE FIELD GOES (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped"; it stored a bundle's
// number and was never enforced).
test.run('the job table has no bundle column', 0.2, function () { return !has('bundle'); }, test.limit.quick);
test.run('the job table has a provider column', 0.2, function () { return has('provider'); }, test.limit.quick);
test.run('the job table has a persona column', 0.2, function () { return has('persona'); }, test.limit.quick);
test.run('the job table has no other column', 0.2, function () { return X.cols.length === 10 ? true : false; }, test.limit.quick);

// ── server.js: a job, its loop flag and its text ──
const TEXT = 'Read the news.\nSay what changed.';
test.run('a job is added with its loop flag, a bool, and its text, kept as typed', 0.2, function () {
  if (!X.t) return false;
  X.added = call(X.t.verb, { op: 'add', icon: '📋', label: 'News', loop: true, job: TEXT });
  const got = X.added.id ? call(X.t.verb, { op: 'get', id: X.added.id }) : null;
  return got && got.loop === true && got.job === TEXT ? true : false;
}, test.limit.quick);
test.run('the loop flag is kept as an INTEGER', 0.2, function () {
  if (!X.t) return false;
  const loop = X.db.prepare('PRAGMA table_info("job")').all().filter(function (c) { return c.name === 'loop'; })[0];
  return loop && loop.type === 'INTEGER' ? true : false;
}, test.limit.quick);
test.run('a set of the flag keeps the text', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  const t = X.t, added = X.added;
  call(t.verb, { op: 'set', id: added.id, loop: false });
  return call(t.verb, { op: 'get', id: added.id }).loop === false && call(t.verb, { op: 'get', id: added.id }).job === TEXT ? true : false;
}, test.limit.quick);

// ── server.js: a job's bundle, provider and persona (goal/G41.21) ──
// A provider's and a persona's id are public keys, as every row's is.
const keyOf = function () { return require('crypto').generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'der' }).toString('base64'); };
test.run('a job keeps its provider and its persona, its text as it was, and no bundle', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  const P = keyOf();
  const Q = keyOf();
  call(X.t.verb, { op: 'set', id: X.added.id, provider: P, persona: Q });
  try { call(X.t.verb, { op: 'set', id: X.added.id, bundle: '7' }); } catch (e) { /* refused is right too */ }
  const two = call(X.t.verb, { op: 'get', id: X.added.id });
  return two && !('bundle' in two) && two.provider === P && two.persona === Q && two.job === TEXT ? true : false;
}, test.limit.quick);

// ── server.js: a job deleted asks no grant table (goal/G41.21) ──
// "With it go ... the job's delete hook that dropped a job's grants": a job's grant is its bundle, deleted with it.
test.run('deleting a job drops it, and asks no grant table for anything', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  const verdict = call(X.t.verb, { op: 'delete', id: X.added.id }).id === X.added.id && X.dropped.length === 0 ? true : false;
  const other = call(X.t.verb, { op: 'add', icon: '📋', label: 'Other' });
  call(X.t.verb, { op: 'set', id: other.id, label: 'Still' });
  return verdict;
}, test.limit.quick);

// ── server.js: no invalid job row (goal/G41.21) ──
// Andy: "NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"; "# mandatory fields (server AND ui) - job: icon, label".
const V = { before: 0, noIcon: null, noLabel: null, whole: null };
const rowsNow = function () { return X.db.prepare('SELECT COUNT(*) AS n FROM "job"').get().n; };
test.run('an add without its icon or its label, or with a label of blanks, is refused, and makes no row', 0.2, function () {
  if (!X.t) return false;
  V.before = rowsNow();
  V.noIcon = call(X.t.verb, { op: 'add', label: 'No icon' });
  V.noLabel = call(X.t.verb, { op: 'add', icon: '📋' });
  const blank = call(X.t.verb, { op: 'add', icon: '📋', label: '  ' });
  return [V.noIcon, V.noLabel, blank].every(function (r) { return r.refusal && !r.id; }) && rowsNow() === V.before ? true : false;
}, test.limit.quick);
test.run('each refusal names the field missing', 0.2, function () {
  if (!V.noIcon) return false;
  return (/icon/i).test(String(V.noIcon.why)) && /label/i.test(String(V.noLabel.why)) ? true : false;
}, test.limit.quick);
test.run('with its icon and its label, it is added', 0.2, function () {
  if (!X.t) return false;
  V.whole = call(X.t.verb, { op: 'add', icon: '📋', label: 'Whole' });
  return V.whole.id && rowsNow() === V.before + 1 ? true : false;
}, test.limit.quick);
test.run('a change that would empty its label is refused, the row kept', 0.2, function () {
  if (!V.whole || !V.whole.id) return false;
  const emptied = call(X.t.verb, { op: 'set', id: V.whole.id, label: '' });
  const verdict = emptied.refusal && call(X.t.verb, { op: 'get', id: V.whole.id }).label === 'Whole' ? true : false;
  call(X.t.verb, { op: 'delete', id: V.whole.id });
  return verdict;
}, test.limit.quick);

// ── server.js: a search answers what the list shows (goal/G41.18) ──
// Andy: "only the ID and the fields shown in a table, that's all it needs"; "that exactly what GET is for, to bring in
// the rest for detail panels etc...". The list shows a row by its icon and its label.
test.run('a search answers the id, the icon and the label of a row, nothing else', 0.2, function () {
  if (!X.t) return false;
  const t = X.t;
  const listedId = call(t.verb, { op: 'add', icon: '🧪', label: 'Listed one' }).id;
  let listedRow = null;
  try { listedRow = (call(t.verb, { op: 'search', text: 'Listed one' }).items || []).map(function (i) { return JSON.parse(i.label); }).filter(function (r) { return r.id === listedId; })[0]; } catch (e) { listedRow = null; }
  call(t.verb, { op: 'delete', id: listedId });
  return listedRow && listedRow.icon === '🧪' && listedRow.label === 'Listed one' && JSON.stringify(Object.keys(listedRow).sort()) === '["icon","id","label"]' ? true : false;
}, test.limit.quick);

// ── the page: elementTable.js and elementRow.js ──
const detail = { open: function () {}, look: function (t2) { return { icon: '📋', name: 'Job', title: 'Jobs', table: t2 }; } };
const box = { innerHTML: '' };
test.run('the two element files place spirit.app.agent.element.table.job.elementTable and elementRow', 0.2, function () {
  const made = X.made = { tables: [], rows: [], required: [] };
  const STAND = {
    agentTable: { create: function (c, o) { made.tables.push({ c: c, o: o }); return { refresh: function () { made.refreshed = true; }, destroy: function () { made.destroyed = true; } }; } },
    agentRow: { create: function (c, o) { made.rows.push({ c: c, o: o }); return { destroy: function () {} }; } },
  };
  global.window = { spirit: {} };
  global.spirit = global.window.spirit;
  const ANSWERS = { 'spirit/app/agent/element/table/tableElement/script.js': STAND.agentTable, 'spirit/app/agent/element/table/row/script.js': STAND.agentRow };
  // A branch's api.js, required by its path, brings its companion data.js, as the real api.js does (goal/G47.1: "every
  // api.js requires it's companion data.js"): the stand-in runs that data.js from disk, once. A data.js asked for
  // directly is only recorded.
  const ran = {};
  global.window.spirit.requireScript = function (p) {
    made.required.push(String(p));
    // The store, run below as the page's loader runs it, handed as the answer (goal/G49.23): a data.js keeps it so.
    if (p === 'spirit/client/script.js') return Promise.resolve(STORE);
    const data = (/^(spirit\/(?:app\/)?[^/]+)\/api\.js$/.exec(String(p)) || [])[1];
    // Run as the page's loader runs it, so it stands at its path, spirit.app.agent.client (goal/G49.23: the store hands out no branch by name).
    if (data && !ran[data] && fs.existsSync(path.join(RUN, data, 'data.js'))) { ran[data] = true; PAGE_LOAD.runAsPage(path.join(RUN, data, 'data.js')); }
    // A NEW-FORMAT BRANCH (goal/G49.30): its script.js asked brings its client/script.js, as the real loader does for a branch.
    const branchOf = (/^(spirit\/(?:app\/)?[^/]+)\/script\.js$/.exec(String(p)) || [])[1];
    if (branchOf && !ran[branchOf + '/client'] && fs.existsSync(path.join(RUN, branchOf, 'client', 'script.js'))) { ran[branchOf + '/client'] = true; PAGE_LOAD.runAsPage(path.join(RUN, branchOf, 'client', 'script.js')); }
    // ITS STAND-INS ARE requireScript's ANSWERS (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's answers ...
    // never by writing them into spirit.required"; Andy: "spirit.requireScript must allways return either an object or a
    // function... or fail/throw"): the shared table and row elements, the page files' own answers once they ran, and an
    // object for anything else they ask (the agent branch's api.js).
    return Promise.resolve(Object.prototype.hasOwnProperty.call(ANSWERS, p) ? ANSWERS[p] : {});
  };
  // goal/G43.32: a page's spirit (spirit/testicle/headLessChrome/script.js pageSpirit), so each file is placed at its path as it runs.
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  // The page's one data set (spirit/client/script.js), which spirit.js brings with the client: the stream lands there, under
  // the node that served it (goal/G41.28), the page's own once node.card has answered, kept as spirit.nodeFacts.key. A branch's
  // data.js comes with its api.js, the stand-in above running it from disk.
  STORE = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'client', 'script.js'));
  global.window.spirit.nodeFacts = { key: HOME_KEY };
  // What the page files require is what is asked from here on.
  made.from = made.required.length;
  ['elementTable/script.js', 'elementRow/script.js'].forEach(function (f) { ANSWERS[path.relative(RUN, path.join(EL, f)).split(path.sep).join('/')] = PAGE_LOAD.runAsPage(path.join(EL, f)); });
  const T = global.window.spirit.app.agent.element.table.job || {};
  X.E = { jobTable: T.elementTable, jobRow: T.elementRow };
  return X.E.jobTable && typeof X.E.jobTable.create === 'function' && X.E.jobRow && typeof X.E.jobRow.create === 'function' ? true : false;
}, test.limit.quick);
test.run('elementTable.js requires the shared element and its own row element', 0.2, async function () {
  if (!X.E.jobTable || !X.E.jobRow) return false;
  X.list = X.E.jobTable.create(box, detail);
  await settle();
  const made = X.made;
  return made.required.indexOf('spirit/app/agent/element/table/tableElement/script.js') !== -1 && made.required.indexOf('spirit/app/agent/element/table/job/elementRow/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it builds on agentTable, in its box, for the job table, with the detail pane and no api, and the shared Add', 0.2, function () {
  if (!X.list) return false;
  const made = X.made;
  const o = X.o = made.tables[0] && made.tables[0].o;
  return made.tables.length === 1 && made.tables[0].c === box && o.table === 'job' && !('api' in o) && o.detail === detail && !o.add ? true : false;
}, test.limit.quick);
test.run('its refresh and destroy are the shared element\'s', 0.2, function () {
  if (!X.list) return false;
  X.list.refresh(); X.list.destroy();
  return X.made.refreshed && X.made.destroyed ? true : false;
}, test.limit.quick);
test.run('a row it opens is a jobRow, built on agentRow, in the box it is handed, with its id and added, no api', 0.2, async function () {
  if (!X.o) return false;
  const made = X.made;
  const into = { innerHTML: '' };
  X.o.row(into, 'K1', false);
  await settle();
  const r = X.r = made.rows[0] && made.rows[0].o;
  return made.rows.length === 1 && made.rows[0].c === into && r.table === 'job' && !('api' in r) && r.id === 'K1' && r.added === false ? true : false;
}, test.limit.quick);
// goal/G41.21: "# mandatory fields (server AND ui)": the row hands the shared editor its table's mandatory fields.
test.run('it hands the editor the job table\'s mandatory fields, [icon, label]', 0.2, function () {
  const r = X.r;
  return r && JSON.stringify(r.required) === JSON.stringify(['icon', 'label']) ? true : false;
}, test.limit.quick);
test.run('its title row has the job table\'s look', 0.2, function () {
  const r = X.r;
  return r && r.look && r.look.icon === '📋' && r.look.table === 'job' ? true : false;
}, test.limit.quick);
// goal/G41.21: the bundle set "with a bundleSelector in dropdown mode" (kind bundle), the provider and the persona by a
// pick field of their table; the order of the box, the code field drawn last by the shared element whatever its place.
test.run("the job editor's fields in order: label, loop flag, job code, provider and persona picked, and no bundle", 0.2, function () {
  const r = X.r;
  return r && JSON.stringify(r.fields.map(function (f) { return [f.field, f.kind, f.pick || '']; })) === JSON.stringify([['label', 'name', ''], ['loop', 'bool', ''], ['job', 'code', ''],
    ['provider', 'pick', 'provider'], ['persona', 'pick', 'persona']]) ? true : false;
}, test.limit.quick);

// ── elementRow.js requires the agent branch's api.js, whose data.js takes the job table's rows from the stream (goal/G41.16, G41.28) ──
// Andy: "get rid of thos FUCKING data.js scripts, DIDN't WE INSIST on the PROPER way to do this shit?": what the stream
// means for this table, spirit/app/agent/table/data.js until G41.16, is the agent branch's data.js's
// (spirit/app/agent/client/script.js, goal/G41.28), loaded with the row element; it files the rows under the
// node that served them, and is read at its path, spirit.app.agent.client, the branch named by the app's id (goal/G49.19; goal/G49.23: the store hands out no
// branch by name).
const job = function (agent, module) { return { id: 'job-agent', module: module || 'spirit.app.agent', data: {}, app: { agent: agent } }; };
test.run('its page files require no data script', 0.2, function () {
  if (!X.made) return false;
  return !X.made.required.slice(X.made.from).some(function (p) { return (/data\.js$/).test(p); }) ? true : false;
}, test.limit.quick);
test.run('the job page requires the agent interface, and the job branch it reads is the home node\'s spirit.app.agent/job', 0.2, function () {
  if (!X.made || X.made.required.slice(X.made.from).indexOf('spirit/app/agent/script.js') === -1) return false;
  const DATA = STORE;
  const AD = X.AD = (((global.window.spirit || {}).app || {}).agent || {}).client;
  X.BRANCH = 'spirit.app.agent/job';
  return !!AD && typeof AD.branch === 'function' && AD.branch('job') === X.BRANCH ? true : false;
}, test.limit.quick);
test.run('a job row on the stream lands at spirit.app.agent/job/<id>, and the branch\'s watcher hears it', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD, BRANCH = X.BRANCH;
  const heard = [];
  const off = DATA.watchPath(BRANCH, function (p) { heard.push(p); });
  DATA.takeJob(job({ table: 'job', row: { id: 'KT', label: 'First', extra: 1 } }));
  off();
  return AD.row('job', 'KT') && AD.row('job', 'KT').label === 'First' && heard.indexOf(BRANCH + '/KT') !== -1 ? true : false;
}, test.limit.quick);
test.run('a changed row is merged: what it names changes, what it does not stays', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD;
  DATA.takeJob(job({ table: 'job', row: { id: 'KT', label: 'Renamed' } }));
  return AD.row('job', 'KT') && AD.row('job', 'KT').label === 'Renamed' && AD.row('job', 'KT').extra === 1 ? true : false;
}, test.limit.quick);
test.run('a row removed, by its id, is gone', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE, AD = X.AD;
  DATA.takeJob(job({ table: 'job', id: 'KT', removed: true }));
  return !AD.row('job', 'KT') && !('KT' in tableAt(DATA, X.BRANCH)) ? true : false;
}, test.limit.quick);
test.run('another table\'s rows, another module\'s, and a row with no id write nothing here', 0.2, function () {
  if (!X.AD) return false;
  const DATA = STORE;
  const before = JSON.stringify(tableAt(DATA, X.BRANCH));
  DATA.takeJob(job({ table: 'model', row: { id: 'KO', label: 'another table' } }));
  DATA.takeJob(job({ table: 'job', row: { id: 'KX', label: 'from the desk' } }, 'spirit.app.desk'));
  DATA.takeJob(job({ table: 'job', row: { label: 'no id' } }));
  return JSON.stringify(tableAt(DATA, X.BRANCH)) === before ? true : false;
}, test.limit.quick);
// ITS FOLDER GOES LAST, ITS DATABASE CLOSED FIRST (Andy, of the 0.7s: 'it leaves no temp folder behind' on his Windows node):
// on Windows a folder holding an open database cannot be removed, so the database is closed, then the folder removed.
test.after(function () {
  try { if (X.db) X.db.close(); } catch (e) { /* closed */ }
  try { require('fs').rmSync(tempFolder.path('spirit/app/agent/table/job/test/server'), { recursive: true, force: true }); } catch (e) { /* a door still closing */ }
});
