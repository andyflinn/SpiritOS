'use strict';
// spirit/run/spirit/provider/server/script.js
// THE spirit.provider BRANCH'S NODE WORK (goal/G49.47, box v18; as every branch's, goal/G49.25): the node's scan mounts these
// answers under spirit.provider, each call checked against spirit/provider/script.js first. A relay keeps no providers.
//
//   verbs(node) -> { <verb>: { handler } }
//
// WHAT THE TWO TABLE BRANCHES SHARE stands here too, spirit/provider/offer/server/script.js takes it:
//   table(node, job)   { newId(), told(row, gone), search(rows, text) }: a new row's id, a changed row on the branch's job, and
//                      the answer of a search.
//
// A SECRET NEVER LEAVES (the box, point 10): no answer and no row on the stream carries one; secretsSet names those that are set.
require('../../script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const { generateIdentity } = spirit.requireScript('spirit/relayAuth/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const spiritErrors = spirit.requireScript('spirit/error/script.js');
const childProcess = require('child_process');
const path = require('path');

const JOB = 'spirit.provider';
const SEARCH_ROOM = limits.ANSWER_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

function table(node, job) {
  if (node.jobs) node.jobs.ownJob(job);
  return {
    // A PLAIN NEW ID (the box, FIELD NAMES): the public key of a new identity, its private half kept nowhere.
    newId: function () { return generateIdentity('').publicKey; },
    // EVERY FIELD, EVERY TIME: a job's update merges into what the job holds (jobs.updateJob).
    told: function (row, gone) {
      if (!node.jobs) return;
      try { node.jobs.ownNews(job, 'row', { row: row, gone: gone === true }); } catch (e) { /* the next change publishes again */ }
    },
    // The rows ranked by the words over the whole row as its get serves it (goal/G41.28); no words is every row, as given.
    search: function (rows, text) {
      const words = String(text || '').trim();
      const bucket = createProbabilityBucket(Infinity);
      rows.forEach(function (row, i) {
        const score = words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1;
        if (!(score > 0)) return;
        bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (2 + i) : 1 / (2 + i), { key: row.id, label: JSON.stringify(row) });
      });
      const r = bucket.serialize(null, SEARCH_ROOM);
      return { items: r.items, more: !!r.more };
    },
  };
}

function parsed(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; } }
function sameUrl(u) { return String(u || '').replace(/\/+$/, ''); }
// A row as it may leave: no secret, the names that are set in their place.
function shown(r) {
  return {
    id: r.id, icon: r.icon, label: r.label, url: r.url, plugin: r.plugin,
    secretsSet: Object.keys(parsed(r.secrets) || {}).sort(),
    unusable: !!r.unusable, refuseMultipleRequests: !!r.refuseMultipleRequests,
  };
}
// The secrets after a change: only the names given change, an empty value takes its name away; null when a name is no word or a
// value no string.
function secretsAfter(held, change) {
  if (Object.keys(change).some(function (k) { return !/^[A-Za-z][A-Za-z0-9_-]*$/.test(k) || typeof change[k] !== 'string'; })) return null;
  const out = Object.assign({}, held);
  Object.keys(change).forEach(function (k) { if (change[k] === '') delete out[k]; else out[k] = change[k]; });
  return JSON.stringify(out);
}
const BAD_SECRETS = { refusal: 'bad-request', why: 'secrets is an object of names, each a word, and their values' };

// THE APIS WITH A PROVIDER (the box, point 15: "an api with no provider is an inactive branch"), worked out from the pairing table
// and held until a pairing changes (changed(), the offer branch's server calls it): no list asks the table again.
const active = { root: '', apis: null };
function changed() { active.apis = null; }
// Whether a call, spirit.api.<name>.<verb>, is of an api that has a default pairing.
function listed(call) {
  const api = spirit.slashedPath(String(call).split('.').slice(0, 3).join('.'));
  if (!active.root) return false;
  if (!active.apis) active.apis = new Set(nodeStore.open(active.root).offers.all().filter(function (r) { return r['default']; }).map(function (r) { return r.api; }));
  return active.apis.has(api);
}

