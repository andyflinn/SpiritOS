'use strict';

// spirit/run/spirit/grant/auth/test/script.js
// The tests of spirit/grant/auth/script.js's bundle verbs, auth.bundle and auth.entry, and their tables in node.db (spec:
// ./script.md; goal/G41.14, turned by goal/G49.39: no number, a bundle known by owner and label, an entry by its bundle and one
// path). The verbs are called as server.js calls them, on a scratch root of the test's own, so its node.db is the test's
// alone, and the live tree is the test's stand-in.

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/apiAuth/' + name + tempAsked); }
// THE DATABASES IT OPENS ARE CLOSED BEFORE ITS TEMP FOLDER GOES (goal/G47.1, no pollution; testicle's "it leaves no temp
// folder behind", red on Andy's node 2026-11-18): Windows deletes no open file, so a database still open kept the folder.
// Every DatabaseSync opened from here on, by the test or by what it requires, is recorded and closed first.
const OPEN_DBS = [];
{
  const sqlite = require('node:sqlite');
  const RealDb = sqlite.DatabaseSync;
  sqlite.DatabaseSync = class extends RealDb { constructor() { super(...arguments); OPEN_DBS.push(this); } };
}
test.after(function () {
  OPEN_DBS.forEach(function (d) { try { d.close(); } catch (e) { /* closed */ } });
  try { fs.rmSync(tempFolder.path('spirit/test/apiAuth'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});
const { DatabaseSync } = require('node:sqlite');

const FILE = path.join(RUN, 'spirit', 'grant', 'auth', 'script.js');
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } }
// One call, answered or refused, as server.js hands it on.
async function call(auth, verb, a) { try { return (await auth[verb](a)) || {}; } catch (e) { return { refusal: e && e.refusal }; } }
const parsed = function (item) { try { return JSON.parse(item.label); } catch (e) { return null; } };
const keysAre = function (o, keys) { return !!o && JSON.stringify(Object.keys(o).sort()) === JSON.stringify(keys.slice().sort()); };
// NO NUMBER ANYWHERE (goal/G49.39; Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly
// IDIOTIC"): no field of a row is a number.
const noNumber = function (o) { return !!o && Object.keys(o).every(function (k) { return typeof o[k] !== 'number'; }); };

// Every test's names, shared down the sequence: each test assigns what later ones read.
let b, e, createApiAuth, root, tree, auth, reader, desk, got, renamed, all, row, hit, whole, one, two, g, entriesOf, ofDesk, ofFiles, ofVerb, every, db, colsOf, names, tables, del, left, gone, PEER, kept, told, tb, n, toldG, GPEER, plain, asked, afterSet, badIn, kdb, kept2, odb, wrote, outItem, owned, ofNode, every2, bootRoot, probeDir, bootTree, boot, ownedBy, settleBoot, a1, all1, records, first, countOf, twice, other, twoCase, reborn, delB, nb, nbr, ndel, fsRoot, fsTree, fsAuth, fsBundle, fsKept, addedloadFile, addedpath, addedsaveFile, again, widen, widened;

// The two tables' verbs, declared. goal/G49.21 (box v24: the auth tables as branches of their own, "verbs: search, get, add,
// delete"), turned by goal/G49.39 (box v12; Andy: "wsl wins, and it is equivalent to what exists without the fucking numbers"):
// spirit.bundle by owner and label, spirit.bundle.entry by owner, label and path, each declared by its own script.js, one verb
// per op, its <verb>.json beside it.
const BUNDLE = path.join(RUN, 'spirit', 'bundle');
const ENTRY = path.join(RUN, 'spirit', 'bundle', 'entry');
const FOUR = 'add,delete,get,search';
const argsOf = function (v) { return Object.keys(v || {}).sort().join(','); };
// AS EVERY CALLER GETS IT (goal/G49.42, the one place; cw: "a branch's script.js now lists its verbs as names ... the loader puts the
// table from the verb files in its place"): the branch through spirit.requireScript, its table read from its <verb>.json files.
const declared = async function (dir) { try { return ((await SPIRIT.requireScript(path.relative(RUN, dir).split(path.sep).join('/') + '/script.js')) || {}).verbs || {}; } catch (er) { return {}; } };
const optional = function (t) { return typeof t === 'string' && /\?$/.test(t); };
const numeric = function (t) { return typeof t === 'string' && /spirit\/type\/number\//.test(t); };
test.run('spirit/bundle/script.js declares search, get, add and delete: get and delete by owner and label, add by a label and an optional owner, no number', 0.2, async function () {
  b = await declared(BUNDLE);
  const types = [].concat.apply([], FOUR.split(',').map(function (v) { return Object.keys(b[v] || {}).map(function (k) { return b[v][k]; }); }));
  return (argsOf(b) === FOUR && argsOf(b.get) === 'label,owner' && argsOf(b.delete) === 'label,owner' && argsOf(b.add) === 'label,owner' &&
    optional(b.add.owner) && !optional(b.add.label) && argsOf(b.search) === 'owner,text' && optional(b.search.text) && optional(b.search.owner) &&
    !optional(b.get.owner) && !optional(b.get.label) && !types.some(numeric)) ? true : false;
}, test.limit.quick);

test.run('spirit/bundle/entry/script.js declares search, get, add and delete: an owner, a label and a path, the search filters optional, no number', 0.2, async function () {
  e = await declared(ENTRY);
  const types = [].concat.apply([], FOUR.split(',').map(function (v) { return Object.keys(e[v] || {}).map(function (k) { return e[v][k]; }); }));
  const whole3 = function (v) { return argsOf(v) === 'label,owner,path' && !optional(v.owner) && !optional(v.label) && !optional(v.path); };
  return (argsOf(e) === FOUR && whole3(e.add) && whole3(e.get) && whole3(e.delete) && argsOf(e.search) === 'label,owner,path,text' &&
    ['text', 'owner', 'label', 'path'].every(function (k) { return optional(e.search[k]); }) && !types.some(numeric)) ? true : false;
}, test.limit.quick);

// Each verb's <verb>.json describes it, its request the verb's arguments as the loaded branch holds them (the same file since goal/G49.42).
const describes = function (dir, verbs) {
  return FOUR.split(',').every(function (v) {
    const d = readJson(path.join(dir, v + '.json'));
    return !!(d && typeof d.description === 'string' && d.description && d.request && argsOf(d.request) === argsOf(verbs[v]));
  });
};
test.run('spirit/bundle/<verb>.json describes each verb and its request', 0.2, async function () {
  return (argsOf(b) === FOUR && describes(BUNDLE, b)) ? true : false;
}, test.limit.quick);

test.run('spirit/bundle/entry/<verb>.json describes each verb and its request', 0.2, async function () {
  return (argsOf(e) === FOUR && describes(ENTRY, e)) ? true : false;
}, test.limit.quick);

// NO RENAME, NO SET (goal/G41.26; Andy, box: "A bundles label is determined when it's added, and cannot be modified").
test.run('spirit/bundle/add.json names the owner in its request and description, and the bundle branch offers no set and no rename verb', 0.2, async function () {
  const bj = readJson(path.join(BUNDLE, 'add.json'));
  return (bj && bj.request && 'owner' in bj.request && /owner/.test(String(bj.description || '')) && !('set' in b) && !('rename' in b) &&
    !fs.existsSync(path.join(BUNDLE, 'set.json')) && !fs.existsSync(path.join(BUNDLE, 'rename.json'))) ? true : false;
}, test.limit.quick);

test.run('the numbered branch table of old has no verbs left: spirit/branch is gone', 0.2, async function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'branch')) || false;
}, test.limit.quick);

