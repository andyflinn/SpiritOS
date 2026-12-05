'use strict';
// spirit/run/spirit/provider/offer/server/script.js
// THE spirit.provider.offer BRANCH'S NODE WORK (goal/G49.47, box v18): the pairing rows of node.db's offer table, each call checked
// against spirit/provider/offer/script.js first. A relay keeps none.
//
//   verbs(node) -> { <verb>: { handler } }
//
// ONE DEFAULT PER API (the box, point 8; the database holds it with an index): an api's first row is its default; default true
// moves it; the default row is neither unmarked nor deleted, nor moved to another api, while that would leave its api's other rows
// without one.
require('../../../script.js');
const fs = require('fs');
const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const provider = spirit.requireScript('spirit/provider/server/script.js');

const JOB = 'spirit.provider.offer';

function parsed(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; } }
function shown(r) {
  return {
    id: r.id, api: r.api, provider: r.provider, icon: r.icon, label: r.label, default: !!r['default'], settings: parsed(r.settings) || {},
    spent: Number(r.spent) || 0, spentSince: r.spentSince,
  };
}
const NEEDED = { refusal: 'default-needed', why: 'an api with rows keeps one default: mark another row first' };

function verbs(node) {
  const own = provider.table(node, JOB);
  // Every change of a pairing may change which apis are listed.
  const t = Object.assign({}, own, { told: function (row, gone) { provider.changed(); own.told(row, gone); } });
  const store = function () { return nodeStore.open(node.rootDir); };
  const rows = function () { return store().offers; };
  const none = function (id) { return { refusal: 'no-such-offer', why: 'no pairing ' + id }; };
  const others = function (api, id) { return rows().all().filter(function (r) { return r.api === api && r.id !== id; }); };
  // THE TREE IS THE LIST OF APIS (the box, point 8): an api is a folder spirit/api/<name>, holding its settings.json, the types of
  // a pairing's settings (the box: "each checked by a type the api folder declares"). null when it is no api.
  function settingsOf(api) {
    if (!/^spirit\/api\/[A-Za-z0-9_-]+$/.test(api)) return null;
    try { return JSON.parse(fs.readFileSync(path.join(node.rootDir, api, 'settings.json'), 'utf8')); } catch (e) { return null; }
  }
  // Why a change is refused, null when it is not; api and settings are the row's as it would stand. A provider that is not there is
  // a fault of the request, as a wrong setting is.
  function why(a, api, settings) {
    const types = settingsOf(api);
    if (!types) return { refusal: 'no-such-branch', why: 'no api ' + api };
    if (a.provider !== undefined && !store().providers.get(a.provider)) return { refusal: 'bad-request', why: 'no provider ' + a.provider };
    const bad = spirit.checkArgs('settings', types, settings);
    return bad ? { refusal: 'bad-request', why: bad.message } : null;
  }
  // The api's default row loses the mark, told, before another takes it.
  function unmark(api, keep) {
    others(api, keep).forEach(function (r) { if (r['default']) t.told(shown(rows().set(r.id, { default: 0 }))); });
  }
  return {
    'search': {
      handler: node.authVerb(function (a) {
        const held = rows().all().filter(function (r) { return (!a.api || r.api === a.api) && (!a.provider || r.provider === a.provider); });
        return t.search(held.map(shown), a.text);
      }),
    },
    'get': { handler: node.authVerb(function (a) { const r = rows().get(a.id); return r ? shown(r) : none(a.id); }) },
    'add': {
      handler: node.authVerb(function (a) {
        const bad = why(a, a.api, a.settings || {});
        if (bad) return bad;
        const id = t.newId();
        const first = others(a.api, id).length === 0;
        const mark = first || a['default'] === true;
        store().transaction(function () {
          if (mark) unmark(a.api, id);
          rows().add({
            id: id, api: a.api, provider: a.provider, icon: a.icon, label: a.label, default: mark ? 1 : 0, settings: JSON.stringify(a.settings || {}),
            spent: 0, spentSince: new Date().toISOString(),
          });
        });
        t.told(shown(rows().get(id)));
        return { id: id };
      }),
    },
    'set': {
      handler: node.authVerb(function (a) {
        const was = rows().get(a.id);
        if (!was) return none(a.id);
        const api = a.api !== undefined ? a.api : was.api;
        const bad = why(a, api, a.settings !== undefined ? a.settings : parsed(was.settings) || {});
        if (bad) return bad;
        const moved = api !== was.api;
        if (moved && was['default'] && others(was.api, a.id).length) return NEEDED;
        const first = others(api, a.id).length === 0;
        if (a['default'] === false && (moved ? first : was['default'])) return NEEDED;
        const mark = first || a['default'] === true || (!moved && !!was['default']);
        store().transaction(function () {
          if (mark) unmark(api, a.id);
          rows().set(a.id, { api: a.api, provider: a.provider, icon: a.icon, label: a.label, default: mark ? 1 : 0, settings: a.settings === undefined ? undefined : JSON.stringify(a.settings) });
        });
        t.told(shown(rows().get(a.id)));
        return { id: a.id };
      }),
    },
    'delete': {
      handler: node.authVerb(function (a) {
        const was = rows().get(a.id);
        if (!was) return none(a.id);
        if (was['default'] && others(was.api, a.id).length) return NEEDED;
        rows().del(a.id);
        t.told(shown(was), true);
        return { id: a.id };
      }),
    },
  };
}

module.exports = { verbs: verbs, shown: shown, JOB: JOB };
