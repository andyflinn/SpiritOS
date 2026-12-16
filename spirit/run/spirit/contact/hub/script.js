'use strict';

require('../../script.js');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const auth = require('../../script.js').requireScript('spirit/relayAuth/script.js');
const ownerBadge = require('../../script.js').requireScript('spirit/contact/ownerBadge/script.js');
const contactBook = require('../../script.js').requireScript('spirit/contact/engine/script.js');
const relayKeys = require('../../script.js').requireScript('spirit/peer/relay/key/script.js');
const seenPeers = require('../../script.js').requireScript('spirit/seenPeers/script.js');
const nodeSettings = require('../../script.js').requireScript('spirit/nodeSettings/script.js');
const spiritErrors = require('../../script.js').requireScript('spirit/error/script.js');
const arrivals = require('../../script.js').requireScript('spirit/peer/arrivals/script.js');
const nodeStore = require('../../script.js').requireScript('spirit/nodeStore/script.js');
const shadows = new Map();
function shadow(rootDir) {
  const key = path.resolve(rootDir);
  if (!shadows.has(key)) {
    shadows.set(key, seenPeers.createSeenPeers({
      rootDir: rootDir,
      maxBytes: nodeSettings.cacheMaxBytes(rootDir),
    }));
  }
  return shadows.get(key);
}

function learnPresence(rootDir, toKey, answer) {
  var present;
  if (answer && answer.ok) {
    present = true;
  } else {
    var meant = spiritErrors.classifyAnswer(answer);
    present = meant ? meant.presence : null;
  }
  if (present !== true && present !== false) return;
  try { shadow(rootDir).note(toKey, { present: present }); }
  catch (e) {  }
}
const peerFile = require('../../script.js').requireScript('spirit/peer/file/script.js');
const nodeCard = require('../../script.js').requireScript('spirit/nodeCard/script.js');
const limits = require('../../script.js').requireScript('spirit/limits/script.js');
const probabilityStringObjectMatch = require('../../script.js').requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = require('../../script.js').requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const MAX_SEARCHED_PEOPLE = 1000;
const SPIRIT = require('../../script.js');
const LABEL = SPIRIT.requireScript('spirit/type/string/label/script.js');
function labelProblem(text) { try { LABEL.isValid(text); return ''; } catch (e) { return (e && e.message) || 'not a label'; } }
function labelRefusal(text) {
  return SPIRIT.normalizeString(text) ? labelProblem(text) : '';
}


const wire = require('../../script.js').requireScript('spirit/relayRequest/script.js');
const relayRequest = wire.relayRequest;
const assertRelayUrl = require('../../script.js').requireScript('spirit/relayUrl/script.js').assertRelayUrl;


function relayKeyAsk(router) {
  return function (url) {
    if (!router || typeof router.relayKey !== 'function') {
      return Promise.reject(new Error('no router to ask the relay with'));
    }
    return router.relayKey(url).then(function (said) {
      return { status: 200, text: JSON.stringify(said) };
    });
  };
}


function markMine(rootDir, text) {
  var id = auth.loadIdentity(rootDir);
  var parsed;
  try { parsed = JSON.parse(text); }
  catch (e) { return text; }
  if (!parsed || typeof parsed !== 'object') return text;
  var peer = parsed.peer || parsed;
  parsed.mine = !!(peer && peer.publicKey === id.publicKey);
  return JSON.stringify(parsed);
}

function loadRelayUrl(rootDir) {
  var urls = ownerBadge.configuredUrls(rootDir);
  return urls.length ? urls[0] : null;
}


var PEER_FILE_ROOT = 'shell';
var PEER_FILE_DEPTH = 4;

function bytesHeldByPeer(rootDir) {
  var totals = Object.create(null);

  function walk(dir, depth) {
    var entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); }
    catch (e) { return; }
    entries.forEach(function (entry) {
      var full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (depth > 0) walk(full, depth - 1);
        return;
      }
      if (entry.name.slice(0, peerFile.PREFIX.length) !== peerFile.PREFIX) return;
      var key = peerFile.keyFromFileName(entry.name);
      if (!key) return;
      var size = 0;
      try { size = fs.statSync(full).size; } catch (e) { return; }
      totals[key] = (totals[key] || 0) + size;
    });
  }

  walk(path.join(rootDir, PEER_FILE_ROOT), PEER_FILE_DEPTH);
  return totals;
}