test.run('createApiAuth answers a bundle function and an entry function beside grant and revoke, and no branch function', 0.2, async function () {
  createApiAuth = require(FILE).createApiAuth;
  root = ownTemp('spirit-apiAuth-');
  // goal/G41.25: agent is an app server of the tree, so a bundle it owns names a server the node has. spirit.app and
  // spirit.app.desk: a branch below another, never covered by it.
  tree = { files: { read: {}, list: {} }, desk: { 'chat.add': {}, 'item.get': {} }, agent: { job: {} }, 'spirit.app': { active: {} }, 'spirit.app.desk': { 'chat.add': {} } };
  auth = createApiAuth({ rootDir: root, tree: function () { return Promise.resolve(tree); } });
  return (typeof auth.bundle === 'function' && typeof auth.entry === 'function' && typeof auth.grant === 'function' &&
    typeof auth.revoke === 'function' && auth.branch === undefined) ? true : false;
}, test.limit.quick);

// A bundle: an owner and a label, no number.
test.run('a bundle add with a label answers its owner, node, and its label, and no number', 0.2, async function () {
  if (!auth) return false;
  reader = await call(auth, 'bundle', { op: 'add', label: 'Reader' });
  return (keysAre(reader, ['owner', 'label']) && reader.owner === 'node' && reader.label === 'Reader') ? true : false;
}, test.limit.quick);

test.run('a second bundle add is a bundle of its own, known by its label', 0.2, async function () {
  if (!auth) return false;
  desk = await call(auth, 'bundle', { op: 'add', label: 'Deskhand' });
  return (keysAre(desk, ['owner', 'label']) && desk.label === 'Deskhand' && desk.owner === 'node') ? true : false;
}, test.limit.quick);

test.run('a label that is empty, or none, is refused bad-request', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'bundle', { op: 'add', label: '' })).refusal === 'bad-request' && (await call(auth, 'bundle', { op: 'add' })).refusal === 'bad-request') ? true : false;
}, test.limit.quick);

test.run('a bundle get by owner and label answers its owner and label, and nothing more', 0.2, async function () {
  if (!auth) return false;
  got = await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Reader' });
  return (keysAre(got, ['owner', 'label']) && got.owner === 'node' && got.label === 'Reader') ? true : false;
}, test.limit.quick);

test.run('a bundle get by a number is refused bad-request: a bundle is asked by owner and label', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'bundle', { op: 'get', id: 1 })).refusal === 'bad-request') ? true : false;
}, test.limit.quick);

// goal/G41.26, Andy, box: "A bundles label is determined when it's added, and cannot be modified."
test.run('there is no set op: a set is refused bad-request and the label stays what the add made it', 0.2, async function () {
  if (!auth) return false;
  renamed = await call(auth, 'bundle', { op: 'set', owner: 'node', label: 'Reader', to: 'Lister' });
  return (renamed.refusal === 'bad-request' && !(await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Reader' })).refusal &&
    (await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Lister' })).refusal === 'no-such-bundle') ? true : false;
}, test.limit.quick);

test.run('a bundle search with no words answers every bundle, as items and a more flag', 0.2, async function () {
  if (!auth) return false;
  all = await call(auth, 'bundle', { op: 'search', text: '' });
  return (Array.isArray(all.items) && typeof all.more === 'boolean' && all.items.length === 2) ? true : false;
}, test.limit.quick);

test.run('each item of a bundle search is keyed by its owner, a newline and its label, and its label is the bundle as get shows it', 0.2, async function () {
  if (!auth) return false;
  const item = (all.items || []).filter(function (i) { return i.key === 'node\nReader'; })[0];
  row = item && parsed(item);
  return (keysAre(row, ['owner', 'label']) && row.label === 'Reader' && row.owner === 'node') ? true : false;
}, test.limit.quick);

test.run('a search of words ranks the bundle that has them first', 0.2, async function () {
  if (!auth) return false;
  hit = await call(auth, 'bundle', { op: 'search', text: 'Deskhand' });
  return (hit.items && hit.items.length >= 1 && hit.items[0].key === 'node\nDeskhand') ? true : false;
}, test.limit.quick);

// An entry: a bundle and one path, a branch's (all of it) or a branch's and one verb (that verb).
test.run('an entry add naming a bundle and a branch\'s path answers its owner, label and path, and no number', 0.2, async function () {
  if (!auth) return false;
  whole = await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'files' });
  return (keysAre(whole, ['owner', 'label', 'path']) && whole.path === 'files' && whole.label === 'Reader' && noNumber(whole)) ? true : false;
}, test.limit.quick);

test.run('an entry may name one verb: the branch\'s path, a dot and the verb', 0.2, async function () {
  if (!auth) return false;
  one = await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Deskhand', path: 'desk.chat.add' });
  return (keysAre(one, ['owner', 'label', 'path']) && one.path === 'desk.chat.add') ? true : false;
}, test.limit.quick);

test.run('a bundle holds entries of different branches side by side', 0.2, async function () {
  if (!auth) return false;
  two = await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Deskhand', path: 'files' });
  return (keysAre(two, ['owner', 'label', 'path']) && two.path === 'files') ? true : false;
}, test.limit.quick);

test.run('an entry get by owner, label and path answers it, and nothing more', 0.2, async function () {
  if (!auth) return false;
  g = await call(auth, 'entry', { op: 'get', owner: 'node', label: 'Deskhand', path: 'desk.chat.add' });
  return (keysAre(g, ['owner', 'label', 'path']) && g.owner === 'node' && g.label === 'Deskhand' && g.path === 'desk.chat.add') ? true : false;
}, test.limit.quick);

// An entry is refused unless it is valid (Andy, box: "a new branch row must contain a valid reference to a bundle row", and
// paths "MUST be validated against the nodes API tree when a row is added or changed, and refused if the values are not valid").
test.run('an entry add naming a bundle that is not there is refused no-such-bundle', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Nobody has this', path: 'files' })).refusal === 'no-such-bundle') ? true : false;
}, test.limit.quick);

test.run('an entry add with no path is refused bad-request', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader' })).refusal === 'bad-request') ? true : false;
}, test.limit.quick);

test.run('a path no branch of the tree holds is refused no-such-branch', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'nowhere' })).refusal === 'no-such-branch') ? true : false;
}, test.limit.quick);

test.run('a verb the branch does not serve is refused no-such-verb', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'files.write' })).refusal === 'no-such-verb') ? true : false;
}, test.limit.quick);

test.run('the same path twice in one bundle is refused already-in-bundle', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Deskhand', path: 'desk.chat.add' })).refusal === 'already-in-bundle') ? true : false;
}, test.limit.quick);

