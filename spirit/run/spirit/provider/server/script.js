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
    unusable: !!r.unusable, spent: Number(r.spent) || 0, spentSince: r.spentSince,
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

function verbs(node) {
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
          unusable: 0, spent: 0, spentSince: new Date().toISOString(),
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
        t.told(shown(rows().set(a.id, { icon: a.icon, label: a.label, url: a.url, plugin: a.plugin, secrets: secrets })));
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
module.exports = { verbs: verbs, table: table };