function contactLabel(p) {
  var name = String(p.myLabel || '').trim() || String(p.publicLabel || '').trim() ||
    (p.relay === true ? String(p.url || '').replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/\/+$/, '') : '');
  return JSON.stringify({
    name: name || '(no name)',
    keep: p.keep === true, mine: p.mine === true, relay: p.relay === true,
    blocked: p.blocked === true, seated: p.seated === true,
    publicLabel: String(p.publicLabel || ''),
    present: p.present === true ? true : p.present === false ? false : null,
    url: String(p.url || ''),
  });
}
var SEARCH_FLAGS = ['keep', 'mine', 'relay', 'seated', 'blocked'];
var CONTACT_SEARCH_ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');
function searchPeople(people, q, filters) {
  var words = String(q == null ? '' : q).trim();
  if (/^\*+$/.test(words)) words = '';
  var f = filters || {};
  var wanted = SEARCH_FLAGS.filter(function (k) { return f[k] === true; });
  var bucket = createProbabilityBucket(Infinity);
  var seen = 0;
  var cut = false;
  for (var i = 0; i < (people || []).length; i += 1) {
    var p = people[i];
    if (wanted.some(function (k) { return p[k] !== true; })) continue;
    if (seen >= MAX_SEARCHED_PEOPLE) { cut = true; break; }
    seen += 1;
    var score = words ? probabilityStringObjectMatch(words, p) : 0;
    bucket.seatFor(score, { key: p.publicKey, label: contactLabel(p) });
  }
  var r = bucket.serialize(null, CONTACT_SEARCH_ROOM);
  return { items: r.items, more: r.more || cut };
}

function buildPeople(rootDir) {

  var myKey = auth.loadIdentity(rootDir).publicKey;

  var bytesHeld = bytesHeldByPeer(rootDir);

  var rows = contactBook.addressBook(rootDir)
    .filter(function (row) { return row.publicKey !== myKey; })
    .map(function (row) {
      return {
        publicKey: row.publicKey,
        publicLabel: row.publicLabel || '',
        caption: contactBook.labelForKey(rootDir, row.publicKey, row.publicLabel || ''),
        myLabel: row.myLabel || '',
        keep: row.keep, mine: row.mine, relay: row.relay, blocked: row.blocked, seated: row.seated, faceable: row.faceable,
        present: row.present,
        url: row.relay ? (relayKeys.byKey(rootDir, row.publicKey) || {}).url || '' : '',
        bytesHeld: bytesHeld[row.publicKey] || 0,
      };
    });

  var seenCaption = Object.create(null);
  rows.forEach(function (r) { seenCaption[r.caption] = (seenCaption[r.caption] || 0) + 1; });
  rows.forEach(function (r) {
    if (seenCaption[r.caption] > 1) {
      r.ambiguous = true;
    }
  });

  rows.sort(function (a, b) { return String(a.caption).localeCompare(String(b.caption)); });
  return rows;
}



var STRANGERS = 'drop';

function listenSet(rootDir) {
  var allowed = Object.create(null);
  contactBook.contacts(rootDir).forEach(function (row) { allowed[row.publicKey] = true; });
  allowed[auth.loadIdentity(rootDir).publicKey] = true;
  return allowed;
}

function frontDoor(rootDir, from) {
  var key = String(from == null ? '' : from).trim();
  if (!key) return 'drop';

  try {
    var blockedRow = contactBook.byPublicKey(rootDir, key);
    if (blockedRow && blockedRow.blocked === true) return 'drop';
  } catch (e) {  }

  if (listenSet(rootDir)[key]) return 'known';

  if (relayKeys.acceptedKeys(rootDir)[key]) return 'known';

  return STRANGERS;
}

function remember(rootDir, from, verdict) {
  var key = String(from == null ? '' : from).trim();
  if (!key) return false;

  try {
    if (verdict === 'drop') {
      var was = shadow(rootDir).get(key);
      if (!was || !(was.keep || was.mine || was.blocked)) shadow(rootDir).set(key, { ignored: true });
      return true;
    }
  } catch (e) {
    return false;
  }
  return false;
}



