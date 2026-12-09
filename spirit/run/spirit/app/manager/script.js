'use strict';
require('../../script.js');


const fs = require('fs');
const path = require('path');
const limits = spirit.requireScript('spirit/limits/script.js');
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;

const ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ ok: true, items: [], more: false }), 'utf8');
function isManifest(p) { const parts = String(p).split('/'); return parts.length > 1 && parts[parts.length - 1] === 'manifest.json'; }

let VERBS = {};
function bindVerbs(tries) {
  Promise.resolve(spirit.requireScript('spirit/app/script.js')).then(function (b) {
    const held = (b && b.verbs) || {};
    VERBS = {};
    (Array.isArray(held) ? held : Object.keys(held)).forEach(function (n) { VERBS[String(n)] = true; });
  }, function () {
    if (tries < 60) { const t = setTimeout(function () { bindVerbs(tries + 1); }, 1000); if (t && typeof t.unref === 'function') t.unref(); }
  });
}
bindVerbs(0);

function tree() { return spirit.requireScript('spirit/fs/dataset/script.js'); }
function isAppPart(p) { return /(^|\/)((element|server|cgi|client)(\/script\.js)?|script\.js)$/.test(String(p)); }
function idOf(dir) { return spirit.dottedPath(dir); }
function baseOf(dir) { const d = String(dir); return d.slice(d.lastIndexOf('/') + 1); }

function createApp(opts) {
  const o = opts || {};
  function stateFile(dir) { return path.join(o.rootDir, ...spirit.statePath(dir).split('/'), 'node.json'); }
  function stateOf(dir) {
    try { const s = JSON.parse(fs.readFileSync(stateFile(dir), 'utf8')); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; }
  }

  function rowOf(dir) {
    const facts = spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir);
    if (!facts) return null;
    const i = { label: facts.label, icon: facts.icon, intrinsic: facts.intrinsic };
    const s = stateOf(dir);
    return { key: idOf(dir), label: String(s.label || i.label || baseOf(dir)), icon: String(s.icon || i.icon || ''), active: (i.intrinsic === true && facts.server !== true) || s.active === true, intrinsic: i.intrinsic === true,
      nodeMount: facts.server === true,
      nodeRemote: facts.remote !== false,
      cgi: facts.cgi === true,
      shellMount: facts.face === true && facts.runArguments !== true,
      branch: ((tree().file(dir) || {}).branch) === true };
  }
  function dirs() {
    const files = tree().files();
    return Object.keys(files).filter(function (p) {
      if (files[p].kind !== 'folder' || files[p].app !== true) return false;
      return !(p.indexOf('spirit/app/') === 0 && p.split('/').length === 3 && VERBS[baseOf(p)]);
    }).sort();
  }
  function dirOf(key) { const k = String(key || ''); return dirs().filter(function (d) { return idOf(d) === k; })[0] || ''; }

  function search(body) {
    const q = String((body && body.q) || '').trim();
    const bucket = createProbabilityBucket(Infinity);
    dirs().forEach(function (dir) {
      const row = rowOf(dir);
      if (!row) return;
      const p = q ? probabilityStringObjectMatch(q, row) : 0;
      bucket.seatFor(p, { key: row.key, label: JSON.stringify(row) });
    });
    const r = bucket.serialize(null, ROOM);
    return { ok: true, status: 200, items: r.items, more: !!r.more };
  }

  function table() {
    const all = {};
    dirs().forEach(function (dir) { const row = rowOf(dir); if (row) all[row.key] = row; });
    return all;
  }
  let publish = function () {};
  function write(body, change) {
    const key = String((body && body.key) || '');
    const dir = dirOf(key);
    if (!dir || !rowOf(dir)) return { ok: false, status: 404, code: 'not-found', error: 'no app ' + key };
    const state = Object.assign(stateOf(dir), change);
    const own = spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir) || {};
    if (state.label === '') state.label = String(own.label || baseOf(dir));
    if (state.icon === '') state.icon = String(own.icon || '');
    if (state.icon === '') delete state.icon;
    fs.mkdirSync(path.dirname(stateFile(dir)), { recursive: true });
    fs.writeFileSync(stateFile(dir), JSON.stringify(state, null, 2) + '\n');
    publish();
    if (o.jobs && typeof o.jobs.followApp === 'function') o.jobs.followApp(o.rootDir, dir);
    return { ok: true, status: 200 };
  }
  function active(body) {
    const on = !!(body && body.active === true);
    const key = String((body && body.key) || '');
    const dir = dirOf(key);
    const facts = dir ? spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir) : null;
    if (facts && facts.intrinsic === true && facts.server !== true) {
      return { ok: false, status: 409, code: 'app-intrinsic', error: 'app ' + key + ' is intrinsic: it is always active' };
    }
    const row = on && dir ? rowOf(dir) : null;
    return write(body, row ? { active: true, label: row.label, icon: row.icon } : { active: on });
  }
  function label(body) { return write(body, { label: String((body && body.label) || '') }); }
  function icon(body) { return write(body, { icon: String((body && body.icon) || '') }); }
  if (o.jobs) {
    publish = function () { o.jobs.ownNews('spirit.app', 'apps', { apps: table() }); };
    publish();
    o.jobs.events.on('job-updated', function (j) {
      const command = j && j.id === 'spirit.fs' && j.data ? j.data.command : null;
      if (!command || !command.path) return;
      const p = String(command.path).replace(/\\/g, '/');
      if (!isManifest(p) && !isAppPart(p) && !(tree().file(p) || {}).app) return;
      try { publish(); } catch (e) {  }
    });
  }

  return { search: search, active: active, label: label, icon: icon };
}

module.exports = { createApp: createApp };
