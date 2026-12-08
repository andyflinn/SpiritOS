'use strict';

// spirit/run/spirit/app/agent/job/test/script.js
// The tests of the job table, spirit/app/agent/job/, its server.js, list.js and row.js, and of no other module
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
// Its list and editor are the agent app's elements, in spirit/element/table/job/ since goal/G43.32 (rule 5).
const EL = path.join(__dirname, '..', '..', '..', '..', 'element', 'table', 'job');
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
test.run('it has server.js, and list.js and row.js in the app\'s element folder', 0.2, function () {
  const files = [path.join(DIR, 'script.js'), path.join(EL, 'list', 'script.js'), path.join(EL, 'row', 'script.js')];
  return files.every(function (f) { return fs.existsSync(f); }) ? true : false;
}, test.limit.quick);

// ── server.js: the table in agent.db ──
test.run('server.js, given its context, answers the table, its verbs add, set, delete, get, search and run, and has', 0.2, function () {
  if (!fs.existsSync(path.join(DIR, 'script.js'))) return false;
  X.scratch = ownTemp('spirit-job');
  const db = X.db = new DatabaseSync(path.join(X.scratch, 'agent.db'));
  const ctx = { db: db, dbFile: path.join(X.scratch, 'agent.db'), tables: {}, publish: function () {} };
  ctx.tables.grant = { dropJob: function (id) { X.dropped.push(id); } };
  const t = X.t = ctx.tables.job = S.requireScript('spirit/app/agent/job/script.js').table(ctx);
  X.cols = db.prepare('PRAGMA table_info("job")').all().map(function (c) { return c.name; });
  return t && t.verbs && ['add', 'set', 'delete', 'get', 'search', 'run'].every(function (v) { return !!t.verbs[v] && typeof t.verbs[v].handler === 'function'; }) && typeof t.has === 'function' ? true : false;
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
// goal/G49.49: "A job is icon, label, prompt header and model, nothing else: it loses loop and persona (Andy)."
test.run('the job table has no loop column', 0.2, function () { return X.cols.length > 0 && !has('loop'); }, test.limit.quick);
test.run('the job table has a job column', 0.2, function () { return has('job'); }, test.limit.quick);
// THE BUNDLE FIELD GOES (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped"; it stored a bundle's
// number and was never enforced).
test.run('the job table has no bundle column', 0.2, function () { return !has('bundle'); }, test.limit.quick);
test.run('the job table has no persona column', 0.2, function () { return X.cols.length > 0 && !has('persona'); }, test.limit.quick);
// goal/G49.49, box v10, point 11: "A job's token limit, max tokens, is a whole number, none by default."
test.run('the job table has a maxTokens column', 0.2, function () { return has('maxTokens'); }, test.limit.quick);
// goal/G49.51, box v15, point 2: "A cognitive job loses its model field. A persona keeps its model."
test.run('the job table has no model column', 0.2, function () { return X.cols.length > 0 && !has('model'); }, test.limit.quick);
test.run('the job table has no provider column', 0.2, function () { return !has('provider'); }, test.limit.quick);
test.run('the job table has a temperature column (box v18, point 11)', 0.2, function () { return has('temperature'); }, test.limit.quick);
test.run('the job table has no other column', 0.2, function () { return X.cols.length === 9 ? true : false; }, test.limit.quick);

// ── server.js: a job and its text ──
const TEXT = 'Read the news.\nSay what changed.';
test.run('a job is added with its text, kept as typed', 0.2, function () {
  if (!X.t) return false;
  X.added = call(X.t.verbs.add, { icon: '📋', label: 'News', job: TEXT });
  const got = X.added.id ? call(X.t.verbs.get, { id: X.added.id }) : null;
  return got && got.job === TEXT ? true : false;
}, test.limit.quick);
test.run('an add naming loop is refused', 0.2, function () {
  if (!X.t) return false;
  const r = call(X.t.verbs.add, { icon: '📋', label: 'Looped', loop: true });
  return (!!r.refusal && !r.id) || false;
}, test.limit.quick);
test.run('an add naming a persona is refused', 0.2, function () {
  if (!X.t) return false;
  const r = call(X.t.verbs.add, { icon: '📋', label: 'Persona-ed', persona: require('crypto').generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'der' }).toString('base64') });
  return (!!r.refusal && !r.id) || false;
}, test.limit.quick);

// ── server.js: a job's token limit (goal/G49.49, point 11; the verb "takes and answers maxTokens, a whole number, 0 for none,
// less than 0 refused") ──
const jobRow = function (extra) { const r = call(X.t.verbs.add, Object.assign({ icon: '📋', label: 'Limited' }, extra)); return { added: r, row: r.id ? call(X.t.verbs.get, { id: r.id }) : null }; };
test.run('a job added with no token limit answers maxTokens 0', 0.2, function () {
  if (!X.t) return false;
  const r = jobRow({});
  return (!!r.row && r.row.maxTokens === 0) || false;
}, test.limit.quick);
test.run('a job keeps its token limit, and a set of 0 takes it away', 0.2, function () {
  if (!X.t) return false;
  const r = jobRow({ maxTokens: 450 });
  if (!r.row || r.row.maxTokens !== 450) return false;
  call(X.t.verbs.set, { id: r.added.id, maxTokens: 0 });
  return call(X.t.verbs.get, { id: r.added.id }).maxTokens === 0 || false;
}, test.limit.quick);
test.run('a token limit below 0, or no whole number, is refused, and makes no row', 0.2, function () {
  if (!X.t || !jobRow({ maxTokens: 1 }).added.id) return false;
  return [-1, 2.5, 'many'].every(function (n) { const r = jobRow({ maxTokens: n }).added; return !!r.refusal && !r.id; }) || false;
}, test.limit.quick);