function createHub(rootDir) {
  var contactRenames = arrivals.createFanOut();
  var grantsRevoked = arrivals.createFanOut();
  function fail(res, status, msg) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: msg }));
  }

  function guarded(res, url, fn) {
    try { return fn(url); }
    catch (e) {
      fail(res, 500, 'this node could not make the request: ' + String(e.message || e));
      return undefined;
    }
  }


  function withChosenRelay(res, wanted, fn) {
    var chosen = ownerBadge.chooseUrl(ownerBadge.configuredUrls(rootDir), wanted);
    if (!chosen.ok) {
      fail(res, chosen.status, chosen.error);
      return;
    }
    try { assertRelayUrl(chosen.url); }
    catch (e) {
      fail(res, 503, String(e.message || e));
      return;
    }
    return guarded(res, chosen.url, fn);
  }

  function withClaimRelay(res, wanted, fn) {
    var named = ownerBadge.normalizeUrl(wanted);
    if (!named) return withChosenRelay(res, '', fn);
    try { assertRelayUrl(named); }
    catch (e) {
      fail(res, 503, String(e.message || e));
      return;
    }
    return guarded(res, named, fn);
  }

  function handleClaim(req, res, readJsonBody, deps) {
    var router = deps && deps.router;
    var probe = deps && deps.probe;
    readJsonBody(req).then(function (body) {
      withClaimRelay(res, body && body.url, function (url) {
        var learnedKey = '';
        if (!router || typeof router.claim !== 'function') {
          fail(res, 503, 'this node has no router to claim with');
          return;
        }
        router.claim(url, body && body.name, body && body.invite, body && body.inviteLabel,
          'first-contact')
          .then(function (said) {
            learnedKey = (said && said.relayPublicKey) || '';
            var payload = said.ok ? (said.peer || {})
              : (said.peer ? { error: said.error, peer: said.peer } : { error: said.error });
            return { status: said.status, text: JSON.stringify(payload) };
          })
          .then(function (r) {
            var marked = markMine(rootDir, r.text);
            res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(marked);

            var mineAlready = false;
            try { mineAlready = r.status === 409 && !!JSON.parse(marked).mine; }
            catch (e) { mineAlready = false; }
            if ((r.status >= 200 && r.status < 300) || mineAlready) {
              try { ownerBadge.addRelay(rootDir, url, '', learnedKey); }
              catch (e) {  }

              try { relayKeys.seat(rootDir, url); }
              catch (e) {  }

              if (router && probe) {
                try { router.startStreams(probe); }
                catch (e) {  }
              }
            }
          })
          .catch(function (err) { fail(res, 502, String(err.message || err)); });
      });
    }).catch(function () {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid JSON body');
    });
  }

  function outgoingPayload(body) {
    return { ok: true, text: String((body && body.text) || '') };
  }

  function systemCall(verb, args) {
    return { text: JSON.stringify({ call: 'spirit.relay.' + verb, args: args || {} }), call: 'spirit.relay.' + verb };
  }
  function relayAsked(text) {
    let p = null;
    try { p = JSON.parse(String(text || '')); } catch (e) { return null; }
    const body = p && p.app === 'relay' && p.body && typeof p.body === 'object' && !Array.isArray(p.body) ? p.body : null;
    if (!body || Object.keys(body).length !== 1) return null;
    const verb = Object.keys(body)[0];
    if (!/^[A-Za-z]+$/.test(verb)) return null;
    const v = body[verb];
    const args = verb === 'card' ? (typeof v === 'string' ? { card: v } : {}) : (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return systemCall(verb.replace(/[A-Z]/g, function (c) { return '.' + c.toLowerCase(); }), args);
  }

  function chooseRoute(router, to, via) {
    var wanted = String(via || '').trim();
    var where = router.relaysNaming(to).filter(function (url) {
      return !wanted || url === wanted;
    });
    if (where.length) return { relayUrl: where[0] };
    if (wanted) return { unreachable: true };

    var connected = router.relaysHeld();
    if (!connected.length) return { unreachable: true };
    return { relayUrl: connected[0] };
  }

  function handlePost(req, res, readJsonBody, deps) {
    var router = deps && deps.router;

    return readJsonBody(req).then(function (body) {
      if (!router) {
        fail(res, 503, 'this node is not connected to a relay');
        return;
      }
      var to = String((body && body.to) || '').trim();

      var wrapped = outgoingPayload(body);
      if (!wrapped.ok) {
        fail(res, 400, wrapped.error);
        return;
      }
      var text = wrapped.text;
      var route = chooseRoute(router, to, '');
      if (route.unreachable) {
        fail(res, 503, 'that peer is not reachable right now');
        return;
      }
      var patience = Number(body && body.patienceMs);
      var how = patience > 0 ? { patienceMs: Math.min(Math.floor(patience), PATIENCE_MAX_MS) } : {};
      var kind = body && body.kind;
      if (kind !== undefined) {
        if (kind !== 'background') {
          fail(res, 400, "kind takes 'background' or nothing");
          return;
        }
        how = Object.assign({ kind: 'background' }, how);
      }
      const asked = relayAsked(text);
      if (asked) { text = asked.text; how = Object.assign({}, how, { call: asked.call }); }
      var accepted = false;
      how.onAccepted = function (hash) {
        accepted = true;
        res.writeHead(202, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ hash: hash }));
      };
      return sendPacket(router, route.relayUrl, to, text, how).then(function (answer) {
        learnPresence(rootDir, to, answer);
        if (answer && answer.ok && typeof router.heard === 'function') {
          try { router.heard(route.relayUrl, to); } catch (e) {  }
        }
        if (accepted) return;
        res.writeHead(answer.ok ? 200 : (answer.status || 502),
          { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(answer));
      });
    }).catch(function () {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid JSON body');
    });
  }








  var networkOut = false;
  var networkJob = null;
  function contactSearch(body, deps) {
    var d = deps || {};
    var q = String((body && body.q) || '').trim();
    var r = searchPeople(buildPeople(rootDir), q, body);
    if (!networkOut && d.jobs) networkSearch(q, d);
    return { ok: true, status: 200, items: r.items, more: r.more };
  }

  function networkSearch(q, d) {
    networkOut = true;
    if (!networkJob) networkJob = d.jobs.ownJob('spirit.contact');
    var ranks = seenPeers;
    var onRow = function (row) {
      shadow(rootDir).note(row.publicKey, {
        at: row.atKey, url: row.relay, label: row.publicLabel,
        present: true,
        rank: ranks.HOST,
      });
      var found = contactBook.byPublicKey(rootDir, row.publicKey);
      if (!found || found.blocked) return;
      var url = found.relay ? (relayKeys.byKey(rootDir, row.publicKey) || {}).url || '' : '';
      d.jobs.ownNews('spirit.contact', 'hit', { q: q, item: { key: row.publicKey, label: contactLabel(Object.assign({}, found, { url: url, present: true })) } });
    };
    var walk = typeof d.walk === 'function' ? d.walk : function (words, each) { return walkRelays(d.router, words, each); };
    var going = null;
    try { going = walk(q, onRow); } catch (e) { going = null; }
    Promise.resolve(going)
      .catch(function () {  })
      .then(function () { networkOut = false; });
  }

  function contactGet(body, deps) {
    var key = String((body && body.key) || '');
    if (!key) return { ok: false, status: 400, error: 'key required' };
    var person = buildPeople(rootDir).filter(function (p) { return p.publicKey === key; })[0];
    if (!person) return { ok: false, status: 404, error: 'not in the book' };
    if (person.present === null || person.present === undefined) { person = Object.assign({}, person); delete person.present; }
    var out = { ok: true, status: 200, key: key, person: person };
    var bounded = function (o) { return limits.boundedGet(o); };
    var row = relayKeys.byKey(rootDir, key);
    if (!row) return bounded(out);
    var router = deps && deps.router;
    return relaySummary(router).then(function (summary) {
      var mine = (summary.rows || []).filter(function (r) { return r.url === row.url; })[0];
      if (mine) out.relay = mine;
      return bounded(out);
    });
  }


  function fullWords(root) { try { return nodeStore.open(root).neverShedFullWords(); } catch (e) { return 'memory is full of the people you added'; } }
  function handlePeer(req, res, readJsonBody, action, deps) {
    readJsonBody(req).then(function (body) {
      var publicKey = String((body && body.publicKey) || '').trim();
      if (!publicKey) { fail(res, 400, 'publicKey required'); return; }
      if (auth.loadIdentity(rootDir).publicKey === publicKey) {
        fail(res, 400, 'that key is this node');
        return;
      }
      if (action === 'block' && !contactBook.byPublicKey(rootDir, publicKey)) {
        var heldLabel = String((body && body.publicLabel) || '');
        var heldBad = labelRefusal(heldLabel);
        if (heldBad) { fail(res, 400, heldBad); return; }
        contactBook.noteLabel(rootDir, publicKey, SPIRIT.normalizeString(heldLabel));
      }
      if (action === 'label') {
        var mine = String((body && body.myLabel) || '');
        if (!SPIRIT.normalizeString(mine)) {
          var had = contactBook.byPublicKey(rootDir, publicKey);
          if (!had) { fail(res, 404, 'no row for that key'); return; }
          mine = String(had.publicLabel || '');
          if (!SPIRIT.normalizeString(mine)) { fail(res, 400, 'that key has no public label to go back to'); return; }
        }
        var mineBad = labelRefusal(mine);
        if (mineBad) { fail(res, 400, mineBad); return; }
        var row = contactBook.setMyLabel(rootDir, publicKey, SPIRIT.normalizeString(mine));
        if (!row) { fail(res, 404, 'no row for that key'); return; }
        var caption = contactBook.labelForKey(rootDir, publicKey, row.publicLabel || '');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          publicKey: row.publicKey,
          myLabel: row.myLabel || '',
          caption: caption,
        }));
        contactRenames.note({ key: row.publicKey, caption: caption });
        try { contactBook.pushOwnNames(rootDir, row.publicKey); } catch (e) {  }
        return;
      }

      if (action === 'forget') {
        var relayRow = relayKeys.byKey(rootDir, publicKey);
        var relayOff = false;
        if (relayRow && relayRow.keep) {
          var off = relayRemove({ key: relayRow.url }, deps);
          if (!off.ok) { fail(res, off.status || 409, off.error || 'that relay stays on the list'); return; }
          relayOff = true;
        }
        var gone = contactBook.forget(rootDir, publicKey) || (relayOff ? { publicKey: publicKey, forgotten: true } : null);
        if (!gone) { fail(res, 404, 'no row for that key'); return; }
        try {
          var grantTable = nodeStore.open(rootDir).auth;
          grantTable.paths(publicKey).forEach(function (p) { if (grantTable.revoke(publicKey, p)) grantsRevoked.note({ key: publicKey, path: p }); });
        } catch (e) {  }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          publicKey: publicKey,
          forgotten: !!gone.forgotten,
          stillBlocked: !gone.forgotten,
        }));
        return;
      }

      var before = contactBook.byPublicKey(rootDir, publicKey);
      var adds = action === 'accept' ||
        (action === 'unblock' && before && before.keep);
      if (adds && !shadow(rootDir).roomToAdd(publicKey)) {
        fail(res, 507, fullWords(rootDir));
        return;
      }

      var row;
      if (action === 'block') row = contactBook.setBlocked(rootDir, publicKey, true);
      else if (action === 'unblock') row = contactBook.setBlocked(rootDir, publicKey, false);
      else row = contactBook.accept(rootDir, publicKey);
      if (!row) { fail(res, 404, 'no row for that key'); return; }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        publicKey: row.publicKey,
        keep: row.keep,
        blocked: contactBook.isBlocked(row),
      }));
    }).catch(function () {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid JSON body');
    });
  }

  function handleFaceable(req, res, readJsonBody) {
    return readJsonBody(req).then(function (body) {
      var key = String(body.key);
      var row = shadow(rootDir).get(key);
      if (!row) { res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ ok: false, code: 'no-such-contact', error: 'no row for that key' })); return; }
      if (body.faceable === true && row.relay !== true) { res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ ok: false, code: 'not-a-relay', error: 'only a relay can be faceable' })); return; }
      if (body.faceable === true && row.seated !== true) { res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ ok: false, code: 'no-seat', error: 'this node holds no seat on that relay' })); return; }
      shadow(rootDir).set(key, { faceable: body.faceable === true });
      if (body.faceable !== true && row.relay === true) { var faceAt = relayKeys.byKey(rootDir, key); if (faceAt && faceAt.url) relayKeys.keepFace(rootDir, faceAt.url, ''); }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ key: key, faceable: body.faceable === true }));
    });
  }

  function handleContact(req, res, readJsonBody) {
    readJsonBody(req).then(function (body) {
      var publicKey = String((body && body.publicKey) || '').trim();
      if (!publicKey) {
        fail(res, 400, 'publicKey required');
        return;
      }
      var givenBad = labelRefusal((body && body.publicLabel) || '');
      if (givenBad) { fail(res, 400, givenBad); return; }
      var wantedUrl = String((body && body.url) || '').trim().replace(/\/+$/, '');
      var target = wantedUrl || loadRelayUrl(rootDir);
      if (!target) { fail(res, 503, 'no relay url in the relay list of this node'); return; }
      try { assertRelayUrl(target); }
      catch (e) { fail(res, 503, String(e.message || e)); return; }

      guarded(res, target, function (url) {
        if (auth.loadIdentity(rootDir).publicKey === publicKey) {
          fail(res, 400, 'that key is this node');
          return;
        }

        if (!shadow(rootDir).roomToAdd(publicKey)) {
          fail(res, 507, fullWords(rootDir));
          return;
        }
        var row = contactBook.acquire(rootDir, {
          publicKey: publicKey,
          publicLabel: SPIRIT.normalizeString((body && body.publicLabel) || ''),
          relay: url,
        });


        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          publicKey: row.publicKey,
          publicLabel: row.publicLabel,
          keep: row.keep,
        }));
      });
    }).catch(function () {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid JSON body');
    });
  }



  function adoptClaim(ev) {
    if (!ev || ev.kind !== 'claim' || !ev.key || ev.owner) return null;
    if (auth.loadIdentity(rootDir).publicKey === String(ev.key)) return null;
    try {
      if (!shadow(rootDir).roomToAdd(String(ev.key))) return null;
      return contactBook.acquire(rootDir, {
        publicKey: String(ev.key), publicLabel: String(ev.label || ''), relay: ev.relay || '',
      });
    } catch (e) { return null; }
  }

  function handleNodeCard(req, res) {
    var card = nodeCard.read(rootDir);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(card));
  }

  function handleNodeName(req, res, readJsonBody) {
    readJsonBody(req).then(function (body) {
      var said = nodeCard.setName(rootDir, body && body.name);
      res.writeHead(said.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(said.status < 400 ? { name: said.name } : { error: said.error }));
    }).catch(function () { fail(res, 400, 'Invalid JSON body'); });
  }

  function handleNodeDescription(req, res, readJsonBody) {
    readJsonBody(req).then(function (body) {
      var said = nodeCard.setDescription(rootDir, body && body.description);
      res.writeHead(said.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(said.status < 400 ? { description: said.description } : { error: said.error }));
    }).catch(function () { fail(res, 400, 'Invalid JSON body'); });
  }

  function sendPacket(router, relayUrl, toKey, text, how) {
    return router.post(relayUrl, toKey, text, how);
  }
  var PATIENCE_MAX_MS = 10 * 60 * 1000;


  function walkRelays(router, q, onRow) {
    if (!router) return Promise.resolve();
    var myKey = auth.loadIdentity(rootDir).publicKey;
    var found = Object.create(null);
    var labels = Object.create(null);
    ownerBadge.loadRelays(rootDir).forEach(function (x) { if (x && x.url) labels[x.url] = x.label || ''; });
    return Promise.all(ownerBadge.configuredUrls(rootDir).map(function (url) {
      var relayKey = relayKeys.pinned(rootDir, url);
      if (!relayKey) return Promise.resolve(null);
      var asked = systemCall('search', { q: q });
      return sendPacket(router, url, relayKey, asked.text, { call: asked.call }).then(function (answer) {
        var said = null;
        try { said = JSON.parse((answer && answer.text) || ''); } catch (e) { said = null; }
        var out = (said && said.body) || {};
        if (!out || out.ok !== true) return;
        (out.matches || []).forEach(function (p) {
          if (!p || !p.publicKey || p.publicKey === myKey || found[p.publicKey]) return;
          if (p.present === false) return;
          if (typeof router.heard === 'function') {
            try { router.heard(url, p.publicKey); } catch (e) {  }
          }
          found[p.publicKey] = true;
          onRow({
            publicKey: p.publicKey,
            publicLabel: p.publicLabel || '',
            atKey: p.via || relayKey || '',
            relay: url,
            relayLabel: labels[url] || '',
            present: true,
          });
        });
      }).catch(function () {  });
    }));
  }


  function handleStatus(req, res, readJsonBody, deps) {
    Promise.resolve()
      .then(function () { return readJsonBody(req); })
      .catch(function () { return {}; })
      .then(function (body) { statusFor(res, (body && body.name) || '', deps); });
  }

  function relayRows(router) {
    var me = auth.loadIdentity(rootDir);
    var held = Object.create(null);
    var reports = {};
    if (router && typeof router.relaysHeld === 'function') {
      router.relaysHeld().forEach(function (u) { held[ownerBadge.normalizeUrl(u)] = true; });
    }
    if (router && typeof router.relayStatus === 'function') reports = router.relayStatus() || {};
    var seated = Object.create(null);
    relayKeys.seatedUrls(rootDir).forEach(function (u) { seated[ownerBadge.normalizeUrl(u)] = true; });
    return ownerBadge.loadRelays(rootDir).map(function (relay) {
      var url = relay.url;
      var row = { url: url, label: relay.label, status: held[url] ? 200 : 0, owned: !!reports[url] };
      row.services = router && typeof router.servicesOf === 'function' ? router.servicesOf(url) : { sendMail: false, face: false };
      row.claimed = row.owned || !!seated[url];
      var starRow = relayKeys.byUrl(rootDir, url);
      row.key = starRow ? starRow.key : '';
      row.mine = !!(starRow && starRow.mine);
      row.faceable = !!(starRow && starRow.faceable);
      row.ownerLabel = router && typeof router.ownerLabelOf === 'function' ? router.ownerLabelOf(url) : '';
      row.ownerKey = router && typeof router.ownerKeyOf === 'function' ? router.ownerKeyOf(url) : '';
      if (row.claimed) {
        var seatLabel = relayKeys.seatLabel(rootDir, url);
        row.roll = {
          owner: row.owned ? seatLabel : '',
          ownerKey: row.owned ? me.publicKey : '',
          relayKey: relayKeys.pinned(rootDir, url),
          relayLabel: router && typeof router.labelOf === 'function' ? router.labelOf(url) : '',
          myLabel: seatLabel,
        };
        row.claimedLabel = seatLabel;
        var face = relayKeys.faceOf(rootDir, url);
        row.face = { name: face ? face.name : '', email: '' };
      } else {
        row.error = 'no row here';
      }
      return row;
    });
  }
  function relaySummary(router) {
    return Promise.resolve(ownerBadge.summarize(relayRows(router)));
  }
  function relayFacts(router, url) {
    var going = ownerBadge.normalizeUrl(String(url || ''));
    var row = relayRows(router).filter(function (r) { return r.url === going; })[0];
    if (!row) return null;
    var facts = Object.assign({}, row);
    delete facts.face;
    delete facts.error;
    return facts;
  }

  function relayRemove(body, deps) {
    var url = ownerBadge.normalizeUrl(String((body && body.key) || ''));
    var router = deps && deps.router;
    var reports = router && typeof router.relayStatus === 'function' ? (router.relayStatus() || {}) : {};
    var out = ownerBadge.removeRelay(rootDir, url, { owned: !!reports[url] });
    if (out.ok) {
      try { relayKeys.unseat(rootDir, out.key); }
      catch (e) {  }
    }
    return out;
  }

  function relayAdd(body, deps) {
    var url = String((body && body.url) || '').trim().replace(/\/+$/, '');
    var label = String((body && body.label) || '').trim();
    if (!label) return Promise.resolve({ ok: false, status: 400, error: 'a label is required' });
    var labelBad = labelProblem(label);
    if (labelBad) return Promise.resolve({ ok: false, status: 400, error: labelBad });
    try { assertRelayUrl(url); }
    catch (e) { return Promise.resolve({ ok: false, status: 400, error: e.message }); }
    if (!deps || !deps.router || typeof deps.router.relayKey !== 'function') {
      return Promise.resolve({ ok: false, status: 503, error: 'no router to ask the relay with' });
    }
    return deps.router.relayKey(url).then(function (card) {
      if (!relayKeys.list(rootDir, url, label, card.relayPublicKey)) {
        return { ok: false, status: 409, error: 'that relay could not be listed under its key' };
      }
      return { ok: true, status: 200, url: url, relayKey: card.relayPublicKey };
    }, function (e) {
      return { ok: false, status: 502, error: 'no card from that relay: ' + ((e && e.message) || 'no answer') };
    });
  }

  var joinAskedOf = '';
  function relayJoin(body, deps) {
    var url = String((body && body.url) || '').trim().replace(/\/+$/, '') || (body && body.code ? joinAskedOf : '');
    var email = String((body && body.email) || '').trim();
    var code = String((body && body.code) || '').trim();
    var router = deps && deps.router;
    if (!url) return Promise.resolve({ ok: false, status: 400, error: 'which relay? give its url' });
    if (!email && !code) return Promise.resolve({ ok: false, status: 400, error: 'an email to ask with, or the code from the mail' });
    if (!router || typeof router.join !== 'function') return Promise.resolve({ ok: false, status: 503, error: 'this node has no router to join with' });
    var link = String((body && body.link) || '').trim() ||
      ('http://127.0.0.1:' + (Number(deps && deps.port) || 0) + '/?app=join');
    return Promise.resolve().then(function () { return router.join(url, email, link, code); }).then(function (said) {
      if (!code) {
        if (said.ok) joinAskedOf = url;
        return said.ok ? { ok: true, status: 200, url: url } : { ok: false, status: said.status || 502, error: said.error || 'the relay refused' };
      }
      if (!said.ok) return { ok: false, status: said.status || 502, error: said.error || 'the relay refused' };
      var label = String((said.peer && said.peer.publicLabel) || '');
      try { ownerBadge.addRelay(rootDir, url, '', said.relayPublicKey || ''); } catch (e) {  }
      try { relayKeys.seat(rootDir, url); } catch (e) {  }
      if (deps.probe) { try { router.startStreams(deps.probe); } catch (e) {  } }
      joinAskedOf = '';
      return { ok: true, status: said.status === 200 ? 200 : 201, url: url, label: label };
    }, function (e) {
      return { ok: false, status: 502, error: 'no answer from that relay: ' + ((e && e.message) || 'no answer') };
    });
  }

  var JOIN_NEXT = {
    400: 'Correct the address and start the node again with --email <address>.',
    409: 'This node already holds a seat there; start it without --email.',
    429: 'Wait a minute, then start the node again.',
    502: 'Check the network, then start the node again.',
    503: 'This relay takes no join by email: ask its owner for an invite and claim a seat with it in Contacts.',
    507: 'Ask its owner for room, or join another relay from Contacts.',
  };
  function joinAtStart(email, deps) {
    var mail = String(email || '').trim();
    if (!mail) return Promise.resolve({ lines: [] });
    var seated = [];
    try { seated = relayKeys.seatedUrls(rootDir); } catch (e) { seated = []; }
    if (seated.length) return Promise.resolve({ lines: [] });
    var url = String((deps && deps.keptUrl) || ownerBadge.KEPT_RELAY.url).replace(/\/+$/, '');
    var host = url.replace(/^https?:\/\//, '');
    function refusedLine(status, why) { return { lines: [host + ' did not start the join: ' + why + '. ' + (JOIN_NEXT[status] || 'Start the node again, or join a relay from Contacts.')] }; }
    var router = deps && deps.router;
    var card = router && typeof router.relayKey === 'function'
      ? Promise.resolve().then(function () { return router.relayKey(url); })
      : Promise.resolve(null);
    return card.then(function (c) {
      var owner = !!(c && c.ownerKey && c.ownerKey === auth.loadIdentity(rootDir).publicKey);
      if (c && !owner && !(c.services && c.services.sendMail === true)) return refusedLine(503, 'this relay sends no mail, so it takes no join');
      return askJoin();
    }, function (e) {
      return refusedLine(502, 'no answer from that relay: ' + ((e && e.message) || 'no answer'));
    });
    function askJoin() {
      return relayJoin({ url: url, email: mail }, deps).then(function (said) {
        if (said.ok) {
          return { lines: ['A mail to ' + mail + ' will arrive shortly from ' + host + '. Open its link on this computer within 10 minutes to connect this node to the network.'] };
        }
        return refusedLine(said.status, said.error || 'it refused');
      });
    }
  }

  function relayFace(body, deps) {
    var url = String((body && body.url) || '').trim().replace(/\/+$/, '');
    var name = String((body && body.name) || '').trim();
    if (!url || !name) return Promise.resolve({ ok: false, status: 400, error: 'a relay url and a face name are required' });
    if (!deps || !deps.router) return Promise.resolve({ ok: false, status: 503, error: 'no router to ask the relay with' });
    var row = relayKeys.byUrl(rootDir, url);
    if (!row) return Promise.resolve({ ok: false, status: 404, error: 'that relay is not on this node\'s list' });
    var holder = nodeStore.open(rootDir).contact.byFace(name.toLowerCase());
    if (holder && holder.publicKey !== row.key) return Promise.resolve({ ok: false, status: 409, error: 'this node holds that face name on another relay' });
    var made = systemCall('face', { name: name });
    return sendPacket(deps.router, row.url, row.key, made.text, { call: made.call }).then(function (answer) {
      if (!answer || !answer.ok) return { ok: false, status: (answer && answer.status) || 502, error: (answer && answer.error) || 'the relay did not answer' };
      var said = null;
      try { var env = arrivals.envelopeOf(answer.text); said = env ? env.body : null; } catch (e) { said = null; }
      if (!said || typeof said !== 'object') return { ok: false, status: 502, error: 'the relay answered something this node cannot read' };
      if (said.ok !== true) return { ok: false, status: said.status || 400, error: said.error || 'the relay refused' };
      return { ok: true, status: 200, url: row.url, name: said.name, email: said.email };
    }, function (e) {
      return { ok: false, status: 502, error: 'no answer from that relay: ' + ((e && e.message) || 'no answer') };
    });
  }

  var LEAVE_ASK_MS = 3000;
  function relayLeave(body, deps) {
    var url = ownerBadge.normalizeUrl(String((body && body.key) || ''));
    if (!url) return Promise.resolve({ ok: false, status: 400, error: 'which relay? give its key, its url' });
    if (!deps || !deps.router) return Promise.resolve({ ok: false, status: 503, error: 'no router to ask the relay with' });
    var row = relayKeys.byUrl(rootDir, url);
    if (!row || !row.seated) return Promise.resolve({ ok: false, status: 404, error: 'this node holds no seat on that relay' });
    var reports = typeof deps.router.relayStatus === 'function' ? (deps.router.relayStatus() || {}) : {};
    if (reports[url]) return Promise.resolve({ ok: false, status: 409, error: 'you own this relay: its owner keeps his seat' });
    var me = auth.loadIdentity(rootDir);
    var made = systemCall('remove.peer', { key: me.publicKey });
    function shed() {
      relayKeys.unseat(rootDir, row.url);
      relayKeys.keepFace(rootDir, row.url, '');
      return { ok: true, status: 200, key: row.url };
    }
    return new Promise(function (resolve) {
      var timer = setTimeout(function () { resolve(shed()); }, LEAVE_ASK_MS);
      if (timer && typeof timer.unref === 'function') timer.unref();
      var done = function () { clearTimeout(timer); resolve(shed()); };
      sendPacket(deps.router, row.url, row.key, made.text, { call: made.call }).then(done, done);
    });
  }

  function statusFor(res, name, deps) {
    var me = auth.loadIdentity(rootDir);
    ownerBadge.probe(rootDir, relayKeyAsk(deps && deps.router), me.publicKey)
      .then(function (summary) {

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          name: name,
          rows: summary.rows,
          ownedUrls: summary.ownedUrls,
          claimedUrls: summary.claimedUrls,
          mustPick: summary.mustPick,
          relayStatus: (deps && deps.router && deps.router.relayStatus)
            ? deps.router.relayStatus()
            : {},
        }));
      })
      .catch(function (err) { fail(res, 502, String(err.message || err)); });
  }

  return {
    handleClaim: handleClaim,
    handlePost: handlePost,
    chooseRoute: chooseRoute,
    handleStatus: handleStatus,
    relayRemove: relayRemove,
    relayLeave: relayLeave,
    relayAdd: relayAdd,
    relayFace: relayFace,
    relayJoin: relayJoin,
    joinAtStart: joinAtStart,
    relayFacts: relayFacts,
    contactSearch: contactSearch,
    contactGet: contactGet,
    handleContact: handleContact,
    handleFaceable: handleFaceable,
    handlePeer: handlePeer,
    handleNodeCard: handleNodeCard,
    adoptClaim: adoptClaim,
    handleNodeName: handleNodeName,
    handleNodeDescription: handleNodeDescription,
    contactRenames: contactRenames,
    grantsRevoked: grantsRevoked,
  };
}

module.exports = {
  createHub: createHub,
  relayRequest: relayRequest,
  relayKeyAsk: relayKeyAsk,
  buildPeople: buildPeople,
  contactLabel: contactLabel,
  searchPeople: searchPeople,
  frontDoor: frontDoor,
  remember: remember,
  shadow: shadow,
  learnPresence: learnPresence,
};
