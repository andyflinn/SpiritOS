'use strict';

// spirit/run/spirit/provider/test/script.js
// The tests of the provider table branch, spirit.provider, and of no other module (spec: ./script.md; goal/G49.47). Each one
// asks a scratch node at its one door, so nothing here judges how the branch is built inside. The names are the item's box's,
// "FIELD AND ARGUMENT NAMES".

const LOADER = require('../../script.js');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const SECRET = 'sk-provider-red-0123456789abcdef';
const SECOND = 'second-secret-9876543210';
const URL_ONE = 'http://127.0.0.1:8888/v1';
const W = { node: null, id: '', twin: '' };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });

const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function ask(verb, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null, text: '' };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.provider.' + verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text), text: text };
  } catch (e) { return { status: 0, body: null, text: '' }; }
}
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
// A refusal the table gives for what it was asked, never a branch or verb that is not there.
const refused = function (r) { return !!r.body && r.status >= 400 && r.status < 500 && !/^no-such-(verb|branch)$/.test(String(r.body.code || '')); };
const row = async function (id) { const r = await ask('get', { id: id }); return ok(r) ? { row: r.body, text: r.text } : null; };
const full = function (more) { return Object.assign({ icon: '🦙', label: 'local', url: URL_ONE }, more || {}); };
const namesOf = function (x) { return Array.isArray(x) ? x.slice().sort().join(',') : ''; };

test.run('a scratch node comes up', 0.2, async function () {
  W.node = await scratchNode();
  return (!!W.node && W.node.up === true) || false;
}, test.limit.slow, { why: 'a node is started' });

// ── add AND get ──
test.run('add with an icon, a label and a url answers the new row\'s id', 0.2, async function () {
  const r = await ask('add', full({ secrets: { key: SECRET } }));
  W.id = ok(r) && typeof r.body.id === 'string' ? r.body.id : '';
  return W.id !== '' || false;
}, test.limit.quick);
test.run('the row stands in node.db, in a table named provider', 0.2, function () {
  if (!W.id) return false;
  let n = 0;
  try {
    const db = new DatabaseSync(path.join(W.node.run, 'spirit', 'state', 'node.db'), { readOnly: true, timeout: 5000 });
    n = db.prepare('SELECT COUNT(*) AS n FROM "provider" WHERE id = ?').get(W.id).n;
    db.close();
  } catch (e) { n = 0; }
  return n === 1 || false;
}, test.limit.quick);
test.run('get answers the row\'s icon, label and url', 0.2, async function () {
  const g = await row(W.id);
  return (!!W.id && !!g && g.row.icon === '🦙' && g.row.label === 'local' && g.row.url === URL_ONE) || false;
}, test.limit.quick);
test.run('get answers which secrets are set, by name, in secretsSet', 0.2, async function () {
  const g = await row(W.id);
  return (!!g && namesOf(g.row.secretsSet) === 'key') || false;
}, test.limit.quick);
test.run('a secret never comes out of get', 0.2, async function () {
  const g = await row(W.id);
  return (!!g && g.text.indexOf(SECRET) === -1 && !('secrets' in g.row)) || false;
}, test.limit.quick);
test.run('a row holds no spent and no spentSince', 0.2, async function () {
  const g = await row(W.id);
  return (!!g && !('spent' in g.row) && !('spentSince' in g.row)) || false;
}, test.limit.quick);
test.run('a second row may have the same url', 0.2, async function () {
  const r = await ask('add', full({ label: 'twin' }));
  W.twin = ok(r) && typeof r.body.id === 'string' ? r.body.id : '';
  return (W.twin !== '' && W.twin !== W.id) || false;
}, test.limit.quick);
test.run('a row with no secret is taken, and its secretsSet names none', 0.2, async function () {
  const g = await row(W.twin);
  return (!!W.twin && !!g && Array.isArray(g.row.secretsSet) && g.row.secretsSet.length === 0) || false;
}, test.limit.quick);

// ── WHAT add REQUIRES, AND WHAT NO CALLER WRITES ──
test.run('add without an icon is refused', 0.2, async function () {
  const a = full({ label: 'missingicon' });
  delete a.icon;
  return refused(await ask('add', a)) || false;
}, test.limit.quick);
test.run('add without a label is refused', 0.2, async function () {
  const a = full({ label: 'missinglabel' });
  delete a.label;
  return refused(await ask('add', a)) || false;
}, test.limit.quick);
test.run('add without a url is refused', 0.2, async function () {
  const a = full({ label: 'missingurl' });
  delete a.url;
  return refused(await ask('add', a)) || false;
}, test.limit.quick);
test.run('add naming unusable is refused: the node writes it', 0.2, async function () {
  return refused(await ask('add', full({ unusable: true }))) || false;
}, test.limit.quick);
test.run('set naming unusable is refused: the node writes it', 0.2, async function () {
  return (!!W.id && refused(await ask('set', { id: W.id, unusable: true }))) || false;
}, test.limit.quick);

