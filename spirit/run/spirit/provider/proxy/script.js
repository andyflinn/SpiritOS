'use strict';
// spirit/run/spirit/provider/proxy/script.js [<run root>]
// THE PROXY, THE ONE PROCESS THAT CALLS OUTSIDE SERVICES (goal/G49.47, box v18, points 11 to 13; Andy: "i prefer the crash-risk to
// not live in the node..."). The node forks it (spirit/provider/server/script.js), keeps it running as long as it lives and starts
// it again if it dies. IT KNOWS NO API: it takes a call that carries no secret, finds the pairing row and its provider in node.db,
// loads the api's own code, spirit/api/<name>/proxy/script.js, sends what that code builds to the url on the provider row, and
// streams the answer back.
//
//   from the node   { id, api, verb, args: { offer?, ... } }   the arguments of the api's verb
//   to the node     { id, refused: { code, why } }          nothing was answered
//                   { id, piece }                           the next piece of the answer, a json text written as it comes
//                   { id, done: true, offer, provider }     the answer is whole as sent; the rows it changed
//                   { rows: [offerId, providerId] }         rows changed with no answer
//                   { memory: bytes }                       what this process holds (the box, point 22)
//
// THE ANSWER IS ALWAYS STREAMED (point 20): {"status":N,"body":"<the provider's text, as it comes>","finished":F}, the
// status opening it, whether it finished whole closing it.
// NO COST (Andy: "throw out model and cost shit from the provider/api system"): what a provider counted stands in its own answer.
// NO LIMITS AND NO FILTERS OF OURS (point 21), BUT THE ONE A ROW ASKS FOR (goal/G49.49, box v12, point 13; Andy: "should it have a
// 1-request-in-flight-only mark and call back with an error"): a provider with refuseMultipleRequests is refused a second
// request for work, any but a GET, while one is at it. Nothing waits in a queue.
// NO WAIT OF ITS OWN (goal/G49.48, box point 6: "The proxy waits as long as a provider takes to answer"): the call goes by
// http/https.request, which sets no limit; node's fetch gave up after five minutes.
//
// A SECRET GOES ONLY TO THE URL ON ITS ROW (point 10): the api's code names a path under it, never a host, and no secret goes into
// a message to the node.
require('../../script.js');
const path = require('path');
const http = require('http');
const https = require('https');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

const MEMORY_EVERY_MS = 30000;
const CONNECT_EACH_MS = 5000;
const RUN_ROOT = path.resolve(__dirname, '..', '..', '..');

function parsed(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; } }

// The request sent, resolving to the provider's reply as soon as its head is in; the body follows on the reply. A redirect is
// not followed.
function asked(url, ask, headers) {
  return new Promise(function (done, failed) {
    const target = new URL(url);
    const lib = target.protocol === 'https:' ? https : http;
    // EACH ADDRESS OF A HOST IS GIVEN SECONDS TO CONNECT, NOT NODE'S 250 MS (goal/G49.54): on a slow link a provider with several addresses failed at once.
    const out = lib.request(target, { method: ask.method, headers: headers, agent: false, autoSelectFamilyAttemptTimeout: CONNECT_EACH_MS }, done);
    out.on('error', failed);
    out.end(ask.body);
  });
}

// Each api's own code, required once, at its first call.
const CODE = new Map();
function codeOf(api) {
  if (!CODE.has(api)) CODE.set(api, spirit.requireScript(api + '/proxy/script.js'));
  return CODE.get(api);
}

// A provider row's plugin, its code required once (goal/G49.54, box v9): a plugin of spirit/provider/plugin/<name>/script.js
// builds the call as its provider takes it and reads the answer back into the OpenAI shape, its thinking beside it.
const PLUGINS = new Map();
function pluginOf(name) {
  if (!name) return null;
  if (!/^[A-Za-z0-9._-]+$/.test(String(name))) return null;
  if (!PLUGINS.has(name)) PLUGINS.set(name, spirit.requireScript('spirit/provider/plugin/' + name + '/script.js'));
  return PLUGINS.get(name);
}