// COVERED IS HELD (goal/G49.39, box v12: "an entry covered by a wider one in its bundle is refused (already-in-bundle)").
test.run('a verb of a branch the bundle already holds whole is refused already-in-bundle', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'files.read' })).refusal === 'already-in-bundle') ? true : false;
}, test.limit.quick);

test.run('the same path in another bundle is an entry of its own', 0.2, async function () {
  if (!auth) return false;
  const r = await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'desk.chat.add' });
  return (keysAre(r, ['owner', 'label', 'path']) && r.label === 'Reader') ? true : false;
}, test.limit.quick);

// A WIDER ENTRY TAKES OUT THE NARROWER ONES (goal/G49.39, box v12: "adding a wider entry removes the narrower ones it covers").
test.run('a branch added whole takes out the bundle\'s entries of its own verbs', 0.2, async function () {
  if (!auth) return false;
  widen = await call(auth, 'bundle', { op: 'add', label: 'Widen' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Widen', path: 'files.read' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Widen', path: 'files.list' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Widen', path: 'files' });
  widened = ((await call(auth, 'entry', { op: 'search', text: '', owner: 'node', label: 'Widen' })).items || []).map(parsed).map(function (x) { return x && x.path; });
  return JSON.stringify(widened) === JSON.stringify(['files']) || false;
}, test.limit.quick);

test.run('a branch is no cover for a branch below it: spirit.app beside spirit.app.desk are two entries', 0.2, async function () {
  if (!auth) return false;
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Widen', path: 'spirit.app' });
  const below = await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Widen', path: 'spirit.app.desk' });
  const paths = ((await call(auth, 'entry', { op: 'search', text: '', owner: 'node', label: 'Widen' })).items || []).map(parsed).map(function (x) { return x && x.path; }).sort();
  await call(auth, 'bundle', { op: 'delete', owner: 'node', label: 'Widen' });
  return (!below.refusal && JSON.stringify(paths) === JSON.stringify(['files', 'spirit.app', 'spirit.app.desk'])) ? true : false;
}, test.limit.quick);

test.run('get or delete of a path the bundle does not hold is refused not-in-bundle', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'entry', { op: 'get', owner: 'node', label: 'Reader', path: 'desk.item.get' })).refusal === 'not-in-bundle' &&
    (await call(auth, 'entry', { op: 'delete', owner: 'node', label: 'Reader', path: 'desk.item.get' })).refusal === 'not-in-bundle') ? true : false;
}, test.limit.quick);