// ── server.js: a job's model (goal/G49.48) ──
// A model's id is a public key, as every row's is.
const keyOf = function () { return require('crypto').generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'der' }).toString('base64'); };
// goal/G49.51, box v15, point 2 and the verbs: "job.add, job.set, job.get and job.search lose model", and "A job row an older agent made may
// still hold a model value: job.get, job.search and job.run never read it. Nothing is migrated."
test.run('a job keeps its text as it was, and has no model, loop, persona or bundle; an add or a set naming a model is refused', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  const P = keyOf();
  const set = call(X.t.verbs.set, { id: X.added.id, model: P });
  const add = call(X.t.verbs.add, { icon: '📋', label: 'Modelled', model: P });
  try { call(X.t.verbs.set, { id: X.added.id, bundle: '7' }); } catch (e) { /* refused is right too */ }
  const two = call(X.t.verbs.get, { id: X.added.id });
  return !!set.refusal && !!add.refusal && !add.id && two && !('bundle' in two) && !('loop' in two) && !('persona' in two) && !('model' in two) && two.job === TEXT ? true : false;
}, test.limit.quick);
test.run('a job row an older agent made, holding a model value, is got and searched without it', 0.2, function () {
  if (!X.t) return false;
  const r = call(X.t.verbs.add, { icon: '📋', label: 'Older one', job: 'old text' });
  if (!r.id) return false;
  if (!has('model')) X.db.exec('ALTER TABLE "job" ADD COLUMN model TEXT');
  X.db.prepare('UPDATE "job" SET model = ? WHERE id = ?').run('an-old-model-value', r.id);
  const got = call(X.t.verbs.get, { id: r.id });
  const found = call(X.t.verbs.search, { text: 'Older one' });
  return got && !('model' in got) && got.job === 'old text' && JSON.stringify(got).indexOf('an-old-model-value') === -1 && JSON.stringify(found).indexOf('an-old-model-value') === -1 && (found.items || []).length === 1 ? true : false;
}, test.limit.quick);

// ── server.js: a job deleted asks no grant table (goal/G41.21) ──
// "With it go ... the job's delete hook that dropped a job's grants": a job's grant is its bundle, deleted with it.
test.run('deleting a job drops it, and asks no grant table for anything', 0.2, function () {
  if (!X.added || !X.added.id) return false;
  const verdict = call(X.t.verbs.delete, { id: X.added.id }).id === X.added.id && X.dropped.length === 0 ? true : false;
  const other = call(X.t.verbs.add, { icon: '📋', label: 'Other' });
  call(X.t.verbs.set, { id: other.id, label: 'Still' });
  return verdict;
}, test.limit.quick);

// ── server.js: no invalid job row (goal/G41.21) ──
// Andy: "NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"; "# mandatory fields (server AND ui) - job: icon, label".
const V = { before: 0, noIcon: null, noLabel: null, whole: null };
const rowsNow = function () { return X.db.prepare('SELECT COUNT(*) AS n FROM "job"').get().n; };
test.run('an add without its icon or its label, or with a label of blanks, is refused, and makes no row', 0.2, function () {
  if (!X.t) return false;
  V.before = rowsNow();
  V.noIcon = call(X.t.verbs.add, { label: 'No icon' });
  V.noLabel = call(X.t.verbs.add, { icon: '📋' });
  const blank = call(X.t.verbs.add, { icon: '📋', label: '  ' });
  return [V.noIcon, V.noLabel, blank].every(function (r) { return r.refusal && !r.id; }) && rowsNow() === V.before ? true : false;
}, test.limit.quick);
test.run('each refusal names the field missing', 0.2, function () {
  if (!V.noIcon) return false;
  return (/icon/i).test(String(V.noIcon.why)) && /label/i.test(String(V.noLabel.why)) ? true : false;
}, test.limit.quick);
test.run('with its icon and its label, it is added', 0.2, function () {
  if (!X.t) return false;
  V.whole = call(X.t.verbs.add, { icon: '📋', label: 'Whole' });
  return V.whole.id && rowsNow() === V.before + 1 ? true : false;
}, test.limit.quick);
test.run('a change that would empty its label is refused, the row kept', 0.2, function () {
  if (!V.whole || !V.whole.id) return false;
  const emptied = call(X.t.verbs.set, { id: V.whole.id, label: '' });
  const verdict = emptied.refusal && call(X.t.verbs.get, { id: V.whole.id }).label === 'Whole' ? true : false;
  call(X.t.verbs.delete, { id: V.whole.id });
  return verdict;
}, test.limit.quick);

// ── server.js: a search answers what the list shows (goal/G41.18) ──
// Andy: "only the ID and the fields shown in a table, that's all it needs"; "that exactly what GET is for, to bring in
// the rest for detail panels etc...". The list shows a row by its icon and its label.
test.run('a search answers the id, the icon and the label of a row, nothing else', 0.2, function () {
  if (!X.t) return false;
  const t = X.t;
  const listedId = call(t.verbs.add, { icon: '🧪', label: 'Listed one' }).id;
  let listedRow = null;
  try { listedRow = (call(t.verbs.search, { text: 'Listed one' }).items || []).map(function (i) { return JSON.parse(i.label); }).filter(function (r) { return r.id === listedId; })[0]; } catch (e) { listedRow = null; }
  call(t.verbs.delete, { id: listedId });
  return listedRow && listedRow.icon === '🧪' && listedRow.label === 'Listed one' && JSON.stringify(Object.keys(listedRow).sort()) === '["icon","id","label","temperature"]' ? true : false;
}, test.limit.quick);

