'use strict';
(function () {


var FIRST_RETRY_MS = 1000;

var MAX_RETRY_MS = 8000;

var IDLE_MS = 65000;

var RATE_LIMITED_MS = 20000;

var MAX_REFUSAL_CHARS = 2048;

function parseChunk(text) {
  var event = 'message';
  var data = [];
  var retry = null;
  text.split('\n').forEach(function (line) {
    if (!line || line.charAt(0) === ':') return;
    var colon = line.indexOf(':');
    var field = colon === -1 ? line : line.slice(0, colon);
    var value = colon === -1 ? '' : line.slice(colon + 1).replace(/^ /, '');
    if (field === 'event') event = value;
    else if (field === 'data') data.push(value);
    else if (field === 'retry') {
      var ms = parseInt(value, 10);
      if (ms >= 0 && ms < 3600000) retry = ms;
    }
  });
  if (!data.length) return retry === null ? null : { retry: retry };
  var parsed = null;
  try { parsed = JSON.parse(data.join('\n')); }
  catch (e) { parsed = data.join('\n'); }
  return { event: event, data: parsed, retry: retry };
}

function connect(opts) {
  opts = opts || {};
  var doFetch = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  var setT = opts.setTimeoutImpl || setTimeout;
  var rand = opts.randomImpl || Math.random;
  var clearT = opts.clearTimeoutImpl || clearTimeout;
  var firstRetry = opts.retryMs || FIRST_RETRY_MS;

  var stopped = false;
  var retryMs = firstRetry;
  var timer = null;
  var controller = null;
  var idleTimer = null;
  var idleMs = opts.idleMs || IDLE_MS;
  var idleSetT = opts.idleTimeoutImpl || setT;
  var idleClearT = opts.idleClearTimeoutImpl || clearT;

  function touch() {
    if (idleTimer) idleClearT(idleTimer);
    if (stopped) return;
    idleTimer = idleSetT(function () {
      idleTimer = null;
      untouch();
      if (controller) { try { controller.abort(); } catch (e) {  } }
    }, idleMs);
  }

  function untouch() {
    if (idleTimer) { idleClearT(idleTimer); idleTimer = null; }
  }

  function say(fn, arg, detail) {
    if (typeof fn !== 'function') return;
    try { fn(arg, detail); } catch (e) {  }
  }

  function scheduleRetry(reason, detail) {
    untouch();
    say(opts.onClose, reason, detail);
    if (stopped) return;
    var spread = 0.5 + (0.5 * rand());
    timer = setT(function () {
      timer = null;
      run();
    }, Math.round(retryMs * spread));
    retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
  }

  async function run() {
    if (stopped) return;
    if (!doFetch) { scheduleRetry('no fetch'); return; }

    controller = typeof AbortController === 'function' ? new AbortController() : null;
    touch();
    var res;
    try {
      var body = typeof opts.body === 'function' ? opts.body() : opts.body;
      var headers = (typeof opts.headers === 'function' ? opts.headers() : opts.headers) || {};
      if (body !== undefined) headers = Object.assign({ 'Content-Type': 'application/json' }, headers);
      res = await doFetch(opts.url, Object.assign({
        headers: headers,
        signal: controller ? controller.signal : undefined,
      }, body !== undefined ? { method: 'POST', body: JSON.stringify(body) } : {}));
    } catch (e) {
      scheduleRetry('unreachable: ' + (e && e.message ? e.message : e));
      return;
    }

    if (!res || !res.ok || !res.body) {
      var status = (res && res.status) || 0;
      var after = 0;
      try {
        if (res && res.headers && typeof res.headers.get === 'function') {
          after = parseInt(res.headers.get('retry-after'), 10) * 1000;
        }
      } catch (e) { after = 0; }

      if (after > 0 && after < 3600000) retryMs = after;
      else if (status === 429) retryMs = Math.max(retryMs, RATE_LIMITED_MS);

      var said = null;
      if (res && typeof res.text === 'function') {
        try {
          var raw = String(await res.text());
          if (raw.length <= MAX_REFUSAL_CHARS) said = JSON.parse(raw);
        } catch (e) { said = null; }
      }
      scheduleRetry('refused: ' + status, {
        status: status,
        code: said && typeof said.code === 'string' ? said.code : '',
        error: said && typeof said.error === 'string' ? said.error : '',
      });
      return;
    }

    say(opts.onOpen);

    var reader = res.body.getReader();
    var decoder = new TextDecoder();
    var buffer = '';
    try {
      for (;;) {
        var step = await reader.read();
        if (step.done) { scheduleRetry('ended'); return; }

        retryMs = firstRetry;
        touch();

        buffer += decoder.decode(step.value, { stream: true });
        var parts = buffer.split(/\r?\n\r?\n/);
        buffer = parts.pop();
        parts.forEach(function (raw) {
          var msg = parseChunk(raw);
          if (!msg) return;

          if (typeof msg.retry === 'number') retryMs = msg.retry;

          if (msg.data === undefined) return;
          say(opts.onEvent, msg);
        });
      }
    } catch (e) {
      untouch();
      scheduleRetry('read failed: ' + (e && e.message ? e.message : e));
    }
  }

  run();

  return {
    close: function () {
      stopped = true;
      if (timer) { clearT(timer); timer = null; }
      if (controller) { try { controller.abort(); } catch (e) {  } }
    },
  };
}

if (typeof module !== 'undefined' && module) module.exports = {
  connect: connect,
};
}());