// THE PROXY, ONE PER NODE (the box, point 11): forked at the first api branch mounted, started again if it dies; the calls it held
// then are refused. relay(api, verb, args, res) sends a call to it and writes its answer into res as it comes.
const PROXY_AGAIN_MS = 1000;
const PROXY_JOB = 'spirit.provider.proxy';
const held = { child: null, node: null, calls: new Map(), next: 0, tables: null };
function refusedInto(res, code, why) {
  const e = spiritErrors.byCode(code);
  res.writeHead((e && e.status) || 502, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, code: code, error: e ? e.text : code, extra: { why: String(why || '') } }));
}
function rowsChanged(offerId, providerId) {
  const store = nodeStore.open(held.node.rootDir);
  const o = offerId && store.offers.get(offerId);
  const p = providerId && store.providers.get(providerId);
  if (o) held.tables.offer.told(held.shownOffer(o));
  if (p) held.tables.provider.told(shown(p));
}
function heard(m) {
  if (m.memory !== undefined) {
    if (held.node.jobs) try { held.node.jobs.ownNews(PROXY_JOB, 'memory', { memory: m.memory }); } catch (e) { /* the next report */ }
    return;
  }
  const res = held.calls.get(m.id);
  if (m.piece !== undefined) {
    if (!res) return;
    if (!res.headersSent) res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.write(m.piece);
    return;
  }
  held.calls.delete(m.id);
  if (m.offer || m.provider) rowsChanged(m.offer, m.provider);
  if (!res) return;
  if (m.refused) refusedInto(res, m.refused.code, m.refused.why);
  else res.end();
}
function startProxy() {
  const child = childProcess.fork(path.join(held.node.rootDir, spirit.appParts('spirit/provider/proxy').script), [held.node.rootDir], { cwd: held.node.rootDir, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  held.child = child;
  child.on('message', heard);
  const gone = function () {
    if (held.child !== child) return;
    held.child = null;
    held.calls.forEach(function (res) { if (res.headersSent) res.destroy(); else refusedInto(res, 'proxy-down', 'the proxy ended'); });
    held.calls.clear();
    const again = setTimeout(function () { if (!held.child) startProxy(); }, PROXY_AGAIN_MS);
    if (again.unref) again.unref();
  };
  child.on('exit', gone);
  child.on('error', gone);
}
function startOnce(node, offerTables) {
  if (!held.node) {
    held.node = node;
    held.tables = { provider: table(node, JOB), offer: table(node, offerTables.job) };
    held.shownOffer = offerTables.shown;
    if (node.jobs) node.jobs.ownJob(PROXY_JOB);
  }
  if (!held.child) startProxy();
}
function relay(api, verb, args, res) {
  if (!held.child || !held.child.connected) { refusedInto(res, 'proxy-down', 'the proxy is not running'); return; }
  const id = ++held.next;
  held.calls.set(id, res);
  held.child.send({ id: id, api: api, verb: verb, args: args });
}

function verbs(node) {
  active.root = node.rootDir;
  changed();
  const t = table(node, JOB);
  const rows = function () { return nodeStore.open(node.rootDir).providers; };
  const none = function (id) { return { refusal: 'no-such-provider', why: 'no provider ' + id }; };
  return {
    'search': { handler: node.authVerb(function (a) { return t.search(rows().all().map(shown), a.text); }) },
    'get': { handler: node.authVerb(function (a) { const r = rows().get(a.id); return r ? shown(r) : none(a.id); }) },
    'add': {
      handler: node.authVerb(function (a) {
        const secrets = a.secrets === undefined ? '{}' : secretsAfter({}, a.secrets);
        if (secrets === null) return BAD_SECRETS;
        const made = rows().add({
          id: t.newId(), icon: a.icon, label: a.label, url: a.url, plugin: a.plugin || '', secrets: secrets,
          unusable: 0, refuseMultipleRequests: a.refuseMultipleRequests ? 1 : 0,
        });
        t.told(shown(made));
        return { id: made.id };
      }),
    },
    'set': {
      handler: node.authVerb(function (a) {
        const was = rows().get(a.id);
        if (!was) return none(a.id);
        // A KEY NEVER FOLLOWS A CHANGED URL (goal/G41.30; Andy, Q3: "yes."): a secret was given for one server.
        const moved = a.url !== undefined && sameUrl(a.url) !== sameUrl(was.url);
        const held = moved ? {} : parsed(was.secrets) || {};
        const secrets = a.secrets === undefined ? (moved ? '{}' : undefined) : secretsAfter(held, a.secrets);
        if (secrets === null) return BAD_SECRETS;
        const refuses = a.refuseMultipleRequests === undefined ? undefined : a.refuseMultipleRequests ? 1 : 0;
        t.told(shown(rows().set(a.id, { icon: a.icon, label: a.label, url: a.url, plugin: a.plugin, secrets: secrets, refuseMultipleRequests: refuses })));
        return { id: a.id };
      }),
    },
    'delete': {
      handler: node.authVerb(function (a) {
        const was = rows().get(a.id);
        if (!was) return none(a.id);
        // The box, point 9: deleting a provider row that pairing rows name is refused.
        if (nodeStore.open(node.rootDir).offers.all().some(function (o) { return o.provider === a.id; })) return { refusal: 'provider-in-use', why: 'a pairing row names this provider' };
        rows().del(a.id);
        t.told(shown(was), true);
        return { id: a.id };
      }),
    },
  };
}

// What it hands out: an object holding its functions (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { verbs: verbs, table: table, listed: listed, changed: changed, startOnce: startOnce, relay: relay };