// ── the page: list.js and row.js ──
const detail = { open: function () {}, look: function (t2) { return { icon: '📋', name: 'Job', title: 'Jobs', table: t2 }; } };
const box = { innerHTML: '' };
test.run('the two element files place spirit.element.table.job.list and row', 0.2, function () {
  const made = X.made = { tables: [], rows: [], required: [] };
  const STAND = {
    agentTable: { create: function (c, o) { made.tables.push({ c: c, o: o }); return { refresh: function () { made.refreshed = true; }, destroy: function () { made.destroyed = true; } }; } },
    agentRow: { create: function (c, o) { made.rows.push({ c: c, o: o }); return { destroy: function () {} }; } },
  };
  global.window = { spirit: {} };
  global.spirit = global.window.spirit;
  const ANSWERS = { 'spirit/element/table/list/script.js': STAND.agentTable, 'spirit/element/table/row/script.js': STAND.agentRow };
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
  ['list/script.js', 'row/script.js'].forEach(function (f) { ANSWERS[path.relative(RUN, path.join(EL, f)).split(path.sep).join('/')] = PAGE_LOAD.runAsPage(path.join(EL, f)); });
  const T = global.window.spirit.element.table.job || {};
  X.E = { jobTable: T.list, jobRow: T.row };
  return X.E.jobTable && typeof X.E.jobTable.create === 'function' && X.E.jobRow && typeof X.E.jobRow.create === 'function' ? true : false;
}, test.limit.quick);
test.run('list.js requires the shared element and its own row element', 0.2, async function () {
  if (!X.E.jobTable || !X.E.jobRow) return false;
  X.list = X.E.jobTable.create(box, detail);
  await settle();
  const made = X.made;
  return made.required.indexOf('spirit/element/table/list/script.js') !== -1 && made.required.indexOf('spirit/element/table/job/row/script.js') !== -1 ? true : false;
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
// goal/G41.21, goal/G49.48: the persona and the model each by a pick field of their table; the order of the box, the code
// field drawn last by the shared element whatever its place.
test.run("the job editor's fields beside Max tokens and temperature: label and job code, and nothing else (a job holds no model, goal/G49.51 point 2)", 0.2, function () {
  const r = X.r;
  return r && JSON.stringify(r.fields.filter(function (f) { return f.field !== 'maxTokens' && f.field !== 'temperature'; }).map(function (f) { return [f.field, f.kind, f.pick || '']; })) === JSON.stringify([['label', 'name', ''], ['job', 'code', '']]) ? true : false;
}, test.limit.quick);
test.run('the job editor has a field Max tokens, for maxTokens', 0.2, function () {
  const f = X.r && X.r.fields.filter(function (x) { return x.field === 'maxTokens'; })[0];
  return (!!f && /max tokens/i.test(String(f.label))) || false;
}, test.limit.quick);

// ── row.js requires the agent branch's api.js, whose data.js takes the job table's rows from the stream (goal/G41.16, G41.28) ──
// Andy: "get rid of thos FUCKING data.js scripts, DIDN't WE INSIST on the PROPER way to do this shit?": what the stream
// means for this table, a data.js of its own until G41.16, is the agent branch's data.js's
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

// ── A RUN (goal/G49.49, box v7; Andy: "i prefer the PUT-approach, it then must configure the return-call as well....") ──
// goal/G49.51, box v15: a job holds no model; agent picks one by the models' useProbability (the highest above 0 first, ties by label),
// a busy model ends the run, and the reply is wrapped, {head, reply}, for a callback whose into argument takes it.
// A scratch node with the agent and the desk on, a stand-in provider on this machine: judged by what the provider is asked and by the
// line the callback leaves in an item's chat (Desk's chat.reply, the wrapper into answer), and by what a stand-in callback of this
// test's own, spirit.sink.keep, is handed (planted in the lab tree before the node starts, answering nothing but keeping its argument).
{
const NODE = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { scratchNode, until, sleep, freePort } = NODE;
const N = { node: null, goal: '', models: {}, quick: null, tag: 0 };
const KEPT = function () { return path.join(N.node.run, 'spirit', 'sink', 'kept.jsonl'); };
const SINK = "'use strict';\nconst fs = require('fs');\nconst path = require('path');\n" +
  "module.exports = { verbs: { keep: {} }, keep: function (a) { fs.appendFileSync(path.join(__dirname, 'kept.jsonl'), JSON.stringify(a) + '\\n'); return {}; } };\n";
// The model of a job whose header holds slowjob takes longer than the 12 seconds the node gives an app.
const STAND = { server: null, asked: [], lists: {
  '/v1/models': [{ id: 'm-run' }], '/second/v1/models': [{ id: 'm-second' }], '/busy/v1/models': [{ id: 'm-busy' }],
  '/idle/v1/models': [{ id: 'm-idle', loaded: false }, { id: 'm-held', loaded: true, status: 'loaded' }] } };
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    let b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
    STAND.asked.push({ url: q.url, body: b });
    const send = function (status, o) { s.writeHead(status, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
    if (STAND.lists[q.url]) return send(200, { object: 'list', data: STAND.lists[q.url] });
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    if (said.indexOf('chopjob') !== -1) return send(200, { choices: [{ index: 0, message: { role: 'assistant', content: 'chopped wor' }, finish_reason: 'length' }] });
    if (said.indexOf('failjob') !== -1) return send(500, { error: { message: 'boomword broke' } });
    let words = 'answerword';
    // goal/G49.58 step 3: bigjob answers over the payload limit, and a request carrying that answer back (the cap) is answered short;
    // hugejob answers over it in a multi-byte character, and so does the request carrying that answer back.
    if (said.indexOf('bigjob') !== -1) words = 'bigword '.repeat(4000);
    if (said.indexOf('bigword bigword') !== -1) words = 'condensedword';
    if (said.indexOf('hugejob') !== -1 || said.indexOf('\u3042\u3042\u3042') !== -1) words = '\u3042'.repeat(30000);
    if (said.indexOf('longjob') !== -1) words = 'longword '.repeat(400);
    if (said.indexOf('dirtyjob') !== -1) words = 'a​b\u0007c\nd\te';
    const answer = function () {
      const o = { choices: [{ index: 0, message: { role: 'assistant', content: words }, finish_reason: 'stop' }] };
      if (said.indexOf('tokjob') !== -1) o.usage = { prompt_tokens: 7, completion_tokens: 3, total_tokens: 10 };
      send(200, o);
    };
    if (said.indexOf('slowjob') !== -1) { setTimeout(answer, 14000).unref(); return; }
    answer();
  });
}
const completions = function (mark) { return STAND.asked.filter(function (x) { return /completions$/.test(x.url) && JSON.stringify(x.body).indexOf(mark) !== -1; }); };
// The pairings the completions of a job went to, as the stand-in's own prefixes: '' for the first, '/second', '/busy', '/idle'.
const wentTo = function (mark) { return completions(mark).map(function (x) { return x.url.replace(/\/v1\/chat\/completions$/, ''); }); };
async function door(name, args) {
  if (!N.node || !N.node.up) return { ok: false, body: {} };
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const body = await r.json().catch(function () { return {}; });
    return { ok: r.status === 200, body: body || {} };
  } catch (e) { return { ok: false, body: {} }; }
}
const found = async function (name) {
  const r = await door('spirit.app.agent.model.search', { text: name });
  const rows = (r.body.items || []).map(function (i) { return Object.assign({ id: i.key }, JSON.parse(i.label)); });
  const row = rows.filter(function (x) { return x.label === name; })[0];
  return row ? row.id : '';
};
// Every model rated as named (by name, to a number), the rest 0.
const rate = async function (ratings) {
  for (const n of Object.keys(N.models)) await door('spirit.app.agent.model.set', { id: N.models[n], useProbability: ratings[n] || 0 });
};
const newItem = async function () { const r = await door('spirit.app.desk.item.add', { goal: N.goal, title: 'a spare item' }); return r.body.id || ''; };
const newJob = async function (label, header, more) { const r = await door('spirit.app.agent.job.add', Object.assign({ icon: '📋', label: label, job: header }, more || {})); return r.body.id || ''; };
const runInto = function (job, item, values) { return door('spirit.app.agent.job.run', { id: job, values: values || {}, callback: { call: 'spirit.app.desk.chat.reply', args: { id: item }, into: 'answer' } }); };
const lines = async function (item) { const r = await door('spirit.app.desk.item.chat', { id: item }); return (r.body.chat || []).map(function (l) { return String(l.text); }); };
const jobLine = async function (item, ms) {
  let got = '';
  await until(async function () { got = (await lines(item)).filter(function (t) { return t.indexOf('from:') === 0; })[0] || ''; return got !== ''; }, ms || 20000);
  return got;
};
// One run of a job with that header on a fresh item: { ran, line, item }.
const oneRun = async function (label, header, more) {
  const item = await newItem();
  const job = await newJob(label, header, more);
  if (!item || !job) return { ran: null, line: '', item: item };
  const ran = await runInto(job, item, {});
  return { ran: ran, line: ran.ok ? await jobLine(item) : '', item: item };
};
// One run whose callback is the stand-in's: what it was handed, { head, reply }, or null.
const keptRun = async function (label, header, more) {
  const job = await newJob(label, header, more);
  if (!job) return null;
  N.tag += 1;
  const tag = 'run' + N.tag;
  const ran = await door('spirit.app.agent.job.run', { id: job, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } });
  if (!ran.ok) return null;
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return got ? got.reply : null;
};
const dbOf = function (dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const f = dbOf(p); if (f) return f; } else if (e.name === 'agent.db') return p;
  }
  return '';
};
test.after(async function () {
  try { if (STAND.server) STAND.server.close(); } catch (e) { /* gone */ }
  try { if (N.node) await N.node.release(); } catch (e) { /* gone */ }
});

