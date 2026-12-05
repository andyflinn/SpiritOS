'use strict';
// spirit/run/spirit/provider/proxy/script.js [<run root>]
// THE PROXY, THE ONE PROCESS THAT CALLS OUTSIDE SERVICES (goal/G49.47, box v18, points 11 to 13; Andy: "i prefer the crash-risk to
// not live in the node..."). The node forks it (spirit/provider/server/script.js), keeps it running as long as it lives and starts
// it again if it dies. IT KNOWS NO API: it takes a call that carries no secret, finds the pairing row and its provider in node.db,
// loads the api's own code, spirit/api/<name>/proxy/script.js, sends what that code builds to the url on the provider row, and
// streams the answer back, entering the cost on the pairing and the provider.
//
//   from the node   { id, api, args: { offer?, body } }
//   to the node     { id, refused: { code, why } }          nothing was answered
//                   { id, piece }                           the next piece of the answer, a json text written as it comes
//                   { id, done: true, offer, provider }     the answer is whole as sent; the rows it changed
//                   { rows: [offerId, providerId] }         rows changed with no answer
//                   { memory: bytes }                       what this process holds (the box, point 22)
//
// THE ANSWER IS ALWAYS STREAMED (point 20): {"status":N,"body":"<the provider's text, as it comes>","cost":C,"finished":F}, the
// status opening it, the cost and whether it finished whole closing it. NO LIMITS AND NO FILTERS OF OURS (point 21).
//
// A SECRET GOES ONLY TO THE URL ON ITS ROW (point 10): the api's code names a path under it, never a host, and no secret goes into
// a message to the node.
require('../../script.js');
const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

const MEMORY_EVERY_MS = 30000;
const RUN_ROOT = path.resolve(__dirname, '..', '..', '..');

function parsed(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; } }

// The proxy over a run root; send(message) is its link to the node.
function proxy(rootDir, send) {
  const store = function () { return nodeStore.open(rootDir); };
  const memory = function () { send({ memory: process.memoryUsage().rss }); };

  // The pairing a call names, or its api's default: { offer } or { refused }.
  function offerFor(api, id) {
    if (id) {
      const named = store().offers.get(id);
      // A PAIRING NAMED IN A CALL BELONGS TO THAT API.
      if (!named || named.api !== api) return { refused: { code: 'no-such-offer', why: 'no pairing ' + id + ' of ' + api } };
      return { offer: named };
    }
    const held = store().offers.all().filter(function (r) { return r.api === api && r['default']; })[0];
    return held ? { offer: held } : { refused: { code: 'api-inactive', why: api + ' has no pairing' } };
  }
  // The cost entered on the pairing and its provider, and whether the provider last failed.
  function entered(offerId, providerId, cost, failed) {
    store().transaction(function () {
      const o = store().offers.get(offerId);
      if (o && cost) store().offers.set(offerId, { spent: (Number(o.spent) || 0) + cost });
      const p = store().providers.get(providerId);
      if (p) store().providers.set(providerId, { spent: (Number(p.spent) || 0) + cost, unusable: failed ? 1 : 0 });
    });
  }

  async function call(m) {
    const found = offerFor(m.api, m.args && m.args.offer);
    if (found.refused) { send({ id: m.id, refused: found.refused }); return; }
    const offer = found.offer;
    const provider = store().providers.get(offer.provider);
    if (!provider) { send({ id: m.id, refused: { code: 'no-such-provider', why: 'the pairing names no provider' } }); return; }
    const settings = parsed(offer.settings) || {};
    const secrets = parsed(provider.secrets) || {};
    // THE API'S OWN CODE, HERE AND NOWHERE IN THE NODE (point 13), by the folder the pairing names.
    const code = spirit.requireScript(m.api + '/proxy/script.js');
    const ask = code.request(m.args.body, settings);
    const headers = Object.assign({}, ask.headers);
    // A ROW WITH NO PLUGIN HOLDS ONE PLAIN KEY, sent the way the OpenAI shape takes it, or none.
    if (secrets.key) headers.authorization = 'Bearer ' + secrets.key;
    let answer = null;
    try {
      answer = await fetch(String(provider.url).replace(/\/+$/, '') + ask.path, { method: ask.method, headers: headers, body: ask.body, redirect: 'manual' });
    } catch (e) {
      entered(offer.id, provider.id, 0, true);
      send({ id: m.id, refused: { code: 'provider-unreachable', why: String((e && e.cause && e.cause.code) || 'the provider could not be reached') }, offer: offer.id, provider: provider.id });
      return;
    }
    send({ id: m.id, piece: '{"status":' + answer.status + ',"body":"' });
    // The pieces on as they come, each as it stands inside a json string; the text kept for the api's code to read its cost.
    let whole = '';
    let finished = true;
    const decoder = new TextDecoder();
    const on = function (text) { if (!text) return; whole += text; send({ id: m.id, piece: JSON.stringify(text).slice(1, -1) }); };
    try {
      if (answer.body) for await (const part of answer.body) on(decoder.decode(part, { stream: true }));
      on(decoder.decode());
    } catch (e) { finished = false; }
    const good = answer.status >= 200 && answer.status < 300;
    const cost = good ? code.cost(whole, settings) : 0;
    entered(offer.id, provider.id, cost, !good);
    send({ id: m.id, piece: '","cost":' + cost + ',"finished":' + finished + '}' });
    send({ id: m.id, done: true, offer: offer.id, provider: provider.id });
  }

  return {
    memory: memory,
    take: function (m) {
      if (!m || m.id === undefined) return Promise.resolve();
      return call(m).catch(function (e) { send({ id: m.id, refused: { code: 'proxy-failed', why: String((e && e.message) || e) } }); }).then(memory);
    },
  };
}

module.exports = { proxy: proxy };

if (require.main === module) {
  const p = proxy(process.argv[2] || RUN_ROOT, function (m) { try { process.send(m); } catch (e) { /* the node is gone */ } });
  process.on('message', function (m) { p.take(m); });
  // It ends with the node.
  process.on('disconnect', function () { process.exit(0); });
  setInterval(p.memory, MEMORY_EVERY_MS);
  p.memory();
}
