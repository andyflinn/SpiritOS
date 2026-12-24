'use strict';
(function () {


const isNode = typeof process !== 'undefined' && !!process.versions && !!process.versions.node;
const auth = isNode ? spirit.requireScript('spirit/relayAuth/script.js') : null;
const relayKeys = isNode ? spirit.requireScript('spirit/peer/relay/key/script.js') : null;

function normalizeUrl(u) {
  return String(u == null ? '' : u).trim().replace(/\/+$/, '');
}

function isPublicRelay(url) {
  var target;
  try { target = new URL(String(url || '')); }
  catch (e) { return false; }
  if (target.protocol !== 'https:' && target.protocol !== 'http:') return false;
  var host = String(target.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return false;
  return target.protocol === 'https:';
}

var REFUSE_OWNED = 'you cannot remove a relay you own';
function removalRefusal(relays, url) {
  if (!Array.isArray(relays)) return 'this node must keep one public relay';
  var going = normalizeUrl(String(url || ''));
  if (going === normalizeUrl(KEPT_RELAY.url)) return 'noderoutes.net is kept on every node';
  var row = relays.filter(function (r) { return normalizeUrl(String((r && r.url) || r || '')) === going; })[0] || null;
  if (row && row.owned) return REFUSE_OWNED;
  var another = relays.some(function (r) {
    var u = normalizeUrl(String((r && r.url) || r || ''));
    return u !== going && isPublicRelay(u);
  });
  return another ? '' : 'this node must keep one public relay';
}


function loadRelays(rootDir) {
  try { return relayKeys.listed(rootDir); }
  catch (e) { return []; }
}

function configuredUrls(rootDir) {
  return loadRelays(rootDir).map(function (r) { return r.url; });
}

var KEPT_RELAY = { label: 'noderoutes', url: 'https://noderoutes.net',
  key: 'MCowBQYDK2VwAyEA+4mt2XtbJHPmiyCri6HRaA/PyH4EPGYE/ez+YpE72Ls=' };
var SEED_RELAYS = [KEPT_RELAY];

function ensureRelays(rootDir) {
  try { relayKeys.assertSeeds(rootDir, SEED_RELAYS); }
  catch (e) { return []; }
  return loadRelays(rootDir);
}


function addRelay(rootDir, url, label, relayKey) {
  var u = normalizeUrl(url);
  if (!u) return loadRelays(rootDir);
  relayKeys.list(rootDir, u, label, relayKey);
  return loadRelays(rootDir);
}

function removeRelay(rootDir, url, opts) {
  var u = normalizeUrl(url);
  var rows = loadRelays(rootDir).map(function (r) {
    var row = { url: r.url, label: r.label };
    if (r.url === u) {
      row.owned = !!(opts && opts.owned);
    }
    return row;
  });
  if (!u) return { ok: false, status: 400, error: 'key required' };
  if (!rows.some(function (r) { return r.url === u; })) {
    return { ok: false, status: 404, error: 'no such relay' };
  }
  var why = removalRefusal(rows, u);
  if (why) return { ok: false, status: 409, error: why };
  relayKeys.unlist(rootDir, u);
  return { ok: true, status: 200, key: u };
}



function ownedBy(saidOwnerKey, myKey) {
  var said = String(saidOwnerKey || '');
  return !!(said && myKey && said === String(myKey));
}

function summarize(rows) {
  var ownedUrls = rows.filter(function (r) { return r.owned; })
    .map(function (r) { return r.url; });
  var claimedUrls = rows.filter(function (r) { return r.owned || r.claimed; })
    .map(function (r) { return r.url; });
  return {
    rows: rows,
    ownedUrls: ownedUrls,
    claimedUrls: claimedUrls,
    mustPick: ownedUrls.length > 1,
  };
}

function probe(rootDir, request, myKey, onBadge) {
  var relays = loadRelays(rootDir);

  var seated = Object.create(null);
  if (relayKeys) {
    relayKeys.seatedUrls(rootDir).forEach(function (u) { seated[u] = true; });
  }
  function hasSeat(url) {
    return !!(relayKeys && seated[relayKeys.normalizeUrl(url)]);
  }

  return Promise.all(relays.map(function (relay) {
    return Promise.resolve()
      .then(function () { return request(relay.url); })
      .then(function (answer) {
        var said = null;
        try { said = JSON.parse(answer && answer.text); }
        catch (e) { said = null; }

        var badge = {
          url: relay.url,
          label: relay.label,
          status: Number(answer && answer.status) || 0,
          owned: ownedBy(said && said.ownerKey, myKey),
        };

        badge.claimed = badge.owned || hasSeat(relay.url);
        if (relay.refused) {
          badge.refused = relay.refused;
          badge.claimed = false;
          badge.owned = false;
        }

        if (badge.claimed) {
          badge.roll = {
            owner: (said && said.ownerLabel) || '',
            ownerKey: (said && said.ownerKey) || '',
            relayKey: (said && said.relayPublicKey) || '',
            relayLabel: (said && said.relayLabel) || '',
            myLabel: relayKeys ? relayKeys.seatLabel(rootDir, relay.url) : '',
          };
          badge.claimedLabel = relayKeys ? relayKeys.seatLabel(rootDir, relay.url) : '';
        }
        if (!badge.owned && !badge.claimed) badge.error = 'no row here';
        if (typeof onBadge === 'function') { try { onBadge(badge); } catch (e) {  } }
        return badge;
      })
      .catch(function (err) {
        var down = {
          url: relay.url,
          label: relay.label,
          owned: false,
          status: 0,
          error: String((err && err.message) || err),
        };
        if (relay.refused) down.refused = relay.refused;
        return down;
      });
  })).then(summarize);
}

function chooseUrl(urls, wanted) {
  var w = normalizeUrl(wanted);
  if (w) {
    if (urls.indexOf(w) === -1) {
      return { ok: false, status: 403, error: 'url not in the relay list of this node' };
    }
    return { ok: true, url: w };
  }
  if (urls.length === 1) return { ok: true, url: urls[0] };
  if (urls.length === 0) {
    return { ok: false, status: 503, error: 'no relay url in the relay list of this node' };
  }
  return { ok: false, status: 400, error: 'pick a relay url' };
}

if (isNode) {
  module.exports = {
    normalizeUrl: normalizeUrl,
    removalRefusal: removalRefusal,
    isPublicRelay: isPublicRelay,
    loadRelays: loadRelays,
    ensureRelays: ensureRelays,
    addRelay: addRelay,
    removeRelay: removeRelay,
    configuredUrls: configuredUrls,
    KEPT_RELAY: KEPT_RELAY,
    SEED_RELAYS: SEED_RELAYS,
    summarize: summarize,
    ownedBy: ownedBy,
    probe: probe,
    chooseUrl: chooseUrl,
  };
} else if (typeof window !== 'undefined') {
  if (typeof module !== 'undefined' && module) module.exports = {
    normalizeUrl: normalizeUrl,
    removalRefusal: removalRefusal,
    isPublicRelay: isPublicRelay,
  };
}
}());
