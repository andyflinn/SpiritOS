'use strict';
const spiritTime = spirit.requireScript('spirit/time/script.js');

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const auth = spirit.requireScript('spirit/relayAuth/script.js');
const invites = spirit.requireScript('spirit/relay/invites/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const peerRank = spirit.requireScript('spirit/relay/peerRank/script.js');
const presence = spirit.requireScript('spirit/relay/presence/script.js');
const routerTable = spirit.requireScript('spirit/router/script.js');
const relayStatus = spirit.requireScript('spirit/relay/status/script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const faceRoute = spirit.requireScript('spirit/relay/faceRoute/script.js');
const relayConfig = spirit.requireScript('spirit/relay/configHelper/script.js');
const seal = spirit.requireScript('spirit/seal/script.js');
const nodeCard = spirit.requireScript('spirit/nodeCard/script.js');
const relayLimits = spirit.requireScript('spirit/relay/limits/script.js');
const RELAY_BRANCH = spirit.requireScript('spirit/relay/server/script.js');

var MAX_ROUTED_TEXT = limits.PAYLOAD_MAX;

var RANK_PAGE = 100;
var SEARCH_WORDS_MAX = 200;

var LABEL = spirit.requireScript('spirit/type/string/label/script.js');
var WORD = spirit.requireScript('spirit/type/string/word/script.js');
var EMAIL = spirit.requireScript('spirit/type/string/email/script.js');
function problemOf(T, v) { try { T.isValid(v); return ''; } catch (e) { return (e && e.message) || 'not valid'; } }

var LIMITS = spirit.requireScript('spirit/limits/script.js');
var SEAT_STREAMS = LIMITS.SEAT_STREAMS;
var MEMBER_BUSY_BYTES = LIMITS.ownIdleBytes() + SEAT_STREAMS * LIMITS.STREAM_BACKLOG_MAX;
var STREAM_BUSY_BYTES = MEMBER_BUSY_BYTES / SEAT_STREAMS;
function allowanceFor(ramLimitMB, atRestMB) {
  var m = LIMITS.membersFor(ramLimitMB, atRestMB);
  return m === null ? null : Math.max(1, m) * SEAT_STREAMS;
}

var STRANGER_BAN_START_MS = 20;
var STRANGER_BAN_MAX_MS = 3600000;



function onWire(m) {
  if (!m) return m;
  var out = {};
  Object.keys(m).forEach(function (k) { out[k] = m[k]; });
  out.claimed = Number(m.claimedAt) || 0;
  delete out.claimedAt;
  return out;
}
function createRelay(rootDir, deps) {
  deps = deps || {};
  var clock = typeof deps.now === 'function' ? deps.now : Date.now;
  rootDir = rootDir || spirit.runRoot;
  var store = {
    get members() { return nodeStore.open(rootDir).members; },
    get invites() { return nodeStore.open(rootDir).invites; },
    transaction: function (fn) { return nodeStore.open(rootDir).transaction(fn); },
    bytes: function () { return nodeStore.open(rootDir).members.bytes(); },
  };

  var activeRows = Object.create(null);
  function rememberActive(key) {
    var row = store.members.get(key);
    if (row) activeRows[key] = row;
    return row;
  }
  function forgetActive(key) { delete activeRows[key]; }
  function refreshActive(key) {
    if (activeRows[key]) rememberActive(key);
  }
  var ownerKey = '';
  var ownerFile = path.join(rootDir, 'spirit', 'state', 'owner.json');
  function readOwner() {
    var was = ownerKey;
    var key = auth.loadOwner(rootDir);
    if (!key && fs.existsSync(ownerFile)) return;
    ownerKey = key;
    try {
      var old = was && was !== ownerKey ? store.members.get(was) : null;
      if (old && old.publicLabel === 'owner') store.members.put({ publicKey: was, publicLabel: '', claimedAt: old.claimedAt, card: old.card });
      if (ownerKey && !store.members.get(ownerKey)) store.members.put({ publicKey: ownerKey, publicLabel: 'owner', claimedAt: Date.now(), card: '' });
    } catch (e) {  }
  }
  readOwner();
  var ownerWatch = null;
  try {
    var stateDir = path.join(rootDir, 'spirit', 'state');
    fs.mkdirSync(stateDir, { recursive: true });
    ownerWatch = fs.watch(stateDir, { persistent: false }, function (event, name) {
      if (name && String(name) !== 'owner.json') return;
      var was = ownerKey;
      readOwner();
      if (ownerKey && ownerKey !== was) { try { statusToOwner(); } catch (e) {  } }
    });
    ownerWatch.on('error', function () {  });
  } catch (e) { ownerWatch = null; }
  var strangers = [];

  function addressKey(address) {
    var a = String(address == null ? '' : address).trim().toLowerCase();
    var mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(a);
    if (mapped) return mapped[1];
    if (a.indexOf(':') === -1) return a;
    var zone = a.indexOf('%');
    if (zone !== -1) a = a.slice(0, zone);
    var halves = a.split('::');
    var head = halves[0] ? halves[0].split(':') : [];
    var tail = halves.length > 1 && halves[1] ? halves[1].split(':') : [];
    var groups = halves.length > 1
      ? head.concat(new Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), tail)
      : head;
    return groups.slice(0, 4).map(function (g) { return (parseInt(g, 16) || 0).toString(16); })
      .join(':') + '::/64';
  }

  var strangerBanMs = Number(deps && deps.strangerBanMs) > 0 ? Math.min(Number(deps.strangerBanMs), STRANGER_BAN_MAX_MS) : STRANGER_BAN_START_MS;
  function strangerSlots() {
    var members = 0;
    try { members = store.members.count(); } catch (e) { members = 0; }
    return Math.max(1, members);
  }

  function strangerAdmit(address) {
    var key = addressKey(address);
    var now = clock();
    var size = strangerSlots();
    if (strangers.length > size) strangers.length = size;
    var at = -1;
    for (var i = 0; i < strangers.length; i += 1) {
      if (strangers[i] && strangers[i].address === key) { at = i; break; }
    }
    if (at !== -1) {
      var e = strangers[at];
      if (now < e.last + e.ban) {
        e.ban = Math.min(e.ban * 2, STRANGER_BAN_MAX_MS);
        e.last = now;
        e.count += 1;
        return {
          ok: false, status: 429, error: 'too early — wait ' + e.ban + ' ms',
          code: 'address-too-early', retryAfterMs: e.ban,
        };
      }
      strangers[at] = { address: key, count: e.count + 1, last: now, ban: strangerBanMs };
      return { ok: true };
    }
    var slot = -1;
    for (var j = 0; j < size; j += 1) {
      var s = strangers[j];
      if (!s || now >= s.last + s.ban) { slot = j; break; }
    }
    if (slot === -1) {
      var soonest = null;
      strangers.forEach(function (s) {
        var left = s.last + s.ban - now;
        if (soonest === null || left < soonest) soonest = left;
      });
      return {
        ok: false, status: 503, error: 'busy', busy: true, code: 'address-busy',
        retryAfterMs: Math.max(0, soonest || 0),
      };
    }
    strangers[slot] = { address: key, count: 1, last: now, ban: strangerBanMs };
    return { ok: true };
  }

  var METER_SLOTS = 120;
  var METER_SLOTS_MIN = 20;
  var METER_SPAN_MIN_S = 120;
  var METER_SAMPLE_MAX_S = 5;
  var meter = { at: 0, slots: [], sampleS: 1 };

  function meterFloor(wantSlots, wantSampleS) {
    var sampleS = Math.min(Math.max(1, wantSampleS || 1), METER_SAMPLE_MAX_S);
    var slots = Math.max(METER_SLOTS_MIN, wantSlots || METER_SLOTS);
    var neededForSpan = Math.ceil(METER_SPAN_MIN_S / sampleS);
    return { slots: Math.max(slots, neededForSpan), sampleS: sampleS };
  }

  function meterNote(bytes) {
    var second = Math.floor(Date.now() / 1000);
    var head = meter.slots[meter.slots.length - 1];
    if (!head || head.second !== second) {
      head = { second: second, bytes: 0, posts: 0, peak: 0 };
      meter.slots.push(head);
      if (meter.slots.length > METER_SLOTS) meter.slots.shift();
    }
    head.bytes += bytes;
    head.posts += 1;
    var open = routes.size();
    if (open > head.peak) head.peak = open;
  }

  function meterRead() {
    var cut = Math.floor(Date.now() / 1000) - METER_SLOTS;
    var live = meter.slots.filter(function (s) { return s.second > cut; });
    var bytes = 0, posts = 0, peak = 0;
    live.forEach(function (s) {
      bytes += s.bytes; posts += s.posts;
      if (s.peak > peak) peak = s.peak;
    });
    return {
      seconds: live.length,
      bytes: bytes,
      posts: posts,
      peakRoutes: peak,
      bytesPerSec: live.length ? Math.round(bytes / live.length) : 0,
    };
  }

  var presentNow = presence.createRegistry({ others: function () { return (faceStreams ? faceStreams.size : 0) + (faceFeeds ? faceFeeds.size : 0); } });
  var routes = routerTable.createRouter({ selfKey: relayPublicKey() || '' });

  var config = deps.config || null;
  var atRestMB = 0;
  var allowance = config ? allowanceFor(config.ramLimitMB, atRestMB) : null;
  function setAllowance() {
    if (allowance) presentNow.setAllowed(allowance);
    if (allowance) { try { nodeStore.open(rootDir).setNeverShedCap(Math.floor(allowance / SEAT_STREAMS), 'this relay is full'); } catch (e) {  } }
  }
  setAllowance();
  function atRest(mb) {
    var n = Number(mb);
    if (!(n > 0)) return atRestMB;
    atRestMB = Math.round(n * 10) / 10;
    if (config) { allowance = allowanceFor(config.ramLimitMB, atRestMB); setAllowance(); }
    return atRestMB;
  }

  var discLimit = (function () {
    var limitMB = config && typeof config.discLimitMB === 'number' ? config.discLimitMB : null;
    var limitBytes = limitMB === null ? null : limitMB * 1024 * 1024;
    function used() {
      try { return store.bytes ? store.bytes() : 0; } catch (e) { return 0; }
    }
    return {
      limitMB: function () { return limitMB; },
      setLimitMB: function (mb) { limitMB = mb; limitBytes = mb * 1024 * 1024; },
      usedBytes: used,
      full: function () { return limitBytes !== null && used() >= limitBytes; },
    };
  }());

  var seats = (function () {
    function live(nowMs) {
      var at = nowMs == null ? Date.now() : nowMs;
      var rows;
      try { rows = invites.load(rootDir) || []; } catch (e) { return 0; }
      return rows.filter(function (row) {
        if (!row) return false;
        var ends = Number(row.expiresAt) || 0;
        return !(ends > 0) || ends > at;
      }).length;
    }
    function held() {
      try { return nodeStore.open(rootDir).neverShedCount(); } catch (e) { return 0; }
    }
    function members() { return allowance ? Math.floor(allowance / SEAT_STREAMS) : null; }
    return {
      allowance: function () { return allowance; },
      members: members,
      held: held,
      outstanding: live,
      free: function (nowMs) {
        if (!allowance) return null;
        return Math.max(0, members() - held() - live(nowMs));
      },
      fullForMembers: function () {
        return allowance !== null && held() >= members();
      },
    };
  }());

  function reconfigure(ask) {
    var measure = typeof deps.measure === 'function' ? deps.measure : null;
    var writeConfig = typeof deps.writeConfig === 'function' ? deps.writeConfig : null;
    var restart = typeof deps.restart === 'function' ? deps.restart : null;
    if (!config || !writeConfig) {
      return { ok: false, status: 501, error: 'this relay has no configuration file to write' };
    }

    var held = seats.held();
    var usedBytes = 0;
    try { usedBytes = store.bytes(); } catch (e) { usedBytes = 0; }

    var reading = ask.ramLimitMB === undefined && ask.discLimitMB === undefined;
    if (reading && ask.restart) {
      var alone = restart ? restart() : { will: false, why: 'this relay cannot restart itself' };
      return { ok: true, status: 200, restarting: !!(alone && alone.will), restartRefused: alone && alone.will ? undefined : ((alone && alone.why) || 'no restarter') };
    }
    if (reading) {
      var box = measure ? measure() : null;
      var room = box ? relayLimits.ceilings(box) : {};
      var readConfig = typeof deps.readConfig === 'function' ? deps.readConfig : null;
      var fileNow = null;
      try { fileNow = readConfig ? readConfig() : null; } catch (e) { fileNow = null; }
      var onFile = fileNow && typeof fileNow.ramLimitMB === 'number' ? fileNow : relayConfig.asked(config);
      return {
        ok: true,
        status: 200,
        source: config.source,
        onFile: { ramLimitMB: onFile.ramLimitMB, discLimitMB: onFile.discLimitMB },
        running: {
          ramLimitMB: config.ramLimitMB,
          discLimitMB: config.discLimitMB,
          allowance: allowance,
          members: seats.members(),
          atRestMB: atRestMB,
          seatStreams: SEAT_STREAMS,
          streamsPerMB: Math.round(1048576 / STREAM_BUSY_BYTES * 10) / 10,
          clamped: !!config.overflow,
        },
        room: {
          ramMaxMB: room.ramMaxMB,
          discMaxMB: room.discMaxMB,
          totalMB: box ? Math.floor(box.totalMB) : undefined,
          availableMB: box && box.availableMB !== undefined ? Math.floor(box.availableMB) : undefined,
          discTotalMB: box && box.discTotalMB !== undefined ? Math.floor(box.discTotalMB) : undefined,
          discFreeMB: box && box.discFreeMB !== undefined ? Math.floor(box.discFreeMB) : undefined,
          ramMarginMB: relayLimits.RAM_MARGIN_MB,
          discMarginMB: box && box.discFreeMB !== undefined
            ? Math.floor(Math.max(relayLimits.DISC_MARGIN_MB, box.discFreeMB * relayLimits.DISC_MARGIN_SHARE))
            : undefined,
          wouldDefaultTo: box ? relayLimits.defaults(box) : undefined,
        },
        roll: {
          members: held,
          discUsedMB: Math.round((usedBytes / (1024 * 1024)) * 100) / 100,
        },
      };
    }

    var wantRam = ask.ramLimitMB === undefined ? config.ramLimitMB : ask.ramLimitMB;
    var wantDisc = ask.discLimitMB === undefined ? config.discLimitMB : ask.discLimitMB;

    var checked = relayConfig.parse(
      JSON.stringify({ ramLimitMB: wantRam, discLimitMB: wantDisc }),
      measure ? measure() : null,
      { runningRamMB: config.ramLimitMB }
    );
    if (!checked.ok) return { ok: false, status: 400, error: checked.error };

    if (usedBytes > checked.config.discLimitMB * 1024 * 1024) {
      return {
        ok: false,
        status: 409,
        error: 'that disc figure is smaller than the roll: ' + held + ' member(s) occupy ' +
          Math.round((usedBytes / (1024 * 1024)) * 100) / 100 + ' MB, and you asked for ' +
          checked.config.discLimitMB + ' MB. Remove members first — nobody is evicted by a number.',
      };
    }
    var after = allowanceFor(checked.config.ramLimitMB, atRestMB);
    var afterMembers = after === null ? null : Math.floor(after / SEAT_STREAMS);
    if (afterMembers !== null && held > afterMembers) {
      return {
        ok: false,
        status: 409,
        error: 'that RAM figure serves ' + afterMembers + ' member(s) at ' + SEAT_STREAMS + ' streams each, and this relay has ' + held +
          ' member(s), so ' + (held - afterMembers) + ' could not be served. Remove members first — ' +
          'nobody is evicted by a number.',
      };
    }

    var wrote = writeConfig(checked.config);
    if (!wrote) {
      return { ok: false, status: 500, error: 'could not write spirit/state/config.json' };
    }

    var capMoved = null;
    if (checked.config.ramLimitMB > config.ramLimitMB && typeof deps.setServiceCap === 'function') {
      try { capMoved = deps.setServiceCap(2 * checked.config.ramLimitMB); } catch (e) { capMoved = false; }
    }

    var ramNow = checked.config.ramLimitMB >= config.ramLimitMB;
    var discNow = checked.config.discLimitMB >= config.discLimitMB;
    var nowBefore = { ramLimitMB: config.ramLimitMB, discLimitMB: config.discLimitMB, allowance: allowance };
    if (ramNow && checked.config.ramLimitMB !== config.ramLimitMB) {
      config.ramLimitMB = checked.config.ramLimitMB;
      allowance = allowanceFor(config.ramLimitMB, atRestMB);
      setAllowance();
    }
    if (discNow && checked.config.discLimitMB !== config.discLimitMB) {
      config.discLimitMB = checked.config.discLimitMB;
      discLimit.setLimitMB(config.discLimitMB);
    }
    var applies = ramNow && discNow ? 'now' : (!ramNow && !discNow ? 'next start' : 'memory ' + (ramNow ? 'now' : 'at the next start') + ', disc ' + (discNow ? 'now' : 'at the next start'));

    var answer = {
      ok: true,
      status: 200,
      applies: applies,
      ram: ramNow ? 'now' : 'next start',
      disc: discNow ? 'now' : 'next start',
      serviceCapMB: capMoved === null ? undefined : (capMoved ? 2 * checked.config.ramLimitMB : false),
      now: {
        ramLimitMB: nowBefore.ramLimitMB,
        discLimitMB: nowBefore.discLimitMB,
        allowance: nowBefore.allowance,
        members: held,
        discUsedMB: Math.round((usedBytes / (1024 * 1024)) * 100) / 100,
      },
      after: {
        ramLimitMB: checked.config.ramLimitMB,
        discLimitMB: checked.config.discLimitMB,
        allowance: after,
        members: afterMembers,
      },
    };

    if (ask.restart) {
      var plan = restart ? restart() : { will: false, why: 'this relay cannot restart itself' };
      answer.restarting = !!(plan && plan.will);
      if (!answer.restarting) answer.restartRefused = (plan && plan.why) || 'no restarter';
    }
    return answer;
  }


  function ownerLabel() {
    return ownerKey ? labelOf(findByKey(ownerKey)) : '';
  }

  function normalizeName(name) { return spirit.normalizeString(name); }
  function labelProblem(n) { return problemOf(LABEL, n); }
  function spokenOk(n) { return !!n && !problemOf(WORD, n); }

  function peerId(peer) {
    return (peer && peer.publicKey) || '';
  }

  function labelOf(peer) {
    return (peer && peer.publicLabel) || '';
  }


  function findByKey(publicKey) {
    if (!publicKey) return null;
    return activeRows[publicKey] || store.members.get(publicKey);
  }

  function findByLabel(label) {
    var hits = store.members.byLabel(normalizeName(label), 2);
    return hits.length === 1 ? hits[0] : null;
  }



  function relayPublicKey() {
    var id = auth.loadIdentity(rootDir);
    return (id && id.publicKey) || null;
  }

  function relaySealKey() {
    var id = auth.loadIdentity(rootDir);
    return (id && id.sealPublicKey) || null;
  }



  function relayLabel() {
    var id = auth.loadIdentity(rootDir);
    var name = String((id && id.name) || '').trim();
    return name === 'relay' ? '' : name;
  }

  function ownerPublic() {
    return { ownerKey: ownerKey || '', ownerLabel: ownerLabel() };
  }



  function setRelayLabel(next, hash) {
    var id = auth.loadIdentity(rootDir);
    if (!id) return { ok: false, status: 409, error: 'this relay has no key yet' };

    var wanted = normalizeName(next);
    var bad = labelProblem(wanted);
    if (bad) return { ok: false, status: 400, error: bad };

    var was = relayLabel();
    id.name = wanted;
    try { auth.saveIdentity(rootDir, id); }
    catch (e) { return { ok: false, status: 500, error: 'could not write identity.json' }; }

    ownerEvent('relay-renamed', { was: was, label: wanted, cause: hash });
    return { ok: true, status: 200, label: wanted };
  }

  function snapshot() {
    return {
      owner: ownerLabel() || null,
      mode: ownerKey ? 'keys' : 'unclaimed',
      relayPublicKey: relayPublicKey(),
      relayLabel: relayLabel(),
      peers: store.members.count(),

      seats: seats.allowance() === null ? undefined : {
        held: seats.held(),
        outstanding: seats.outstanding(),
        allowance: seats.allowance(),
        members: seats.members(),
        free: seats.free(),
      },
    };
  }


  function redeem(token, label) {
    var found = invites.match(rootDir, token, label);
    invites.sweepExpired(rootDir);
    return found;
  }

  function cardFor(publicKey, cardText) {
    if (!cardText) return '';
    var card = nodeCard.verify(cardText);
    return (card && card.publicKey === publicKey) ? String(cardText) : '';
  }

  function seatsFull() {
    return {
      ok: false,
      status: 507,
      error: 'this relay is full: ' + seats.held() + ' of ' + seats.members() +
        ' members, which is what ' + (config && config.ramLimitMB) +
        ' MB of RAM can serve at once, three streams each. Its owner must raise ramLimitMB or remove members.',
    };
  }

  function discFull() {
    return {
      ok: false,
      status: 507,
      error: 'this relay is full: its state is at the configured disc limit of ' +
        discLimit.limitMB() + ' MB. Its owner must raise discLimitMB or remove members.',
    };
  }

  function claimAttempt(name, sig, publicKey, clientKey, inviteToken, inviteLabel, seen, claimedCard, joined) {
    var inviteRow = null;
    var asSent = typeof name === 'string' ? name : '';
    var n = normalizeName(name);
    var onInvite = normalizeName(inviteLabel);
    seen.label = n;
    seen.invite = onInvite;
    var badLabel = labelProblem(n);
    if (badLabel) return { ok: false, status: 400, error: badLabel };
    if (!ownerKey) {
      return { ok: false, status: 503, error: store.members.count() > 0
        ? 'relay has members but no owner — restore owner.json over SSH'
        : 'relay has no owner — the owner is written at install, not claimed' };
    }
    var ownerClaim = publicKey === ownerKey;
    if (!ownerClaim && seats.fullForMembers()) return seatsFull();
    if (!ownerClaim && discLimit.full()) return discFull();
    if (!publicKey || (!sig && !joined)) {
      return { ok: false, status: 400, error: 'claim needs publicKey and sig' };
    }
    if (!joined && !auth.verify(publicKey, auth.claimMessage(asSent), sig)) {
      return { ok: false, status: 403, error: 'bad claim signature' };
    }
    seen.gate = true;

    if (!ownerClaim && !joined) {
      if (!inviteToken) {
        return { ok: false, status: 403, error: 'invite required' };
      }
      if (!onInvite) {
        return { ok: false, status: 400, error: 'invite label required' };
      }
      var keysInvite = redeem(inviteToken, onInvite);
      if (!keysInvite.ok) return keysInvite;
      inviteRow = keysInvite.invite;
    }

    if (!publicKey) {
      return { ok: false, status: 400, error: 'claim needs publicKey' };
    }
    var held = findByKey(publicKey);
    if (held && !(ownerClaim && held.publicLabel === 'owner' && !held.card)) {
      return { ok: false, status: 409, error: 'key already claimed', peer: onWire(held) };
    }

    if (!ownerClaim && seats.fullForMembers()) return seatsFull();
    if (!ownerClaim && discLimit.full()) return discFull();

    if (inviteRow) {
      var burned = invites.consume(rootDir, inviteRow.token);
      if (!burned) {
        return { ok: false, status: 403, error: 'invite already used' };
      }
    }

    var peer = {
      publicLabel: n,
      publicKey: publicKey,
      claimedAt: Date.now(),
      card: cardFor(publicKey, claimedCard),
    };
    store.members.put(peer);
    return { ok: true, status: 201, peer: onWire(peer), owner: ownerClaim };
  }

  function guardWrite(what, fn) {
    try {
      return fn();
    } catch (e) {
      var said = String((e && e.message) || e);
      if (nodeStore.isDiscFailure(e)) {
        try { console.error('relay: cannot write its own state (' + what + '): ' + said); } catch (e2) {  }
        return {
          ok: false,
          status: 507,
          error: 'this relay cannot write its own state — its disc may be full or read-only. ' +
            'It is still forwarding, but it can take nobody new until its owner frees space.',
        };
      }
      throw e;
    }
  }

  function claim(name, sig, publicKey, clientKey, inviteToken, inviteLabel, card, joined) {
    var seen = { gate: false, label: '', invite: '' };
    var out = guardWrite('claim', function () {
      return claimAttempt(name, sig, publicKey, clientKey, inviteToken, inviteLabel, seen, card, joined === true);
    });
    if (seen.gate) {
      ownerEvent(out && out.ok ? 'claim' : 'claim-refused', {
        label: seen.label,
        invite: seen.invite,
        key: (out && out.ok && out.peer && out.peer.publicKey) || publicKey || '',
        owner: !!(out && out.ok && out.owner),
        why: (out && out.ok) ? '' : String((out && out.error) || ''),
      });
    }
    if (out && out.ok && out.peer && out.peer.publicKey) {
      if (presentNow.isPresent(out.peer.publicKey)) rememberActive(out.peer.publicKey);
      announceMember(out.peer.publicKey, seen.label || out.peer.publicLabel || '');
    }
    return out;
  }

  function announceMember(key, label) {
    var k = String(key || '').trim();
    if (!k) return 0;
    var row = { key: k, at: mineKey(), label: String(label || ''), seen: Date.now() };
    if (presentNow.isPresent(k)) row.present = true;
    return presentNow.broadcast('route', row, function (id) {
      return id !== k;
    });
  }

  function mint(ownerName, label, days, token, cause) {
    var owner = normalizeName(ownerName);
    var lbl = normalizeName(label);
    var tok = invites.normalizeToken(token);
    if (!ownerKey) {
      return { ok: false, status: 403, error: 'no owner key on this relay' };
    }
    if (!spokenOk(lbl)) return { ok: false, status: 400, error: 'bad label' };
    if (tok && !spokenOk(tok)) return { ok: false, status: 400, error: 'bad token' };
    if (!owner) {
      return { ok: false, status: 403, error: 'not the owner' };
    }

    var room = seats.free();
    if (room !== null && room <= 0) {
      return {
        ok: false,
        status: 507,
        error: 'this relay is full: ' + seats.held() + ' members and ' +
          seats.outstanding() + ' invites outstanding, against ' + seats.members() +
          ' seats. Minting now would promise a seat that does not exist — ' +
          'raise ramLimitMB, remove members, or let invites expire.',
      };
    }
    var written = guardWrite('mint', function () {
      return invites.add(rootDir, {
        label: lbl,
        days: days,
        token: tok,
        invitedBy: owner,
      });
    });
    if (written && written.ok === false) return written;
    var row = written;
    ownerEvent('invite-minted', { invite: row.label, expires: Number(row.expiresAt) || 0, cause: cause });
    return {
      ok: true,
      status: 201,
      invite: {
        token: row.token,
        label: row.label,
        expires: Number(row.expiresAt) || 0,
        invitedBy: row.invitedBy,
      },
    };
  }



  function senderIdentity(token) {
    var t = String(token == null ? '' : token).trim();

    if (ownerKey && t === ownerKey) {
      return { id: ownerKey, label: ownerLabel(), publicKey: ownerKey, owner: true };
    }
    if (!t) return null;
    var mine = relayPublicKey();
    if (mine && t === mine) return { id: mine, label: relayLabel(), publicKey: mine, owner: false, self: true };

    var peer = findByKey(t);
    if (!peer || !peer.publicKey) return null;
    return {
      id: peer.publicKey,
      label: labelOf(peer),
      publicKey: peer.publicKey,
      owner: false,
      peer: peer,
    };
  }

  function senderIdentityOr(token) {
    return senderIdentity(token);
  }


  var heldOnPost = Object.create(null);

  function holdOnPost(hash, grantedMs) {
    return new Promise(function (resolve) {
      var slot = { resolve: resolve, timer: null };
      heldOnPost[hash] = slot;
      var wait = typeof grantedMs === 'number' && grantedMs > 0 ? grantedMs : routerTable.DEFAULT_TTL_MS;
      slot.timer = setTimeout(function () {
        if (heldOnPost[hash] !== slot) return;
        delete heldOnPost[hash];
        resolve({ ok: false, status: 504, hash: hash, error: 'no answer yet' });
      }, wait);
      if (slot.timer && typeof slot.timer.unref === 'function') slot.timer.unref();
    });
  }

  function settleOnPost(hash, packet) {
    var slot = heldOnPost[hash];
    if (!slot) return false;
    delete heldOnPost[hash];
    if (slot.timer) clearTimeout(slot.timer);
    slot.resolve(Object.assign({ ok: true, status: 200 }, packet));
    return true;
  }

  function renameSelf(who, wanted, cause) {
    if (!who || !who.publicKey) {
      return { ok: false, status: 403, error: 'no such peer' };
    }
    var next = normalizeName(wanted);
    var badNext = labelProblem(next);
    if (badNext) return { ok: false, status: 400, error: badNext };

    var row = findByKey(who.publicKey);
    if (!row) return { ok: false, status: 404, error: 'no such peer' };
    if (labelOf(row) === next) {
      return { ok: true, status: 200, label: next, unchanged: true };
    }

    invites.sweepExpired(rootDir);
    var reserved = invites.load(rootDir).some(function (r) {
      return r && normalizeName(r.label) === next;
    });
    if (reserved) {
      return { ok: false, status: 409, error: 'name reserved by a live invite' };
    }


    var was = labelOf(row);
    store.members.put({
      publicKey: row.publicKey, publicLabel: next, claimedAt: row.claimedAt,
    });
    refreshActive(row.publicKey);

    ownerEvent('peer-renamed', { key: who.publicKey, was: was, label: next, cause: cause });
    announceMember(who.publicKey, next);

    return { ok: true, status: 200, label: next, was: was };
  }

  function faceSelf(who, wanted) {
    if (!who || !who.publicKey) return { ok: false, status: 403, error: 'no such peer' };
    var name = faceRoute.faceLabel(wanted);
    if (!name) return { ok: false, status: 400, error: 'a face name is one label of letters, digits and hyphens' };
    var mine = store.members.get(who.publicKey);
    if (!mine) return { ok: false, status: 404, error: 'no such peer' };
    var email = mine.emailVerified ? mine.email : '';
    if (!email) return { ok: false, status: 400, error: 'no verified email on file for this member: add an email address in Contacts first' };
    var holder = store.members.byFace(name);
    if (holder && holder.publicKey !== who.publicKey) return { ok: false, status: 409, error: 'that face name is held by another member' };
    var wrote = guardWrite('face name', function () { return store.members.setFace(who.publicKey, name, email); });
    if (wrote && wrote.ok === false) return wrote;
    if (!wrote) return { ok: false, status: 409, error: 'that face name is held by another member' };
    refreshActive(who.publicKey);
    return { ok: true, status: 200, name: name, email: email };
  }

  function forgetPeer(peerKey, cause) {
    var key = String(peerKey == null ? '' : peerKey).trim();
    if (!key) return { ok: false, status: 400, error: 'peer key required' };

    var target = findByKey(key);
    if (!target) return { ok: false, status: 404, error: 'no such peer' };


    if (ownerKey && key === ownerKey) {
      return { ok: false, status: 403, error: 'the owner cannot be removed' };
    }

    var label = labelOf(target);
    store.members.remove(key);


    var revoked = invites.revokeInvite(rootDir, label);
    invites.sweepExpired(rootDir);

    if (presentNow.isPresent(key)) {
      presentNow.disconnect(key, null);
    }
    forgetActive(key);

    presentNow.broadcast('presence', { key: key, present: false, gone: true });

    ownerEvent('peer-removed', {
      label: label,
      key: key,
      invitesRevoked: revoked,
    });

    return {
      ok: true,
      status: 200,
      removed: { key: key, label: label },
      invitesRevoked: revoked,
    };
  }


  function postedToSelf(toToken) {
    var mine = relayPublicKey();
    return !!mine && String(toToken || '') === mine;
  }

  function isOwner(who) {
    return !!ownerKey && !!who && who.publicKey === ownerKey;
  }


  function replyAsRelay(innerHash, requester, status, error) {
    var mine = auth.loadIdentity(rootDir);
    if (!mine || !mine.privateKey) return false;
    var errorText = JSON.stringify({ v: 1, body: { ok: false, status: status, error: String(error), relayed: true } });
    return !!presentNow.send(requester, 'reply', {
      hash: innerHash,
      from: mine.publicKey,
      text: errorText,
      sig: auth.sign(mine.privateKey, auth.receiptMessage(innerHash, errorText)),
    });
  }

  function mineKey() {
    var mine = auth.loadIdentity(rootDir);
    return (mine && mine.publicKey) || '';
  }

  var MATCH_BUDGET = limits.PLAINTEXT_MAX - 512;


  function asCalled(plain, named) {
    var parsed = null;
    try { parsed = JSON.parse(String(plain || '')); } catch (e) { return null; }
    var m = parsed && typeof parsed.call === 'string' ? /^spirit\.relay\.([a-z][A-Za-z]*(?:\.[a-z][A-Za-z]*)*)$/.exec(parsed.call) : null;
    if (!m || parsed.call !== named || Object.keys(parsed).some(function (k) { return k !== 'call' && k !== 'args'; })) return null;
    var args = parsed.args && typeof parsed.args === 'object' && !Array.isArray(parsed.args) ? parsed.args : {};
    var verb = m[1].replace(/\.([a-z])/g, function (all, c) { return c.toUpperCase(); });
    var body = {};
    if (verb === 'card') body.card = args.card !== undefined ? args.card : true;
    else body[verb] = args;
    return JSON.stringify({ v: 1, body: body });
  }
  function openSelfAsk(text, who, named) {
    var notCalled = { refusal: { ok: false, status: 400, error: 'a relay is asked by its verb: the call that names it, its text the same call' } };
    if (seal.isSealed(text)) {
      var mine = auth.loadIdentity(rootDir);
      var got = mine && seal.open(mine.sealPrivateKey, who && who.id, mine.publicKey, text);
      if (!got) return { refusal: { ok: false, status: 400, error: 'this did not open for me' } };
      var opened = asCalled(got.text, named);
      return opened === null ? notCalled : { plain: opened };
    }
    var plainAsk = asCalled(text, named);
    if (plainAsk === null) return notCalled;
    if (isCardAsk(plainAsk)) return { plain: plainAsk };
    return { refusal: {
      ok: false, status: 400,
      error: 'unsealed posts are refused — seal to the cipher key this relay publishes',
    } };
  }

  function selfAskVerbCount(plain) {
    var parsed = null;
    try { parsed = JSON.parse(String(plain || '')); }
    catch (e) { return 0; }
    var body = parsed && parsed.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return 0;
    return Object.keys(body).length;
  }

  function answerSelf(hash, asked, who) {
    if (asked.refusal) return sendSelfAnswer(hash, who, asked.refusal);
    return guardWrite('owner verb', function () {
      return answerSelfInner(hash, asked.plain, who);
    });
  }

  function memberSealKey(publicKey) {
    var card = memberCard(publicKey);
    return (card && card.sealKey) || '';
  }
  function memberCard(publicKey) {
    var row = findByKey(publicKey);
    if (!row || !row.card) return null;
    var card = nodeCard.verify(row.card);
    return card && card.publicKey === publicKey ? card : null;
  }

  function sealBack(mine, toKey, text, how) {
    if (how && how.plain) return text;
    var to = (how && how.sealKey) || (toKey && memberSealKey(toKey));
    var wrapped = to ? seal.seal(to, mine.publicKey, toKey, text) : null;
    return wrapped ? JSON.stringify(wrapped) : '';
  }

  function sendSelfAnswer(hash, who, answer, how) {
    var mine = auth.loadIdentity(rootDir);
    if (!mine || !mine.privateKey) return;
    var reply = sealBack(mine, who && who.id, JSON.stringify({ v: 1, body: answer }), how);

    if (!reply && answer && answer.ok === false) {
      reply = JSON.stringify({ v: 1, body: {
        ok: false,
        status: 428,
        error: 'this relay holds no card for you, so it cannot seal a reply',
      } });
    }

    var matched = routes.answer(hash, mine.publicKey);
    if (!matched.ok) return;
    var packet = {
      hash: hash,
      from: mine.publicKey,
      text: reply,
      sig: auth.sign(mine.privateKey, auth.receiptMessage(hash, reply)),
    };
    if (settleOnPost(hash, packet)) return;
    presentNow.send(matched.requester, 'reply', packet);
  }

  function ownerMailProven(ownerKey) {
    if (!ownerKey) return false;
    var row = store.members.get(ownerKey);
    return !!(row && row.emailVerified && row.email);
  }
  function relayNodeCard(ownerKey) {
    nodeCard.describe(rootDir);
    return nodeCard.cardFrom(Object.assign({}, auth.loadIdentity(rootDir), { name: relayLabel(), owner: String(ownerKey || '') }));
  }
  function relayCard() {
    var own = ownerPublic();
    return {
      ok: true,
      status: 200,
      card: relayNodeCard(own.ownerKey),
      ownerLabel: own.ownerLabel,
      payloadMax: limits.PAYLOAD_MAX,
      services: { sendMail: !!sendMail && ownerMailProven(own.ownerKey), face: true },
    };
  }

  function isClaimAsk(plain) {
    var parsed = null;
    try { parsed = JSON.parse(String(plain || '')); }
    catch (e) { return false; }
    var body = parsed && parsed.body;
    return !!(body && typeof body === 'object' && body.claim && typeof body.claim === 'object' &&
      Object.keys(body).length === 1);
  }

  function isPublicAsk(plain) {
    return isCardAsk(plain) || isClaimAsk(plain) || isJoinAsk(plain);
  }

  function isJoinAsk(plain) {
    var parsed = null;
    try { parsed = JSON.parse(String(plain || '')); }
    catch (e) { return false; }
    var body = parsed && parsed.body;
    if (!body || typeof body !== 'object' || Object.keys(body).length !== 1) return false;
    return !!((body.join && typeof body.join === 'object') || (body.joinConfirm && typeof body.joinConfirm === 'object'));
  }

  function answerPublic(hash, plain, who) {
    if (isCardAsk(plain)) return sendSelfAnswer(hash, who, relayCard(), { plain: true });
    if (isJoinAsk(plain)) {
      var jb = null;
      try { jb = JSON.parse(plain).body; } catch (e) { jb = {}; }
      var asked = jb.join || jb.joinConfirm || {};
      var jout = jb.join
        ? join(who.id, asked.email, asked.url, asked.card)
        : joinConfirm(who.id, asked.code, asked.card);
      var jcard = typeof asked.card === 'string' ? nodeCard.verify(asked.card) : null;
      var jseal = jcard && jcard.publicKey === who.id ? jcard.sealKey : '';
      return sendSelfAnswer(hash, who, {
        ok: !!(jout && jout.ok), status: (jout && jout.status) || 500,
        peer: (jout && jout.peer) || undefined, error: jout && !jout.ok ? jout.error : undefined,
        email: (jout && jout.email) || undefined, emailVerified: (jout && jout.emailVerified) || undefined,
      }, { sealKey: jseal });
    }
    var claimed = null;
    try { claimed = JSON.parse(plain).body.claim; } catch (e) { claimed = null; }
    var c = claimed || {};
    var out;
    if (String(c.publicKey || '') !== who.id) {
      out = { ok: false, status: 403, error: 'the claim names a different key than the one that signed it' };
    } else {
      var result = claim(c.name, c.sig, c.publicKey, '', c.invite, c.inviteLabel, c.card);
      out = {
        ok: !!(result && result.ok),
        status: (result && result.status) || 500,
        peer: (result && result.peer) || undefined,
        error: result && !result.ok ? result.error : undefined,
      };
    }
    var offered = typeof c.card === 'string' ? nodeCard.verify(c.card) : null;
    var sealKey = offered && offered.publicKey === who.id ? offered.sealKey : '';
    return sendSelfAnswer(hash, who, out, { sealKey: sealKey });
  }

  function isCardAsk(text) {
    var parsed = null;
    try { parsed = JSON.parse(String(text || '')); }
    catch (e) { return false; }
    return !!(parsed && !parsed.app && parsed.body && parsed.body.card &&
      typeof parsed.body === 'object' && Object.keys(parsed.body).length === 1);
  }

  function granted(who, verb) {
    if (isOwner(who)) return true;
    if (!who || who.stranger) return false;
    return RELAY_BRANCH.MEMBER.indexOf(verb) !== -1;
  }
  function notGranted() {
    return spirit.debugLog()
      ? { ok: false, status: 403, code: 'not-granted', error: 'that verb is not open to you on this relay' }
      : { ok: false, status: 404, error: 'no such peer' };
  }

  function answerSelfInner(hash, text, who) {
    var asked = null;
    try { asked = JSON.parse(text); }
    catch (e) { asked = null; }
    var body = (asked && asked.body) || null;
    var out = { ok: false, status: 404, error: 'no such peer' };
    var owner = isOwner(who);

    var only = body && typeof body === 'object' && !Array.isArray(body) && Object.keys(body).length === 1 ? Object.keys(body)[0] : '';
    if (only && !granted(who, only)) return sendSelfAnswer(hash, who, notGranted());
    var searching = null;

    if (body && body.search) {
      var q = String((body.search.q) || '').trim().toLowerCase();

      {
        if (q.length > SEARCH_WORDS_MAX) out = { ok: false, status: 400, error: 'a search is ' + SEARCH_WORDS_MAX + ' characters at most' };
        else searching = { q: q };
      }
    }

    function composeSearch(found) {
        var matches = found.matches.map(function (row) {
          return {
            publicKey: row.publicKey,
            publicLabel: row.publicLabel,
            claimed: Number(row.claimedAt) || 0,
          };
        });
        var more = found.more;

        var localFit = [];
        var localCut = false;
        for (var mi = 0; mi < matches.length; mi += 1) {
          var tryRow = localFit.concat([matches[mi]]);
          if (JSON.stringify(tryRow).length > MATCH_BUDGET) { localCut = true; break; }
          localFit = tryRow;
        }
        out = {
          ok: true,
          status: 200,
          more: more || localCut,
          matches: localFit,
        };
    }

    if (body && typeof body.card === 'string' && body.card) {
      var mineNow = findByKey(who.id);
      if (!mineNow) {
        out = { ok: false, status: 404, error: 'no such peer' };
      } else {
        var offered = cardFor(who.id, body.card);
        if (!offered) {
          out = { ok: false, status: 400, error: 'that card is not yours' };
        } else {
          var held = mineNow.card ? nodeCard.verify(mineNow.card) : null;
          var fresh = nodeCard.verify(offered);
          if (held && fresh && !(fresh.at > held.at)) {
            out = { ok: false, status: 409, error: 'not newer than the card on file' };
          } else {
            store.members.put({
              publicKey: mineNow.publicKey,
              publicLabel: mineNow.publicLabel,
              claimedAt: mineNow.claimedAt,
              card: offered,
            });
            rememberActive(who.id);
            out = { ok: true, status: 200, card: 'taken', at: fresh ? fresh.at : 0 };
          }
        }
      }
    }

    if (body && body.monitor && owner) {
      monitoring = !!body.monitor.on;
      monitorFilter = monitoring ? readMonitorFilter(body.monitor.filter) : null;
      if (monitoring) statusToOwner();
      out = { ok: true, monitoring: monitoring, filter: monitorFilter };
    }

    if (body && body.debug && owner) {
      if (Object.prototype.hasOwnProperty.call(body.debug, 'on')) {
        spirit.debugLog(!!body.debug.on);
      }
      out = { ok: true, debug: spirit.debugLog() };
    }

    if (body && body.removePeer) {
      var target = String(body.removePeer.key || '');
      if (owner || (who && target === who.publicKey)) {
        out = forgetPeer(target, hash);
      }
    }

    if (body && body.rename) {
      out = renameSelf(who, String(body.rename.label || ''), hash);
    }

    if (body && body.face && typeof body.face === 'object') {
      out = faceSelf(who, body.face.name);
    }

    if (body && body.relayLabel && owner) {
      out = setRelayLabel(String(body.relayLabel.label || ''), hash);
    }

    if (body && body.config && owner) {
      out = reconfigure(body.config);
    }



    if (body && body.revoke && owner) {
      var revokedLabel = String(body.revoke.label || '');
      var gone = invites.revokeInvite(rootDir, revokedLabel);
      invites.sweepExpired(rootDir);
      ownerEvent('invite-revoked', { invite: revokedLabel, revoked: gone, cause: hash });
      out = { ok: true, revoked: gone };
    }

    if (body && body.invite && owner) {
      var ask = body.invite;
      out = mint(ownerLabel(), ask.label, ask.days, ask.token, hash);
    }


    if (searching) {
      walkRoll(searching.q, function (found) {
        if (!found) {
          out = { ok: false, status: 503, error: 'search failed' };
        } else {
          composeSearch(found);
        }
        sendSelfAnswer(hash, who, out);
      });
      return;
    }
    sendSelfAnswer(hash, who, out);
  }

  function walkRoll(q, done) {
    var keys = Object.keys(activeRows);
    var ranking = peerRank.ranker(q, peerRank.SLOTS);
    var at = 0;
    (function step() {
      var rows = [];
      var end = Math.min(at + RANK_PAGE, keys.length);
      for (; at < end; at += 1) {
        var p = activeRows[keys[at]];
        if (!p || !p.publicKey) continue;
        rows.push({
          publicKey: p.publicKey,
          publicLabel: labelOf(p),
          claimedAt: Number(p.claimedAt) || 0,
          via: null,
        });
      }
      ranking.add(rows);
      if (at >= keys.length) {
        var ranked = ranking.result();
        done({ matches: ranked.rows, more: ranked.more });
        return;
      }
      setImmediate(step);
    })();
  }

  function routePost(fromToken, toToken, text, sig, budgetMs, clientKey, named) {
    var to = String(toToken == null ? '' : toToken);
    var selfAddressed = to === '' || postedToSelf(to);
    var toNode = selfAddressed && !named && to !== '' && typeof deps.toNode === 'function';
    if (selfAddressed && !named && !toNode) return { ok: false, status: 400, error: 'a relay is asked by its verb: call spirit.relay.<verb>, not a post to it' };
    if (named && !selfAddressed) return { ok: false, status: 400, error: 'a verb of this relay is addressed to this relay' };
    var target = selfAddressed ? null : senderIdentity(to);

    var who = senderIdentity(fromToken);
    if (!who) {
      var strangerKey = String(fromToken == null ? '' : fromToken).trim();
      if (!strangerKey || (!selfAddressed && !target)) {
        return { ok: false, status: 403, error: 'your id is not a valid sender here' };
      }
      var admitted = strangerAdmit(clientKey);
      if (!admitted.ok) {
        monitorEvent('refused', strangerKey, to, { why: admitted.busy ? 'busy' : 'too early' });
        return admitted;
      }
      who = { id: strangerKey, publicKey: strangerKey, owner: false, stranger: true };
    }

    var signed = null;
    try {
      signed = auth.postSignatureFor(who.publicKey, who.id, target ? target.id : to, text, sig);
    } catch (e) { signed = null; }
    if (!signed) return { ok: false, status: 403, error: 'bad post signature' };
    try { nodeStore.open(rootDir).contact.put(who.publicKey, { seen: Date.now() }); } catch (e) {  }

    if (toNode) {
      if (typeof text !== 'string' || !text) return { ok: false, status: 400, error: 'text required' };
      if (Buffer.byteLength(text, 'utf8') > MAX_ROUTED_TEXT) return { ok: false, status: 413, error: 'too big' };
      var nodeHash = auth.requestHash(signed);
      var forNode = routes.open(nodeHash, who.id, mineKey(),
        function () { return true; },
        null, { kind: routerTable.MEMBER, ttlMs: budgetMs });
      if (!forNode || !forNode.ok) return forNode;
      meterNote(text.length);
      var nodeKey = mineKey();
      setImmediate(function () {
        try { deps.toNode({ from: who.id, to: nodeKey, text: text, sig: sig }); } catch (e) {  }
      });
      return withStatus(forNode, nodeHash);
    }
    if (selfAddressed) {
      var selfSigned = signed;
      if (typeof text !== 'string' || !text) {
        return { ok: false, status: 400, error: 'text required' };
      }
      if (Buffer.byteLength(text, 'utf8') > MAX_ROUTED_TEXT) {
        return { ok: false, status: 413, error: 'too big' };
      }
      var asked = openSelfAsk(text, who, named);
      if (asked.plain != null && selfAskVerbCount(asked.plain) > 1) {
        return { ok: false, status: 400, error: 'one verb per request' };
      }
      var isPublic = asked.plain != null && isPublicAsk(asked.plain);
      if (who.stranger && !isPublic) {
        if (asked.refusal) return asked.refusal;
        monitorEvent('refused', who.id, mineKey(), { why: 'not a public service' });
        return { ok: false, status: 403, error: 'your id is not a valid sender here' };
      }
      var selfHash = auth.requestHash(selfSigned);
      var opened = routes.open(selfHash, who.id, mineKey(),
        function () { return true; },
        null, { kind: routerTable.MEMBER, ttlMs: budgetMs });
      if (!opened || !opened.ok) return opened;
      meterNote(text.length);

      if (isPublic || !presentNow.isPresent(who.id)) {
        var heldAnswer = holdOnPost(selfHash, opened.grantedMs);
        if (isPublic) answerPublic(selfHash, asked.plain, who);
        else answerSelf(selfHash, asked, who);
        return { ok: true, status: 200, hash: selfHash, held: heldAnswer };
      }
      answerSelf(selfHash, asked, who);
      return withStatus(opened, selfHash);
    }

    if (typeof text !== 'string' || !text) {
      return { ok: false, status: 400, error: 'text required' };
    }
    if (Buffer.byteLength(text, 'utf8') > MAX_ROUTED_TEXT) {
      return { ok: false, status: 413, error: 'too big' };
    }


    if (!target) {
      monitorEvent('refused', who.id, String(toToken), { why: 'no such peer' });
      return { ok: false, status: 404, error: 'no such peer' };
    }


    if (!presentNow.isPresent(target.id)) {
      monitorEvent('refused', who.id, target.id, { why: 'peer not reachable' });
      return { ok: false, status: 503, error: 'peer not reachable' };
    }

    var hash = auth.requestHash(signed);

    monitorEvent('post', who.id, target.id, {
      bytes: Buffer.byteLength(text, 'utf8'), hash: hash, held: text,
    });
    meterNote(text.length);
    function deliver() {
      return presentNow.send(target.id, 'request', {
        from: who.id,
        to: target.id,
        text: text,
        sig: sig,
      });
    }

    if (who.stranger || who.self) {
      var heldReply = holdOnPost(hash, routes.ttlMs);
      var carriedTo = routes.open(hash, who.id, target.id, deliver, {
        answer: function (packet) { return settleOnPost(hash, packet); },
      }, { kind: routerTable.MEMBER, ttlMs: budgetMs });
      if (!carriedTo || !carriedTo.ok) {
        settleOnPost(hash, carriedTo || { ok: false, status: 502, error: 'target could not be reached' });
        return carriedTo;
      }
      return { ok: true, status: 200, hash: hash, held: heldReply };
    }
    return withStatus(routes.open(hash, who.id, target.id, deliver, null, {
      kind: routerTable.MEMBER,
      ttlMs: budgetMs,
    }), hash);
  }

  function withStatus(result, hash) {
    if (!result || !result.ok) return result;
    return {
      ok: true, status: 202, hash: hash,
      grantedMs: result.grantedMs,
    };
  }

  function routeReply(fromToken, hash, text, sig) {
    var who = senderIdentity(fromToken);
    if (!who) return { ok: false, status: 403, error: 'your id is not a valid sender here' };
    if (!hash) return { ok: false, status: 400, error: 'hash required' };
    if (typeof text === 'string' && Buffer.byteLength(text, 'utf8') > MAX_ROUTED_TEXT) {
      return { ok: false, status: 413, error: 'too big' };
    }

    if (!auth.receiptSignatureOk(who.publicKey, hash, text, sig)) {
      return { ok: false, status: 403, error: 'bad receipt signature' };
    }

    var matched = routes.answer(hash, who.id);
    if (!matched.ok) {
      monitorEvent('refused', who.id, '', { why: matched.error || 'no such route', hash: hash });
      return matched;
    }
    monitorEvent('reply', who.id, matched.requester || '', {
      bytes: typeof text === 'string' ? Buffer.byteLength(text, 'utf8') : 0, hash: hash,
    });

    if (matched.carry && typeof matched.carry.answer === 'function') {
      var landedOnPost = matched.carry.answer({
        hash: hash,
        from: who.id,
        text: typeof text === 'string' ? text : '',
        sig: sig,
      });
      return { ok: true, status: 200, delivered: !!landedOnPost };
    }

    var landed = presentNow.send(matched.requester, 'reply', {
      hash: hash,
      from: who.id,
      text: typeof text === 'string' ? text : '',
      sig: sig,
    });
    return { ok: true, status: 200, delivered: !!landed };
  }

  var monitoring = false;


  var monitorFilter = null;

  function monitorWants(kind, from, to) {
    if (!monitorFilter) return true;
    if (monitorFilter.kinds && monitorFilter.kinds.indexOf(kind) === -1) return false;
    if (monitorFilter.peer && monitorFilter.peer !== from && monitorFilter.peer !== to) return false;
    return true;
  }

  function readMonitorFilter(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var out = {};
    if (Array.isArray(raw.kinds) && raw.kinds.length) {
      out.kinds = raw.kinds.map(String).filter(function (k) {
        return k === 'post' || k === 'reply' || k === 'refused';
      });
      if (!out.kinds.length) delete out.kinds;
    }
    if (typeof raw.peer === 'string' && raw.peer) out.peer = raw.peer;
    return Object.keys(out).length ? out : null;
  }


  function ownerEvent(kind, extra) {
    if (!ownerKey) return false;
    if (!presentNow.isPresent(ownerKey)) return false;
    var row = { created: Date.now(), kind: String(kind || '') };
    if (extra) Object.keys(extra).forEach(function (k) { row[k] = extra[k]; });


    if (!row.cause) delete row.cause;
    var sent = !!presentNow.send(ownerKey, 'owner-event', row);

    statusToOwner();
    return sent;
  }

  function monitorEvent(kind, from, to, extra) {
    if (!monitoring) return false;
    if (!monitorWants(kind, from, to)) return false;
    if (!ownerKey || !presentNow.isPresent(ownerKey)) return false;
    var row = {
      created: Date.now(),
      kind: kind,
      from: from || '',
      to: to || '',
    };
    if (extra) Object.keys(extra).forEach(function (k) { row[k] = extra[k]; });

    row.held = spirit.debugLog() && extra && typeof extra.held === 'string' ? extra.held : '';
    var sent = !!presentNow.send(ownerKey, 'relay-event', row);
    statusToOwner();
    return sent;
  }

  function statusToOwner() {
    if (!ownerKey) return false;
    if (!presentNow.isPresent(ownerKey)) return false;

    var mem = {};
    try { mem = process.memoryUsage(); } catch (e) { mem = {}; }
    var snap = snapshot();

    return !!presentNow.send(ownerKey, 'relay-status', relayStatus.report({
      snapshot: snap,
      seats: snap.seats,
      present: presentNow.present(),
      routes: routes.size(),
      meter: meterRead(),
      ramLimitMB: config ? config.ramLimitMB : undefined,
      discLimitMB: discLimit.limitMB() === null ? undefined : discLimit.limitMB(),
      discUsedMB: discLimit.limitMB() === null ? undefined
        : Math.round((discLimit.usedBytes() / (1024 * 1024)) * 100) / 100,
      binding: (function () {
        if (discLimit.limitMB() === null) return undefined;
        var room = discLimit.limitMB() * 1024 * 1024 - discLimit.usedBytes();
        return room <= discLimit.limitMB() * 1024 * 1024 * 0.1 ? 'disc' : 'ram';
      }()),
      capacity: capacity(),
      created: Date.now(),
      invites: (function () {
        invites.sweepExpired(rootDir);
        return invites.load(rootDir);
      }()),
      version: spirit.VERSION,
      proc: {
        rss: mem.rss,
        heapUsed: mem.heapUsed,
        heapTotal: mem.heapTotal,
        uptime: (function () { try { return process.uptime(); } catch (e) { return 0; } })(),
      },
    }));
  }


  function streamOpen(token, sig, sink) {
    var who_ = senderIdentity(token);
    if (!who_) return { ok: false, status: 403, error: 'your id is not a valid sender here' };

    if (!auth.streamSignatureOk(who_.publicKey, who_.id, relayPublicKey(), sig)) {
      return { ok: false, status: 403, error: 'bad stream signature' };
    }

    var opened = presentNow.connect(who_.id, sink, who_.id === currentOwnerKey());
    if (!opened.ok) return opened;
    rememberActive(who_.id);

    presentNow.broadcast('presence', { key: who_.id, present: true });

    statusToOwner();
    return { ok: true, status: 200, id: who_.id, label: who_.label };
  }

  function currentOwnerKey() {
    return ownerKey || '';
  }


  function failRoutesOf(id) {
    var why = 'stopped reading';
    routes.release(id).forEach(function (r) {
      if (r.as === 'requester') {
        monitorEvent('refused', id, r.target, { why: why, hash: r.hash, as: 'requester' });
        return;
      }
      if (r.requester === id) return;
      monitorEvent('refused', r.requester, id, { why: why, hash: r.hash });
      var refusal = { ok: false, status: 503, error: 'peer not reachable' };
      if (r.carry && typeof r.carry.answer === 'function') {
        r.carry.answer(refusal);
      } else {
        replyAsRelay(r.hash, r.requester, 503, 'peer not reachable');
      }
    });
  }

  function streamClose(token, sink, why) {
    var who_ = senderIdentity(token);
    if (!who_) return false;
    if (!presentNow.disconnect(who_.id, sink)) return false;
    forgetActive(who_.id);
    if (why === 'stalled') failRoutesOf(who_.id);

    if (monitoring && ownerKey && who_.id === ownerKey) monitoring = false;

    presentNow.broadcast('presence', { key: who_.id, present: false });
    statusToOwner();
    return true;
  }

  var JOIN_MS = 10 * 60 * 1000;
  var JOIN_GAP_MS = 60 * 1000;
  var JOIN_PER_HOUR = 5;
  var pendingJoins = new Map();
  var joinAsks = new Map();
  var sendMail = typeof deps.sendMail === 'function' ? deps.sendMail : null;
  function joinHash(code) { return crypto.createHash('sha256').update(String(code)).digest('hex'); }
  function joinCapped(what) {
    var t = clock();
    var times = (joinAsks.get(what) || []).filter(function (x) { return t - x < 60 * 60 * 1000; });
    if ((times.length && t - times[times.length - 1] < JOIN_GAP_MS) || times.length >= JOIN_PER_HOUR) { joinAsks.set(what, times); return true; }
    times.push(t);
    joinAsks.set(what, times);
    return false;
  }
  function joinSweep() {
    var t = clock();
    pendingJoins.forEach(function (p, k) { if (p.until < t) pendingJoins.delete(k); });
    joinAsks.forEach(function (times, k) { if (!times.some(function (x) { return t - x < 60 * 60 * 1000; })) joinAsks.delete(k); });
  }
  function labelFromEmail(email) {
    var local = normalizeName(String(email || '').split('@')[0]).slice(0, 32);
    return local && !labelProblem(local) ? local : 'member';
  }
  function joinLinkProblem(link) {
    var bad = 'a join needs a link to the asker\'s own computer: http://127.0.0.1, any port, then a path';
    if (!link || /\s/.test(link) || Buffer.byteLength(link, 'utf8') > 2048) return bad;
    var u = null;
    try { u = new URL(link); } catch (e) { return bad; }
    if (u.protocol !== 'http:' || u.hostname !== '127.0.0.1' || u.username !== '' || u.password !== '') return bad;
    if (!/^http:\/\/127\.0\.0\.1(:\d+)?\//.test(link)) return bad;
    return '';
  }
  function join(publicKey, email, url, card) {
    joinSweep();
    var key = String(publicKey || '');
    var mail = String(email == null ? '' : email).trim().toLowerCase();
    var link = String(url == null ? '' : url).trim();
    if (!key) return { ok: false, status: 400, error: 'a join needs the key that asks' };
    var badMail = problemOf(EMAIL, mail);
    if (badMail) return { ok: false, status: 400, error: badMail };
    if (joinLinkProblem(link)) return { ok: false, status: 400, error: joinLinkProblem(link) };
    if (!findByKey(key) && seats.fullForMembers()) return seatsFull();
    if (!sendMail) return { ok: false, status: 503, error: 'this relay sends no mail, so it takes no join' };
    if (joinCapped('key:' + key) || joinCapped('mail:' + mail)) return { ok: false, status: 429, error: 'a join was asked a moment ago; wait a minute' };
    var code = crypto.randomBytes(24).toString('base64url');
    pendingJoins.set(key, { email: mail, url: link, hash: joinHash(code), until: clock() + JOIN_MS, card: typeof card === 'string' ? card : '' });
    Promise.resolve(sendMail({
      to: mail,
      subject: findByKey(key) ? 'Confirm your email address' : 'Join this relay',
      text: 'Open this link within 10 minutes:\n\n' + link + (link.indexOf('?') === -1 ? '?' : '&') + 'join=' + code + '&relay=' + encodeURIComponent(relayPublicKey() || '') + '\n\nIt counts once.',
    })).catch(function () {  });
    return { ok: true, status: 200 };
  }
  function joinConfirm(publicKey, code, card) {
    joinSweep();
    var key = String(publicKey || '');
    var p = pendingJoins.get(key);
    if (!p || p.until < clock() || !code || joinHash(code) !== p.hash) return { ok: false, status: 403, error: 'no join waits for that code under this key' };
    pendingJoins.delete(key);
    var out = findByKey(key)
      ? { ok: true, status: 200 }
      : claim(labelFromEmail(p.email), '', key, '', '', '', typeof card === 'string' && card ? card : p.card, true);
    if (!out || !out.ok) return out;
    store.members.setEmail(key, p.email);
    refreshActive(key);
    out.peer = findByKey(key);
    out.email = p.email;
    out.emailVerified = true;
    return out;
  }

  var FACE_TOKEN_MS = 10 * 60 * 1000;
  var FACE_IDLE_MS = 7 * 24 * 60 * 60 * 1000;
  var faceDomain = (function () {
    try {
      var f = JSON.parse(fs.readFileSync(path.join(rootDir, 'spirit', 'state', 'face.json'), 'utf8'));
      return String((f && f.domain) || '').trim().toLowerCase().replace(/\.$/, '');
    } catch (e) { return ''; }
  }());
  var faceTokens = new Map();
  var faceSessions = new Map();
  function faceSweep() {
    var t = clock();
    faceTokens.forEach(function (v, k) { if (v.until < t) faceTokens.delete(k); });
    faceSessions.forEach(function (v, k) { if (v.until < t) faceSessions.delete(k); });
  }
  function faceMember(name) {
    var m = store.members.byFace(String(name || '').toLowerCase());
    return m && m.emailVerified && m.email ? m : null;
  }
  function faceAt(host) {
    if (!faceDomain) return { ok: false, face: false, status: 404, error: 'this relay serves no faces' };
    var name = faceRoute.nameOf(String(host || '').toLowerCase().replace(/:\d+$/, ''), faceDomain);
    if (!name) return { ok: false, face: false, status: 404, error: 'not a face' };
    var m = faceMember(name);
    if (!m) return { ok: false, face: true, status: 404, error: 'no such face' };
    if (!activeRows[m.publicKey]) return { ok: false, face: true, status: 503, error: 'this face\'s node is not present' };
    return { ok: true, face: true, status: 200, name: name };
  }
  function faceLogin(name, text) {
    faceSweep();
    var n = String(name || '').toLowerCase();
    var t = String(text == null ? '' : text).trim();
    var neutral = { ok: true, status: 200, loggedIn: false };
    var m = faceMember(n);
    if (!m) return neutral;
    var tok = faceTokens.get(n);
    if (tok && t && joinHash(t) === tok.hash) {
      faceTokens.delete(n);
      var sid = crypto.randomBytes(24).toString('base64url');
      var fresh = { name: n, until: clock() + FACE_IDLE_MS, written: 0 };
      faceSessions.set(sid, fresh);
      keepLogin(sid, fresh);
      return { ok: true, status: 200, loggedIn: true, session: sid, name: n };
    }
    if (sendMail && t.toLowerCase() === String(m.email).toLowerCase() && !joinCapped('face:' + n)) {
      var code = crypto.randomBytes(24).toString('base64url');
      faceTokens.set(n, { hash: joinHash(code), until: clock() + FACE_TOKEN_MS });
      Promise.resolve(sendMail({
        to: m.email,
        subject: 'Log in to your face',
        text: 'Open your face by typing its address or from your bookmark, never from a link in a mail, and paste this token into its Log in field.\n\n' + code + '\n\nIt counts once, within 10 minutes.',
      })).catch(function () {  });
    }
    return neutral;
  }
  var FACE_LOGINS_MAX = 8;
  var FACE_WRITE_MS = 24 * 60 * 60 * 1000;
  function keepLogin(sid, s) {
    var m = s && faceMember(s.name);
    if (!m) return;
    var h = joinHash(sid);
    var t = clock();
    try {
      var list = store.members.faceLogins(m.publicKey).filter(function (l) { return l && l.hash !== h && l.until > t; });
      list.push({ hash: h, until: s.until });
      if (list.length > FACE_LOGINS_MAX) list = list.slice(list.length - FACE_LOGINS_MAX);
      store.members.setFaceLogins(m.publicKey, list);
      s.written = t;
    } catch (e) {  }
  }
  function dropLogin(sid, publicKey) {
    var h = joinHash(sid);
    try {
      store.members.setFaceLogins(publicKey, store.members.faceLogins(publicKey).filter(function (l) { return l && l.hash !== h; }));
    } catch (e) {  }
  }
  function recallLogin(sid) {
    var h = joinHash(sid);
    var m = null;
    try { m = store.members.byFaceLogin(h); } catch (e) { m = null; }
    if (!m || !m.faceName) return null;
    var kept = store.members.faceLogins(m.publicKey).filter(function (l) { return l && l.hash === h; })[0];
    if (!kept || !(kept.until > clock())) { dropLogin(sid, m.publicKey); return null; }
    var s = { name: m.faceName, until: clock() + FACE_IDLE_MS, written: 0 };
    faceSessions.set(sid, s);
    keepLogin(sid, s);
    return s;
  }
  function faceSession(sid) {
    faceSweep();
    var id = String(sid || '');
    var s = faceSessions.get(id) || (id ? recallLogin(id) : null);
    if (!s) return { ok: false, status: 401, error: 'not logged in' };
    s.until = clock() + FACE_IDLE_MS;
    if (clock() - (s.written || 0) >= FACE_WRITE_MS) keepLogin(id, s);
    return { ok: true, status: 200, name: s.name };
  }
  function faceLogout(sid) {
    var id = String(sid || '');
    var s = faceSessions.get(id);
    var m = s ? faceMember(s.name) : null;
    if (!m) { try { m = store.members.byFaceLogin(joinHash(id)); } catch (e) { m = null; } }
    if (m) dropLogin(id, m.publicKey);
    faceSessions.delete(id);
    return { ok: true, status: 200 };
  }

  var FACE_CALL_MS = 30 * 1000;
  var faceCalls = new Map();
  var faceStreams = new Map();
  var faceFeeds = new Map();
  function faceOwner(sid) {
    var s = faceSession(sid);
    return s.ok ? faceMember(s.name) : null;
  }
  function faceCall(sid, request, sink) {
    var m = faceOwner(sid);
    if (!m) return { ok: false, status: 401, error: 'not logged in' };
    if (!activeRows[m.publicKey]) return { ok: false, status: 503, error: 'this face\'s node is not present' };
    var id = crypto.randomBytes(12).toString('base64url');
    var timer = setTimeout(function () {
      var c = faceCalls.get(id);
      if (!c) return;
      faceCalls.delete(id);
      try { c.sink.writeHead(504, { 'Content-Type': 'text/plain; charset=utf-8' }); c.sink.end('the home node did not answer'); } catch (e) {  }
    }, FACE_CALL_MS);
    if (timer && typeof timer.unref === 'function') timer.unref();
    faceCalls.set(id, { key: m.publicKey, sink: sink, timer: timer });
    presentNow.send(m.publicKey, 'face', { id: id, request: request == null ? null : request });
    return { ok: true, status: 202, id: id };
  }
  function faceAnswer(key, id, sig, source, meta) {
    var k = String(key || '');
    var rid = String(id || '');
    if (!findByKey(k) || !auth.faceSignatureOk(k, k, relayPublicKey(), rid, sig)) return { ok: false, status: 403, error: 'bad face signature' };
    var c = faceCalls.get(rid);
    if (!c || c.key !== k) return { ok: false, status: 404, error: 'no face request with that id' };
    faceCalls.delete(rid);
    clearTimeout(c.timer);
    var m = meta || {};
    var status = /^\d+$/.test(String(m.status)) ? Number(m.status) : 0;
    var badAnswer = function () {
      try { if (!c.sink.headersSent) c.sink.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); c.sink.end('the home node answered badly'); } catch (e) {  }
      return { ok: false, status: 400, error: 'a bad status or type on a face answer' };
    };
    if (status < 200 || status > 599) return badAnswer();
    try {
      c.sink.writeHead(status, { 'Content-Type': String(m.type || 'application/octet-stream'), 'Cache-Control': 'no-store' });
      source.pipe(c.sink);
    } catch (e) { return badAnswer(); }
    return { ok: true, status: 200 };
  }
  function faceOpen(sid, sink, opts) {
    var m = faceOwner(sid);
    if (!m) return { ok: false, status: 401, error: 'not logged in' };
    var kept = faceSessions.get(String(sid || ''));
    if (kept) keepLogin(String(sid || ''), kept);
    if (!activeRows[m.publicKey]) return { ok: false, status: 503, error: 'this face\'s node is not present' };
    var key = m.publicKey;
    var s = String(sid || '');
    var before = faceStreams.get(key);
    if (before && before.sid !== s && !(opts && opts.here)) {
      return { ok: false, status: 409, code: 'face-elsewhere', error: 'your face is open on another device; connecting here ends it there' };
    }
    if (!before && presentNow.full()) return { ok: false, status: 503, full: true, error: 'this relay is full' };
    var entry = { sink: sink, sid: s, source: null };
    faceStreams.set(key, entry);
    if (before && before.sink !== sink) {
      if (before.source) { try { before.source.unpipe(before.sink); } catch (e) {  } }
      try {
        if (before.sid !== s) before.sink.write(JSON.stringify({ event: 'taken', data: {} }) + '\n');
        before.sink.end();
      } catch (e) {  }
    }
    sink.on('close', function () {
      if (faceStreams.get(key) !== entry) return;
      faceStreams.delete(key);
      if (entry.source) { try { entry.source.unpipe(sink); } catch (e) {  } }
      presentNow.send(key, 'face-close', {});
    });
    presentNow.send(key, 'face-open', { key: String((opts && opts.key) || '') });
    return { ok: true, status: 200 };
  }
  function faceFeed(key, sig, source) {
    var k = String(key || '');
    if (!findByKey(k) || !auth.faceSignatureOk(k, k, relayPublicKey(), 'stream', sig)) return { ok: false, status: 403, error: 'bad face signature' };
    var entry = faceStreams.get(k);
    if (!entry) return { ok: false, status: 409, error: 'no face is open' };
    if (entry.source && entry.source !== source) { try { entry.source.unpipe(entry.sink); } catch (e) {  } }
    entry.source = source;
    faceFeeds.set(k, source);
    var gone = function () {
      if (faceFeeds.get(k) === source) faceFeeds.delete(k);
      var now = faceStreams.get(k);
      if (now && now.source === source) {
        now.source = null;
        try { now.sink.end(); } catch (e) {  }
      }
    };
    if (typeof source.on === 'function') { source.on('close', gone); source.on('end', gone); }
    try { source.pipe(entry.sink, { end: false }); } catch (e) { gone(); return { ok: false, status: 400, error: 'the feed could not be carried' }; }
    return { ok: true, status: 200 };
  }

  function capacity() {
    var nodes = presentNow.present().length;
    var faces = faceStreams.size;
    var feeds = faceFeeds.size;
    var streamKB = Math.round(STREAM_BUSY_BYTES / 1024);
    var ram = config ? Number(config.ramLimitMB) : null;
    var usedMB = Math.round((atRestMB + (nodes + faces + feeds) * streamKB / 1024) * 10) / 10;
    return {
      ramLimitMB: ram,
      atRestMB: atRestMB,
      streamKB: streamKB,
      streams: { nodes: nodes, faces: faces, feeds: feeds },
      usedMB: usedMB,
      freeMB: ram === null ? null : Math.round((ram - usedMB) * 10) / 10,
      seatStreams: SEAT_STREAMS,
      members: seats.members(),
      membersPerMB: Math.round(1048576 / MEMBER_BUSY_BYTES * 10) / 10,
    };
  }

  return {
    faceAt: faceAt,
    faceLogin: faceLogin,
    faceSession: faceSession,
    faceLogout: faceLogout,
    faceCall: faceCall,
    faceAnswer: faceAnswer,
    faceOpen: faceOpen,
    faceFeed: faceFeed,
    atRest: atRest,
    capacity: capacity,
    reconfigure: reconfigure,
    claim: claim,
    forgetPeer: forgetPeer,
    join: join,
    joinConfirm: joinConfirm,
    relayCard: relayCard,
    rootDir: function () { return rootDir; },
    relayPublicKey: relayPublicKey,
    relaySealKey: relaySealKey,
    relayLabel: relayLabel,
    ownerPublic: ownerPublic,
    close: function () { if (ownerWatch) { try { ownerWatch.close(); } catch (e) {  } ownerWatch = null; } },
    setRelayLabel: setRelayLabel,
    mint: mint,
    snapshot: snapshot,
    statusToOwner: statusToOwner,
    allowance: function () { return allowance; },
    monitoring: function () { return monitoring; },
    monitorFilter: function () { return monitorFilter; },
    routePost: routePost,
    routeReply: routeReply,
    memberCard: memberCard,
    routes: routes,
    streamOpen: streamOpen,
    streamClose: streamClose,
    presence: presentNow,
    meterFloor: meterFloor,
    matchBudget: function () { return MATCH_BUDGET; },
  };
}

function streamSignatureFrom(querySig, headers) {
  if (querySig) {
    return { ok: false, status: 403, error: 'stream signature must be a header' };
  }
  var h = headers || {};
  return { ok: true, sig: h['x-spirit-sig'] || h['X-Spirit-Sig'] || '' };
}

module.exports = { createRelay: createRelay, streamSignatureFrom: streamSignatureFrom };
