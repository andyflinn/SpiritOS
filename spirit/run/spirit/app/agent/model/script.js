'use strict';

const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');

const API = 'spirit/api/openaichat';
const OFFER = spirit.requireScript('spirit/provider/offer/script.js');
const PROVIDER = spirit.requireScript('spirit/provider/script.js');
const CHAT = spirit.requireScript('spirit/api/openaichat/script.js');
const LIST_WAIT_MS = 60000;

function waitMs() { return spirit.debugLog() === true ? LIST_WAIT_MS / 100 : LIST_WAIT_MS; }
function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }
const { onNode, whyOf, within } = spirit.requireScript('spirit/app/agent/answer/script.js');
function namesIn(r) {
  if (r.status !== 200 || !r.body) return { why: whyOf(r) };
  if (!(r.body.status >= 200 && r.body.status < 300)) return { why: 'the provider answered ' + r.body.status };
  if (r.body.finished !== true) return { why: 'the provider\'s answer was cut short' };
  let list = null;
  try { list = JSON.parse(r.body.body).data; } catch (e) { return { why: 'the provider\'s answer is not JSON' }; }
  if (!Array.isArray(list)) return { why: 'the provider\'s answer has no model list' };
  return { models: list.filter(function (m) { return m && m.id; }).map(function (m) { return { name: String(m.id), task: typeof m.task === 'string' ? m.task.slice(0, 64) : '' }; }) };
}

function listOfWords(json) {
  let v = null;
  try { v = JSON.parse(json); } catch (e) { return false; }
  return Array.isArray(v) && v.every(function (w) { return typeof w === 'string'; });
}

function table(ctx) {
  const icons = {};
  const table = rowTable(ctx.db, {
    name: 'model',
    fields: { label: 'spirit/type/string/description/script.js?', offer: 'key?', capabilities: 'spirit/type/string/json/script.js?', task: 'text?',
      useProbability: 'spirit/type/number/probability/script.js?' },
    check: function (a) {
      return a.capabilities !== undefined && !listOfWords(a.capabilities) ? 'capabilities is a list of words in JSON, such as ["text","tools"]' : '';
    },
    shows: function (row) { return { offerIcon: icons[row.offer] || '' }; },
    boost: function (row) { return Number(row.useProbability) || 0; },
    listed: ['offerIcon', 'label', 'task', 'useProbability'],
  }, ctx.publish);
  const own = { add: table.verbs.add.handler, set: table.verbs.set.handler, delete: table.verbs.delete.handler };

  function offersHeld() {
    return ctx.db.prepare('SELECT DISTINCT offer FROM "model" WHERE offer != \'\'').all().map(function (r) { return r.offer; });
  }
  function pairing(id) {
    return onNode(OFFER, function (offer) { return offer.get({ id: id }); }).then(function (r) {
      if (r.status === 200 && r.body && r.body.id) return r.body.api === API ? { there: true, icon: String(r.body.icon || '') } : { there: false };
      return r.body && r.body.code === 'no-such-offer' ? { there: false } : {};
    });
  }
  function providerName(id) {
    return onNode(PROVIDER, function (provider) { return provider.get({ id: id }); }).then(function (r) {
      return r.status === 200 && r.body && r.body.label ? (r.body.icon ? r.body.icon + ' ' : '') + r.body.label : '';
    });
  }
  function readIcons() {
    return Promise.all(offersHeld().map(function (id) {
      return pairing(id).then(function (p) { if (p.there === true) icons[id] = p.icon; else if (p.there === false) delete icons[id]; });
    }));
  }

  function atOnce(work) {
    ctx.db.exec('BEGIN');
    try { const made = work(); ctx.db.exec('COMMIT'); return made; } catch (e) { ctx.db.exec('ROLLBACK'); throw e; }
  }

  function update(offerId, models) {
    const have = ctx.db.prepare('SELECT id, label, task FROM "model" WHERE offer = ?').all(offerId);
    const listed = new Map(models.map(function (m) { return [m.name, m.task]; }));
    const known = new Set();
    const counted = { added: 0, removed: 0 };
    have.forEach(function (r) {
      known.add(r.label);
      if (listed.has(r.label)) {
        if (listed.get(r.label) !== r.task) own.set({ id: r.id, task: listed.get(r.label) });
        return;
      }
      own.delete({ id: r.id });
      counted.removed += 1;
    });
    listed.forEach(function (task, name) {
      if (known.has(name)) return;
      own.add({ offer: offerId, label: name, task: task });
      counted.added += 1;
    });
    return counted;
  }
  function removeAll(offerId) {
    const rows = ctx.db.prepare('SELECT id FROM "model" WHERE offer = ?').all(offerId);
    rows.forEach(function (r) { own.delete({ id: r.id }); });
    return rows.length;
  }

  async function dropGone() {
    let removed = 0;
    await Promise.all(offersHeld().map(async function (id) {
      const p = await pairing(id);
      if (p.there === false) removed += atOnce(function () { return removeAll(id); });
    }));
    return removed;
  }

  let asking = 0;
  async function fill(providerId) {
    const gone = await dropGone();
    const ask = providerId ? { text: '', api: API, provider: providerId } : { text: '', api: API };
    const found = await onNode(OFFER, function (offer) { return offer.search(ask); });
    if (found.status !== 200 || !found.body || !Array.isArray(found.body.items)) throw refuse('provider-failed', 'the providers could not be read: ' + whyOf(found));
    const offers = found.body.items.map(function (i) { return Object.assign({ id: String(i.key) }, JSON.parse(i.label)); });
    if (!offers.length && providerId) throw refuse('provider-failed', 'that provider serves no chat api');
    const answers = await Promise.all(offers.map(async function (offer) {
      icons[offer.id] = String(offer.icon || '');
      const list = onNode(CHAT, function (chat) { return chat.models({ offer: offer.id }); });
      const got = namesIn(await within(waitMs(), list));
      return { offer: offer, got: got, who: got.models ? '' : (await providerName(offer.provider)) || String(offer.label || '') };
    }));
    const done = { added: 0, removed: gone, failed: [] };
    answers.forEach(function (a) {
      if (!a.got.models) { done.failed.push(a.who + ': ' + a.got.why); return; }
      if (!a.got.models.length) return;
      const one = atOnce(function () { return update(a.offer.id, a.got.models); });
      done.added += one.added;
      done.removed += one.removed;
    });
    if (offers.length && done.failed.length === offers.length) throw refuse('provider-failed', done.failed.join('; '));
    return done;
  }

  ['get', 'search'].forEach(function (action) {
    const act = table.verbs[action].handler;
    table.verbs[action].handler = function (a) { return readIcons().then(function () { return act(a); }); };
  });
  table.verbs.fill = {
    accepts: table.verbs.get.accepts,
    handler: function (a) {
      const bad = spirit.checkArgs('model.fill', { provider: 'key?' }, a);
      if (bad) throw refuse(bad.code === 'no-such-argument' ? 'no-such-argument' : 'bad-request', bad.message);
      if (asking) {
        const seconds = Math.max(1, Math.ceil((asking - Date.now()) / 1000));
        const busy = refuse('already-in-flight', 'already in flight, wait ' + seconds + ' seconds');
        busy.extra.seconds = seconds;
        throw busy;
      }
      asking = Date.now() + waitMs();
      return fill(a.provider || '').finally(function () { asking = 0; });
    },
  };
  return table;
}
module.exports = { table: table };