// ── set ──
test.run('set answers the row\'s id, and changes the fields it names', 0.2, async function () {
  const r = await ask('set', { id: W.id, label: 'renamed' });
  const g = await row(W.id);
  return (!!W.id && ok(r) && r.body.id === W.id && !!g && g.row.label === 'renamed' && g.row.url === URL_ONE) || false;
}, test.limit.quick);
test.run('a set that names no secret keeps the secrets set', 0.2, async function () {
  const r = await ask('set', { id: W.id, label: 'renamed again' });
  const g = await row(W.id);
  return (ok(r) && !!g && namesOf(g.row.secretsSet) === 'key') || false;
}, test.limit.quick);
test.run('a set naming one secret keeps the others', 0.2, async function () {
  const r = await ask('set', { id: W.id, secrets: { other: SECOND } });
  const g = await row(W.id);
  return (ok(r) && !!g && namesOf(g.row.secretsSet) === 'key,other' && g.text.indexOf(SECOND) === -1 && g.text.indexOf(SECRET) === -1) || false;
}, test.limit.quick);

// ── refuseMultipleRequests (goal/G49.49, box point 13: "yes or no, no by default") ──
const found = async function (id) { const s = await ask('search', { text: '' }); if (!ok(s)) return null; const hit = s.body.items.filter(function (i) { return i.key === id; })[0]; return hit ? parsed(hit.label) : null; };
test.run('a row added without refuseMultipleRequests answers it no, in get and in search', 0.2, async function () {
  const g = await row(W.id);
  const s = await found(W.id);
  return (!!g && g.row.refuseMultipleRequests === false && !!s && s.refuseMultipleRequests === false) || false;
}, test.limit.quick);
test.run('add takes refuseMultipleRequests yes, and get and search answer it', 0.2, async function () {
  const r = await ask('add', full({ label: 'single', refuseMultipleRequests: true }));
  if (!ok(r)) return false;
  const g = await row(r.body.id);
  const s = await found(r.body.id);
  await ask('delete', { id: r.body.id });
  return (!!g && g.row.refuseMultipleRequests === true && !!s && s.refuseMultipleRequests === true) || false;
}, test.limit.quick);
test.run('set changes refuseMultipleRequests both ways, and a set not naming it keeps it', 0.2, async function () {
  if (!W.id) return false;
  await ask('set', { id: W.id, refuseMultipleRequests: true });
  await ask('set', { id: W.id, label: 'renamed again' });
  const on = await row(W.id);
  await ask('set', { id: W.id, refuseMultipleRequests: false });
  const off = await row(W.id);
  return (!!on && on.row.refuseMultipleRequests === true && !!off && off.row.refuseMultipleRequests === false) || false;
}, test.limit.quick);

// ── search ──
test.run('search answers items and more, and finds a row by text of its label', 0.2, async function () {
  const r = await ask('search', { text: 'renamed' });
  return (ok(r) && Array.isArray(r.body.items) && typeof r.body.more === 'boolean' && r.body.items.length === 1 && r.text.indexOf(W.id) !== -1) || false;
}, test.limit.quick);
test.run('a secret never comes out of search', 0.2, async function () {
  const r = await ask('search', { text: '' });
  return (ok(r) && r.text.indexOf(W.id) !== -1 && r.text.indexOf(SECRET) === -1 && r.text.indexOf(SECOND) === -1) || false;
}, test.limit.quick);

// ── delete ──
test.run('delete answers the id, and the row is gone', 0.2, async function () {
  const r = await ask('delete', { id: W.twin });
  const s = await ask('search', { text: '' });
  return (!!W.twin && ok(r) && r.body.id === W.twin && ok(s) && s.text.indexOf(W.twin) === -1 && s.text.indexOf(W.id) !== -1) || false;
}, test.limit.quick);

// ── ACROSS A RESTART ──
test.run('a row and its secrets are there after the node restarts', 0.2, async function () {
  if (!W.id) return false;
  await W.node.restart();
  const g = await row(W.id);
  return (!!g && namesOf(g.row.secretsSet) === 'key,other') || false;
}, test.limit.slow, { why: 'a node is started' });
