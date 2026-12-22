'use strict';
(function () {


var DEFAULT_MAX = 256;

var DEFAULT_PER_MEMBER = 1;

var DEFAULT_PER_TARGET = 1;

var MEMBER = 'member';
var KINDS = [MEMBER];
var DEFAULT_PER_REQUESTER = DEFAULT_PER_MEMBER;

function capsFrom(given) {
  var caps = {};
  var flat = typeof given === 'number' ? given : null;
  KINDS.forEach(function (k) {
    var v = flat !== null ? flat
      : (given && typeof given[k] === 'number' ? given[k] : DEFAULT_PER_MEMBER);
    caps[k] = v;
  });
  return caps;
}
var DEFAULT_TTL_MS = 5000;

var MIN_USEFUL_MS = 250;

function createRouter(opts) {
  opts = opts || {};
  var nowFn = opts.now || Date.now;
  var max = opts.max || DEFAULT_MAX;
  var caps = capsFrom(opts.maxPerRequester);
  var perRequester = caps[MEMBER];
  var perTarget = opts.maxPerTarget || DEFAULT_PER_TARGET;
  var ttlMs = opts.ttlMs || DEFAULT_TTL_MS;
  var selfKey = typeof opts.selfKey === 'string' ? opts.selfKey : '';

  var pending = Object.create(null);

  function ageOut(entry) { return entry.ttlMs || ttlMs; }

  function sweep() {
    var t = nowFn();
    Object.keys(pending).forEach(function (h) {
      if (t - pending[h].at >= ageOut(pending[h])) delete pending[h];
    });
  }

  function countFor(requester, kind) {
    sweep();
    return Object.keys(pending).filter(function (h) {
      if (pending[h].requester !== requester) return false;
      return !kind || pending[h].kind === kind;
    }).length;
  }

  function countForTarget(target, requester) {
    sweep();
    return Object.keys(pending).filter(function (h) {
      if (pending[h].target !== target) return false;
      return !requester || pending[h].requester === requester;
    }).length;
  }

  function msUntilFreeFor(target, requester) {
    sweep();
    var oldest = null;
    Object.keys(pending).forEach(function (h) {
      if (pending[h].target !== target) return;
      if (requester && pending[h].requester !== requester) return;
      if (oldest === null || pending[h].at < oldest.at) oldest = pending[h];
    });
    if (oldest === null) return 0;
    var left = ageOut(oldest) - (nowFn() - oldest.at);
    return left > 0 ? left : 0;
  }

  function open(hash, requester, target, deliver, carry, kind) {
    if (!hash || !requester || !target) {
      return { ok: false, status: 400, error: 'hash, requester and target required' };
    }
    var wantTtl = null;
    if (kind && typeof kind === 'object') {
      wantTtl = (typeof kind.ttlMs === 'number' && isFinite(kind.ttlMs)) ? kind.ttlMs : null;
      kind = kind.kind;
    }

    var cls = kind === undefined ? MEMBER : kind;
    if (KINDS.indexOf(cls) === -1) {
      return { ok: false, status: 500, error: 'unknown requester class: ' + String(kind) };
    }
    if (typeof deliver !== 'function') {
      return { ok: false, status: 500, error: 'open() requires the delivery' };
    }

    sweep();

    if (pending[hash]) {
      return { ok: false, status: 409, error: 'already in flight', inFlight: true };
    }

    if (Object.keys(pending).length >= max) {
      return { ok: false, status: 503, error: 'router full' };
    }
    if (countFor(requester, cls) >= caps[cls]) {
      return { ok: false, status: 429, error: 'too many in flight', kind: cls };
    }

    if (!(selfKey && target === selfKey) && countForTarget(target, requester) >= perTarget) {
      return {
        ok: false, status: 503, error: 'target is busy',
        busy: true, retryAfterMs: msUntilFreeFor(target, requester),
      };
    }

    var live = wantTtl === null ? ttlMs : Math.min(wantTtl, ttlMs);
    if (live <= 0) {
      return {
        ok: false, status: 503, error: 'no time left',
        tooLittleTime: true, wouldHave: live,
      };
    }

    pending[hash] = {
      requester: requester, target: target, at: nowFn(),
      carry: carry || null, kind: cls, ttlMs: live,
    };

    var delivered = false;
    try { delivered = deliver() !== false; }
    catch (e) { delivered = false; }

    if (!delivered) {
      delete pending[hash];
      return { ok: false, status: 502, error: 'target could not be reached' };
    }
    return { ok: true, status: 202, hash: hash, grantedMs: live };
  }

  function answer(hash, poster) {
    sweep();
    var entry = pending[hash];
    if (!entry) return { ok: false, status: 404, error: 'no such request' };
    if (entry.target !== poster) {
      return { ok: false, status: 403, error: 'not the target of that request' };
    }
    delete pending[hash];
    return { ok: true, status: 200, requester: entry.requester, target: entry.target, carry: entry.carry };
  }

  function cancel(hash, requester) {
    var entry = pending[hash];
    if (!entry || entry.requester !== requester) return false;
    delete pending[hash];
    return true;
  }

  function release(id) {
    sweep();
    var out = [];
    Object.keys(pending).forEach(function (h) {
      var e = pending[h];
      if (e.target !== id && e.requester !== id) return;
      delete pending[h];
      out.push({
        hash: h, requester: e.requester, target: e.target,
        carry: e.carry, kind: e.kind,
        as: e.target === id ? 'target' : 'requester',
      });
    });
    return out;
  }

  function has(hash) {
    var entry = pending[hash];
    if (!entry) return false;
    if (nowFn() - entry.at >= ageOut(entry)) {
      delete pending[hash];
      return false;
    }
    return true;
  }
  function size() { sweep(); return Object.keys(pending).length; }
  function reset() { pending = Object.create(null); }

  return {
    open: open,
    answer: answer,
    cancel: cancel,
    release: release,
    has: has,
    countFor: countFor,
    countForTarget: countForTarget,
    msUntilFreeFor: msUntilFreeFor,
    size: size,
    reset: reset,
    max: max,
    maxPerRequester: perRequester,
    caps: caps,
    maxPerTarget: perTarget,
    ttlMs: ttlMs,
  };
}

if (typeof module !== 'undefined' && module) module.exports = {
  createRouter: createRouter,
  DEFAULT_MAX: DEFAULT_MAX,
  DEFAULT_PER_REQUESTER: DEFAULT_PER_REQUESTER,
  DEFAULT_PER_MEMBER: DEFAULT_PER_MEMBER,
  DEFAULT_PER_TARGET: DEFAULT_PER_TARGET,
  DEFAULT_TTL_MS: DEFAULT_TTL_MS,
  MIN_USEFUL_MS: MIN_USEFUL_MS,
  MEMBER: MEMBER,
  KINDS: KINDS,
};
}());
