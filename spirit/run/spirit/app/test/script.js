'use strict';

// spirit/run/spirit/app/test/script.js
// The tests of spirit/app/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule "every
// production script has its own test" (goal/G47.1, box v72).
// The app branch on the spirit object (goal/G43.2): the node's apps, four verbs, and the page's functions that implement them
// (goal/G43.7). Required as the node reads it; every verb is checked by spirit.js's own check (spirit.checkArgs), the one the
// spirit object runs before a call leaves. The node's mount of the branch (server.js) is read as text only.
// One test.run per test (goal/G47.2).

const S = require('../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
require(path.join(RUN, 'spirit', 'script.js'));
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

// What the world test loads, read by the tests after it.
const W = { api: null, verbs: {}, names: [], functions: {} };
const call = function (verb, args) { return spirit.checkArgs('app.' + verb, W.verbs[verb], args); };
const passes = function (verb, args) { return !!W.verbs[verb] && call(verb, args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return ''; const r = call(verb, args); return r ? r.code : ''; };

// THE FILE LISTS ITS VERBS BY NAME, THE LOADER READS THEIR <verb>.json (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS
// REQUEST AND REPLY VALIDATION"): the file required fresh, what it says copied as read (the loader puts the table in the list's
// place on that export); the table every caller checks by, from spirit.requireScript, as the node and a page get it.
test.run('the app branch\'s api.js loads', 0.2, async function () {
  try { delete require.cache[require.resolve(FILE)]; W.api = require(FILE); } catch (e) { return false; }
  W.names = Array.isArray(W.api.verbs) ? W.api.verbs.slice() : [];
  W.keys = Object.keys(W.api);
  W.functions = Object.assign({}, W.api.functions || {});
  let b = null;
  try { b = await S.requireScript('spirit/app/script.js'); } catch (e) { return false; }
  W.verbs = (b && b.verbs) || {};
  if (W.names.join() !== Object.keys(W.verbs).join()) return false;
  return true;
}, test.limit.quick);

// ── its shape ──
// "It names no branch of its own: the node maps it (goal/G32.3)".
test.run('it exports its verbs and their functions, and nothing else: it names no branch of its own', 0.2, function () {
  if (!W.api) return false;
  return W.keys.slice().sort().join() === 'functions,verbs' || false;
}, test.limit.quick);
test.run('every argument rule is one of spirit.js\'s standard rules, a trailing question mark making it optional', 0.2, function () {
  if (!W.api) return false;
  if (!W.names.length) return false;
  const bad = [];
  W.names.forEach(function (v) {
    if (!isPlain(W.verbs[v])) { bad.push(v); return; }
    Object.keys(W.verbs[v]).forEach(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      // A rule may also name a type by its path (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*").
      if ((spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule))) bad.push(v);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('its verbs are search, active, label and icon', 0.2, function () {
  if (!W.api) return false;
  return W.names.slice().sort().join() === 'active,icon,label,search' || false;
}, test.limit.quick);
// "A verb added to the branch is added here, in the same commit": the node mounts what this file lists, and no more. What it
// mounts is read as the one server boots its branches (common.loadBranches, spirit/server/script.js), not from a file: the old
// The old node server script went when the node and the relay became one server (goal/G49.25, G49.37).
test.run('each verb is one the node mounts for the app branch, spirit.app, with the same arguments', 0.2, async function () {
  if (!W.api) return false;
  const common = spirit.requireScript('spirit/server/script.js');
  const watcher = common.loadFs(RUN, null);
  const node = new Proxy({ rootDir: RUN }, { get: function (o, k) { return typeof k !== 'string' || k === 'then' ? undefined : (k in o ? o[k] : function () { return null; }); } });
  // The check is handed this script as the loader binds it (goal/G49.15: "the node must use this same script as require to
  // validate incoming requests"), and the node work declares no arguments of its own, or this script's.
  const checked = {};
  try {
    await common.loadBranches({ rootDir: RUN, node: node, check: function (name, branch, verbs) { checked[name] = { branch: branch, verbs: verbs }; return verbs; }, mount: function () {} });
  } catch (e) { return false; } finally { if (watcher && typeof watcher._stop === 'function') watcher._stop(); }
  const c = checked['spirit.app'];
  if (!c || !c.branch || !isPlain(c.branch.verbs) || !isPlain(c.verbs)) return false;
  const sameKeys = JSON.stringify(Object.keys(c.verbs).sort()) === JSON.stringify(W.names.slice().sort());
  const wrong = W.names.filter(function (v) {
    if (JSON.stringify(c.branch.verbs[v]) !== JSON.stringify(W.verbs[v])) return true;
    const own = c.verbs[v] && c.verbs[v].request;
    return own !== undefined && JSON.stringify(Object.keys(own).sort()) !== JSON.stringify(Object.keys(W.verbs[v]).sort());
  });
  return W.names.length > 0 && sameKeys && wrong.length === 0 ? true : false;
}, test.limit.slow, { why: 'it boots the branches of the tree as the one server does' });

// ── each verb's arguments ──
// Andy, box: "it's minimum, no filters, just a search string."
test.run('search takes an optional search string and nothing else, so no filters', 0.2, function () {
  if (!W.api) return false;
  return (passes('search', {}) && passes('search', { q: 'desk' }) && refusedAs('search', { q: 1 }) === 'bad-request'
    && refusedAs('search', { q: '', active: true }) === 'no-such-argument') || false;
}, test.limit.quick);
// goal/G43.9, Andy's yes on Q1: "spirit.app gains a verb: "active"."
test.run('active takes the app\'s key and active, a true or false, both required', 0.2, function () {
  if (!W.api) return false;
  return (passes('active', { key: 'spirit.app.desk', active: false }) && refusedAs('active', { key: 'spirit.app.desk' }) === 'bad-request'
    && refusedAs('active', { active: true }) === 'bad-request' && refusedAs('active', { key: 'spirit.app.desk', active: 'yes' }) === 'bad-request')
    || false;
}, test.limit.quick);
// Q4, Andy: "yes.": the node's choices, over what <name>.json says.
test.run('label takes the app\'s key and its label, both texts, both required', 0.2, function () {
  if (!W.api) return false;
  return (passes('label', { key: 'spirit.app.desk', label: 'Desk' }) && refusedAs('label', { key: 'spirit.app.desk' }) === 'bad-request' && refusedAs('label', { key: 'spirit.app.desk', label: 1 }) === 'bad-request')
    || false;
}, test.limit.quick);
test.run('icon takes the app\'s key and its icon, both texts, both required', 0.2, function () {
  if (!W.api) return false;
  return (passes('icon', { key: 'spirit.app.desk', icon: '🗂' }) && refusedAs('icon', { icon: '🗂' }) === 'bad-request' && refusedAs('icon', { key: 'spirit.app.desk', icon: 1 }) === 'bad-request')
    || false;
}, test.limit.quick);

// ── the page's functions are not the verbs (goal/G43.7) ──
// Andy: "spirit.app.searchApp() which IMPLEMENTS the verb search, but isn't the verb itself."
test.run('each verb is implemented by its own function: searchApp, activeApp, labelApp, iconApp', 0.2, function () {
  if (!W.api) return false;
  return JSON.stringify(W.functions) === JSON.stringify({ search: 'searchApp', active: 'activeApp', label: 'labelApp', icon: 'iconApp' }) || false;
}, test.limit.quick);
test.run('no function is named as its verb, and every verb has one: spirit.app holds no word of its own', 0.2, function () {
  if (!W.api) return false;
  if (!W.names.length) return false;
  const bad = W.names.filter(function (v) { return typeof W.functions[v] !== 'string' || !W.functions[v] || W.functions[v] === v || W.names.indexOf(W.functions[v]) !== -1; })
    .concat(Object.keys(W.functions).filter(function (v) { return W.names.indexOf(v) === -1; }));
  return bad.length === 0 || false;
}, test.limit.quick);
