'use strict';
require('../../../script.js');

const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const contacts = spirit.requireScript('spirit/contact/script.js');
const stateAt = process.argv.indexOf('--state');
const STATE_HOME = stateAt === -1 ? '' : path.dirname(path.resolve(String(process.argv[stateAt + 1] || '')));
const SEARCH_MS = 5000;

function rowOf(person) {
  try { return typeof person.label === 'string' ? JSON.parse(person.label) : null; } catch (e) { return null; }
}
function away(person) {
  const row = rowOf(person);
  return !!row && typeof row === 'object' && 'present' in row && row.present !== true;
}
function nameOf(person) {
  const named = rowOf(person);
  return String((named && (named.myLabel || named.name || named.publicLabel)) || person.name || '');
}
function serves(target, key) {
  const apiPath = appServer.appApiPath(target);
  return spirit.callOutcome(Promise.resolve(spirit.requireScript(apiPath, key, { patienceMs: SEARCH_MS, kind: 'background' })).then(function (branch) {
    return branch.remote({});
  })).then(function (r) { return !!r && (r.status === 200 || String((r.body && r.body.code) || '') === 'owner-only'); }, function () { return false; });
}
function search(target) {
  const me = String((spirit.nodeFacts && spirit.nodeFacts.key) || '');
  const found = [];
  const asked = Promise.resolve(contacts).then(function (c) { return c.search({ q: '', keep: true }); }).then(function (got) {
    const people = ((got && got.items) || []).filter(function (p) { return p && p.key && p.key !== me && !away(p); });
    return Promise.all(people.map(function (p, at) {
      return serves(target, String(p.key)).then(function (yes) { if (yes) found.push({ at: at, key: String(p.key), label: nameOf(p) }); });
    }));
  });
  const late = new Promise(function (resolve) { setTimeout(resolve, SEARCH_MS); });
  return Promise.race([asked, late]).then(function () {
    return found.sort(function (a, b) { return a.at - b.at; }).map(function (f) { return { key: f.key, label: f.label }; });
  });
}
function keep(target, known) {
  const file = path.join(STATE_HOME, path.relative(spirit.statePath('spirit/job/peerbranchsearch'), spirit.statePath(spirit.slashedPath(target))), 'remote.json');
  let held = null;
  try { held = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { held = null; }
  const current = held && typeof held.current === 'string' ? held.current : '';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.' + process.pid + '.tmp', JSON.stringify({ current: current, known: known }));
  fs.renameSync(file + '.' + process.pid + '.tmp', file);
  const changed = JSON.stringify((held && held.known) || []) !== JSON.stringify(known);
  return { current: current, changed: changed };
}
function work(target) {
  return search(target).then(function (known) {
    const kept = keep(target, known);
    if (!kept.changed) return null;
    const facts = spirit.nodeFacts || {};
    const me = String(facts.key || '');
    const items = [{ key: me, label: String(facts.name || '') }].concat(known);
    return appServer.publishTo(target, { remote: { current: kept.current || me, items: items, more: false } });
  }).then(null, function (e) { console.log('peerbranchsearch: ' + ((e && e.message) || e)); })
    .then(function () { appServer.leave(0); });
}

appServer.serve(module.exports = {
  run: { handler: function (args, caller) {
    if (!caller || caller.owner !== true) throw Object.assign(new Error('owner-only'), { refusal: 'owner-only', extra: { why: 'the search is the owner\'s alone' } });
    setImmediate(function () { work(String(args.targetBranch)); });
    return { started: true };
  } },
});
