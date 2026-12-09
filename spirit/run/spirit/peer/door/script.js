'use strict';
require('../../script.js');



function refusal(code, error) {
  return { status: 403, body: { ok: false, code: code, error: error } };
}

const path = require('path');
const fs = require('fs');
const RUN_ROOT = path.join(__dirname, '..', '..', '..');
const S = require('../../script.js');
const limits = S.requireScript('spirit/limits/script.js');
const listLimiter = S.requireScript('spirit/listLimiter/script.js');
const appServer = S.requireScript('spirit/server/app/script.js');
const SKIP = ['test', 'state', '.git'];
const VENDORED = S.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
let nodeBranches = null;
function verbNamesAt(scriptPath) { return S.verbNamesOf(scriptPath); }
function treeBranches() {
  if (nodeBranches) return nodeBranches;
  const has = function (q) { return fs.existsSync(path.join(RUN_ROOT, q)); };
  const found = [];
  (function walk(dir) {
    let entries = [];
    try { entries = fs.readdirSync(path.join(RUN_ROOT, dir), { withFileTypes: true }); } catch (e) { return; }
    entries.forEach(function (e) {
      if (!e.isDirectory() || SKIP.indexOf(e.name) !== -1) return;
      const q = dir + '/' + e.name;
      if (VENDORED.holds(q)) return;
      if (q === 'spirit/relay' && !S.IS_RELAY) return;
      if (q === 'spirit/app') { if (S.isBranchPath(q, has)) found.push(q); return; }
      if (S.isBranchPath(q, has)) found.push(q);
      walk(q);
    });
  }('spirit'));
  const out = {};
  out.spirit = Object.keys(S.verbs || {});
  found.forEach(function (dir) { out[S.dottedPath(dir)] = verbNamesAt(S.appParts(dir).script); });
  nodeBranches = out;
  return out;
}
function branchTable(servers) {
  const tree = treeBranches();
  const handles = servers && typeof servers.handles === 'function' ? servers.handles : null;
  const out = {};
  Object.keys(tree).forEach(function (b) {
    out[b] = handles ? tree[b].filter(function (v) { return handles(b + '.' + v); }) : tree[b].slice();
  });
  const apps = servers && typeof servers.apps === 'function' ? (servers.apps() || []) : [];
  const auto = apps.length ? appServer.AUTO_VERBS : [];
  apps.forEach(function (id) {
    const own = verbNamesAt(S.appParts(S.slashedPath(String(id))).script);
    out[String(id)] = own.concat(auto.filter(function (v) { return own.indexOf(v) === -1; }));
  });
  return out;
}
function splitCall(call, table) {
  const c = String(call || '');
  let best = '';
  Object.keys(table).forEach(function (b) { if (b.length > best.length && c.length > b.length + 1 && c.indexOf(b + '.') === 0) best = b; });
  if (!best) { const at = c.lastIndexOf('.'); best = at > 0 ? c.slice(0, at) : ''; }
  return { branch: best, verb: best ? c.slice(best.length + 1) : c };
}
function bounded(names) {
  const cap = limits.PLAINTEXT_MAX;
  const bucket = listLimiter.createProbabilityBucket(cap);
  names.slice().sort().forEach(function (n) { bucket.seatFor(1, n); });
  return bucket.serialize(null, cap).items;
}

function granted(paths, branch, verb) {
  if (branch === 'spirit.peer' || branch.indexOf('spirit.api.') === 0) return false;
  return paths.indexOf(branch) !== -1 || paths.indexOf(branch + '.' + verb) !== -1;
}
function reachable(table, paths, branch) {
  const verbs = Object.prototype.hasOwnProperty.call(table, branch) ? table[branch] : [];
  return verbs.filter(function (v) { return paths === null || granted(paths, branch, v); });
}
function asked(call, args, table, paths) {
  if (call === 'spirit.branch') {
    return { branches: bounded(Object.keys(table).filter(function (b) { return reachable(table, paths, b).length > 0; })) };
  }
  const which = String(args.which || '');
  const verbs = reachable(table, paths, String(args.branch || ''));
  return { verbs: bounded(which ? verbs.filter(function (v) { return v === which; }) : verbs) };
}
const ASKS = ['spirit.branch', 'spirit.verb'];

function envelopeOf(ask) {
  if (!ask || typeof ask !== 'object' || Array.isArray(ask)) return null;
  const keys = Object.keys(ask);
  if (keys.length !== 2 || typeof ask.call !== 'string' || !ask.call) return null;
  if (!ask.args || typeof ask.args !== 'object' || Array.isArray(ask.args)) return null;
  return ask;
}

function answer(servers, ask, caller) {
  const c = caller || { owner: true };
  const env = envelopeOf(ask);
  if (!env) return Promise.resolve({ status: 400, body: { ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' } });
  if (c.owner === true) {
    if (ASKS.indexOf(env.call) !== -1) return Promise.resolve({ status: 200, body: asked(env.call, env.args, branchTable(servers), null) });
    const own = { owner: true };
    if (typeof c.key === 'string' && c.key) own.key = c.key;
    if (typeof c.label === 'string' && c.label) own.label = c.label;
    if (c.loopback === true) own.loopback = true;
    return Promise.resolve(servers.ask(env, own));
  }
  const who = { key: c.key };
  try {
    if (c.auth && typeof c.auth.labelOf === 'function') {
      const label = c.auth.labelOf(c.key);
      if (typeof label === 'string' && label) who.label = label;
    }
  } catch (e) {  }
  let paths = null;
  try {
    paths = (c.auth && typeof c.auth.pathsOf === 'function') ? (c.auth.pathsOf(c.key) || []) : [];
  } catch (e) {
    return Promise.resolve(refusal('store-unavailable', 'the grants cannot be read: ' + e.message));
  }
  const table = branchTable(servers);
  if (ASKS.indexOf(env.call) !== -1) return Promise.resolve({ status: 200, body: asked(env.call, env.args, table, paths) });
  const split = splitCall(env.call, table);
  if (split.branch === 'spirit.peer') return Promise.resolve(refusal('not-granted', 'spirit.peer answers only its own node\'s faces and loopback clients'));
  if (!split.branch || !granted(paths, split.branch, split.verb)) return Promise.resolve(refusal('not-granted', env.call + ' is not granted to this key'));
  return Promise.resolve(servers.ask(env, who));
}



function createCallDoor(opts) {
  const o = opts || {};
  const say = o.log || function () {};

  function reply(message, answer, kind) {
    let made = o.encode('call', answer, { re: message.hash });
    if (!made || !made.text) {
      made = o.encode('call', { ok: false, code: 'answer-too-large', error: 'answer too large for a packet' }, { re: message.hash });
      if (!made || !made.text) return Promise.resolve();
    }
    const how = kind === 'background' ? { kind: 'background' } : undefined;
    return Promise.resolve().then(function () { return o.post(message.relay || '', message.fromKey, made.text, how); }).catch(function (e) {
      say('call door: the answer to ' + String(message.hash).slice(0, 8) + ' could not be sent: ' + e.message);
    });
  }

  return function (message) {
    if (!message || typeof message.text !== 'string') return;
    const info = message.envelope;
    if (!info || info.app !== 'call') return;
    if (info.re) return;
    if (!o.isKnown(message.fromKey)) return;
    return answer(o.servers, info.body, { key: message.fromKey, auth: o.auth }).then(function (r) {
      return reply(message, r ? r.body : null, r && r.kind);
    }, function (e) {
      say('call door: ' + e.message);
    });
  };
}

module.exports = { createCallDoor: createCallDoor, answer: answer, branchTable: branchTable };
