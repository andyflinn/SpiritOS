'use strict';


const path = require('path');
const auth = spirit.requireScript('spirit/relayAuth/script.js');
const ownerBadge = spirit.requireScript('spirit/contact/ownerBadge/script.js');
const sseClient = spirit.requireScript('spirit/sseClient/script.js');
const nodeCard = spirit.requireScript('spirit/nodeCard/script.js');
const contactBook = spirit.requireScript('spirit/contact/engine/script.js');
const relayKeys = spirit.requireScript('spirit/peer/relay/key/script.js');

function doorUrl(relayUrl) {
  return String(relayUrl).replace(/\/+$/, '') + '/spirit';
}

function createPresence(opts) {
  opts = opts || {};
  const rootDir = opts.rootDir || spirit.runRoot;
  const jobs = opts.jobs;
  const openStream = opts.connectImpl || sseClient.connect;
  const pin = typeof opts.pinRelay === 'function' ? opts.pinRelay : null;
  const knows = typeof opts.knows === 'function' ? opts.knows : null;
  const noteSeen = typeof opts.noteSeen === 'function' ? opts.noteSeen : null;

  const onEdge = typeof opts.onEdge === 'function' ? opts.onEdge : null;
  const router = opts.router;
  if (!router || typeof router.onReply !== 'function' || typeof router.onRequest !== 'function') {
    throw new Error(
      'createPresence needs `router`: the stream is the INBOUND HALF of one ' +
      'interface and a reply arriving here has to settle in the same table ' +
      'the post opened. Pass the peerPost instance you post from.');
  }

  let byRelay = Object.create(null);
  const now = typeof opts.now === 'function' ? opts.now : Date.now;
  let streams = Object.create(null);
  let job = null;
  let lastJson = '';
  let identity = null;

  function merge() {
    const out = Object.create(null);
    Object.keys(byRelay).forEach(function (url) {
      const set = byRelay[url];
      Object.keys(set).forEach(function (key) {
        const said = set[key];
        const had = out[key];
        if (!had || (said.present && !had.present) || (said.present === had.present && said.at > had.at)) out[key] = said;
      });
    });
    return out;
  }

  function say(url, key, present) {
    const proof = { present: !!present, at: now() };
    byRelay[url][key] = proof;
    if (noteSeen && (!knows || knows(key))) {
      try { noteSeen(key, { present: proof.present, at: proof.at }); }
      catch (e) {  }
    }
  }

  function publish(logMessage) {
    if (!job || !jobs) return false;
    const next = merge();
    const asJson = JSON.stringify(next);
    if (asJson === lastJson && !logMessage) return false;
    lastJson = asJson;
    jobs.ownNews('spirit.contact', 'presence', { presence: next });
    return true;
  }

  const statusByRelay = Object.create(null);
  const onRelayEvent = opts.onRelayEvent || null;

  const nudges = Object.create(null);
  const NUDGE_MS = 1000;
  function nudgeStatus(url) {
    if (!onRelayEvent) return;
    const n = nudges[url] || (nudges[url] = { last: 0, pending: null });
    const fire = function () {
      n.last = Date.now();
      n.pending = null;
      try { onRelayEvent({ kind: 'status', relay: url, report: statusByRelay[url] }); } catch (e) {  }
    };
    if (n.pending) return;
    const wait = NUDGE_MS - (Date.now() - n.last);
    if (wait <= 0) { fire(); return; }
    n.pending = setTimeout(fire, wait);
    if (n.pending && typeof n.pending.unref === 'function') n.pending.unref();
  }
  const onOwnerEvent = opts.onOwnerEvent || null;
  const onRoute = opts.onRoute || null;
  const onFace = opts.onFace || null;
  const onFaceOpen = opts.onFaceOpen || null;
  const onFaceClose = opts.onFaceClose || null;


  function seedRelay(url) {
    byRelay[url] = Object.create(null);
    const relayKey = relayKeys.pinned(rootDir, url);
    if (relayKey) say(url, relayKey, true);
    if (identity && identity.publicKey) say(url, identity.publicKey, true);
  }

  function reconcile(url) {
    const relayKey = relayKeys.pinned(rootDir, url);
    if (!router || !relayKey) return Promise.resolve();
    const packet = JSON.stringify({ call: 'spirit.relay.search', args: { q: '*' } });
    return Promise.resolve().then(function () { return router.post(url, relayKey, packet, { call: 'spirit.relay.search' }); }).then(function (answer) {
      let out = null;
      try { const parsed = JSON.parse(String((answer && answer.text) || '')); out = parsed && parsed.body ? parsed.body : parsed; } catch (e) { out = null; }
      if (!out || out.ok !== true || !Array.isArray(out.matches) || !byRelay[url]) return;
      let changed = false;
      out.matches.forEach(function (m) {
        const key = m && String(m.publicKey || m.key || '');
        if (!key) return;
        if (knows && !knows(key)) {
          if (noteSeen) { try { noteSeen(key, {}); } catch (e) {  } }
          return;
        }
        say(url, key, true);
        changed = true;
      });
      if (changed) publish();
    }).catch(function () {  });
  }

  function handOverCard(url) {
    if (!router || !identity || !identity.publicKey) return;
    const relayKey = relayKeys.pinned(rootDir, url);
    if (!relayKey) return;
    let card = '';
    try { card = nodeCard.describe(rootDir); }
    catch (e) { card = ''; }
    if (!card) return;
    try {
      const said = router.post(url, relayKey,
        JSON.stringify({ call: 'spirit.relay.card', args: { card: card } }), { call: 'spirit.relay.card' });
      if (said && typeof said.catch === 'function') said.catch(function () {  });
    } catch (e) {  }
  }

  function onChange(url, body) {
    if (!body || !body.key) return;
    if (!byRelay[url]) byRelay[url] = Object.create(null);

    if (noteSeen && !body.gone) {
      try {
        noteSeen(body.key, {});
      } catch (e) {  }
    }

    if (knows && !knows(body.key) && byRelay[url][body.key] === undefined) return;

    if (body.gone) delete byRelay[url][body.key];
    else say(url, body.key, body.present);

    publish();
  }

  function forget(url) {
    if (!byRelay[url]) return;
    delete byRelay[url];
    publish();
  }

  function pinRelay(url) {
    if (!pin) return Promise.resolve();
    return Promise.resolve()
      .then(function () { return pin(url); })
      .catch(function () {  });
  }

  function openTo(url) {
    if (streams[url]) return;
    if (pin && !relayKeys.pinned(rootDir, url)) {
      var waiting = { close: function () { waiting.closed = true; } };
      streams[url] = waiting;
      pinRelay(url).then(function () {
        if (waiting.closed || streams[url] !== waiting) return;
        streams[url] = connect(url);
      });
      return;
    }
    pinRelay(url);
    streams[url] = connect(url);
  }

  function connect(url) {
    return openStream({
      url: doorUrl(url),
      body: function () {
        var relayKey = relayKeys.pinned(rootDir, url) || '';
        if (!relayKey) pinRelay(url);
        return { call: 'spirit.relay.stream', args: {
          key: identity.publicKey,
          sig: auth.sign(identity.privateKey, auth.streamMessage(identity.publicKey, relayKey)),
        } };
      },
      onEvent: function (msg) {
        if (msg.event === 'presence') onChange(url, msg.data);
        else if (msg.event === 'route' && onRoute) onRoute(url, msg.data);
        else if (msg.event === 'request') router.onRequest(url, msg.data);
        else if (msg.event === 'reply') router.onReply(msg.data);
        else if (msg.event === 'face' && onFace) { try { onFace(url, msg.data); } catch (e) {  } }
        else if (msg.event === 'face-open' && onFaceOpen) { try { onFaceOpen(url, msg.data); } catch (e) {  } }
        else if (msg.event === 'face-close' && onFaceClose) { try { onFaceClose(url); } catch (e) {  } }
        else if (msg.event === 'relay-status') {
          statusByRelay[url] = msg.data;
          try { relayKeys.ownerSeat(rootDir, url, msg.data && msg.data.owner); } catch (e) {  }
          nudgeStatus(url);
        }
        else if (msg.event === 'relay-event' && onRelayEvent) {
          var row = {};
          Object.keys(msg.data || {}).forEach(function (k) { row[k] = msg.data[k]; });
          row.relay = url;
          try { onRelayEvent(row); } catch (e) {  }
        }
        else if (msg.event === 'owner-event' && onOwnerEvent) {
          var ev = {};
          Object.keys(msg.data || {}).forEach(function (k) { ev[k] = msg.data[k]; });
          ev.relay = url;
          try { onOwnerEvent(ev); } catch (e) {  }
        }
      },
      onOpen: function () {
        seedRelay(url);
        handOverCard(url);
        reconcile(url);
        try { const owned = relayKeys.byUrl(rootDir, url); if (owned && owned.key) contactBook.pushOwnNames(rootDir, '', owned.key); } catch (e) {  }
        if (onEdge) { try { onEdge(url, 'open', ''); } catch (e) {  } }
        publish('connected to ' + url);
      },
      onClose: function (reason) {
        forget(url);
        if (onEdge) { try { onEdge(url, 'close', reason); } catch (e) {  } }
        publish('lost ' + url + ': ' + reason);
      },
    });
  }

  function start(probe) {
    identity = auth.loadIdentity(rootDir);
    if (!job && jobs) {
      job = jobs.ownJob('spirit.contact');
    }
    const ask = probe || opts.probeImpl;
    if (!ask) return Promise.resolve([]);
    return Promise.resolve()
      .then(function () {
        return ownerBadge.probe(rootDir, ask, identity.publicKey, function (badge) {
          if (badge.owned || badge.claimed) openTo(badge.url);
        });
      })
      .then(function (summary) {
        const urls = (summary && summary.claimedUrls) || [];
        urls.forEach(openTo);
        return urls;
      })
      .catch(function () { return []; });
  }

  function stop() {
    Object.keys(streams).forEach(function (url) {
      try { streams[url].close(); } catch (e) {  }
    });
    streams = Object.create(null);
    byRelay = Object.create(null);
    lastJson = '';
  }

  return {
    start: start,
    stop: stop,
    handOverCardEverywhere: function () {
      const urls = Object.keys(streams);
      urls.forEach(handOverCard);
      return urls.length;
    },
    heard: function (url, key) {
      const k = String(key || '');
      if (!k || !byRelay[url]) return false;
      if (knows && !knows(k)) return true;
      say(url, k, true);
      publish();
      return true;
    },
    relaysNaming: function (key) {
      return Object.keys(byRelay).filter(function (url) {
        const said = byRelay[url][key];
        return !!said && said.present === true;
      });
    },
    table: merge,
    detail: function () { return byRelay; },
    relayStatus: function () { return statusByRelay; },
    jobId: function () { return job && job.id; },
  };
}

module.exports = { createPresence: createPresence, doorUrl: doorUrl };
