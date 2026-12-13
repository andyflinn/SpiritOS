'use strict';
require('../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js');


const auth = spirit.requireScript('spirit/relayAuth/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const nodeCard = spirit.requireScript('spirit/nodeCard/script.js');
const seal = spirit.requireScript('spirit/seal/script.js');
const postQueue = spirit.requireScript('spirit/peer/post/queue/script.js');
const presenceNode = spirit.requireScript('spirit/contact/nodePresence/script.js');
const spiritErrors = spirit.requireScript('spirit/error/script.js');
const arrivals = spirit.requireScript('spirit/peer/arrivals/script.js');
const relayKeys = spirit.requireScript('spirit/peer/relay/key/script.js');
const sseClient = spirit.requireScript('spirit/sseClient/script.js');
const serverScript = spirit.requireScript('spirit/server/script.js');

var DEFAULT_WAIT_MS = 8000;

var UNKNOWN_PER_MIN = 6;
var UNKNOWN_BYTES_PER_MIN = 65536;
var UNKNOWN_WINDOW_MS = 60000;

function createPeerPost(opts) {
  opts = opts || {};
  var rootDir = opts.rootDir;
  var request = opts.request;
  var waitMs = opts.waitMs || DEFAULT_WAIT_MS;
  var checkTunnel = !!opts.checkTunnel;
  var setT = opts.setTimeoutImpl || setTimeout;
  var clearT = opts.clearTimeoutImpl || clearTimeout;

  var asking = Object.create(null);
  var askedAt = Object.create(null);
  var ASK_AGAIN_MS = 60000;
  var CARD_ASK_PATIENCE_MS = 30000;
  var noteSeen = opts.noteSeen || null;
  var traffic = opts.traffic || null;
  var cardKeeper = typeof opts.keepCard === 'function' ? opts.keepCard : null;
  var sealKeyFor = typeof opts.sealKeyFor === 'function' ? opts.sealKeyFor : null;
  var sealsPosts = opts.sealsPosts !== false;
  function note(entry) {
    if (!traffic) return;
    try { traffic.note(entry); } catch (e) {  }
  }

  var waiting = Object.create(null);
  var onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : null;
  function told(slot, status, extra) {
    if (!onStatus || !slot || !slot.firstHash) return;
    var ev = Object.assign({ hash: slot.firstHash, status: status, queue: slot.relayUrl || '', count: queue.countFor(slot.relayUrl) }, extra || {});
    try { onStatus(ev); } catch (e) {  }
  }

  var queue = postQueue.createQueue({
    inFlightPerRelay: opts.inFlightPerRelay,
    backoffStartMs: opts.backoffStartMs,
    backoffMaxMs: opts.backoffMaxMs,
  });

  var store = opts.store || null;

  function toWall(mono) { return Date.now() + (mono - queue.now()); }
  function toMono(wall) { return queue.now() + (wall - Date.now()); }

  function persistOut(hash) {
    if (!store) return;
    try { store.queue.del(hash); } catch (e) {  }
  }
  function persistPair(relayUrl, toKey) {
    if (!store) return;
    try {
      var st = queue.pairState(relayUrl, toKey);
      if (st.until) store.backoff.put(relayUrl, toKey, toWall(st.until), st.lastWait);
      else store.backoff.del(relayUrl, toKey);
    } catch (e) {  }
  }
  var wakeTimer = null;
  var arrived = [];
  var nextItem = 1;
  var onArrival = opts.onArrival || null;
  var VERDICTS = ['known', 'drop'];
  var door = typeof opts.door === 'function' ? opts.door : null;
  function judge(from) {
    if (!door) return 'known';
    try {
      var said = door(from);
      return VERDICTS.indexOf(said) === -1 ? 'drop' : said;
    } catch (e) {
      return 'drop';
    }
  }

  var remember = typeof opts.remember === 'function' ? opts.remember : null;

  var unknownHits = Object.create(null);
  var unknownBytes = [];
  function withinFloor(from, bytes) {
    var now = Date.now();
    var cutoff = now - UNKNOWN_WINDOW_MS;

    Object.keys(unknownHits).forEach(function (k) {
      unknownHits[k] = unknownHits[k].filter(function (t) { return t > cutoff; });
      if (!unknownHits[k].length) delete unknownHits[k];
    });
    unknownBytes = unknownBytes.filter(function (e) { return e.at > cutoff; });

    var mine = unknownHits[from] || [];
    if (mine.length >= UNKNOWN_PER_MIN) return false;

    var spent = unknownBytes.reduce(function (n, e) { return n + e.n; }, 0);
    if (spent + bytes > UNKNOWN_BYTES_PER_MIN) return false;

    mine.push(now);
    unknownHits[from] = mine;
    unknownBytes.push({ at: now, n: bytes });
    return true;
  }
  var answer = opts.answer || null;

  function me() {
    return auth.loadIdentity(rootDir);
  }

  function noteOutcome(hash, slot, answer) {
    var arrived = !!(answer && answer.ok);
    note({
      dir: arrived ? 'in' : 'out',
      kind: arrived ? 'reply' : 'request',
      peer: arrived ? (answer.from || slot.toKey) : slot.toKey,
      relay: slot.relayUrl,
      hash: hash,
      outcome: arrived ? 'receipted'
        : (answer && answer.stillOpen) ? 'no-answer' : 'refused',
      status: answer && answer.status,
      code: arrived ? undefined : ((spiritErrors.classifyAnswer(answer) || {}).code),
      ms: Date.now() - slot.at,
      waitMs: slot.leftAt ? slot.leftAt - slot.at : undefined,
      attempts: slot.attempts || undefined,
      payload: (answer && typeof answer.text === 'string') ? answer.text : undefined,
    });
  }

  function settle(hash, answer) {
    var slot = waiting[hash];
    if (!slot) return false;
    (slot.hashes || [hash]).forEach(function (h) { if (waiting[h] === slot) delete waiting[h]; });
    delete waiting[hash];
    if (slot.timer) clearT(slot.timer);
    if (slot.seq) {
      if (answer && answer.ok) {
        queue.reached(slot.relayUrl, slot.toKey);
        persistPair(slot.relayUrl, slot.toKey);
      }
      queue.done(slot.seq);
    }
    if (answer && answer.ok && typeof answer.text === 'string' && seal.isSealed(answer.text)) {
      var mine = me();
      var got = seal.open(mine.sealPrivateKey, slot.toKey, mine.publicKey, answer.text);
      answer.sealed = true;
      answer.text = got ? got.text : '';
      if (got) answer.sentAt = got.at;
    }
    persistOut(slot.firstHash || hash);
    noteOutcome(hash, slot, answer);
    if (slot.askedCard) keepCard(slot, answer);
    seatedBy(slot, answer);
    if (slot.faceTo) keepFaceAnswer(slot, answer);
    slot.resolve(answer);
    if (answer && answer.ok) told(slot, 'delivered', slot.askedCard && answer.card ? { text: typeof answer.text === 'string' ? answer.text : '', card: answer.card } : { text: typeof answer.text === 'string' ? answer.text : '' });
    else if (answer && answer.gaveUp) told(slot, 'expired');
    else told(slot, 'failed', { why: String((answer && (answer.error || answer.code)) || 'refused') });
    pump();
    return true;
  }

  function keepCard(slot, answer) {
    if (!answer || !answer.ok || typeof answer.text !== 'string') return;
    var fields = nodeCard.verify(answer.text);
    if (!fields) { answer.card = { ok: false, why: 'not a card' }; return; }
    if (fields.publicKey !== slot.toKey) {
      note({
        dir: 'in', kind: 'reply', peer: slot.toKey, relay: slot.relayUrl,
        hash: answer.hash, outcome: 'refused', code: 'card-wrong-key',
      });
      answer.card = { ok: false, why: 'wrong key', signedBy: fields.publicKey };
      if (cardKeeper) cardKeeper(slot.toKey, answer.text);
      return;
    }
    var stored = cardKeeper ? cardKeeper(slot.toKey, answer.text) : null;
    answer.card = {
      ok: true,
      name: fields.name,
      description: fields.description,
      sealKey: fields.sealKey,
      at: fields.at,
      stored: !!(stored && stored.ok),
      why: (stored && !stored.ok) ? stored.why : undefined,
    };
  }

  function seatedBy(slot, answer) {
    if (!presence || !answer || !answer.ok || !slot.relayUrl) return;
    try {
      var relay = relayKeys.byUrl(rootDir, plainUrl(slot.relayUrl));
      if (relay && relay.key !== slot.toKey && !relay.seated) relayKeys.setSeated(rootDir, relay.key, true);
    } catch (e) {  }
  }

  function keepFaceAnswer(slot, answer) {
    if (!answer || !answer.ok || typeof answer.text !== 'string') return;
    var info = arrivals.envelopeOf(answer.text) || arrivals.relayWordOf(answer.text);
    var said = info && info.body;
    if (!said || said.ok !== true || !said.name) return;
    try {
      relayKeys.keepFace(rootDir, slot.relayUrl, String(said.name));
    } catch (e) {  }
  }

  function neverLeft(answer) { return answer.status === 0 && /ECONNREFUSED|ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH/.test(String(answer.error || '')); }
  function mayHaveArrived(answer) {
    if (!answer) return false;
    return !!answer.stillOpen || answer.status === 409 || (answer.status === 0 && !neverLeft(answer));
  }
  function retryable(answer) {
    if (!answer) return false;
    if (answer.busy) return true;
    if (neverLeft(answer)) return true;
    if (answer.tooLittleTime) return false;
    if (answer.status === 503) return true;
    return false;
  }

  function plainUrl(url) { return relayKeys.normalizeUrl(url); }
  function refusalOf(relayUrl) {
    if (!presence) return null;
    var u = plainUrl(relayUrl);
    if (!refusedShown[u]) return null;
    try { var relay = relayKeys.byUrl(rootDir, u); return relay && relay.seated ? null : refusedShown[u]; }
    catch (e) { return null; }
  }
  function refusedAnswer(refusal, hash) {
    return {
      ok: false, status: 403, hash: hash, code: 'not-a-sender', refusedMs: refusal.at,
      error: 'not sent: this relay refused this node on ' + spiritTime.utc(refusal.at) +
        ' ("' + (refusal.why || 'your id is not a valid sender here') + '"); ' +
        'the seat there is gone, and only a new invite brings it back',
    };
  }
  function rejectedBy(relayUrl, status, said) {
    if (!presence) return false;
    var meant = spiritErrors.classify(status, said && said.error, said || {});
    if (!meant || meant.code !== 'not-a-sender') return false;
    var u = plainUrl(relayUrl);
    var refusal = { code: meant.code, why: String((said && said.error) || ''), at: Date.now() };
    try {
      var row = relayKeys.byUrl(rootDir, u);
      if (row && row.seated) relayKeys.unseat(rootDir, u);
    } catch (e) {  }
    var kept = refusedShown[u] || refusal;
    var handle = streamHandles[u];
    if (handle) {
      delete streamHandles[u];
      closedByRefusal[u] = true;
      try { handle.close(); } catch (e) {  }
    }
    if (!refusedShown[u]) {
      refusedShown[u] = kept;
      var jobId = presence.jobId ? presence.jobId() : null;
      if (heldJobs && jobId) {
        try {
          heldJobs.ownNews(jobId, 'refused', { refused: Object.assign({}, refusedShown) });
        } catch (e) {  }
      }
    }
    return true;
  }
  function replyAnswered(relayUrl, res, peer, hash, at) {
    if (!res || !(res.status >= 400)) return;
    var said = null;
    try { said = JSON.parse(res.text); } catch (e) { said = null; }
    rejectedBy(relayUrl, res.status, said || {});
    replyLost(relayUrl, peer, hash, at, { ok: false, status: res.status, error: (said && said.error) || '', code: said && said.code }, typeof res.text === 'string' ? res.text : '');
  }
  function replyLost(relayUrl, peer, hash, at, answer, said) {
    note({
      dir: 'out', kind: 'reply', peer: peer, relay: relayUrl, hash: hash, outcome: 'refused',
      status: answer.status, code: answer.code || (spiritErrors.classifyAnswer(answer) || {}).code,
      ms: at ? Date.now() - at : undefined, payload: said || answer.error || undefined,
    });
  }
  function replyFailed(relayUrl, peer, hash, at) {
    return function (e) {
      replyLost(relayUrl, peer, hash, at, { ok: false, status: 0, error: String((e && e.message) || e || 'the reply could not be sent') }, '');
      return null;
    };
  }

  function faceAsked(text) {
    var asked = null;
    try { asked = JSON.parse(String(text || '')); } catch (e) { asked = null; }
    var face = asked && asked.call === 'spirit.relay.face' && asked.args && typeof asked.args === 'object' ? asked.args : null;
    return face && typeof face.name === 'string' ? { name: face.name, email: String(face.email || '') } : null;
  }

  function afterAttempt(seq, hash, answer) {
    var slot = waiting[hash];
    if (slot && slot.timer) { clearT(slot.timer); slot.timer = null; }

    if (slot && answer && answer.stillOpen) {
      queue.done(seq);
      settle(hash, Object.assign({}, answer, { code: 'no-answer', error: 'no-answer', detail: answer.error }));
      pump();
      return;
    }
    if (slot && mayHaveArrived(answer) && queue.mayRetry(seq)) {
      queue.park(seq);
      pump();
      return;
    }
    if (slot && retryable(answer) && queue.mayRetry(seq)) {
      if (answer.busy) queue.busy(seq, answer.retryAfterMs);
      else queue.silent(seq);
      var backed = queue.find(seq);
      if (backed) persistPair(backed.relayUrl, backed.toKey);
      pump();
      return;
    }
    queue.done(seq);
    settle(hash, answer);
    pump();
  }

  function sendAttempt(it) {
    var first = it.payload.hash;
    var slot = waiting[first];
    if (!slot) { queue.done(it.seq); persistOut(first); return; }
    if (it.attempts > 1 && it.payload.body && typeof it.payload.body.text === 'string') {
      var mine = me();
      var message = auth.postMessage(it.payload.body.from, it.payload.body.to, it.payload.body.text);
      var fresh = auth.requestHash(message);
      it.payload.body = Object.assign({}, it.payload.body, { sig: auth.sign(mine.privateKey, message) });
      if (slot.current && slot.current !== first && waiting[slot.current] === slot) delete waiting[slot.current];
      waiting[fresh] = slot;
      slot.current = fresh;
      slot.hashes = fresh === first ? [first] : [first, fresh];
    }
    var hash = slot.current || first;
    told(slot, 'try', { try: it.attempts });
    var gone = refusalOf(it.relayUrl);
    if (gone) { afterAttempt(it.seq, hash, refusedAnswer(gone, hash)); return; }
    slot.leftAt = Date.now();
    slot.attempts = it.attempts;

    slot.timer = setT(function () {
      slot.timer = null;
      afterAttempt(it.seq, hash, {
        ok: false, status: 504, hash: hash,
        error: 'no answer yet', stillOpen: true,
      });
    }, waitMs);

    Promise.resolve()
      .then(function () {
        return request(it.relayUrl, 'POST', '/spirit', { call: it.payload.call || 'spirit.relay.post', args: it.payload.body });
      })
      .then(function (res) {
        var body = {};
        try { body = JSON.parse(res.text); } catch (e) { body = {}; }
        if (res.status >= 200 && res.status < 300) {
          if (body && body.hash && body.from && body.sig && typeof body.text === 'string') {
            onReply({ hash: hash, from: body.from, text: body.text, sig: body.sig });
            return;
          }
          var granted = body && typeof body.grantedMs === 'number' ? body.grantedMs : 0;
          var slotNow = waiting[hash];
          if (granted > 0 && granted < waitMs && slotNow && slotNow.timer) {
            clearT(slotNow.timer);
            slotNow.timer = setT(function () {
              slotNow.timer = null;
              afterAttempt(it.seq, hash, {
                ok: false, status: 504, hash: hash,
                error: 'no answer within the ' + granted + 'ms the relay granted',
                stillOpen: true, grantedMs: granted,
              });
            }, granted);
          }
          return;
        }
        rejectedBy(it.relayUrl, res.status, body);
        afterAttempt(it.seq, hash, {
          ok: false, status: res.status, hash: hash,
          error: (body && body.error) || 'refused',
          inFlight: !!(body && body.inFlight),
          busy: !!(body && body.busy),
          retryAfterMs: (body && typeof body.retryAfterMs === 'number') ? body.retryAfterMs : 0,
          tooLittleTime: !!(body && body.tooLittleTime),
          code: (body && typeof body.code === 'string') ? body.code : undefined,
        });
      })
      .catch(function (e) {
        afterAttempt(it.seq, hash, {
          ok: false, status: 0, hash: hash,
          error: String((e && e.message) || e),
        });
      });
  }

  function pump() {
    sweepSpent();
    var it = queue.eligible();
    while (it) {
      queue.started(it.seq);
      if (store && it.payload && it.payload.hash) {
        try { store.queue.attempts(it.payload.hash, it.attempts); }
        catch (e) {  }
      }
      sendAttempt(it);
      it = queue.eligible();
    }
    wake();
  }

  function sweepSpent() {
    queue.expired().forEach(function (it) {
      var hash = it.payload && it.payload.hash;
      queue.done(it.seq);
      if (!hash) return;
      settle(hash, {
        ok: false, status: 504, hash: hash,
        error: 'gave up after ' + it.attempts + ' attempt(s)',
        gaveUp: true,
      });
    });
  }

  function wake() {
    if (wakeTimer) { clearT(wakeTimer); wakeTimer = null; }
    var ms = queue.nextWakeMs();
    if (ms === null) return;
    wakeTimer = setT(function () { wakeTimer = null; pump(); }, Math.max(ms, 1));
    if (wakeTimer && typeof wakeTimer.unref === 'function') wakeTimer.unref();
  }

  function post(relayUrl, toKey, text, how) {
    var id = me();
    if (!toKey) return Promise.resolve({ ok: false, status: 400, error: 'to required' });
    if (typeof text !== 'string' || !text) {
      return Promise.resolve({ ok: false, status: 400, error: 'text required' });
    }
    var refusedHere = refusalOf(relayUrl);
    if (refusedHere) return Promise.resolve(refusedAnswer(refusedHere));

    var wantKind = (how && how.kind) || postQueue.DELIBERATE;
    if (!queue.accepts(wantKind, text.length)) {
      return Promise.resolve({
        ok: false, status: 503,
        error: 'this node has too much waiting to send',
        queueFull: true, kind: wantKind,
      });
    }

    return Promise.resolve(nodeCard.asks(text) ? '' : (sealKeyFor ? sealKeyFor(toKey) : ''))
      .catch(function () { return ''; })
      .then(function (sealKey) {
        if (sealKey || nodeCard.asks(text) || !sealsPosts) return sealKey;
        return fetchCard(false, sealKey);
      })
      .then(function (sealKey) {
        return Promise.resolve(sealAndSend(sealKey)).then(function (answer) {
          return staleCard(answer, sealKey) ? askAgain(answer, sealKey) : answer;
        });
      });

    function refusalIn(answer) {
      if (!answer) return null;
      if (!answer.ok) return answer;
      const info = arrivals.envelopeOf(answer.text);
      if (!info || info.app) return null;
      const inner = info.body && typeof info.body === 'object' ? info.body : null;
      return inner && inner.ok === false ? inner : null;
    }
    function staleCard(answer, sealKey) {
      if (!sealKey || nodeCard.asks(text) || !sealsPosts) return false;
      const said = refusalIn(answer);
      if (!said) return false;
      return said.code === 'will-not-open' || /this did not open for me/.test(String(said.error || ''));
    }
    function askAgain(answer, oldKey) {
      return fetchCard(true, oldKey).then(function (fresh) {
        if (fresh && fresh !== oldKey) return sealAndSend(fresh);
        const said = refusalIn(answer) || {};
        return {
          ok: false, status: Number(said.status) || 400, code: 'will-not-open',
          error: 'this did not open for me', hash: answer && answer.hash,
        };
      });
    }

    function fetchCard(force, sealKey) {
        function lookAgain() {
          return Promise.resolve(sealKeyFor ? sealKeyFor(toKey) : '')
            .catch(function () { return ''; });
        }
        if (asking[toKey]) return asking[toKey].then(lookAgain);
        if (!force && Date.now() - (askedAt[toKey] || 0) < ASK_AGAIN_MS) return Promise.resolve(sealKey);
        askedAt[toKey] = Date.now();
        var askText = JSON.stringify({ v: 1, body: { card: true } });
        var askStarted = Date.now();
        function askOnce() {
          return post(relayUrl, toKey, askText).catch(function () { return null; }).then(function (answer) {
            var waitMs = answer && answer.busy ? Math.max(Number(answer.retryAfterMs) || 0, 50) : -1;
            if (waitMs < 0 || Date.now() - askStarted + waitMs > CARD_ASK_PATIENCE_MS) return answer;
            return new Promise(function (resolve) { setT(resolve, waitMs); }).then(askOnce);
          });
        }
        var ask = askOnce().then(function (answer) { delete asking[toKey]; return answer; });
        asking[toKey] = ask;
        return ask.then(lookAgain).then(function (key) { if (!key) delete askedAt[toKey]; return key; });
    }

    function sealAndSend(sealKey) {
    var sending = text;
    if (!nodeCard.asks(text) && sealsPosts) {
      var wrapped = sealKey ? seal.seal(sealKey, id.publicKey, toKey, text) : null;
      if (!wrapped) {
        note({
          dir: 'out', kind: 'request', peer: toKey, relay: relayUrl,
          outcome: 'refused', code: 'no-cipher-key', payload: text,
        });
        return Promise.resolve({
          ok: false, status: 428, noSealKey: true,
          error: sealKey
            ? 'that peer\'s cipher key cannot be used'
            : 'no cipher key for that peer — ask for their card first',
        });
      }
      sending = JSON.stringify(wrapped);
    }

    var message = auth.postMessage(id.publicKey, toKey, sending);
    var sig = auth.sign(id.privateKey, message);
    var hash = auth.requestHash(message);

    if (checkTunnel && !limits.fitsWrapped(sending, id.publicKey, toKey, sig)) {
      return Promise.resolve({
        ok: false, status: 413, hash: hash,
        error: 'too big to tunnel — this packet would not fit if carried to a partner',
      });
    }

    var body = { from: id.publicKey, to: toKey, text: sending, sig: sig };

    var budget = (how && typeof how.budgetMs === 'number' && isFinite(how.budgetMs))
      ? Math.max(0, how.budgetMs)
      : waitMs;
    body.budgetMs = budget;

    var answered = new Promise(function (resolve) {
      waiting[hash] = {
        resolve: resolve,
        relayUrl: relayUrl,
        toKey: toKey,
        askedCard: nodeCard.asks(text),
        faceTo: faceAsked(text),
        at: Date.now(),
        timer: null,
        seq: 0,
        firstHash: hash,
        current: hash,
        hashes: [hash],
      };
    });

    note({
      dir: 'out', kind: 'request', peer: toKey, relay: relayUrl,
      hash: hash, outcome: 'sent', payload: text,
    });

    waiting[hash].seq = queue.add({
      relayUrl: relayUrl,
      toKey: toKey,
      kind: how && how.kind,
      patienceMs: how && how.patienceMs,
      bytes: text.length,
      payload: { hash: hash, body: body, call: how && how.call ? String(how.call) : '' },
    });

    if (store) {
      var queued = queue.find(waiting[hash].seq);
      try {
        store.queue.put({
          hash: hash, relayUrl: relayUrl, toKey: toKey,
          kind: queued ? queued.kind : '', body: JSON.stringify(body),
          bytes: text.length, attempts: 0, atWall: Date.now(),
          untilWall: queued ? toWall(queued.until) : Date.now(),
        });
      } catch (e) {  }
    }

    told(waiting[hash], 'accepted');
    if (how && typeof how.onAccepted === 'function') { try { how.onAccepted(hash); } catch (e) {  } }
    pump();
    return answered;
    }
  }

  function answerCard(relayUrl, id, body, hash) {
    note({
      dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
      hash: hash, outcome: 'answered',
    });

    var text = nodeCard.describe(rootDir);
    var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
    return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
      from: id.publicKey, hash: hash, text: text, sig: receipt,
    } }).then(function (res) {
      replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body));
      note({
        dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'answered', payload: text,
      });
      return null;
    }).catch(replyFailed(relayUrl, body.from, hash, ARRIVED.get(body)));
  }

  function refuse(relayUrl, id, body, hash, status, why, code) {
    var inner = { ok: false, status: status, error: why };
    if (code) inner.code = String(code);
    var text = JSON.stringify({ v: 1, body: inner });
    var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
    return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
      from: id.publicKey, hash: hash, text: text, sig: receipt,
    } }).then(function (res) { replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body)); return null; }).catch(replyFailed(relayUrl, body.from, hash, ARRIVED.get(body)));
  }

  var ARRIVED = new WeakMap();
  function onRequest(relayUrl, body) {
    var id = me();
    if (!body || !body.from || !body.sig) return null;
    ARRIVED.set(body, Date.now());

    var verified = auth.postSignatureFor(
      body.from, body.from, body.to, body.text, body.sig
    );
    if (!verified) return null;
    if (body.to !== id.publicKey) return null;

    var hash = auth.requestHash(verified);

    if (nodeCard.asks(body.text)) return answerCard(relayUrl, id, body, hash);

    if (sealsPosts && !seal.isSealed(body.text)) {
      note({
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'refused', code: 'unsealed',
      });
      return refuse(relayUrl, id, body, hash, 400,
        'unsealed posts are refused — seal to this node\'s cipher key (cycle 10)');
    }

    var opened = seal.isSealed(body.text)
      ? seal.open(id.sealPrivateKey, body.from, body.to, body.text)
      : { text: body.text, at: '' };
    if (!opened) {
      note({
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'refused', code: 'will-not-open',
      });
      return refuse(relayUrl, id, body, hash, 400, 'this did not open for me');
    }
    var sealedText = body.text;
    body = Object.assign({}, body, { text: opened.text, sealedText: sealedText, sentAt: opened.at });

    if (store && store.replay && seal.isSealed(sealedText)) {
      var verdict = store.replay.seen(hash, opened.at);
      if (verdict !== 'new') {
        note({
          dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
          hash: hash, outcome: 'refused', code: 'replayed',
        });
        return refuse(relayUrl, id, body, hash, 409,
          verdict === 'again' ? 'this message has already been delivered here'
            : verdict === 'ahead' ? 'this message is dated further ahead than a clock can explain'
              : 'this message is older than this node remembers, and cannot be told from a replay');
      }
      store.replay.remember(hash, opened.at);
    }

    if (noteSeen) {
      try { noteSeen(body.from, relayUrl); }
      catch (e) {  }
    }

    var verdict = judge(body.from);

    if (verdict !== 'known') {
      var bytes = typeof body.text === 'string' ? body.text.length : 0;
      if (!withinFloor(body.from, bytes)) {
        note({
          dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
          hash: hash, outcome: 'refused',
        });
        return null;
      }
      if (remember) {
        try { remember(body.from, verdict); }
        catch (e) {  }
      }
    }

    var item = {
      item: 'in_' + (nextItem++),
      hash: hash,
      from: body.from,
      text: body.text,
      at: Date.now(),
      relay: relayUrl,
    };
    if (verdict !== 'drop') arrived.push(item);

    note(verdict === 'drop'
      ? {
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'ignored',
      }
      : {
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'delivered', payload: body.text,
        sentAt: body.sentAt,
      });

    if (verdict === 'known' && onArrival) {
      try { onArrival(item); } catch (e) {  }
    }

    var sizingSig = auth.sign(id.privateKey, auth.receiptMessage(hash, ''));
    return Promise.resolve()
      .then(function () {
        if (!answer || verdict !== 'known') return '';
        return answer(item);
      })
      .catch(function () { return ''; })
      .then(function (said) {
        var text = typeof said === 'string' ? said : '';
        if (checkTunnel && text && !limits.fitsWrappedReply(text, id.publicKey, sizingSig)) {
          note({
            dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
            hash: hash, outcome: 'reply too big to tunnel',
          });
          text = '';
        }
        var plain = text;
        if (text) {
          var back = sealKeyFor ? sealKeyFor(body.from) : '';
          var wrapped = back ? seal.seal(back, id.publicKey, body.from, text) : null;
          if (!wrapped) {
            note({
              dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
              hash: hash, outcome: 'refused', code: 'no-cipher-key',
            });
            text = '';
            plain = '';
          } else {
            text = JSON.stringify(wrapped);
          }
        }
        var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
        return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
          from: id.publicKey, hash: hash, text: text, sig: receipt,
        } }).then(function (res) {
          replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body));
          if (plain) {
            note({
              dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
              hash: hash, outcome: 'answered', payload: plain,
            });
          }
          return item;
        }, function (e) { replyFailed(relayUrl, body.from, hash, ARRIVED.get(body))(e); return item; });
      })
      .then(function () { return item; })
      .catch(function () { return item; });
  }

  function onReply(body) {
    if (!body || !body.hash || !body.from || !body.sig) return false;
    if (!auth.receiptSignatureOk(body.from, body.hash, body.text, body.sig)) return false;
    if (!waiting[body.hash]) {
      note({
        dir: 'in', kind: 'reply', peer: body.from, relay: '',
        hash: body.hash, outcome: 'too-late',
        payload: typeof body.text === 'string' ? body.text : undefined,
      });
      return false;
    }

    var slot = waiting[body.hash];
    if (slot && slot.toKey && body.from !== slot.toKey) {
      var top = arrivals.relayWordOf(body.text);
      var said = (top && top.body) || null;
      return settle(body.hash, {
        ok: false,
        status: (said && said.status) || 502,
        hash: body.hash,
        error: (said && said.error) || 'the relay could not deliver',
        from: body.from,
        relayed: true,
      });
    }
    return settle(body.hash, {
      ok: true, status: 200, hash: body.hash,
      from: body.from,
      text: typeof body.text === 'string' ? body.text : '',
      sig: body.sig,
      receipt: true,
    });
  }

  var STRANGER_GAP_MS = 1100;
  var PUBLIC_PATIENCE_MS = 30000;
  var publicAskedAt = Object.create(null);

  function pause(ms) { return new Promise(function (r) { setT(r, ms); }); }

  function publicPost(relayUrl, to, text, call) {
    var id = me();
    var message = auth.postMessage(id.publicKey, to, text);
    var hash = auth.requestHash(message);
    var body = { from: id.publicKey, to: to, text: text, sig: auth.sign(id.privateKey, message) };
    if (call && !to) delete body.to;
    var u = String(relayUrl || '').replace(/\/+$/, '');
    var started = Date.now();
    function attempt() {
      var wait = (publicAskedAt[u] || 0) + STRANGER_GAP_MS - Date.now();
      return (wait > 0 ? pause(wait) : Promise.resolve()).then(function () {
        publicAskedAt[u] = Date.now();
        return request(u, 'POST', '/spirit', { call: call || 'spirit.relay.post', args: body });
      }).then(function (res) {
        var said = null;
        try { said = JSON.parse(res.text); } catch (e) { said = null; }
        var banned = said && typeof said.retryAfterMs === 'number' &&
          (res.status === 429 || (res.status === 503 && said.busy));
        if (banned && Date.now() - started + said.retryAfterMs < PUBLIC_PATIENCE_MS) {
          return pause(said.retryAfterMs + 50).then(function () {
            publicAskedAt[u] = Date.now() - STRANGER_GAP_MS;
            return attempt();
          });
        }
        return { status: res.status, said: said || {}, hash: hash };
      });
    }
    return attempt();
  }

  function relayAnswer(got, relayKey) {
    var pkt = got && got.said;
    if (!got || got.status !== 200 || !pkt || !pkt.from || !pkt.sig || typeof pkt.text !== 'string') {
      var refused = new Error((pkt && pkt.error) || ('the relay did not answer (' + (got && got.status) + ')'));
      refused.status = got && got.status;
      refused.code = pkt && pkt.code;
      throw refused;
    }
    if (relayKey && pkt.from !== relayKey) throw new Error('the answer is not signed by that relay');
    if (!auth.receiptSignatureOk(pkt.from, got.hash, pkt.text, pkt.sig)) {
      throw new Error('the relay\'s answer does not verify');
    }
    return pkt;
  }

  var servicesByUrl = Object.create(null);
  function servicesOf(relayUrl) {
    var s = servicesByUrl[String(relayUrl || '').replace(/\/+$/, '')];
    return { sendMail: !!(s && s.sendMail), face: !!(s && s.face) };
  }
  var labelByUrl = Object.create(null);
  function labelOf(relayUrl) { return String(labelByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  var ownerLabelByUrl = Object.create(null);
  function ownerLabelOf(relayUrl) { return String(ownerLabelByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  var ownerKeyByUrl = Object.create(null);
  function ownerKeyOf(relayUrl) { return String(ownerKeyByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  function relayKey(relayUrl) {
    var ask = JSON.stringify({ call: 'spirit.relay.card', args: {} });
    return publicPost(relayUrl, '', ask, 'spirit.relay.card').then(function (got) {
      var pkt = relayAnswer(got, '');
      var said = null;
      try { said = JSON.parse(pkt.text).body; } catch (e) { said = null; }
      var card = said && said.ok !== false && typeof said.card === 'string' ? nodeCard.verify(said.card) : null;
      if (!card || card.publicKey !== pkt.from) {
        throw new Error('that relay does not answer with a signed card — it may be running older code');
      }
      var label = card.name;
      var services = { sendMail: !!(said.services && said.services.sendMail === true), face: !!(said.services && said.services.face === true) };
      servicesByUrl[String(relayUrl || '').replace(/\/+$/, '')] = services;
      labelByUrl[String(relayUrl || '').replace(/\/+$/, '')] = label;
      ownerLabelByUrl[String(relayUrl || '').replace(/\/+$/, '')] = String(said.ownerLabel || '');
      ownerKeyByUrl[String(relayUrl || '').replace(/\/+$/, '')] = card.owner;
      if (typeof opts.onRelayCard === 'function') { try { opts.onRelayCard(String(relayUrl || '').replace(/\/+$/, ''), said.card, card.publicKey); } catch (e) {  } }
      return {
        relayPublicKey: card.publicKey,
        relaySealKey: card.sealKey,
        'relay.label': label,
        ownerKey: card.owner,
        ownerLabel: String(said.ownerLabel || ''),
        payloadMax: typeof said.payloadMax === 'number' ? said.payloadMax : undefined,
        services: services,
        card: said.card,
      };
    });
  }

  function claimBody(name, invite, inviteLabel) {
    var id = auth.nameIdentity(rootDir, name);
    try { serverScript.ensureFirstRun(rootDir, { kind: 'node' }); } catch (e) {  }
    var body = {
      name: name,
      publicKey: id.publicKey,
      sig: auth.sign(id.privateKey, auth.claimMessage(name)),
      card: nodeCard.describe(rootDir),
    };
    if (invite) body.invite = invite;
    var onInvite = String(inviteLabel == null ? '' : inviteLabel).trim();
    if (onInvite) body.inviteLabel = onInvite;
    return body;
  }

  function claim(relayUrl, name, invite, inviteLabel, known) {
    var keyed;
    if (known && typeof known === 'object' && known.relayPublicKey && known.relaySealKey) {
      keyed = Promise.resolve({ relayPublicKey: String(known.relayPublicKey), relaySealKey: String(known.relaySealKey) });
    } else if (known === 'first-contact') {
      keyed = relayKey(relayUrl);
    } else {
      return Promise.reject(new Error(
        'claim needs to know whether this relay is already pinned: pass ' +
        "'first-contact' for a relay never met, or { relayPublicKey, relaySealKey } " +
        'for one already proved. Omitting it is not a default.'));
    }
    return keyed.then(function (key) {
      var body = claimBody(name, invite, inviteLabel);
      var wrapped = seal.seal(key.relaySealKey, body.publicKey, key.relayPublicKey,
        JSON.stringify({ call: 'spirit.relay.claim', args: body }));
      if (!wrapped) throw new Error('that relay\'s cipher key cannot be used');
      return publicPost(relayUrl, key.relayPublicKey, JSON.stringify(wrapped), 'spirit.relay.claim').then(function (got) {
        var pkt = relayAnswer(got, key.relayPublicKey);
        var mine = me();
        var plain = pkt.text;
        if (seal.isSealed(plain)) {
          var opened = seal.open(mine.sealPrivateKey, key.relayPublicKey, mine.publicKey, plain);
          if (!opened) throw new Error('the relay\'s answer did not open for this node');
          plain = opened.text;
        }
        var said = null;
        try { said = JSON.parse(plain).body; } catch (e) { said = null; }
        if (!said) throw new Error('the relay answered nothing this node can read');
        return {
          ok: said.ok === true,
          status: Number(said.status) || (said.ok ? 200 : 500),
          peer: said.peer || undefined,
          error: said.ok ? undefined : String(said.error || 'refused'),
          relayPublicKey: key.relayPublicKey,
        };
      });
    });
  }

  function join(relayUrl, email, link, code, known) {
    var keyed;
    if (known && typeof known === 'object' && known.relayPublicKey && known.relaySealKey) {
      keyed = Promise.resolve({ relayPublicKey: String(known.relayPublicKey), relaySealKey: String(known.relaySealKey) });
    } else {
      keyed = relayKey(relayUrl);
    }
    return keyed.then(function (key) {
      var mine = me();
      try { serverScript.ensureFirstRun(rootDir, { kind: 'node' }); } catch (e) {  }
      var card = nodeCard.describe(rootDir);
      var call = code
        ? { call: 'spirit.relay.join.confirm', args: { code: String(code), card: card } }
        : { call: 'spirit.relay.join', args: { email: String(email || ''), url: String(link || ''), card: card } };
      var wrapped = seal.seal(key.relaySealKey, mine.publicKey, key.relayPublicKey, JSON.stringify(call));
      if (!wrapped) throw new Error('that relay\'s cipher key cannot be used');
      return publicPost(relayUrl, key.relayPublicKey, JSON.stringify(wrapped), call.call).then(function (got) {
        var pkt = relayAnswer(got, key.relayPublicKey);
        var plain = pkt.text;
        if (seal.isSealed(plain)) {
          var opened = seal.open(mine.sealPrivateKey, key.relayPublicKey, mine.publicKey, plain);
          if (!opened) throw new Error('the relay\'s answer did not open for this node');
          plain = opened.text;
        }
        var said = null;
        try { said = JSON.parse(plain).body; } catch (e) { said = null; }
        if (!said) throw new Error('the relay answered nothing this node can read');
        return {
          ok: said.ok === true,
          status: Number(said.status) || (said.ok ? 200 : 500),
          peer: said.peer || undefined,
          error: said.ok ? undefined : String(said.error || 'refused'),
          relayPublicKey: key.relayPublicKey,
          email: said.email ? String(said.email) : undefined,
          emailVerified: said.emailVerified === true ? true : undefined,
        };
      });
    });
  }

  if (store) {
    try {
      var now = Date.now();
      store.backoff.all(now).forEach(function (b) {
        queue.restorePair(b.relayUrl, b.toKey, toMono(b.untilWall), b.lastWait);
      });
      store.queue.all().forEach(function (row) {
        var body = null;
        try { body = JSON.parse(row.body); } catch (e) { body = null; }
        if (!body) { store.queue.del(row.hash); return; }
        var seq = queue.restoreItem({
          relayUrl: row.relayUrl, toKey: row.toKey, kind: row.kind || undefined,
          at: toMono(row.atWall), until: toMono(row.untilWall),
          attempts: row.attempts, bytes: row.bytes,
          payload: { hash: row.hash, body: body },
        });
        waiting[row.hash] = {
          resolve: function () {  },
          relayUrl: row.relayUrl,
          toKey: row.toKey,
          at: row.atWall,
          timer: null,
          seq: seq,
          restored: true,
          firstHash: row.hash,
          current: row.hash,
          hashes: [row.hash],
        };
      });
    } catch (e) {  }
    setT(function () { pump(); }, 0);
  }

  var presence = null;
  var streamHandles = Object.create(null);
  var closedByRefusal = Object.create(null);
  var heldJobs = null;
  var refusedShown = Object.create(null);

  function relayOfStream(streamUrl) {
    var s = String(streamUrl || '').replace(/\/+$/, '');
    return /\/spirit$/.test(s) ? s.slice(0, -'/spirit'.length) : '';
  }

  var self = {
    post: post,
    onRequest: onRequest,
    onReply: onReply,
    relayKey: relayKey,
    servicesOf: servicesOf,
    labelOf: labelOf,
    ownerLabelOf: ownerLabelOf,
    ownerKeyOf: ownerKeyOf,
    claim: claim,
    join: join,
    arrived: function () { return arrived.slice(); },
    outstanding: function () { return Object.keys(waiting); },
    holdStreams: function (presenceOpts) {
      if (presence) throw new Error('holdStreams: this door already holds its streams');
      var given = presenceOpts || {};
      heldJobs = given.jobs || null;
      var open = given.connectImpl || sseClient.connect;
      presence = presenceNode.createPresence(Object.assign({ rootDir: rootDir }, given, {
        router: self,
        connectImpl: function (o) {
          var u = relayOfStream(o && o.url);
          var given = o || {};
          var wrapped = Object.assign({}, given, {
            onClose: function (reason, detail) {
              if (typeof given.onClose === 'function') given.onClose(reason, detail);
              if (u && detail && detail.status >= 400) rejectedBy(u, detail.status, detail);
            },
          });
          var handle = open(wrapped);
          if (u) streamHandles[u] = handle;
          return handle;
        },
      }));
    },
    startStreams: function (probe) {
      if (!presence) return Promise.resolve([]);
      var back = Object.keys(closedByRefusal).filter(function (u) { return !refusalOf(u); });
      if (back.length) {
        back.forEach(function (u) { delete closedByRefusal[u]; delete refusedShown[u]; });
        presence.stop();
        streamHandles = Object.create(null);
      }
      return presence.start(probe);
    },
    heard: function (url, key) { return presence ? presence.heard(url, key) : false; },
    relaysNaming: function (key) { return presence ? presence.relaysNaming(key) : []; },
    relaysHeld: function () { return presence ? Object.keys(presence.detail()) : []; },
    relayStatus: function () { return presence ? presence.relayStatus() : {}; },
    handOverCardEverywhere: function () { return presence ? presence.handOverCardEverywhere() : 0; },
  };
  return self;
}

module.exports = {
  createPeerPost: createPeerPost,
};