// The proxy over a run root; send(message) is its link to the node.
function proxy(rootDir, send) {
  const store = function () { return nodeStore.open(rootDir); };
  // The requests for work now at each provider.
  const atWork = new Map();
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
  // Whether the provider last failed, on its row.
  function marked(providerId, failed) {
    const p = store().providers.get(providerId);
    if (p) store().providers.set(providerId, { unusable: failed ? 1 : 0 });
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
    const code = codeOf(m.api);
    // A ROW WITH A PLUGIN IS ASKED BY ITS PLUGIN (box v9, point 6), the others by the api's own code.
    const plugin = pluginOf(provider.plugin);
    const ask = plugin ? plugin.request(m.verb, m.args || {}, secrets) : code.request(m.verb, m.args || {}, settings);
    // A call the code refuses before it is sent: nothing goes to the provider.
    if (ask.refused) { send({ id: m.id, refused: ask.refused }); return; }
    ask.plugin = plugin;
    if (String(ask.method).toUpperCase() === 'GET') { await sent(m, offer, provider, secrets, ask); return; }
    if (provider.refuseMultipleRequests && atWork.get(provider.id)) {
      send({ id: m.id, refused: { code: 'provider-busy', why: String(provider.label) + ' takes one request at a time and is at one now' } });
      return;
    }
    atWork.set(provider.id, (atWork.get(provider.id) || 0) + 1);
    try { await sent(m, offer, provider, secrets, ask); } finally { atWork.set(provider.id, atWork.get(provider.id) - 1); }
  }

  // The request sent to its provider, and its answer streamed back.
  async function sent(m, offer, provider, secrets, ask) {
    const headers = Object.assign({}, ask.headers);
    // A ROW WITH NO PLUGIN HOLDS ONE PLAIN KEY, sent the way the OpenAI shape takes it, or none; a plugin sends its own.
    if (secrets.key && !ask.plugin) headers.authorization = 'Bearer ' + secrets.key;
    let answer = null;
    try {
      answer = await asked(String(provider.url).replace(/\/+$/, '') + ask.path, ask, headers);
    } catch (e) {
      marked(provider.id, true);
      send({ id: m.id, refused: { code: 'provider-unreachable', why: String((e && e.code) || 'the provider could not be reached') }, offer: offer.id, provider: provider.id });
      return;
    }
    if (ask.plugin) { await pluginAnswered(m, offer, provider, ask, answer); return; }
    send({ id: m.id, piece: '{"status":' + answer.statusCode + ',"body":"' });
    // The pieces on as they come, each as it stands inside a json string.
    let finished = true;
    const decoder = new TextDecoder();
    const on = function (text) { if (!text) return; send({ id: m.id, piece: JSON.stringify(text).slice(1, -1) }); };
    try {
      for await (const part of answer) on(decoder.decode(part, { stream: true }));
      on(decoder.decode());
      if (!answer.complete) finished = false;
    } catch (e) { finished = false; }
    const good = answer.statusCode >= 200 && answer.statusCode < 300;
    marked(provider.id, !good);
    // complete's reply holds the thinking text beside the answer: a row with no plugin hides it, empty.
    send({ id: m.id, piece: '","finished":' + finished + (ask.thinking ? ',"thinking":""' : '') + '}' });
    send({ id: m.id, done: true, offer: offer.id, provider: provider.id });
  }

  // A PLUGIN'S ANSWER (box v9, points 6 and 7): read whole, then given back as the plugin says it, its thinking text beside it.
  async function pluginAnswered(m, offer, provider, ask, answer) {
    let text = '';
    let finished = true;
    const decoder = new TextDecoder();
    try {
      for await (const part of answer) text += decoder.decode(part, { stream: true });
      text += decoder.decode();
      if (!answer.complete) finished = false;
    } catch (e) { finished = false; }
    const read = ask.plugin.answer(m.verb, answer.statusCode, text);
    marked(provider.id, !(read.status >= 200 && read.status < 300));
    const shown = JSON.stringify(read.body).slice(1, -1);
    send({ id: m.id, piece: '{"status":' + read.status + ',"body":"' + shown + '","finished":' + finished + (ask.thinking ? ',"thinking":' + JSON.stringify(read.thinking || '') : '') + '}' });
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