test.run('a bundle get of a bundle that is not there is refused no-such-bundle, and an op neither verb knows is refused bad-request', 0.2, async function () {
  if (!auth) return false;
  return ((await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Nobody has this' })).refusal === 'no-such-bundle' && (await call(auth, 'bundle', { op: 'fly' })).refusal === 'bad-request' &&
    (await call(auth, 'entry', { op: 'fly' })).refusal === 'bad-request' && (await call(auth, 'entry', { op: 'set', owner: 'node', label: 'Reader', path: 'files' })).refusal === 'bad-request') ? true : false;
}, test.limit.quick);

// The entry search filters by bundle (owner and label) and path.
test.run('an entry search filtered by a bundle\'s owner and label narrows to that bundle\'s entries', 0.2, async function () {
  if (!auth) return false;
  entriesOf = async function (a) { const s = await call(auth, 'entry', Object.assign({ op: 'search', text: '' }, a)); return (s.items || []).map(function (i) { return parsed(i); }); };
  ofDesk = await entriesOf({ owner: 'node', label: 'Deskhand' });
  return (ofDesk.length === 2 && ofDesk.every(function (x) { return x && x.label === 'Deskhand'; })) ? true : false;
}, test.limit.quick);

test.run('an entry search filtered by a branch\'s path narrows to that path and the paths below it', 0.2, async function () {
  if (!auth) return false;
  ofFiles = await entriesOf({ path: 'files' });
  return (ofFiles.length === 2 && ofFiles.every(function (x) { return x && (x.path === 'files' || x.path.indexOf('files.') === 0); })) ? true : false;
}, test.limit.quick);

test.run('an entry search filtered by a verb\'s path narrows to that path', 0.2, async function () {
  if (!auth) return false;
  ofVerb = await entriesOf({ path: 'desk.chat.add' });
  return (ofVerb.length === 2 && ofVerb.every(function (x) { return x && x.path === 'desk.chat.add'; })) ? true : false;
}, test.limit.quick);

test.run('an entry search with no filter answers every entry, each keyed by owner, label and path and labelled as get shows it', 0.2, async function () {
  if (!auth) return false;
  const s = await call(auth, 'entry', { op: 'search', text: '' });
  every = (s.items || []).map(parsed);
  return (every.length === 4 && (s.items || []).every(function (i) { const x = parsed(i); return keysAre(x, ['owner', 'label', 'path']) && i.key === x.owner + '\n' + x.label + '\n' + x.path; })) ? true : false;
}, test.limit.quick);

test.run('an empty owner, label or path filter narrows nothing', 0.2, async function () {
  if (!auth) return false;
  return ((await entriesOf({ owner: '', label: '', path: '' })).length === 4) ? true : false;
}, test.limit.quick);

// The two tables in node.db, without numbers (goal/G49.39, box v12: "both tables, bundle and entry, are built from scratch").
test.run('node.db has a bundle table keyed by its owner and label, and no id', 0.2, async function () {
  if (!auth) return false;
  db = new DatabaseSync(path.join(root, 'spirit', 'state', 'node.db'));
  colsOf = function (t) { try { return db.prepare('PRAGMA table_info(' + JSON.stringify(t) + ')').all(); } catch (er) { return []; } };
  names = function (cols) { return cols.map(function (x) { return x.name + (x.pk ? '*' : ''); }).sort(); };
  return (JSON.stringify(names(colsOf('bundle'))) === '["label*","owner*"]') ? true : false;
}, test.limit.quick);

test.run('node.db has an entry table keyed by its bundle\'s owner and label and its path, and no id', 0.2, async function () {
  if (!auth) return false;
  return (JSON.stringify(names(colsOf('entry'))) === '["label*","owner*","path*"]') ? true : false;
}, test.limit.quick);

test.run('node.db holds no numbered branch table, and the old bundles and bundle_paths tables are made no more', 0.2, async function () {
  if (!auth) return false;
  tables = db.prepare('SELECT name FROM sqlite_master WHERE type = \'table\'').all().map(function (t) { return t.name; });
  return (tables.indexOf('branch') === -1 && tables.indexOf('bundles') === -1 && tables.indexOf('bundle_paths') === -1) ? true : false;
}, test.limit.quick);

// Deleting a bundle deletes its entries.
test.run('a bundle delete by owner and label removes the bundle and answers its owner and label', 0.2, async function () {
  if (!auth) return false;
  del = await call(auth, 'bundle', { op: 'delete', owner: 'node', label: 'Deskhand' });
  return (keysAre(del, ['owner', 'label']) && del.label === 'Deskhand' && (await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Deskhand' })).refusal === 'no-such-bundle') ? true : false;
}, test.limit.quick);

test.run('a bundle delete also removes every entry of the bundle', 0.2, async function () {
  if (!auth) return false;
  left = db.prepare('SELECT COUNT(*) AS n FROM entry WHERE owner = ? AND label = ?').get('node', 'Deskhand').n;
  return (left === 0 && (await entriesOf({ owner: 'node', label: 'Deskhand' })).length === 0) ? true : false;
}, test.limit.quick);

test.run('another bundle\'s entries stay', 0.2, async function () {
  if (!auth) return false;
  return ((await entriesOf({ owner: 'node', label: 'Reader' })).length === 2) ? true : false;
}, test.limit.quick);

test.run('an entry delete by owner, label and path removes that entry alone', 0.2, async function () {
  if (!auth) return false;
  gone = await call(auth, 'entry', { op: 'delete', owner: 'node', label: 'Reader', path: 'files' });
  return (keysAre(gone, ['owner', 'label', 'path']) && gone.path === 'files' && (await entriesOf({ owner: 'node', label: 'Reader' })).length === 1) ? true : false;
}, test.limit.quick);

test.run('a grant made from a bundle stays when the bundle goes', 0.2, async function () {
  if (!auth) return false;
  db.close();
  // A bundle is not granted by reference.
  // Andy, box: "a bundle is a bundle, and in itself does not constitute an authorization."
  PEER = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  kept = await call(auth, 'bundle', { op: 'add', label: 'Kept' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Kept', path: 'files.read' });
  await auth.grant({ key: PEER, path: 'files.read' });
  await call(auth, 'bundle', { op: 'delete', owner: 'node', label: 'Kept' });
  return (kept.label === 'Kept' && JSON.stringify(auth.pathsOf(PEER)) === '["files.read"]') ? true : false;
}, test.limit.quick);

// NO PATH IS HARD-CODED UNGRANTABLE (goal/G49.25; Andy: "the only thing i'd hard-code protect from is ownership change, and
// the node has no verbs for that", and of the owner-only guards: "they go now"). The fs branch and spirit.contact.faceable
// were the line of goal/G47.6; now a grant decides them as any path: on a node serving them, a grant to a peer is made and
// held, and a peer not granted holds none of it.
async function lineAuth() {
  const lineTree = { 'spirit.fs': { load: {}, save: {}, delete: {} }, 'spirit.contact': { faceable: {}, get: {} } };
  return createApiAuth({ rootDir: ownTemp('spirit-apiAuth-line-'), tree: function () { return Promise.resolve(lineTree); } });
}
test.run('a grant of a verb in the fs branch to a peer is made and held, and a peer not granted holds none of it', 0.8, async function () {
  if (!auth || !PEER) return false;
  // The branch by its path on the wire, spirit.fs (goal/G49.15; Andy: "THE NAME ON THE MOTHERCUKING WIRE IS "spirit.fs"").
  const la = await lineAuth();
  const stranger = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  const tries = ['spirit.fs.load', 'spirit.fs.save', 'spirit.fs.delete'];
  const answers = [];
  for (const p of tries) answers.push(await la.grant({ key: PEER, path: p }));
  const made = answers.every(function (r, i) { return !!r && !r.refusal && r.key === PEER && r.path === tries[i]; });
  const held = la.pathsOf(PEER).filter(function (p) { return p.indexOf('spirit.fs.') === 0; }).sort();
  const otherHeld = la.pathsOf(stranger).filter(function (p) { return p === 'spirit.fs' || p.indexOf('spirit.fs.') === 0; });
  return (made && JSON.stringify(held) === JSON.stringify(tries.slice().sort()) && otherHeld.length === 0) ? true : false;
}, test.limit.quick);
// goal/G49.22: faceable is spirit.contact.faceable (was contact.faceable).
test.run('a grant of spirit.contact.faceable to a peer is made and held, and a peer not granted does not hold it', 0.8, async function () {
  if (!auth || !PEER) return false;
  const la = await lineAuth();
  const stranger = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  const r = await la.grant({ key: PEER, path: 'spirit.contact.faceable' });
  return (!!r && !r.refusal && r.path === 'spirit.contact.faceable' && la.pathsOf(PEER).indexOf('spirit.contact.faceable') !== -1 &&
    la.pathsOf(stranger).indexOf('spirit.contact.faceable') === -1) ? true : false;
}, test.limit.quick);

// Every change is told, row by row, for the stream.
// Andy, goal/G41.14: "EVERY FUCKING element MUST FUCKING LISTING to anything that changes their data set. and the
// SHELL's spirit fucking object is supposed to hold ALL cached data, and propagate updates to the fucking elements".
// apiAuth tells it: onChange(fn), fn({ table, row }) for a row added, fn({ table, row, gone: true }) for one deleted, a
// bundle's entries each told gone with it.
test.run('createApiAuth answers an onChange function, which the node publishes from', 0.2, async function () {
  if (!auth) return false;
  return (typeof auth.onChange === 'function') ? true : false;
}, test.limit.quick);

test.run('a bundle added is told with the bundle table and its row as get shows it, its owner with it', 0.2, async function () {
  if (!auth) return false;
  told = [];
  auth.onChange(function (c) { told.push(JSON.parse(JSON.stringify(c))); });
  tb = await call(auth, 'bundle', { op: 'add', label: 'Told' });
  return (told.length === 1 && told[0].table === 'bundle' && keysAre(told[0].row, ['owner', 'label']) && told[0].row.label === 'Told' && told[0].row.owner === 'node' && !told[0].gone) ? true : false;
}, test.limit.quick);

test.run('a refused bundle set tells nothing, since there is no set op', 0.2, async function () {
  if (!auth) return false;
  await call(auth, 'bundle', { op: 'set', owner: 'node', label: 'Told', to: 'Told again' });
  return (told.length === 1) ? true : false;
}, test.limit.quick);

test.run('an entry added is told with the entry table and its row, its owner, label and path', 0.2, async function () {
  if (!auth) return false;
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Told', path: 'files.read' });
  return (told.length === 2 && told[1].table === 'entry' && keysAre(told[1].row, ['owner', 'label', 'path']) && told[1].row.label === 'Told' && told[1].row.path === 'files.read' && !told[1].gone) ? true : false;
}, test.limit.quick);

test.run('a wider entry added is told, and each narrower one it takes out is told gone', 0.2, async function () {
  if (!auth) return false;
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Told', path: 'files' });
  const later = told.slice(2);
  return (later.some(function (c) { return c.table === 'entry' && c.gone === true && c.row.path === 'files.read'; }) &&
    later.some(function (c) { return c.table === 'entry' && !c.gone && c.row.path === 'files'; })) ? true : false;
}, test.limit.quick);

test.run('a bundle deleted is told gone, and each of its entries with it', 0.2, async function () {
  if (!auth) return false;
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Told', path: 'desk.chat.add' });
  n = told.length;
  await call(auth, 'bundle', { op: 'delete', owner: 'node', label: 'Told' });
  gone = told.slice(n);
  return (gone.some(function (c) { return c.table === 'bundle' && c.gone === true && c.row.label === 'Told'; }) &&
    ['files', 'desk.chat.add'].every(function (p) { return gone.some(function (c) { return c.table === 'entry' && c.gone === true && c.row.label === 'Told' && c.row.path === p; }); })) ? true : false;
}, test.limit.quick);

test.run('a refused add tells nothing', 0.2, async function () {
  if (!auth) return false;
  n = told.length;
  await call(auth, 'bundle', { op: 'add', label: '' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Nobody has this', path: 'files' });
  await call(auth, 'entry', { op: 'add', owner: 'node', label: 'Reader', path: 'nowhere' });
  return (told.length === n) ? true : false;
}, test.limit.quick);

// A grant made or revoked is told too.
// Andy, goal/G41.14: "SO THE MOTHERFUCKING GRANS TABLE DOES NOT BUPLISH EITHER????", "FIX THEN NOW!!!". A grant row is
// { key, path, label }, one per peer and path, told { table: grant, row } when made and { table, row: { key, path },
// gone: true } when revoked.
test.run('a grant made is told with the grant table and a row of its key, path and label', 0.2, async function () {
  if (!auth) return false;
  toldG = [];
  auth.onChange(function (c) { if (c && c.table === 'grant') toldG.push(JSON.parse(JSON.stringify(c))); });
  GPEER = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  await auth.grant({ key: GPEER, path: 'files.list' });
  return (toldG.length === 1 && toldG[0].row.key === GPEER && toldG[0].row.path === 'files.list' && typeof toldG[0].row.label === 'string' && !toldG[0].gone) ? true : false;
}, test.limit.quick);

test.run('a grant refused already-granted tells nothing', 0.2, async function () {
  if (!auth) return false;
  await auth.grant({ key: GPEER, path: 'files.list' });
  return (toldG.length === 1) ? true : false;
}, test.limit.quick);

test.run('a grant revoked is told gone, by key and path', 0.2, async function () {
  if (!auth) return false;
  await auth.revoke({ key: GPEER, path: 'files.list' });
  return (toldG.length === 2 && toldG[1].gone === true && toldG[1].row.key === GPEER && toldG[1].row.path === 'files.list') ? true : false;
}, test.limit.quick);

test.run('a revoke refused not-granted tells nothing', 0.2, async function () {
  if (!auth) return false;
  await auth.revoke({ key: GPEER, path: 'files.list' });
  return (toldG.length === 2) ? true : false;
}, test.limit.quick);

// Goal/G41.25: a bundle's owner, "node" or an app server.
// Andy, box: "the bundle table gains 1 field: \"owner\", which can contains either \"node\" (default), or the name of
// an appServer", "the owner field can never be changed after a bundle is added", and "for bundles without a valid
// \"owner\" field, the auth.bundle verb will replace the content of the invalid \"owner\" field with \"node\", incoming
// or outgoing."
test.run('a bundle added with no owner is owned by node', 0.2, async function () {
  if (!auth) return false;
  plain = await call(auth, 'bundle', { op: 'add', label: 'Plain' });
  return ((await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Plain' })).owner === 'node' && plain.owner === 'node') ? true : false;
}, test.limit.quick);

// goal/G41.32, the box: "A user can only create, change and delete node-owned bundles and branches".
test.run('a user\'s add naming an app server as owner is refused not-node-owned', 0.8, async function () {
  if (!auth) return false;
  asked = await call(auth, 'bundle', { op: 'add', label: 'For the agent', owner: 'agent' });
  return (asked.refusal === 'not-node-owned') ? true : false;
}, test.limit.quick);

// AN APP IS NAMED BY ITS DOTTED PATH (goal/G49.19), so an owner may hold dots (goal/G49.39): an app server named so is an app
// server still, and a user's add naming it is refused as any.
test.run('a user\'s add naming an app server by its dotted path is refused not-node-owned too', 0.8, async function () {
  if (!auth) return false;
  return ((await call(auth, 'bundle', { op: 'add', label: 'For the desk', owner: 'spirit.app.desk' })).refusal === 'not-node-owned') ? true : false;
}, test.limit.quick);

// A server's bundle, made in the table, since no verb makes one.
test.run('the owner never changes after the add: a set naming another owner is refused and leaves both bundles as they were', 0.8, async function () {
  if (!auth) return false;
  const mdb = new DatabaseSync(path.join(root, 'spirit', 'state', 'node.db'));
  mdb.prepare('INSERT INTO bundle (owner, label) VALUES (?, ?)').run('agent', 'For the agent, in the table');
  mdb.close();
  await call(auth, 'bundle', { op: 'set', owner: 'agent', label: 'For the agent, in the table', to: 'node' });
  await call(auth, 'bundle', { op: 'set', owner: 'node', label: 'Plain', newOwner: 'agent' });
  afterSet = await call(auth, 'bundle', { op: 'get', owner: 'agent', label: 'For the agent, in the table' });
  return (afterSet.owner === 'agent' && (await call(auth, 'bundle', { op: 'get', owner: 'node', label: 'Plain' })).owner === 'node' &&
    (await call(auth, 'bundle', { op: 'get', owner: 'agent', label: 'Plain' })).refusal === 'no-such-bundle') ? true : false;
}, test.limit.quick);

// Incoming: an add whose owner is not valid stores "node".
test.run('an add whose owner is not valid (empty, not a text, not a name) is owned by node', 0.2, async function () {
  if (!auth) return false;
  badIn = [];
  for (const bad of ['', 42, 'not a name!', null]) {
    const label = 'Bad ' + badIn.length;
    const r = await call(auth, 'bundle', { op: 'add', label: label, owner: bad });
    badIn.push([bad, r.owner, label]);
  }
  return (badIn.every(function (x) { return x[1] === 'node'; })) ? true : false;
}, test.limit.quick);

// Incoming means kept: the table itself holds "node" for each, not the invalid owner read out as "node".
test.run('for an add whose owner is not valid the table keeps node, never the owner it was given', 0.2, async function () {
  if (!auth) return false;
  kdb = new DatabaseSync(path.join(root, 'spirit', 'state', 'node.db'), { readOnly: true });
  kept2 = badIn.map(function (x) { try { const r = kdb.prepare('SELECT owner FROM bundle WHERE label = ?').get(x[2]); return r && r.owner; } catch (er) { return null; } });
  kdb.close();
  return (kept2.length === badIn.length && kept2.every(function (v) { return v === 'node'; })) ? true : false;
}, test.limit.quick);

// Outgoing: a row the table holds with an owner that is not valid is answered "node", by search and the stream.
test.run('a kept row whose owner is not valid is answered node by search', 0.2, async function () {
  if (!auth) return false;
  odb = new DatabaseSync(path.join(root, 'spirit', 'state', 'node.db'));
  wrote = true;
  try { odb.prepare('UPDATE bundle SET owner = ? WHERE owner = ? AND label = ?').run('not a name!', 'node', 'Plain'); } catch (er) { wrote = false; }
  odb.close();
  outItem = ((await call(auth, 'bundle', { op: 'search', text: '' })).items || []).map(parsed).filter(function (x) { return x && x.label === 'Plain'; })[0];
  return (wrote && outItem && outItem.owner === 'node') ? true : false;
}, test.limit.quick);

// Goal/G41.25: the search narrowed to one owner.
// Andy, box: "if the bundleSelector IS configured for an appServer, then it will only list bundles \"owned\" by that
// Appserver"; the selector asks the node for them, as every narrowed list does.
test.run('a bundle search naming an owner answers that owner\'s bundles alone', 0.2, async function () {
  if (!auth) return false;
  owned = ((await call(auth, 'bundle', { op: 'search', text: '', owner: 'agent' })).items || []).map(parsed);
  return (owned.length === 1 && owned[0] && owned[0].label === 'For the agent, in the table' && owned[0].owner === 'agent') ? true : false;
}, test.limit.quick);

test.run('a bundle search for the owner node answers the node\'s bundles alone, a row read as node among them', 0.2, async function () {
  if (!auth) return false;
  ofNode = ((await call(auth, 'bundle', { op: 'search', text: '', owner: 'node' })).items || []).map(parsed);
  return (ofNode.length > 1 && ofNode.every(function (x) { return x && x.owner === 'node'; }) && ofNode.some(function (x) { return x.label === 'Plain'; })) ? true : false;
}, test.limit.quick);

test.run('a bundle search naming no owner answers every bundle, whoever owns it', 0.2, async function () {
  if (!auth) return false;
  every2 = ((await call(auth, 'bundle', { op: 'search', text: '' })).items || []).map(parsed);
  return (every2.some(function (x) { return x && x.owner === 'agent'; }) && every2.some(function (x) { return x && x.owner === 'node'; })) ? true : false;
}, test.limit.quick);

test.run('an empty owner narrows nothing', 0.2, async function () {
  if (!auth) return false;
  return ((((await call(auth, 'bundle', { op: 'search', text: '', owner: '' })).items) || []).length === every2.length) ? true : false;
}, test.limit.quick);

// Goal/G43.20: no bundle sync: no file makes a bundle at boot.
// The box: "the bundle sync goes altogether (Andy: "just delete that file auth bundles, auth is the ONE api that REALLY can
// do without."): apiAuth reads no <name>Bundles.json and keeps no bundles.json record any more".
test.run('a <name>Bundles.json in an app folder makes no bundle at boot', 0.2, async function () {
  if (!auth) return false;
  bootRoot = ownTemp('spirit-apiAuth-boot-');
  probeDir = path.join(bootRoot, 'spirit', 'app', 'probe');
  fs.mkdirSync(probeDir, { recursive: true });
  fs.writeFileSync(path.join(probeDir, 'probeBundles.json'), JSON.stringify({ probeAgent: { label: 'Probe agent', entries: [{ path: 'probe.ping' }] } }));
  bootTree = { files: { read: {}, list: {} }, desk: { 'chat.add': {}, 'item.get': {} } };
  boot = function () { return createApiAuth({ rootDir: bootRoot, tree: function () { return Promise.resolve(bootTree); } }); };
  ownedBy = async function (a, app) { return ((await call(a, 'bundle', { op: 'search', text: '' })).items || []).map(parsed).filter(function (x) { return x && x.owner === app; }); };
  settleBoot = async function () { for (let i = 0; i < 50; i++) await new Promise(function (r) { setImmediate(r); }); await new Promise(function (r) { setTimeout(r, 100); }); };
  a1 = boot(); await settleBoot();
  all1 = ((await call(a1, 'bundle', { op: 'search', text: '' })).items || []).map(parsed);
  return (!all1.some(function (x) { return x && (x.owner === 'probe' || x.label === 'Probe agent'); })) ? true : false;
}, test.limit.slow, { why: 'it boots the auth store on a scratch node.db' });

test.run('a boot writes no bundles.json record anywhere', 0.2, async function () {
  if (!auth) return false;
  records = [];
  (function walk(d) { (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []).forEach(function (x) { const p = path.join(d, x.name); if (x.isDirectory()) walk(p); else if (x.name === 'bundles.json') records.push(path.relative(bootRoot, p)); }); }(bootRoot));
  return (!records.length) ? true : false;
}, test.limit.quick);

// A server's bundle, made in the table, since no verb makes one: the world for the checks of goal/G41.32 below.
test.run('a server\'s bundle stands, made in the table with its entry', 0.2, async function () {
  if (!auth) return false;
  const hdb = new DatabaseSync(path.join(bootRoot, 'spirit', 'state', 'node.db'));
  hdb.prepare('INSERT INTO bundle (owner, label) VALUES (?, ?)').run('zzHeld', 'Held');
  hdb.prepare('INSERT INTO entry (owner, label, path) VALUES (?, ?, ?)').run('zzHeld', 'Held', 'files.read');
  hdb.close();
  // GOAL/G41.32. THE BOX: "Bundle labels should be unique per owner. They are NOT."; "A user can only create, change and delete
  // node-owned bundles and branches, and sees the others read-only"; "no "old-data-rescue-missions"". Only the exact same label
  // is a duplicate. The verbs are the gate.
  return ((await ownedBy(a1, 'zzHeld')).some(function (x) { return x.label === 'Held'; })) ? true : false;
}, test.limit.quick);

test.run('a new label is added', 0.2, async function () {
  if (!auth) return false;
  first = await call(a1, 'bundle', { op: 'add', label: 'Twice' });
  return (first.label === 'Twice' && !first.refusal) ? true : false;
}, test.limit.quick);

test.run('the same label again, by the same owner, is refused label-taken', 0.2, async function () {
  if (!auth) return false;
  countOf = async function (label) { return ((await call(a1, 'bundle', { op: 'search', text: '' })).items || []).map(parsed).filter(function (x) { return x && x.label === label && x.owner === 'node'; }).length; };
  twice = await call(a1, 'bundle', { op: 'add', label: 'Twice' });
  return (twice.refusal === 'label-taken') ? true : false;
}, test.limit.quick);

test.run('a refused duplicate label makes no second row', 0.2, async function () {
  if (!auth) return false;
  return ((await countOf('Twice')) === 1) ? true : false;
}, test.limit.quick);

test.run('the same label under another owner is another bundle: the server\'s Held leaves Held free for the node', 0.2, async function () {
  if (!auth) return false;
  other = await call(a1, 'bundle', { op: 'add', label: 'Held' });
  return (other.label === 'Held' && other.owner === 'node' && !other.refusal) ? true : false;
}, test.limit.quick);

test.run('only the exact same label is a duplicate: twice beside Twice is added', 0.2, async function () {
  if (!auth) return false;
  twoCase = await call(a1, 'bundle', { op: 'add', label: 'twice' });
  return (twoCase.label === 'twice' && !twoCase.refusal) ? true : false;
}, test.limit.quick);

test.run('a label is free again once its bundle is deleted', 0.2, async function () {
  if (!auth) return false;
  await call(a1, 'bundle', { op: 'delete', owner: 'node', label: 'Twice' });
  reborn = await call(a1, 'bundle', { op: 'add', label: 'Twice' });
  return (reborn.label === 'Twice' && !reborn.refusal) ? true : false;
}, test.limit.quick);

// Goal/G41.32: a user changes node-owned bundles and entries alone.
test.run('deleting a server\'s bundle is refused not-node-owned, and it stays', 0.8, async function () {
  if (!auth) return false;
  del = await call(a1, 'bundle', { op: 'delete', owner: 'zzHeld', label: 'Held' });
  return (del.refusal === 'not-node-owned' && (await call(a1, 'bundle', { op: 'get', owner: 'zzHeld', label: 'Held' })).owner === 'zzHeld') ? true : false;
}, test.limit.quick);

test.run('adding an entry to a server\'s bundle is refused not-node-owned', 0.8, async function () {
  if (!auth) return false;
  return ((await call(a1, 'entry', { op: 'add', owner: 'zzHeld', label: 'Held', path: 'desk.chat.add' })).refusal === 'not-node-owned') ? true : false;
}, test.limit.quick);

test.run('deleting the entry of a server\'s bundle is refused not-node-owned, and the entry stays', 0.8, async function () {
  if (!auth) return false;
  delB = await call(a1, 'entry', { op: 'delete', owner: 'zzHeld', label: 'Held', path: 'files.read' });
  return (delB.refusal === 'not-node-owned' && (await call(a1, 'entry', { op: 'get', owner: 'zzHeld', label: 'Held', path: 'files.read' })).path === 'files.read') ? true : false;
}, test.limit.quick);

test.run('a server\'s bundle can still be read: get answers it', 0.2, async function () {
  if (!auth) return false;
  return ((await call(a1, 'bundle', { op: 'get', owner: 'zzHeld', label: 'Held' })).owner === 'zzHeld') ? true : false;
}, test.limit.quick);

test.run('on a node-owned bundle an entry is added', 0.2, async function () {
  if (!auth) return false;
  nb = await call(a1, 'bundle', { op: 'add', label: 'Mine to change' });
  nbr = await call(a1, 'entry', { op: 'add', owner: 'node', label: 'Mine to change', path: 'files.read' });
  return (nb.label === 'Mine to change' && nbr.path === 'files.read' && !nbr.refusal) ? true : false;
}, test.limit.quick);

test.run('on a node-owned bundle an entry is deleted', 0.2, async function () {
  if (!auth) return false;
  const r = await call(a1, 'entry', { op: 'delete', owner: 'node', label: 'Mine to change', path: 'files.read' });
  return (!r.refusal && r.path === 'files.read') ? true : false;
}, test.limit.quick);

test.run('a node-owned bundle is deleted', 0.2, async function () {
  if (!auth) return false;
  ndel = await call(a1, 'bundle', { op: 'delete', owner: 'node', label: 'Mine to change' });
  return (!ndel.refusal && ndel.label === 'Mine to change') ? true : false;
}, test.limit.quick);

test.run('on a scratch node with no FS verb, an entry naming a verb its branch serves is made', 0.2, async function () {
  if (!auth) return false;
  try { fs.rmSync(bootRoot, { recursive: true, force: true }); } catch (er) { /* the scratch folder is the system's to clear */ }
  // Goal/G43.20: no branch carries an FS set, so none is granted.
  // Andy: "those owner only FS verbs are no longer needed, because not the api ID spirit.fs or spirit.api.desk ARE the path
  // to all those files". The node's tree holds no FS verb, so an entry or a grant naming one names a verb nobody serves, and
  // is refused as any such verb is.
  fsRoot = ownTemp('spirit-apiAuth-fs-');
  fsTree = { desk: { 'chat.add': {} } };
  fsAuth = createApiAuth({ rootDir: fsRoot, tree: function () { return Promise.resolve(fsTree); } });
  fsBundle = await call(fsAuth, 'bundle', { op: 'add', label: 'FS probe' });
  fsKept = await call(fsAuth, 'entry', { op: 'add', owner: 'node', label: 'FS probe', path: 'desk.chat.add' });
  return (fsBundle.label === 'FS probe' && fsKept.path === 'desk.chat.add') ? true : false;
}, test.limit.quick);

test.run('adding an entry for desk.FS.loadFile is refused no-such-verb, since no branch serves it', 0.8, async function () {
  if (!auth) return false;
  addedloadFile = await call(fsAuth, 'entry', { op: 'add', owner: 'node', label: 'FS probe', path: 'desk.FS.loadFile' });
  return (addedloadFile.refusal === 'no-such-verb') ? true : false;
}, test.limit.quick);

test.run('adding an entry for desk.FS.path is refused no-such-verb, since no branch serves it', 0.8, async function () {
  if (!auth) return false;
  addedpath = await call(fsAuth, 'entry', { op: 'add', owner: 'node', label: 'FS probe', path: 'desk.FS.path' });
  return (addedpath.refusal === 'no-such-verb') ? true : false;
}, test.limit.quick);

test.run('adding an entry for desk.FS.saveFile is refused no-such-verb, since no branch serves it', 0.8, async function () {
  if (!auth) return false;
  addedsaveFile = await call(fsAuth, 'entry', { op: 'add', owner: 'node', label: 'FS probe', path: 'desk.FS.saveFile' });
  return (addedsaveFile.refusal === 'no-such-verb') ? true : false;
}, test.limit.quick);

test.run('opened again on the same root, the bundles and their entries are there', 0.2, async function () {
  if (!auth) return false;
  try { fs.rmSync(fsRoot, { recursive: true, force: true }); } catch (er) { /* the scratch folder is the system's to clear */ }
  // The bundles persist.
  again = createApiAuth({ rootDir: root, tree: function () { return Promise.resolve(tree); } });
  const s = await call(again, 'entry', { op: 'search', text: '', owner: 'node', label: 'Reader' });
  return ((await call(again, 'bundle', { op: 'get', owner: 'node', label: 'Reader' })).label === 'Reader' && (s.items || []).length === 1 &&
    parsed(s.items[0]).path === 'desk.chat.add') ? true : false;
}, test.limit.quick);

// A BUNDLE NAMES NO VERB ITS SERVER NO LONGER SERVES (goal/G47.5; Andy: "the bundles that are registered for desk are out of
// sync with the desk api, some test needs to assert that the bundles don't specify and verbs that are not in the api
// (anymore)...."; cw and wsl: bundles are rows of each node's table, not files, so the node itself lets them go at start).
// A bundle with two entries of desk, one a verb the tree serves (desk.chat.add) and one it no longer does (desk.rule.add,
// planted in the table as an old node holds it, since no verb adds a path nobody serves); then the node starts again.
let staleRoot = '', staleTree = null, staleLeft = null;
const pathsOf = async function (a, owner, label) { return ((await call(a, 'entry', { op: 'search', text: '', owner: owner, label: label })).items || []).map(parsed).filter(Boolean).map(function (x) { return x.path; }).sort(); };
test.run('a bundle entry naming a verb the server no longer serves is gone after the node starts again', 0.2, async function () {
  if (!createApiAuth) return false;
  staleRoot = ownTemp('spirit-apiAuth-stale-');
  staleTree = { files: { read: {}, list: {} }, desk: { 'chat.add': {}, 'item.get': {} } };
  const start = function () { return createApiAuth({ rootDir: staleRoot, tree: function () { return Promise.resolve(staleTree); } }); };
  const firstStart = start();
  const sb = await call(firstStart, 'bundle', { op: 'add', label: 'Old deskhand' });
  if (sb.label !== 'Old deskhand') return false;
  await call(firstStart, 'entry', { op: 'add', owner: 'node', label: 'Old deskhand', path: 'desk.chat.add' });
  const sdb = new DatabaseSync(path.join(staleRoot, 'spirit', 'state', 'node.db'));
  try { sdb.prepare('INSERT INTO entry (owner, label, path) VALUES (?, ?, ?)').run('node', 'Old deskhand', 'desk.rule.add'); } finally { sdb.close(); }
  if ((await pathsOf(firstStart, 'node', 'Old deskhand')).indexOf('desk.rule.add') === -1) return false;
  const second = start();
  for (let i = 0; i < 50; i++) await new Promise(function (r) { setImmediate(r); });
  await new Promise(function (r) { setTimeout(r, 200); });
  staleLeft = await pathsOf(second, 'node', 'Old deskhand');
  return (staleLeft.indexOf('desk.rule.add') === -1) ? true : false;
}, test.limit.slow, { why: 'it boots the auth store twice on a scratch db' });
test.run('its entry of a verb the server serves stays', 0.2, function () {
  if (!staleLeft) return false;
  return (staleLeft.indexOf('desk.chat.add') !== -1) ? true : false;
}, test.limit.quick);

// EVERY SERVER'S OWN BUNDLE, enableRemote (goal/G47.5; Andy: "the fix is: desk provides a complete fucking bundle", "maybe
// appServer can add this bundles as \"enableRemote\", belonging to <appServerName>?"; Q4: "yes."; "nope apiAuth still needs to
// do that automatically."; and, on its shape: "if the bundle contains a branch only that can go into grants as branch, since
// the auth system recognizes that when only a branch is named, it applies to all it's verbs."). A server is a branch of the
// live tree that serves remote, the auto-verb every appServer has; files, a node branch, serves none. Its enableRemote holds one
// entry, the server's own path: all of it, today's verbs and later ones. The node starts on a fresh table; then a table holding
// desk's enableRemote with an entry per verb, as an earlier node made it, is started again.
let ownRoot = '', ownTree = null, ownFirst = null, ownAgain = null;
const DESK_VERBS = ['chat.add', 'item.get', 'remote', 'listener', 'subscribe', 'unsubscribe'];
const TESTICLE_VERBS = ['run', 'remote', 'listener', 'subscribe', 'unsubscribe'];
const ownBundles = async function (a) { return ((await call(a, 'bundle', { op: 'search', text: '' })).items || []).map(parsed).filter(Boolean); };
const enableRemoteOf = async function (a, server) { return (await ownBundles(a)).filter(function (x) { return x.label === 'enableRemote' && x.owner === server; }); };
const settle = async function () { for (let i = 0; i < 50; i++) await new Promise(function (r) { setImmediate(r); }); await new Promise(function (r) { setTimeout(r, 200); }); };
const vtree = function (verbs) { const o = {}; verbs.forEach(function (v) { o[v] = {}; }); return o; };
test.run('at start the node gives desk, a server, a bundle enableRemote owned by desk', 0.2, async function () {
  if (!createApiAuth) return false;
  ownRoot = ownTemp('spirit-apiAuth-own-');
  ownTree = { files: { read: {}, list: {} }, desk: vtree(DESK_VERBS), testicle: vtree(TESTICLE_VERBS) };
  ownFirst = createApiAuth({ rootDir: ownRoot, tree: function () { return Promise.resolve(ownTree); } });
  await settle();
  return (await enableRemoteOf(ownFirst, 'desk')).length === 1 || false;
}, test.limit.slow, { why: 'it boots the auth store on a scratch node.db' });
test.run('desk\'s enableRemote holds one entry, all of desk, its own path', 0.2, async function () {
  if (!ownFirst) return false;
  return JSON.stringify(await pathsOf(ownFirst, 'desk', 'enableRemote')) === JSON.stringify(['desk']) || false;
}, test.limit.quick);
test.run('testicle, another server, gets its own enableRemote, owned by testicle, one entry, all of testicle', 0.2, async function () {
  if (!ownFirst) return false;
  return ((await enableRemoteOf(ownFirst, 'testicle')).length === 1 && JSON.stringify(await pathsOf(ownFirst, 'testicle', 'enableRemote')) === JSON.stringify(['testicle'])) || false;
}, test.limit.quick);
test.run('files, a node branch that serves no remote, gets no bundle', 0.2, async function () {
  if (!ownFirst) return false;
  return !(await ownBundles(ownFirst)).some(function (x) { return x.owner === 'files'; }) || false;
}, test.limit.quick);
test.run('desk\'s enableRemote with an entry per verb, as an earlier node made it, is one entry, all of desk, after a restart', 0.2, async function () {
  if (!ownFirst) return false;
  const sdb = new DatabaseSync(path.join(ownRoot, 'spirit', 'state', 'node.db'));
  try {
    sdb.prepare('DELETE FROM entry WHERE owner = ? AND label = ?').run('desk', 'enableRemote');
    DESK_VERBS.forEach(function (v) { sdb.prepare('INSERT INTO entry (owner, label, path) VALUES (?, ?, ?)').run('desk', 'enableRemote', 'desk.' + v); });
  } finally { sdb.close(); }
  if ((await pathsOf(ownFirst, 'desk', 'enableRemote')).length !== DESK_VERBS.length) return false;
  ownAgain = createApiAuth({ rootDir: ownRoot, tree: function () { return Promise.resolve(ownTree); } });
  await settle();
  if ((await enableRemoteOf(ownAgain, 'desk')).length !== 1) return false;
  return JSON.stringify(await pathsOf(ownAgain, 'desk', 'enableRemote')) === JSON.stringify(['desk']) || false;
}, test.limit.slow, { why: 'it boots the auth store again on its node.db' });

// AN APP IS NAMED BY ITS DOTTED PATH (goal/G49.19), SO ITS OWN BUNDLE IS OWNED BY THAT PATH (goal/G49.39, box v12: "enableRemote
// (owner = the app's dotted path; today no app gets one)"): a served app, spirit.app.desk, gets its enableRemote owned by
// spirit.app.desk, holding its own path.
let dottedRoot = '';
test.run('an app served by its dotted path, spirit.app.desk, gets its own enableRemote, owned by spirit.app.desk', 0.2, async function () {
  if (!createApiAuth) return false;
  dottedRoot = ownTemp('spirit-apiAuth-dotted-');
  const dtree = { 'spirit.app.desk': vtree(DESK_VERBS) };
  const a = createApiAuth({ rootDir: dottedRoot, tree: function () { return Promise.resolve(dtree); } });
  await settle();
  return ((await enableRemoteOf(a, 'spirit.app.desk')).length === 1 && JSON.stringify(await pathsOf(a, 'spirit.app.desk', 'enableRemote')) === JSON.stringify(['spirit.app.desk'])) || false;
}, test.limit.slow, { why: 'it boots the auth store on a scratch node.db' });

test.after(function () {
  for (const d of [root, bootRoot, fsRoot, staleRoot, ownRoot, dottedRoot]) { try { if (d) fs.rmSync(d, { recursive: true, force: true }); } catch (er) { /* the scratch folder is the system's to clear */ } }
});
