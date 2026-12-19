'use strict';
const path = require('path');
const http = require('http');
const https = require('https');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

const MEMORY_EVERY_MS = 30000;
const RUN_ROOT = path.resolve(__dirname, '..', '..', '..');

function parsed(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; } }

function asked(url, ask, headers) {
  return new Promise(function (done, failed) {
    const target = new URL(url);
    const lib = target.protocol === 'https:' ? https : http;
    const out = lib.request(target, { method: ask.method, headers: headers, agent: false }, done);
    out.on('error', failed);
    out.end(ask.body);
  });
}

const CODES = ['spirit/api/openaichat/proxy/script.js'].map(function (p) { return spirit.requireScript(p); });
function codeOf(api) { return CODES.filter(function (c) { return c.api === api; })[0]; }

const PLUGINS = ['spirit/provider/plugin/anthropic/script.js'].map(function (p) { return spirit.requireScript(p); });
function pluginOf(name) { return name ? PLUGINS.filter(function (p) { return p.name === String(name); })[0] || null : null; }

function proxy(rootDir, send) {
  const store = function () { return nodeStore.open(rootDir); };
  const atWork = new Map();
  const memory = function () { send({ memory: process.memoryUsage().rss }); };

  function offerFor(api, id) {
    if (id) {
      const named = store().offers.get(id);
      if (!named || named.api !== api) return { refused: { code: 'no-such-offer', why: 'no pairing ' + id + ' of ' + api } };
      return { offer: named };
    }
    const held = store().offers.all().filter(function (r) { return r.api === api && r['default']; })[0];
    return held ? { offer: held } : { refused: { code: 'api-inactive', why: api + ' has no pairing' } };
  }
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
    const code = codeOf(m.api);
    const plugin = pluginOf(provider.plugin);
    const ask = plugin ? plugin.request(m.verb, m.args || {}, secrets) : code.request(m.verb, m.args || {}, settings);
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

  async function sent(m, offer, provider, secrets, ask) {
    const headers = Object.assign({}, ask.headers);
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
    send({ id: m.id, piece: '","finished":' + finished + (ask.thinking ? ',"thinking":""' : '') + '}' });
    send({ id: m.id, done: true, offer: offer.id, provider: provider.id });
  }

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

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/provider/proxy/script.js')) {
  const p = proxy(process.argv[2] || RUN_ROOT, function (m) { try { process.send(m); } catch (e) {  } });
  process.on('message', function (m) { p.take(m); });
  process.on('disconnect', function () { process.exit(0); });
  setInterval(p.memory, MEMORY_EVERY_MS);
  p.memory();
}
