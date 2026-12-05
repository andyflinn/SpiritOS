'use strict';
require('../../../script.js');

// spirit/run/spirit/app/agent/model/script.js
// THE MODEL TABLE (goal/G41.4): one model of one pairing of the chat api. SINCE goal/G41.21 THE LABEL IS THE MODEL NAME (Andy:
// "i decided that model, does NOT need a name field ... and the label hold the model name as provided by the provider, and is
// output only in the models UI."). capabilities is a list in JSON, kept as it comes. No description since goal/G41.21.
//
// ITS PROVIDERS ARE THE NODE'S (goal/G49.48, box v7; Andy: "make agent use the providers from our new provider/api system"):
// offer is the id of the pairing, spirit.provider.offer, the model came from, and every row shown carries offerIcon, that
// pairing's icon, said by the server and kept nowhere (rule/19). The icons are read from the node before a get or a search
// answers, so those two answer a promise.
//
// THE OP fill (box v7: "spirit.app.agent.model with op fill, no other argument, answers {added, removed}, each a number of
// models"): every chat pairing is asked for its models, spirit.api.openaiChat.models. A model not yet there is added,
// labelled with its name as the provider lists it; one no longer listed is removed; one still listed keeps its row. Only a
// list of more than 0 models changes a pairing's rows (goal/G41.18: "only if a provider answers with a list of more than 0
// models"). The models of a pairing that is gone are removed. A fill in which nothing was listed or removed and a pairing
// failed is refused, saying why. Every change goes through the verb, so it is published.
//
// IT MUST ANSWER WHILE THE PAGE STILL WAITS (found live, goal/G49.48; Andy: "Not filled: the app server did not answer in
// time"): the node gives a call into this server some seconds only, so the providers are asked at once, not one after
// another, and one pairing's changes are written in one transaction, not a write to the disk for each row. A provider whose
// list is not in within the fill's own wait counts as failed; the others' models are filled without it.
const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');

const API = 'spirit/api/openaiChat';
// A model list's wait inside one fill, under the node's wait for a call into this server.
const LIST_WAIT_MS = 8000;

function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }
// One call of a node's verb, {status, body}, status 0 when the node did not answer at all (spirit.callOutcome). Each branch by
// its full path, written out (goal/G49.13).
function onNode(branch, call) { return spirit.callOutcome(Promise.resolve(branch).then(function (b) { return call(b); })); }
function offerBranch() { return spirit.requireScript('spirit/provider/offer/script.js'); }
function whyOf(r) { const b = (r && r.body) || {}; return String((b.extra && b.extra.why) || b.error || (r && r.status ? 'refused with ' + r.status : 'the node did not answer')); }
// A call's answer, or {status: 0} saying so once the wait is over.
function within(ms, answer) {
  let timer = null;
  const late = new Promise(function (done) { timer = setTimeout(function () { done({ status: 0, body: { error: 'the provider did not answer in time' } }); }, ms); });
  return Promise.race([answer, late]).finally(function () { clearTimeout(timer); });
}
// The model names of a provider's list in the OpenAI shape, or { why } when the answer holds none.
function namesIn(r) {
  if (r.status !== 200 || !r.body) return { why: whyOf(r) };
  if (!(r.body.status >= 200 && r.body.status < 300)) return { why: 'the provider answered ' + r.body.status };
  if (r.body.finished !== true) return { why: 'the provider\'s answer was cut short' };
  let list = null;
  try { list = JSON.parse(r.body.body).data; } catch (e) { return { why: 'the provider\'s answer is not JSON' }; }
  if (!Array.isArray(list)) return { why: 'the provider\'s answer has no model list' };
  return { names: list.filter(function (m) { return m && m.id; }).map(function (m) { return String(m.id); }) };
}

// The capabilities, a list of strings in JSON (goal/G48.4, Q6, Andy: lists are "spirit.type.string.json").
function listOfWords(json) {
  let v = null;
  try { v = JSON.parse(json); } catch (e) { return false; }
  return Array.isArray(v) && v.every(function (w) { return typeof w === 'string'; });
}

