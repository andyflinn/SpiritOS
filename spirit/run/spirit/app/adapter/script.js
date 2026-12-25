'use strict';


const path = require('path');
const crypto = require('crypto');
const relayRequest = spirit.requireScript('spirit/relayRequest/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const errors = spirit.requireScript('spirit/error/script.js');

const APP_RE = /^[A-Za-z0-9_-]{1,64}(\.[A-Za-z0-9_-]{1,64}){0,7}$/;

const DOOR_WAIT_MS = 12000;
const LEAVE_MS = 30000;
const NEXT_WAITS_MS = 3000;

const ANSWER_MAX = limits.ANSWER_MAX;

const STATUS = {
  'app-not-served': 404,
  'app-request-too-large': 413,
  'app-not-running': 503,
  'app-did-not-answer': 504,
  'app-answer-too-large': 502,
};

function pipePathFor(rootDir, dir, platform) {
  const d = String(dir || '');
  if ((platform || process.platform) === 'win32') {
    const tag = crypto.createHash('sha256').update(path.resolve(String(rootDir))).digest('hex').slice(0, 12);
    return '\\\\.\\pipe\\spirit-' + tag + '-app-' + spirit.dottedPath(d);
  }
  return spirit.requireScript('spirit/tempFolder/script.js').doorPath(rootDir, d);
}

function createAppClient(opts) {
  const o = opts || {};
  const log = o.log || function () {};
  const request = o.request || relayRequest.pipeRequest;
  const table = Object.create(null);

  function error(code, extra) {
    const e = errors.byCode(code);
    const body = { ok: false, code: code, error: e ? e.text : code };
    if (extra) body.extra = extra;
    return { status: (e && e.status) || STATUS[code] || 500, body: body };
  }
  function callerHeaders(caller) {
    if (!caller || typeof caller !== 'object') return undefined;
    const h = {};
    if (caller.owner === true) h['X-Spirit-Owner'] = '1';
    if (caller.owner === true && caller.loopback === true) h['X-Spirit-Loopback'] = '1';
    if (typeof caller.key === 'string' && caller.key) h['X-Spirit-Caller'] = caller.key;
    if (typeof caller.label === 'string' && caller.label) h['X-Spirit-Label'] = caller.label;
    return Object.keys(h).length ? h : undefined;
  }
  function knock(row, request_, caller) {
    return Promise.resolve(refusedAhead(row, request_)).then(function (no) {
      if (no) return no;
      return row.oneShot ? queued(row, request_, caller) : served(row, request_, caller);
    });
  }
  function served(row, request_, caller) {
    return Promise.resolve(request(row.pipe, 'POST', '/', JSON.stringify(request_), {
      type: 'application/json', timeoutMs: DOOR_WAIT_MS, answerMax: caller && caller.owner === true && caller.loopback === true ? Infinity : ANSWER_MAX,
      headers: callerHeaders(caller),
    })).then(function (a) {
      if (!a || a.refused) {
        const code = a && errors.byCode(a.refused) ? a.refused : 'app-not-running';
        const extra = { app: row.app };
        if (a && typeof a.bytes === 'number') { extra.bytes = a.bytes; extra.max = a.max; }
        return error(code, extra);
      }
      let body;
      try { body = JSON.parse(a.text); } catch (e) { return error('handler-failed', { app: row.app, why: 'not JSON' }); }
      const out = { status: a.status, body: body };
      if (a.kind === 'background') out.kind = 'background';
      return out;
    }, function () { return error('app-not-running', { app: row.app }); });
  }

  const START_POLL_MS = 25;
  function isRun(request_) { return isPlain(request_) && Object.keys(request_).length === 1 && Object.keys(request_)[0] === 'run'; }
  function noSuchVerb(row, verb) { return { status: 400, body: { ok: false, code: 'no-such-verb', error: 'no such verb: ' + row.app + '.' + verb } }; }
  function refusedAhead(row, request_) {
    if (!isPlain(request_) || Object.keys(request_).length !== 1) return error('bad-request', { why: 'one verb as {verb: {args}}' });
    const verb = Object.keys(request_)[0];
    let declared = null;
    const branchScript = spirit.appParts(spirit.slashedPath(row.app)).script;
    try { declared = spirit.requireScript(branchScript); } catch (e) { return noSuchVerb(row, verb); }
    return Promise.all([declared, spirit.requireScript('spirit/server/app/verbs/script.js')]).then(function (got) {
      const b = got[0];
      const builtIn = got[1] && isPlain(got[1].verbs) && Object.prototype.hasOwnProperty.call(got[1].verbs, verb) ? got[1].verbs[verb] : null;
      const rule = b && isPlain(b.verbs) && Object.prototype.hasOwnProperty.call(b.verbs, verb) ? b.verbs[verb] : builtIn;
      if (!isPlain(rule) && typeof rule !== 'string') return noSuchVerb(row, verb);
      const bad = spirit.checkArgs(row.app + '.' + verb, rule, request_[verb]);
      return bad ? spirit.checkRefusal(bad) : null;
    }, function () { return noSuchVerb(row, verb); });
  }
  function queued(row, request_, caller) {
    const detach = isRun(request_);
    if (detach && row.running) return Promise.resolve(error('already-running', { app: row.app }));
    const turn = row.queue.then(function () {
      if (detach && row.running) return error('already-running', { app: row.app });
      return runOnce(row, request_, caller, detach);
    });
    row.queue = turn.then(function () { return row.leaving; }, function () { return row.leaving; }).then(function () {}, function () {});
    return turn;
  }
  function runOnce(row, request_, caller, detach) {
    let child = null;
    try { child = row.start(row.pipe); } catch (e) { return Promise.resolve(error('app-not-running', { app: row.app })); }
    if (!child) return Promise.resolve(error('app-not-running', { app: row.app }));
    const ended = new Promise(function (resolve) {
      if (child.exitCode !== null || child.signalCode !== null) { resolve(); return; }
      child.once('exit', function () { resolve(); });
    });
    let gone = false;
    ended.then(function () { gone = true; });
    const listening = new Promise(function (resolve) {
      if (typeof child.on === 'function') child.on('message', function (m) { if (m && m.listening === true) resolve(); });
    });
    let woke = false;
    const deadline = Date.now() + DOOR_WAIT_MS;
    function attempt() {
      return Promise.resolve(request(row.pipe, 'POST', '/', JSON.stringify(request_), {
        type: 'application/json', timeoutMs: Math.max(1, deadline - Date.now()), answerMax: caller && caller.owner === true && caller.loopback === true ? Infinity : ANSWER_MAX,
        headers: callerHeaders(caller),
      })).then(function (a) {
        if (a && a.refused === 'app-not-running' && !gone && Date.now() < deadline) {
          return new Promise(function (r) {
            const t = setTimeout(r, START_POLL_MS);
            if (!woke) listening.then(function () { woke = true; clearTimeout(t); r(); });
          }).then(attempt);
        }
        return a;
      }, function () { return { refused: 'app-not-running' }; });
    }
    return attempt().then(function (a) {
      if (detach && a && !a.refused && a.status === 200) {
        row.running = !gone;
        ended.then(function () { row.running = false; });
        return a;
      }
      if (a && !a.refused) {
        const late = setTimeout(function () { try { child.kill(); } catch (e) {  } }, LEAVE_MS);
        const left = ended.then(function () { clearTimeout(late); });
        row.leaving = Promise.race([left, new Promise(function (r) { const t = setTimeout(r, NEXT_WAITS_MS); left.then(function () { clearTimeout(t); r(); }); })]);
        return a;
      }
      try { child.kill(); } catch (e) {  }
      return ended.then(function () { return a; });
    }).then(function (a) {
      if (!a || a.refused) {
        const code = a && errors.byCode(a.refused) ? a.refused : 'app-not-running';
        const extra = { app: row.app };
        if (a && typeof a.bytes === 'number') { extra.bytes = a.bytes; extra.max = a.max; }
        return error(code, extra);
      }
      let body;
      try { body = JSON.parse(a.text); } catch (e) { return error('handler-failed', { app: row.app, why: 'not JSON' }); }
      const out = { status: a.status, body: body };
      if (a.kind === 'background') out.kind = 'background';
      return out;
    });
  }
  function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

  function ask(body, caller) {
    if (!isPlain(body) || Object.keys(body).length !== 1) return Promise.resolve(error('bad-request', { why: 'one app as {app: {verb: {args}}}' }));
    const app = Object.keys(body)[0];
    if (!APP_RE.test(app) || !isPlain(body[app])) return Promise.resolve(error('bad-request', { why: 'an app name, then {verb: {args}}' }));
    if (!Object.prototype.hasOwnProperty.call(table, app) || table[app].off) return Promise.resolve(error('app-not-served', { app: app }));
    return knock(table[app], body[app], caller);
  }

  return {
    ask: ask,
    apps: function () { return Object.keys(table); },
    served: function () { return Object.keys(table).filter(function (n) { return !table[n].off; }); },
    servers: function () { return Object.keys(table).filter(function (n) { return !table[n].oneShot && !table[n].off; }); },
    register: function (name, pipe) {
      const n = String(name || '');
      if (!APP_RE.test(n) || !pipe) return false;
      const taken = typeof o.reserved === 'function' ? (o.reserved() || []) : [];
      if (taken.indexOf(n) !== -1) { log('server process: ' + n + ' refused, the name is a node branch'); return false; }
      table[n] = { app: n, pipe: String(pipe), job: null };
      log('server process: ' + n);
      return true;
    },
    registerOneShot: function (name, pipe, start) {
      const n = String(name || '');
      if (!APP_RE.test(n) || !pipe || typeof start !== 'function') return false;
      const taken = typeof o.reserved === 'function' ? (o.reserved() || []) : [];
      if (taken.indexOf(n) !== -1) { log('one-shot app: ' + n + ' refused, the name is a node branch'); return false; }
      table[n] = { app: n, pipe: String(pipe), job: null, oneShot: true, start: start, queue: Promise.resolve() };
      log('one-shot app: ' + n);
      return true;
    },
    serve: function (name, on) {
      const n = String(name || '');
      const row = Object.prototype.hasOwnProperty.call(table, n) ? table[n] : null;
      if (!row) return false;
      row.off = on === false;
      log((row.off ? 'not served: ' : row.oneShot ? 'one-shot app: ' : 'server process: ') + n);
      return true;
    },
  };
}

module.exports = {
  createAppClient: createAppClient,
  pipePathFor: pipePathFor,
  DOOR_WAIT_MS: DOOR_WAIT_MS,
  ANSWER_MAX: ANSWER_MAX,
  STATUS: STATUS,
};
