'use strict';
require('../../script.js');

// spirit/run/spirit/app/adapter/script.js
// THE NODE'S SIDE OF ITS SERVER PROCESSES: WHERE EACH PIPE IS, AND THE KNOCK.
//
// THE CLIENT, NOT THE SERVERS. Named for the servers (the plural) until
// appPair/G1.1.
// Andy, 2026-09-28: "we need to rename appServer to appClient. that was a
// misnomer", because in the chain the node is the one asking. Its other
// half, appServer.js, runs inside each server process (appPair/G1.2).
//
// Two things:
//
//   WHERE A PROCESS'S DOOR IS. The node names each pipe (pipePathFor) and
//   hands it to the process it starts (jobs.startNodeServers, --pipe); the
//   process is known here by that pipe from then on (register).
//
//   THE KNOCK. ask({app: {verb: {args}}}) hands one verb to one server over
//   its pipe and brings back its reply as it came (appPair/G1 D10, D11). The
//   node's door (/spirit) and a member's call (spirit/peer/door) both end here.
//   What a caller may reach is the door's to answer from disc (goal/G49.45).
//
// WHAT LEFT WITH goal/G13.2 (Andy, 2026-10-10, "no \"face\" crap belongs
// into node."): readServers, the "serves" flag, startAll spawning
// spirit/server/script.js --app for a face, and toLocalApp, the hop a booted app took
// to a server by name. A server is started by startNodeServers (an app of
// spirit/app/), reached by its pipe, and the node knows nothing of faces.
//
// Every refusal is by name (spiritErrors.js), so whoever asked reads which
// link failed, never a hang:
//   app-not-served        no server here by that name                   404
//   app-request-too-large the request is over BODY_MAX, not sent        413
//   app-not-running       nothing answers on its pipe                   503
//   app-did-not-answer    it took longer than DOOR_WAIT_MS              504
//   app-answer-too-large  its answer cannot travel back as one packet   502