function table(ctx) {
  // The pairings' icons as last read from the node.
  const icons = {};
  const table = rowTable(ctx.db, {
    name: 'model',
    // A model name may pass a label's 64 bytes, so the label takes a description's 128.
    fields: { label: 'spirit/type/string/description/script.js?', offer: 'key?', capabilities: 'spirit/type/string/json/script.js?' },
    check: function (a) {
      return a.capabilities !== undefined && !listOfWords(a.capabilities) ? 'capabilities is a list of words in JSON, such as ["text","tools"]' : '';
    },
    shows: function (row) { return { offerIcon: icons[row.offer] || '' }; },
    // Its list shows the pairing's icon and the label, the model name (../element/table/model/list/script.js), so a search
    // answers those.
    listed: ['offerIcon', 'label'],
  }, ctx.publish);
  const handler = table.verb.handler;

  function offersHeld() {
    return ctx.db.prepare('SELECT DISTINCT offer FROM "model" WHERE offer != \'\'').all().map(function (r) { return r.offer; });
  }
  // A pairing read from the node: { there: true, icon }, { there: false } when it is gone or no longer the chat api's, {} when
  // the node did not say.
  function pairing(id) {
    return onNode(offerBranch(), function (offer) { return offer.get({ id: id }); }).then(function (r) {
      if (r.status === 200 && r.body && r.body.id) return r.body.api === API ? { there: true, icon: String(r.body.icon || '') } : { there: false };
      return r.body && r.body.code === 'no-such-offer' ? { there: false } : {};
    });
  }
  function readIcons() {
    return Promise.all(offersHeld().map(function (id) {
      return pairing(id).then(function (p) { if (p.there === true) icons[id] = p.icon; else if (p.there === false) delete icons[id]; });
    }));
  }

  // The changes work() makes, written to the disk once.
  function atOnce(work) {
    ctx.db.exec('BEGIN');
    try { const made = work(); ctx.db.exec('COMMIT'); return made; } catch (e) { ctx.db.exec('ROLLBACK'); throw e; }
  }

  // One pairing's list put in the table; answers how many rows it added and removed.
  function update(offerId, names) {
    const have = ctx.db.prepare('SELECT id, label FROM "model" WHERE offer = ?').all(offerId);
    const listed = new Set(names);
    const known = new Set();
    const counted = { added: 0, removed: 0 };
    have.forEach(function (r) {
      known.add(r.label);
      if (listed.has(r.label)) return;
      handler({ op: 'delete', id: r.id });
      counted.removed += 1;
    });
    listed.forEach(function (name) {
      if (known.has(name)) return;
      handler({ op: 'add', offer: offerId, label: name });
      counted.added += 1;
    });
    return counted;
  }
  function removeAll(offerId) {
    const rows = ctx.db.prepare('SELECT id FROM "model" WHERE offer = ?').all(offerId);
    rows.forEach(function (r) { handler({ op: 'delete', id: r.id }); });
    return rows.length;
  }

  async function fill() {
    const found = await onNode(offerBranch(), function (offer) { return offer.search({ text: '', api: API }); });
    if (found.status !== 200 || !found.body || !Array.isArray(found.body.items)) throw refuse('provider-failed', 'the pairings could not be read: ' + whyOf(found));
    const pairings = found.body.items.map(function (i) { return String(i.key); });
    const counted = { added: 0, removed: 0 };
    // A PAIRING THE MODELS NAME AND THE SEARCH LEFT OUT is asked for itself, since one answer holds only so many.
    for (const id of offersHeld()) {
      if (pairings.indexOf(id) !== -1) continue;
      const p = await pairing(id);
      if (p.there === true) pairings.push(id);
      else if (p.there === false) counted.removed += atOnce(function () { return removeAll(id); });
    }
    const answers = await Promise.all(pairings.map(async function (id) {
      const p = await pairing(id);
      if (p.there === true) icons[id] = p.icon;
      const list = onNode(spirit.requireScript('spirit/api/openaiChat/script.js'), function (chat) { return chat.models({ offer: id }); });
      return { id: id, icon: p.icon, got: namesIn(await within(LIST_WAIT_MS, list)) };
    }));
    const failed = [];
    let listed = 0;
    answers.forEach(function (a) {
      if (!a.got.names) { failed.push((a.icon ? a.icon + ' ' : '') + a.got.why); return; }
      listed += 1;
      if (!a.got.names.length) return;
      const one = atOnce(function () { return update(a.id, a.got.names); });
      counted.added += one.added;
      counted.removed += one.removed;
    });
    if (failed.length && !listed && !counted.removed) throw refuse('provider-failed', failed.join('; '));
    return counted;
  }

  table.verb.handler = function (a) {
    if (a.op === 'fill') {
      const bad = spirit.checkArgs('model', { op: 'id' }, a);
      if (bad) throw refuse(bad.code === 'no-such-argument' ? 'no-such-argument' : 'bad-request', bad.message);
      return fill();
    }
    if (a.op === 'get' || a.op === 'search') return readIcons().then(function () { return handler(a); });
    return handler(a);
  };
  return table;
}
// What it hands out: an object holding its function (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { table: table };