test.run('a scratch node with the agent and the desk on, and a model of each of five stand-in pairings and a dead one', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  const dead = 'http://127.0.0.1:' + await freePort() + '/v1';
  N.node = await scratchNode({ servers: ['spirit.app.agent', 'spirit.app.desk'], before: function (run) {
    fs.mkdirSync(path.join(run, 'spirit', 'sink'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'sink', 'script.js'), SINK);
  } });
  if (!N.node || !N.node.up) return false;
  await until(async function () { return (await door('spirit.app.agent.job.search', {})).ok && (await door('spirit.app.desk.item.get', { id: 'goal/G0' })).body.code !== 'app-not-running'; }, 30000);
  const pairings = [['local-run', at + '/v1', false], ['second-run', at + '/second/v1', false], ['busy-run', at + '/busy/v1', true], ['idle-run', at + '/idle/v1', false], ['dead-run', dead, false]];
  const offers = {};
  for (let i = 0; i < pairings.length; i++) {
    const p = await door('spirit.provider.add', { icon: '🦙', label: pairings[i][0], url: pairings[i][1], refuseMultipleRequests: pairings[i][2] });
    const o = await door('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: p.body.id, icon: '🅰', label: pairings[i][0], default: i === 0 });
    offers[pairings[i][0]] = o.body.id;
  }
  await door('spirit.app.agent.model.fill', {});
  await door('spirit.app.agent.model.add', { label: 'm-dead', offer: offers['dead-run'] });
  const names = ['m-run', 'm-second', 'm-busy', 'm-idle', 'm-held', 'm-dead'];
  for (let i = 0; i < names.length; i++) N.models[names[i]] = await found(names[i]);
  const g = await door('spirit.app.desk.goal.add', { title: 'runs' });
  N.goal = g.body.id || '';
  return (names.every(function (n) { return !!N.models[n]; }) && N.goal !== '') || false;
}, test.limit.long, { why: 'a node and two app servers are started and five lists filled' });

// "A model that Fill adds starts at useProbability 0, so no new model gets work until Andy rates it." (point 4; test 6)
test.run('every model the fill added starts at useProbability 0', 0.2, async function () {
  const names = ['m-run', 'm-second', 'm-busy', 'm-idle', 'm-held'];
  const got = [];
  for (const n of names) got.push(await door('spirit.app.agent.model.get', { id: N.models[n] }));
  return (got.every(function (g) { return g.ok && g.body.useProbability === 0; })) || false;
}, test.limit.quick);