const path = require('path');
const crypto = require('crypto');
const os = require('os');
const relayRequest = spirit.requireScript('spirit/relayRequest/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const errors = spirit.requireScript('spirit/error/script.js');

// An app's id, its folder's path in dots (goal/G49.19: spirit.app.desk): words of letters, digits, _ and - joined by single
// dots, nothing that could climb out of a folder or name a pipe path.
const APP_RE = /^[A-Za-z0-9_-]{1,64}(\.[A-Za-z0-9_-]{1,64}){0,7}$/;

// Meant to sit under every wait a caller has, so each wait gives its own
// named answer.
const DOOR_WAIT_MS = 12000;

// One answer's cap is limits.ANSWER_MAX; refused by name here, not cut.
const ANSWER_MAX = limits.ANSWER_MAX;

const STATUS = {
  'app-not-served': 404,
  'app-request-too-large': 413,
  'app-not-running': 503,
  'app-did-not-answer': 504,
  'app-answer-too-large': 502,
};

// THE NODE NAMES THE DOOR, and hands it to the process it starts, so it
// always knows where to knock and the process never chooses. Off Windows a
// socket file with a SHORT name in the machine's temp folder (a Linux socket's
// whole path may hold 107 characters; goal/G49.58, Andy, 2026-12-08 15:14), on
// Windows a pipe. A Windows pipe name is global to the machine, and one box
// can run two nodes (Andy's and an agent's), so the name carries this
// checkout: a short hash of its root, or both nodes' desk would collide.
// EVERY SERVER IS AN APP OF spirit/app/ (goal/G43.12, goal/G43.20). Where the door is and why its name is short: ./script.md.
// kind is no longer told apart: every server's door is named by its app's path (below: a pipe on Windows, a short socket in the temp folder elsewhere).
// dir: the app's folder by its run path, spirit/app/desk (goal/G49.19: an app is known by its folder, never by a name); the
// socket in the temp folder named by a hash of the checkout and this path (below), the pipe by the folder's path in dots.
function pipePathFor(rootDir, dir, platform) {
  const d = String(dir || '');
  if ((platform || process.platform) === 'win32') {
    const tag = crypto.createHash('sha256').update(path.resolve(String(rootDir))).digest('hex').slice(0, 12);
    return '\\\\.\\pipe\\spirit-' + tag + '-app-' + spirit.dottedPath(d);
  }
  // LINUX: A SHORT NAME IN THE MACHINE'S TEMP FOLDER, MADE FROM THE APP'S PATH (goal/G49.58, step 5; Andy, 2026-12-08 15:14: "agreed. with a big fat
  // note: document at the script.md of where it lives"): a unix socket's whole file path may hold 107 characters, and the door that stood in the app's
  // state folder, <checkout>/spirit/state/app/<the app's folders>/door.sock, outgrew it (129 in a lab tree). The name is the same every time for the same
  // checkout and app (12 characters of a hash of both, then the app's last word, to read it by), so nothing is stored: ./script.md says it.
  const tag = crypto.createHash('sha256').update(path.resolve(String(rootDir)) + ' ' + d).digest('hex').slice(0, 12);
  return path.join(os.tmpdir(), 'spirit-' + tag + '-' + d.slice(d.lastIndexOf('/') + 1) + '.sock');
}

// opts: { rootDir, log, request }
// `request` is relayRequest.pipeRequest, a parameter so a suite can drive
// the knock without a process.
function createAppClient(opts) {
  const o = opts || {};
  const log = o.log || function () {};
  const request = o.request || relayRequest.pipeRequest;
  const table = Object.create(null);

  // ── A CALL TO AN APP (appPair/G1.3) ───────────────────────────────
  //
  // DECIDED in the design session (Desk, appPair/G1), not this file's to
  // undo. A call {app: {verb: {args}}} hands {verb: {args}} to that
  // server and brings back its reply as it came (D10, D11). The node refuses
  // only what it cannot route, and checks no verb or argument: those are
  // the server's (D9). Every error is {ok: false, code, error} from
  // spiritErrors (D12). WHAT A CALLER MAY REACH IS NO SERVER'S TO ANSWER (goal/G49.45, box v11): the door answers spirit.branch
  // and spirit.verb from disc and the apps served(), below; no server is knocked for its list.
  function error(code, extra) {
    const e = errors.byCode(code);
    const body = { ok: false, code: code, error: e ? e.text : code };
    if (extra) body.extra = extra;
    return { status: (e && e.status) || STATUS[code] || 500, body: body };
  }
  // WHO ASKS RIDES AS A HEADER (apiAuth/G1.13). Andy: "ok, the verified
  // key is forwarded to the appServer. i revise my ruling." and "agreed."
  // to the shape: a member's verified key as X-Spirit-Caller, the owner
  // as X-Spirit-Owner: 1 — out of band, so the body stays the app's ask
  // and no app's argument namespace is touched.
  function callerHeaders(caller) {
    if (!caller || typeof caller !== 'object') return undefined;
    const h = {};
    if (caller.owner === true) h['X-Spirit-Owner'] = '1';
    // The owner on loopback (goal/G41.28): his answer travels nowhere, so no ANSWER_MAX holds it (the server's own check,
    // and this file's read below). Only the node's loopback door sets it (server/node.js).
    if (caller.owner === true && caller.loopback === true) h['X-Spirit-Loopback'] = '1';
    if (typeof caller.key === 'string' && caller.key) h['X-Spirit-Caller'] = caller.key;
    if (typeof caller.label === 'string' && caller.label) h['X-Spirit-Label'] = caller.label;
    return Object.keys(h).length ? h : undefined;
  }
  function knock(row, request_, caller) {
    if (row.oneShot) return oneShot(row, request_, caller);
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
      // The server's no-rush mark rides through (fileTransfer goal/G1.3),
      // so the door can post that answer with the same word.
      if (a.kind === 'background') out.kind = 'background';
      return out;
    }, function () { return error('app-not-running', { app: row.app }); });
  }

  // ── A ONE-SHOT ROW (goal/G43.19, box v16, 3, 6, 9) ─────────────────
  //
  // Andy: "there will simply be two kinds, permanent or one-shot processes.", "the node must execute
  // spirit/app/<name>/<name>.js with the request, instead of routing it to a server, like a cgi-script, and that process
  // lives only as long as the request." A one-shot row holds no pipe of a running process but the way to start one
  // (row.start, handed over by job.js, which names its arguments): each knock starts the app's script, knocks its pipe
  // as soon as it listens, and ends it once it has answered. ONE RUN PER APP AT A TIME (9): a knock waits for the run
  // before it to have ended, so two saves never write the app's state at once.
  const START_POLL_MS = 25;
  // THE VERB run DETACHES (goal/G49.31, box v9; Andy: "if an verb \"run\" is requested, that is the only verb that creates a
  // \"detach\" and it refuses until the current run is done", "other verbs are let through", "no queue while any detached verb
  // runs, all detaching verbs are instantly refused"): its process answers started and works on, so it is not ended at its answer;
  // the app's slot is free once it has answered, its other calls going on as before; a run asked while one works is refused at once.
  function isRun(request_) { return isPlain(request_) && Object.keys(request_).length === 1 && Object.keys(request_)[0] === 'run'; }
  function oneShot(row, request_, caller) {
    const detach = isRun(request_);
    if (detach && row.running) return Promise.resolve(error('already-running', { app: row.app }));
    // A RUN IS GOING ONCE THE APP ANSWERED THAT IT STARTED (goal/G49.42; Andy: "why would the node side check the app-specific
    // shit, when that belongs to the app-server/cgi side?????"): the node checks nothing of the run's arguments; the app's own run
    // checks them, and only a run it answered started marks the app (runOnce). A run asked while the one before it has not answered
    // yet waits its turn, and is refused there if that one started.
    const turn = row.queue.then(function () {
      if (detach && row.running) return error('already-running', { app: row.app });
      return runOnce(row, request_, caller, detach);
    });
    row.queue = turn.then(function () {}, function () {});
    return turn;
  }
  // THE NODE RUNS NO APP CODE (goal/G43.32, the box, decided 9; Andy: "appClient.js has no business running or parsing code.
  // that must be done by the plugin"): a call is passed to a run of the app as it came, and the app's own run, appServer.js
  // in front of its cgi/script.js, checks it by its branch's script.js before its handler. A bad call starts a run, which refuses it.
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
    const deadline = Date.now() + DOOR_WAIT_MS;
    // Knocked until it listens: a refusal of the connection is a script still starting, any other answer is its own.
    function attempt() {
      return Promise.resolve(request(row.pipe, 'POST', '/', JSON.stringify(request_), {
        type: 'application/json', timeoutMs: Math.max(1, deadline - Date.now()), answerMax: caller && caller.owner === true && caller.loopback === true ? Infinity : ANSWER_MAX,
        headers: callerHeaders(caller),
      })).then(function (a) {
        if (a && a.refused === 'app-not-running' && !gone && Date.now() < deadline) {
          return new Promise(function (r) { setTimeout(r, START_POLL_MS); }).then(attempt);
        }
        return a;
      }, function () { return { refused: 'app-not-running' }; });
    }
    return attempt().then(function (a) {
      // A run that answered works on: its process lets go of the pipe (spirit/server/app/script.js), and ends by itself; the
      // app's mark of a run going lasts until then.
      if (detach && a && !a.refused && a.status === 200) {
        row.running = !gone;
        ended.then(function () { row.running = false; });
        return a;
      }
      try { child.kill(); } catch (e) { /* gone already */ }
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

  // `caller` (apiAuth/G1.13): forwarded to every server this ask knocks on.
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
    // The apps served now, a switched-off one left out (goal/G49.45; wsl: "answers built from disc must still leave out branches not
    // active"): what spirit.branch and spirit.verb list beside the node's own branches.
    served: function () { return Object.keys(table).filter(function (n) { return !table[n].off; }); },
    // The running server processes, the one-shot apps left out (goal/G47.5, part 2: a page's connect is passed on to each
    // of these, and a knock on a one-shot app would start it).
    servers: function () { return Object.keys(table).filter(function (n) { return !table[n].oneShot && !table[n].off; }); },
    // A server process the node started (jobs.startNodeServers), known from
    // now on by the pipe the node named for it (desk/G1.6, appPair D15).
    register: function (name, pipe) {
      const n = String(name || '');
      if (!APP_RE.test(n) || !pipe) return false;
      // NO APP NAMED LIKE A NODE BRANCH (goal/G30.4): the node's branches and its apps sit side by side in one flat
      // table, so an app named fs would shadow the node's fs. The mounter says which names are taken (opts.reserved);
      // this knows nothing of the node.
      const taken = typeof o.reserved === 'function' ? (o.reserved() || []) : [];
      if (taken.indexOf(n) !== -1) { log('server process: ' + n + ' refused, the name is a node branch'); return false; }
      table[n] = { app: n, pipe: String(pipe), job: null };
      log('server process: ' + n);
      return true;
    },
    // A ONE-SHOT APP (goal/G43.19, box v16, 3 and 4): its row is its pipe and start(pipe), which job.js hands over and
    // which starts the app once (appServer.js in front of spirit/app/<name>/cgi/script.js, which checks the call), answering the
    // child process. The same name rule as register.
    registerOneShot: function (name, pipe, start) {
      const n = String(name || '');
      if (!APP_RE.test(n) || !pipe || typeof start !== 'function') return false;
      const taken = typeof o.reserved === 'function' ? (o.reserved() || []) : [];
      if (taken.indexOf(n) !== -1) { log('one-shot app: ' + n + ' refused, the name is a node branch'); return false; }
      table[n] = { app: n, pipe: String(pipe), job: null, oneShot: true, start: start, queue: Promise.resolve() };
      log('one-shot app: ' + n);
      return true;
    },
    // SWITCHED OFF, IT IS REMEMBERED AND NOT SERVED (goal/G43.19, box v16, 4; Andy: "the appClient is supposed to fucking
    // remember the icons app, because it will find it when it scans for appServers."): its row stays, marked off, so the
    // door still routes a call to it and the answer is app-not-served; spirit.branch leaves it out. On again, it is served.
    serve: function (name, on) {
      const n = String(name || '');
      const row = Object.prototype.hasOwnProperty.call(table, n) ? table[n] : null;
      if (!row || !row.oneShot) return false;
      row.off = on === false;
      log((row.off ? 'not served: ' : 'one-shot app: ') + n);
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