test.run('a run answers {run} at once, while its model still works', 0.2, async function () {
  await rate({ 'm-run': 0.5 });
  const item = await newItem();
  const job = await newJob('Box review', 'HEAD slowjob\nTitle: &title\nDescription:\n&box');
  if (!item || !job) return false;
  const began = Date.now();
  const ran = await runInto(job, item, { title: 'the title', box: 'box with &title and &nothing' });
  N.quick = { item: item, ran: ran };
  const quick = Date.now() - began < 5000;
  return (quick && ran.ok && !!ran.body.run && (await lines(item)).every(function (t) { return t.indexOf('from:') !== 0; })) || false;
}, test.limit.long, { why: 'a run that wrongly waits is waited for' });
test.run('the model is asked one message, the header with its variables filled, a value as it is; no history, no tools', 0.2, async function () {
  if (!N.quick || !N.quick.ran.ok) return false;
  await until(function () { return Promise.resolve(completions('slowjob').length > 0); }, 10000);
  const asked = completions('slowjob');
  const b = (asked[0] && asked[0].body) || {};
  const m = b.messages || [];
  return (asked.length === 1 && b.model === 'm-run' && m.length === 1 && m[0].role === 'user' && m[0].content === 'HEAD slowjob\nTitle: the title\nDescription:\nbox with &title and &nothing' && !b.tools) || false;
}, test.limit.slow, { why: 'the call goes out' });
test.run('when the model is done, longer than the node gives an app, the callback lands the line: from: job/model/provider, a blank line, the answer', 0.2, async function () {
  if (!N.quick || !N.quick.ran.ok) return false;
  return ((await jobLine(N.quick.item, 40000)) === 'from: Box review/m-run/local-run\n\nanswerword') || false;
}, test.limit.long, { why: 'the stand-in takes 14 seconds' });
test.run('a variable of the header that gets no value refuses the run, naming it, and the model is not asked', 0.2, async function () {
  const item = await newItem();
  const job = await newJob('Lacking', 'HEAD lackjob &title and &missingword');
  if (!item || !job) return false;
  const ran = await runInto(job, item, { title: 'the title' });
  await sleep(2000);
  return (!ran.ok && JSON.stringify(ran.body).indexOf('missingword') !== -1 && completions('lackjob').length === 0) || false;
}, test.limit.slow, { why: 'a call that must not go out is waited for' });
// goal/G49.49, point 11: "A run sends it to the model as max_tokens, and sends nothing when there is none."
test.run('a job with a token limit sends it to the model as max_tokens', 0.2, async function () {
  const r = await oneRun('Limit job', 'limitjob', { maxTokens: 50 });
  const asked = completions('limitjob');
  return (r.line !== '' && asked.length === 1 && asked[0].body.max_tokens === 50) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with none sends no max_tokens', 0.2, async function () {
  const r = await oneRun('Free job', 'freejob', { maxTokens: 0 });
  const asked = completions('freejob');
  return (r.line !== '' && asked.length === 1 && !('max_tokens' in asked[0].body)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that ended by itself is written whole, from the head and the answer', 0.2, async function () {
  const r = await oneRun('Whole job', 'wholejob', { maxTokens: 50 });
  return (r.line === 'from: Whole job/m-run/local-run\n\nanswerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7b: "A job with maxTokens 5, run on a model that answers at length: the reply's head.mode is "cut short", and the answer text is
// what came."
test.run('a job with maxTokens 5, run on a model that answers at length: the head says "cut short", and the reply is what came', 0.2, async function () {
  const k = await keptRun('Chop job', 'chopjob', { maxTokens: 5 });
  return (!!k && !!k.head && k.head.mode === 'cut short' && k.reply === 'chopped wor') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7a, and point 10: "Every reply of a job is wrapped: {head, reply}. ... The callback's into argument takes this object, not a text."
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;
test.run('the reply the callback is handed is {head, reply}: the head names job, model and provider, mode "answered", an ISO 8601 startTime and an integer executionTime of at least 0, and no why; reply is the answer', 0.2, async function () {
  const k = await keptRun('Sink job', 'sinkjob');
  const h = k && k.head;
  return (!!h && h.job === 'Sink job' && h.model === 'm-run' && h.provider === 'local-run' && h.mode === 'answered' && ISO.test(String(h.startTime)) && !isNaN(Date.parse(h.startTime))
    && Number.isInteger(h.executionTime) && h.executionTime >= 0 && !('why' in h) && k.reply === 'answerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('tokensIn and tokensOut are non-negative integers the provider reported, or both left out', 0.2, async function () {
  const plain = await keptRun('Plain job', 'plainjob');
  const counted = await keptRun('Counted job', 'tokjob');
  const h = plain && plain.head, c = counted && counted.head;
  return (!!h && !!c && ('tokensIn' in h) === ('tokensOut' in h) && c.tokensIn === 7 && c.tokensOut === 3) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the head\'s mode is one of "answered", "cut short" and "not answered"', 0.2, async function () {
  const k = await keptRun('Words job', 'wordsjob');
  return (!!k && !!k.head && ['answered', 'cut short', 'not answered'].indexOf(k.head.mode) !== -1) || false;
}, test.limit.slow, { why: 'the call goes out and back' });

// ── which model a run asks (points 3, 5, 5a, 6 and 7; tests 1 to 4 and 7) ──
// Test 2: "A model at 0 is never used; with every model at 0 the line says "Not answered: no model is rated above 0"."
test.run('with every model at 0 the line says "Not answered: no model is rated above 0", and no model is asked', 0.2, async function () {
  await rate({});
  const r = await oneRun('Zero job', 'zerojob');
  return (r.line.indexOf('Not answered: no model is rated above 0') !== -1 && STAND.asked.filter(function (x) { return JSON.stringify(x.body).indexOf('zerojob') !== -1; }).length === 0) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('with every model at 0 the head says "not answered" and why, "no model is rated above 0"', 0.2, async function () {
  const k = await keptRun('Zero sink job', 'zerosinkjob');
  return (!!k && !!k.head && k.head.mode === 'not answered' && /no model is rated above 0/.test(String(k.head.why))) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('a model at 0 is never used: the one rated above 0 answers, and the others are not asked', 0.2, async function () {
  await rate({ 'm-second': 0.5 });
  const r = await oneRun('Only job', 'onlyjob');
  return (r.line === 'from: Only job/m-second/second-run\n\nanswerword' && wentTo('onlyjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 1: "Rate two models differently, press Review on a Desk item with a job: the "from:" line names the higher one."
test.run('two models rated differently: the line names the higher one, and only it is asked', 0.2, async function () {
  await rate({ 'm-run': 0.3, 'm-second': 0.8 });
  const r = await oneRun('Higher job', 'higherjob');
  return (r.line === 'from: Higher job/m-second/second-run\n\nanswerword' && wentTo('higherjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the other way round, the line names the other one', 0.2, async function () {
  await rate({ 'm-run': 0.8, 'm-second': 0.3 });
  const r = await oneRun('Higher job two', 'highertwojob');
  return (r.line === 'from: Higher job two/m-run/local-run\n\nanswerword' && wentTo('highertwojob').join(',') === '') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7: "Two models at the same useProbability: the one with the lower label is asked first." (point 6)
test.run('two models at the same useProbability: the one with the lower label is asked first', 0.2, async function () {
  await rate({ 'm-run': 0.5, 'm-second': 0.5 });
  const a = await oneRun('Tie job', 'tiejob');
  await rate({ 'm-busy': 0.5, 'm-second': 0.5 });
  const b = await oneRun('Tie job two', 'tietwojob');
  return (a.line === 'from: Tie job/m-run/local-run\n\nanswerword' && b.line === 'from: Tie job two/m-busy/busy-run\n\nanswerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 3: "The higher model unreachable: the line names the next one. Every rated model unreachable: the line says "Not answered: no
// rated model answered" and why each failed."
test.run('the higher model unreachable: the line names the next one', 0.2, async function () {
  await rate({ 'm-dead': 0.9, 'm-second': 0.4 });
  const r = await oneRun('Next job', 'nextjob');
  return (r.line === 'from: Next job/m-second/second-run\n\nanswerword' && wentTo('nextjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a higher model the provider says is not loaded is followed by the next one', 0.2, async function () {
  await rate({ 'm-idle': 0.9, 'm-second': 0.4 });
  const r = await oneRun('Idle next job', 'idlenextjob');
  return (r.line === 'from: Idle next job/m-second/second-run\n\nanswerword' && wentTo('idlenextjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('every rated model unreachable or not loaded: the line says "Not answered: no rated model answered", then each one\'s why, the loaded model named, and no completion is asked', 0.2, async function () {
  await rate({ 'm-dead': 0.9, 'm-idle': 0.8 });
  const r = await oneRun('Allfail job', 'allfailjob');
  return (r.line.indexOf('Not answered: no rated model answered') !== -1 && r.line.indexOf('m-held') !== -1 && completions('allfailjob').length === 0) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('a rated model whose call fails: the line says "Not answered: no rated model answered", and why', 0.2, async function () {
  await rate({ 'm-run': 0.9 });
  const r = await oneRun('Fail job', 'failjob');
  return (r.line.indexOf('from:') === 0 && r.line.indexOf('Not answered: no rated model answered') !== -1 && /boomword|500/.test(r.line)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a model the provider says is not loaded is not switched to: the line names the loaded one', 0.2, async function () {
  await rate({ 'm-idle': 0.9 });
  const r = await oneRun('Idle job', 'idlejob');
  return (r.line.indexOf('from: Idle job') === 0 && r.line.indexOf('m-held') !== -1 && completions('idlejob').length === 0) || false;
}, test.limit.slow, { why: 'the provider is asked' });
// Test 4: "The higher model busy with a long request, Review pressed twice: the second line says "Not answered: busy" at once and no other
// model was asked." (point 5: "the run never moves on to a paid model")
test.run('the higher model busy with a long request, run twice: the second line says "Not answered: busy" at once, and no other model was asked', 0.2, async function () {
  await rate({ 'm-busy': 0.9, 'm-second': 0.4 });
  const first = await oneRunStarted('Busy first', 'busyfirst slowjob');
  if (!first) return false;
  await until(function () { return Promise.resolve(wentTo('busyfirst').length > 0); }, 10000);
  const began = Date.now();
  const second = await oneRun('Busy second', 'busysecond');
  const at = Date.now() - began;
  N.busyFirst = first;
  return (second.line.indexOf('Not answered: busy') !== -1 && at < 12000 && completions('busysecond').length === 0 && wentTo('busyfirst').join(',') === '/busy') || false;
}, test.limit.long, { why: 'the first request is long' });
test.run('the busy model\'s long request still answers when it is done', 0.2, async function () {
  if (!N.busyFirst) return false;
  return ((await jobLine(N.busyFirst.item, 40000)) === 'from: Busy first/m-busy/busy-run\n\nanswerword') || false;
}, test.limit.long, { why: 'the stand-in takes 14 seconds' });
test.run('characters a chat line refuses are taken out of the answer, line breaks and tabs kept', 0.2, async function () {
  await rate({ 'm-run': 0.9 });
  const r = await oneRun('Dirty job', 'dirtyjob');
  return (r.line === 'from: Dirty job/m-run/local-run\n\nabc\nd\te') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// goal/G49.49, point 12; Andy: "can a failure please post the failure in the chat?" and box v15, point 10: ""Not delivered" is the
// same" (a not-answered reply whose why says it).
test.run('an answer too long for a chat line is followed by one line saying it was not delivered, and why', 0.2, async function () {
  const r = await oneRun('Long job', 'longjob');
  await sleep(4000);
  const all = (await lines(r.item)).filter(function (t) { return t.indexOf('from:') === 0; });
  return (all.length === 1 && all[0].indexOf('from: Long job/m-run/local-run\n\n') === 0 && all[0].indexOf('Not delivered') !== -1 && all[0].indexOf('longword') === -1 && completions('longjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back, and a second line is waited for' });
// "A callback that surely did not arrive, nothing answering at all, is tried again for a minute": the desk is off as the model
// answers, and on again some seconds later.
test.run('a callback that nothing answers is tried again, and lands when the app is back, the model asked once', 0.2, async function () {
  const item = await newItem();
  const job = await newJob('Late job', 'latejob');
  if (!item || !job) return false;
  await door('spirit.app.active', { key: 'spirit.app.desk', active: false });
  const ran = await runInto(job, item, {});
  await sleep(8000);
  await door('spirit.app.active', { key: 'spirit.app.desk', active: true });
  const line = ran.ok ? await jobLine(item, 45000) : '';
  return (line === 'from: Late job/m-run/local-run\n\nanswerword' && completions('latejob').length === 1) || false;
}, test.limit.long, { why: 'the desk is switched off and on' });
// Test 5: "A job row has no model field; an old row holding one still runs." (the old value is never read: the run is the rated model's.)
test.run('a job row an older agent made, holding a model value, still runs, by the rated model and not by the one it names', 0.2, async function () {
  const item = await newItem();
  const job = await newJob('Older job', 'olderjob');
  if (!item || !job) return false;
  await rate({ 'm-run': 0.7 });
  await N.node.stop();
  const file = dbOf(path.join(N.node.run, 'spirit', 'state'));
  if (!file) return false;
  const db = new DatabaseSync(file);
  try {
    if (db.prepare('PRAGMA table_info("job")').all().every(function (c) { return c.name !== 'model'; })) db.exec('ALTER TABLE "job" ADD COLUMN model TEXT');
    db.prepare('UPDATE "job" SET model = ? WHERE id = ?').run(N.models['m-second'], job);
  } finally { db.close(); }
  await N.node.start();
  await until(async function () { return (await door('spirit.app.agent.job.search', {})).ok && (await door('spirit.app.desk.item.get', { id: 'goal/G0' })).body.code !== 'app-not-running'; }, 30000);
  const ran = await runInto(job, item, {});
  const line = ran.ok ? await jobLine(item) : '';
  const got = await door('spirit.app.agent.job.get', { id: job });
  return (line === 'from: Older job/m-run/local-run\n\nanswerword' && wentTo('olderjob').join(',') === '' && got.ok && !('model' in got.body)) || false;
}, test.limit.long, { why: 'the node is restarted' });
// THE TEMPERATURE OF A JOB (goal/G49.51, box v18, point 11 and test 10: "sent to the model as temperature only when set, by a job's run ...
// and left out of the request when not set, so the model's own default holds. Unset is -1, what a new row holds; 0 is a value."; "A job
// with temperature 0.3, run: the model is asked with temperature 0.3; a job with none: the request holds no temperature").
test.run('a job with temperature 0.3, run, asks the model with temperature 0.3', 0.2, async function () {
  const r = await keptRun('Warm job', 'warmjob', { temperature: 0.3 });
  const asked = completions('warmjob');
  return (r !== null && asked.length === 1 && asked[0].body.temperature === 0.3) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with temperature 0 asks with temperature 0, a value', 0.2, async function () {
  const r = await keptRun('Cold job', 'coldjob', { temperature: 0 });
  const asked = completions('coldjob');
  return (r !== null && asked.length === 1 && asked[0].body.temperature === 0) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with no temperature, or -1, asks the model with no temperature in the request', 0.2, async function () {
  const a = await keptRun('Plain temp job', 'plaintempjob', {});
  const b = await keptRun('Unset temp job', 'unsettempjob', { temperature: -1 });
  const x = completions('plaintempjob'), y = completions('unsettempjob');
  const warm = await keptRun('Warmer temp job', 'warmertempjob', { temperature: 0.8 });
  const w = completions('warmertempjob');
  return (a !== null && b !== null && warm !== null && x.length === 1 && y.length === 1 && w.length === 1 && w[0].body.temperature === 0.8 && !('temperature' in x[0].body) && !('temperature' in y[0].body)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// The wrapper's reply to a callback refused: nothing here.
// oneRunStarted: a run begun and not waited for, { item }.
async function oneRunStarted(label, header) {
  const item = await newItem();
  const job = await newJob(label, header);
  if (!item || !job) return null;
  const ran = await runInto(job, item, {});
  return ran.ok ? { item: item } : null;
}

// ── STEP 3 OF goal/G49.58 (box v16): the run takes files, caps and cuts a long answer, and its callback argument is a type ──
// Andy, 2026-12-08: the run names its files as a list of agentJobFile ({ word, file }, inside run://) beside its values; the mark of a
// file in the job text is @word, a string stays &word (09:57); "1) the job assembles a prompt (no tools nothing) 2) if the reply is
// too long it is sent to the local first choice for a cap (no job needed, done internally) 3) if the response is still too long
// then the first response is cut, brutally, by bytes, and send back via the callback" and "cut the ORIGINAL response at character"
// (09:55, 09:57); "the callback argument must be defined as type" (10:19). Too long is what the payload limit says, PAYLOAD_MAX.
const LIMITS = S.requireScript('spirit/limits/script.js');
const keptRunWith = async function (label, header, more) {
  const job = await newJob(label, header);
  if (!job) return null;
  N.tag += 1;
  const tag = 'step' + N.tag;
  const ran = await door('spirit.app.agent.job.run', Object.assign({ id: job, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } }, more || {}));
  if (!ran.ok) return null;
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return got ? got.reply : null;
};
test.run('job.run.json declares files as a list of the agentJobFile type', 0.5, function () {
  const files = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request.files;
  return (Array.isArray(files) && files.length === 1 && String(files[0]).indexOf('spirit/type/object/agentJobFile/script.js') === 0) || false;
}, test.limit.quick);
test.run('a file named in files is put in for its @word, and a value for its &word, in the one message the model is asked', 0.5, async function () {
  fs.mkdirSync(path.join(N.node.run, 'spirit', 'zz'), { recursive: true });
  fs.writeFileSync(path.join(N.node.run, 'spirit', 'zz', 'docs.md'), 'DOCSFILEBODY');
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Files job', 'filesjob Is @docs true of &code', { values: { code: 'CODEVALUE' }, files: [{ word: 'docs', file: 'spirit/zz/docs.md' }] });
  const asked = completions('filesjob');
  const m = (asked[0] && asked[0].body && asked[0].body.messages) || [];
  return (!!k && asked.length === 1 && m.length === 1 && m[0].content === 'filesjob Is DOCSFILEBODY true of CODEVALUE') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that fits makes one request of the model, the cap is not asked', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Fits job', 'fitsjob');
  return (!!k && k.reply === 'answerword' && completions('fitsjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer longer than the payload limit is sent to the first model of the rated list, and the callback gets what that said', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Big job', 'bigjob');
  const first = completions('bigjob')[0];
  const cap = completions('bigword bigword')[0];
  return (!!k && k.reply === 'condensedword' && !!first && !!cap && cap.url === first.url && completions('bigjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// Andy, 2026-12-08, Q1 of step 3, answer b: the cap goes to the first model of the rated list, not to the model that answered. The first
// model here (rated highest) is not loaded, so it is skipped for the answer and cannot cap; the model that answered must not stand in.
test.run('the cap goes to the first model of the rated list, not to the one that answered', 0.5, async function () {
  await rate({ 'm-idle': 0.9, 'm-second': 0.5 });
  const k = await keptRunWith('Second job', 'bigjob again');
  const capped = completions('bigword bigword');
  const text = k && typeof k.reply === 'string' ? k.reply : '';
  return (!!k && text.indexOf('bigword') === 0 && text !== 'condensedword' && !capped.some(function (x) { return /\/second\//.test(x.url); })) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer still too long after that is the original, cut at a whole character to fit the payload limit', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Huge job', 'hugejob');
  const text = k && typeof k.reply === 'string' ? k.reply : '';
  const original = 'あ'.repeat(30000);
  const bytes = Buffer.byteLength(text);
  return (text !== '' && original.indexOf(text) === 0 && text.indexOf('�') === -1 && bytes <= LIMITS.PAYLOAD_MAX && bytes > LIMITS.PAYLOAD_MAX / 2) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// Andy, 2026-12-08, Q2 of step 3, answer a: the cut answer is made a bit smaller so the whole message, the answer with its head, fits.
test.run('the cut answer with its head, as the callback is handed them, fits the payload limit together', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Whole job', 'hugejob whole');
  return (!!k && typeof k.reply === 'string' && k.reply !== '' && Buffer.byteLength(JSON.stringify(k)) <= LIMITS.PAYLOAD_MAX) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// ── STEP 4 OF goal/G49.58: a job is a file (Andy, 2026-12-08 10:08) ──
// "every <branch> may have a sub-folder set <branch>/cognitive/job/ that contains <name>.json files for job, primarily the prompt.
// (optionally temparature and max_tokens", "the run verb accepts filenames for that format */cognitive/job/<name>.json as a standard
// argument", "throw out the job table in agent". The argument is called job here, a file name in run:// (cw's box: run takes a job
// file instead of an id; the name job is mine and open). These tests plant their job files in the scratch node's run folder, so
// none of them uses the job table that goes.
const keptRunFile = async function (file, more) {
  N.tag += 1;
  const tag = 'file' + N.tag;
  const ran = await door('spirit.app.agent.job.run', Object.assign({ job: file, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } }, more || {}));
  if (!ran.ok) return { refused: true, reply: null };
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return { refused: false, reply: got ? got.reply : null };
};
const plantJob = function (rel, o) {
  const at = path.join(N.node.run, rel);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, typeof o === 'string' ? o : JSON.stringify(o));
};
test.run('job.run.json takes a job file, named job, and no longer an id', 0.5, function () {
  const req = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request;
  return (typeof req.job === 'string' && !('id' in req)) || false;
}, test.limit.quick);
test.run('a run of a job file asks the model its prompt with the values in, with the file\'s temperature and token limit', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/say.json', { prompt: 'filejob say &word', temperature: 0.3, maxTokens: 50 });
  await rate({ 'm-run': 0.5 });
  const k = await keptRunFile('spirit/zz/cognitive/job/say.json', { values: { word: 'WORDVALUE' } });
  const asked = completions('filejob');
  const b = (asked[0] && asked[0].body) || {};
  const m = b.messages || [];
  return (!k.refused && !!k.reply && k.reply.reply === 'answerword' && asked.length === 1 && m.length === 1 && m[0].content === 'filejob say WORDVALUE' && b.temperature === 0.3 && b.max_tokens === 50) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job file with a prompt alone asks the model with no temperature and no token limit', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/bare.json', { prompt: 'barefilejob' });
  await rate({ 'm-run': 0.5 });
  const k = await keptRunFile('spirit/zz/cognitive/job/bare.json');
  const b = (completions('barefilejob')[0] || {}).body || {};
  return (!k.refused && !!k.reply && !('temperature' in b) && !('max_tokens' in b)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a right job file is taken, and a file that is no job file, a missing one, and one that is not a cognitiveJob are refused, and the model is asked nothing', 0.5, async function () {
  plantJob('spirit/zz/other/note.json', { prompt: 'notajobfile' });
  plantJob('spirit/zz/cognitive/job/empty.json', { temperature: 0.3 });
  // The run of a right job file is taken, so the refusals below are the file's and not the verb's refusal of everything.
  plantJob('spirit/zz/cognitive/job/right.json', { prompt: 'rightfilejob' });
  const right = await keptRunFile('spirit/zz/cognitive/job/right.json');
  const outside = await keptRunFile('spirit/zz/other/note.json');
  const missing = await keptRunFile('spirit/zz/cognitive/job/nothere.json');
  const invalid = await keptRunFile('spirit/zz/cognitive/job/empty.json');
  return (!right.refused && outside.refused && missing.refused && invalid.refused && completions('notajobfile').length === 0) || false;
}, test.limit.slow, { why: 'three runs are refused one after another' });
test.run('what the callback is handed passes the agentReply type', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Typed job', 'typedjob');
  return (!!k && S.checkArgs('t', { v: 'spirit/type/object/agentReply/script.js' }, { v: k }) === null) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
}
