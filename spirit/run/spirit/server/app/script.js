'use strict';
// The spirit object first, as the global spirit (goal/G40.1): it takes what it needs from spirit.
require('../../script.js');

// spirit/run/spirit/server/app/script.js
// THE SERVER-SIDE REQUEST ROUTER — appPair/G1.2.
//
//   Andy, 2026-09-28: "the appServer is the request-router server-side".
//   The other half of appClient.js: that one runs in the node and knocks on
//   an app server's pipe; this one runs INSIDE the app server and answers.
//
// An app hands it its verbs and nothing else:
//
//   require('.../appServer.js').serve({
//     greet: { request: { name: '' }, reply: { text: '' },
//              handler: function (args) { return { text: 'hi ' + args.name }; } },
//   });
//
// DECIDED in the design session (Desk, appPair/G1), not this file's to undo:
//
//   What it serves is no ask of its own since goal/G49.45: the node's door lists its verbs from its script.js on disc.
//   A call is {verb: {args}}, one verb (D10). The args are key-matched
//   against the verb's request prototype: exactly its keys, each value of
//   the prototype value's type, nested objects the same way. A mismatch is
//   refused here as no-such-argument and the verb never runs, so an app
//   writes no validation (Andy: "these are all generic validations the app
//   doesnt have to do, if appServer supplies those tools uniformly";
//   "intolerance to malformed requests, at every level").
//   The reply is the verb's own, no wrapper (D11: "the shape defined by the
//   server is the shabe that arrives as reply to the caller").
//   Every error is {ok: false, code, error}, a code spiritErrors knows
//   (D12: "our error-register should generate them"). So 'ok' can never be
//   a verb name (D13, D14).
//   Validation is here; authorization is the node's (apiDoor.js, the
//   gate of apiAuth/G1.2). Who asked reaches a verb as its second
//   argument since apiAuth/G1.13, from the headers the node sets (below).
//   The app never names its pipe. The node names it (appClient.pipePathFor)
//   and hands it over as --pipe; serve() reads it (D15).


const fs = require('fs');
const path = require('path');
const http = require('http');
const errors = spirit.requireScript('spirit/error/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
// A STREAM'S BUNDLE IN ONE PLACE (goal/G48.7; Andy: "i would NOT want that to be done in two places", "the module is
// spirit/streamBundle/script.js"): the publisher packs with it, both listeners unpack with it.
const streamBundle = spirit.requireScript('spirit/streamBundle/script.js');
// NOTHING IS REQUIRED TWICE (goal/G49.46; Andy: "re-requiring is STRICTLY forbidden."): what every server asks for is required
// here, once, and held in a name. A branch's require is its binding, a promise: refused (a process with no node), it says so
// to whoever waits on it, and is let go here so a mere require of this file fails nothing.
const streamData = spirit.requireScript('spirit/client/script.js');
const processJob = spirit.requireScript('spirit/job/processJob/script.js');
const peerClient = spirit.requireScript('spirit/peer/client/script.js');
const introSpector = spirit.requireScript('spirit/introSpector/script.js');
const coreFiles = spirit.requireScript('spirit/fs/coreFiles/script.js');
const grantBranch = spirit.requireScript('spirit/grant/script.js');
const contactBranch = spirit.requireScript('spirit/contact/script.js');
[grantBranch, contactBranch].forEach(function (b) { Promise.resolve(b).then(null, function () { /* said to whoever waits on it */ }); });

// ok stays no verb's name: an answer's ok is its own (the old ask of an app's list went with goal/G49.45; the door lists from disc).
const RESERVED = ['ok'];
const VERB_RE = /^[A-Za-z_][A-Za-z0-9_.-]{0,63}$/;

function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

// Does `value` have the shape of `proto`? Exact keys for an object, the
// first element's shape for every element of an array, the same typeof
// for anything else.
// A REPLY MAY CARRY MORE (goal/G4.19, issue 4). Andy, 2026-10-04: "the alternativeL it must have all the declared
// elements, or more...?", then "agreed." and his grant on appServer.js "to loosen constraints on reply shape".
// With `more`, every declared key must be there, of its shape, at every depth, and keys beyond them pass; a reply
// prototype {} takes any object. A REQUEST STAYS EXACT: it is checked without `more`, so a key more or less is
// still refused no-such-argument.
function matches(proto, value, more) {
  if (isPlain(proto)) {
    if (!isPlain(value)) return false;
    const want = Object.keys(proto).sort();
    if (more) {
      if (!want.every(function (k) { return Object.prototype.hasOwnProperty.call(value, k); })) return false;
    } else if (want.join('\n') !== Object.keys(value).sort().join('\n')) return false;
    return want.every(function (k) { return matches(proto[k], value[k], more); });
  }
  if (Array.isArray(proto)) {
    if (!Array.isArray(value)) return false;
    return proto.length === 0 || value.every(function (v) { return matches(proto[0], v, more); });
  }
  if (proto === null) return value === null;
  return typeof value === typeof proto;
}

// ── AN APP'S OWN CODES (goal/G16.11) ─────────────────────────────────
//
// The shared register is loaded by the node and the relay alike, so a code
// that belongs to one app has no business in it. Andy, 2026-10-11: "yes.
// get the bloody app error codes out of the core." And on the text: "and
// make sure their codes start with \"appServerName: error text\" so the
// origin of the error is clear."
//
// So an app declares its codes to serve(), each with a status and a text,
// and THE NAME IN FRONT IS PUT HERE, never typed by the app: an app cannot
// wear another's name by writing it into its own text.
//
// Module-level because one process is one app server: serve() runs once,
// before anything listens, and declares that server's codes for the life of
// the process. A second call would be a second server in one process, which
// the pipe argument already forbids.
const declared = Object.create(null);
let declaredBy = '';

function declareCodes(name, codes) {
  declaredBy = String(name || '');
  // appServer's own refusal of the auto-verb remote, where the app's manifest has node.remote false (goal/G49.8, withRemote).
  declared['no-remote-support'] = { status: 409, text: 'no remote support' };
  if (codes === undefined || codes === null) return;
  if (!isPlain(codes)) throw new Error('appServer: codes must be an object of {code: {status, text}}');
  Object.keys(codes).forEach(function (code) {
    const row = codes[code];
    if (!/^[a-z][a-z0-9-]*$/.test(code)) throw new Error('appServer: "' + code + '" is not a code name');
    if (!isPlain(row) || typeof row.text !== 'string' || !row.text || typeof row.status !== 'number') {
      throw new Error('appServer: code "' + code + '" needs status (a number) and text (a string)');
    }
    // A CODE THE REGISTER ALREADY OWNS STAYS THE REGISTER'S. The shared
    // ones (bad-request and its kind) are the node's and the relay's answer
    // too, and an app redefining one would make the same code mean two
    // things on one box.
    if (errors.byCode(code)) throw new Error('appServer: code "' + code + '" is the shared register\'s and cannot be declared');
    declared[code] = { status: row.status, text: row.text };
  });
}

// Is this a code this server may refuse by name — its own, or the shared
// register's? Used by the pass-through below, so a handler can throw either.
function knownCode(code) { return !!declared[code] || !!errors.byCode(code); }

// The one error shape (D12), built from the catalogue so no text is
// invented here — or from this app's own declaration, with its name in
// front so the origin of the error is clear.
function refusal(code, extra) {
  const own = declared[code];
  if (own) {
    const out = { ok: false, code: code, error: declaredBy + ': ' + own.text };
    if (extra) out.extra = extra;
    return { status: own.status, body: out };
  }
  const e = errors.byCode(code);
  const out = { ok: false, code: code, error: e ? e.text : code };
  if (extra) out.extra = extra;
  return { status: e ? e.status : 500, body: out };
}

function checkVerbs(verbs) {
  if (!isPlain(verbs)) throw new Error('appServer: verbs must be an object of {name: {handler}}');
  Object.keys(verbs).forEach(function (name) {
    if (RESERVED.indexOf(name) !== -1) throw new Error('appServer: "' + name + '" is reserved and cannot be a verb');
    if (!VERB_RE.test(name)) throw new Error('appServer: "' + name + '" is not a verb name');
    const v = verbs[name];
    // A VERB IS ITS HANDLER (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"): its request and
    // its reply are its <verb>.json's, beside the app's script.js, and withChecked checks both by them; appServer's own auto-verbs
    // still hand theirs here, having no verb file.
    if (!isPlain(v) || typeof v.handler !== 'function') {
      throw new Error('appServer: verb "' + name + '" needs a handler');
    }
    // background: true marks every answer of this verb no-rush (fileTransfer
    // goal/G1.3; Andy: "same for responses."). The server declares its own
    // answers' class, locally; nothing new travels between peers.
    if ('background' in v && v.background !== true) {
      throw new Error('appServer: verb "' + name + '" declares background, which takes true or nothing');
    }
    // 'ok' is the reserved reply key (D12): a reply carrying it could pass
    // for an error.
    if (isPlain(v.reply) && Object.prototype.hasOwnProperty.call(v.reply, 'ok')) {
      throw new Error('appServer: verb "' + name + '" declares a reply with the reserved key "ok"');
    }
  });
}

// opts.fallback(req, res): THE PASSTHROUGH (appPair/G1.4). A server that
// answers pages of its own on its pipe keeps them: the helper claims only a
// JSON POST to '/', which is how appClient asks, and hands every other
// request on untouched. (Its first user, faceServer.js, is gone with
// goal/G13.2; no server in the tree passes a fallback today.)
function createAppServer(verbs, opts) {
  checkVerbs(verbs);
  const fallback = opts && typeof opts.fallback === 'function' ? opts.fallback : null;
  // THE MODE'S GATE (goal/G47.5, withRemote below): gate(verb, args, caller) answers a promise of { status, body } for a
  // call client mode takes away from this server's own verbs (sent on to the sibling, or refused), or null to go on.
  const gate = opts && typeof opts.gate === 'function' ? opts.gate : null;
  // Verbs born after start (fileTransfer goal/G1.3): a hash-verb appears when
  // a file lands and goes when it is deleted. Only these may be dropped — a
  // fixed verb or DEBUG never leaves a running server.
  const runtime = Object.create(null);

  // One request body, already parsed, to { status, body }. `caller` is
  // who asked (apiAuth/G1.13), handed to the handler as its second
  // argument; a handler that takes (args) alone is unchanged.
  function route(req, caller) {
    if (!isPlain(req) || Object.keys(req).length !== 1) return Promise.resolve(refusal('bad-request', { why: 'one verb per call, as {verb: {args}}' }));
    const name = Object.keys(req)[0];
    const gated = gate ? gate(name, req[name], caller) : null;
    if (gated) return gated;
    if (!Object.prototype.hasOwnProperty.call(verbs, name)) return Promise.resolve(refusal('no-such-verb', { verb: name }));
    const args = req[name];
    // A verb with no check of its own and no request to match is refused, never let through unchecked.
    const fits = typeof verbs[name].accepts === 'function' ? verbs[name].accepts(args) : isPlain(verbs[name].request) && matches(verbs[name].request, args);
    if (!fits) return Promise.resolve(refusal('no-such-argument', { verb: name }));
    // A background verb's answers all carry the mark, refusals included:
    // they are answers of the same verb (fileTransfer goal/G1.3).
    const marked = verbs[name].background === true
      ? function (a) { return Object.assign({ kind: 'background' }, a); }
      : function (a) { return a; };
    // The caller is passed only when one came: a handler called with
    // (args) alone stays called with (args) alone, to the argument.
    return Promise.resolve().then(function () {
      return caller === undefined ? verbs[name].handler(args) : verbs[name].handler(args, caller);
    }).then(function (reply) {
      // THE REPLY IS CHECKED TOO (wsl-claude's review; Andy: "go for the
      // proposed fix"). What arrives is the verb's declared shape or
      // nothing (D11), so a reply that is not is the verb's failure.
      // An auto-verb's own reply, handed here (an app's verbs are checked by their <verb>.json in withChecked).
      if (verbs[name].reply !== undefined && !matches(verbs[name].reply, reply, true)) return marked(refusal('handler-failed', { verb: name, why: 'reply does not match its prototype' }));
      return marked({ status: 200, body: reply });
    }, function (e) {
      // A DECLARED REFUSAL PASSES THROUGH (slim/G1.2): a handler that throws
      // {refusal: code}, a code the catalogue knows, is refused by that name
      // (D12), so an app can say line-too-large rather than handler-failed.
      // Its own key, not e.code: a system error's code (ENOENT) must never
      // pass for a refusal. Anything else a handler throws stays handler-failed.
      // THE CHECK'S OWN ANSWER (goal/G49.42): a call spirit.checkArgs refused goes out as spirit.checkRefusal made it, as the node's door answers it.
      if (e && e.checked && typeof e.checked === 'object' && e.checked.body) return marked(e.checked);
      if (e && typeof e.refusal === 'string' && knownCode(e.refusal)) return marked(refusal(e.refusal, Object.assign({ verb: name }, e.extra && typeof e.extra === 'object' ? e.extra : {})));
      return marked(refusal('handler-failed', { verb: name }));
    });
  }

  function claims(httpReq) {
    const p = String(httpReq.url || '').split('?')[0];
    return httpReq.method === 'POST' && p === '/' && /^application\/json\b/i.test(String(httpReq.headers['content-type'] || ''));
  }

  function handle(httpReq, res) {
    if (fallback && !claims(httpReq)) return fallback(httpReq, res);
    const chunks = [];
    let size = 0;
    let over = false;
    httpReq.on('data', function (c) {
      size += c.length;
      if (size > limits.BODY_MAX) over = true; else chunks.push(c);
    });
    httpReq.on('end', function () {
      let answer;
      if (over) answer = Promise.resolve(refusal('app-request-too-large', { bytes: size, max: limits.BODY_MAX }));
      else if (httpReq.method !== 'POST') answer = Promise.resolve(refusal('bad-request', { why: 'POST only' }));
      else {
        let parsed;
        let ok = true;
        try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { ok = false; }
        // WHO ASKS, from the door's headers (apiAuth/G1.13): the node
        // verified the key before it forwarded it, and the pipe is the
        // node's alone, so nobody else can set these. A member is
        // { key, label }, the owner { owner: true, key, label } (his
        // own key and name ride along — Andy: "my key will at least
        // confirm it came from my node..."). Nothing when none came —
        // an old caller is unchanged.
        const callerKey = String(httpReq.headers['x-spirit-caller'] || '');
        const callerLabel = String(httpReq.headers['x-spirit-label'] || '');
        let caller;
        // LOOPBACK BESIDE OWNER (goal/G47.5, Q8: "may the shared server code tell each server loopback too, beside owner":
        // "yes."): the node's own mark for a call its loopback door took, so a server can tell it from a puppeteered one.
        if (httpReq.headers['x-spirit-owner'] === '1') caller = httpReq.headers['x-spirit-loopback'] === '1' ? { owner: true, loopback: true, key: callerKey, label: callerLabel } : { owner: true, key: callerKey, label: callerLabel };
        else if (callerKey) caller = { key: callerKey, label: callerLabel };
        answer = ok ? route(parsed, caller) : Promise.resolve(refusal('bad-request', { why: 'not JSON' }));
      }
      answer.then(function (a) {
        // NO OVERSIZED REPLY LEAVES ANY SERVER. Andy: "the shared layer MUST instantly reject a payload, when the
        // json exceeds the maximum size, that will make this never happen again." Measured here, where every
        // server's answer is written, against one answer (limits.ANSWER_MAX); one over it is refused by name.
        // THE OWNER ON LOOPBACK IS EXEMPT (goal/G41.28; Andy: "let's do that. my decision, and not a bad one, since we
        // already decided that each node only reads code from it's own drive...."): his answer travels nowhere. The
        // node alone sets the mark, on its own pipe, for a call its loopback door took.
        // AN ANSWER WITH NO STATUS IS A REFUSAL, NEVER A DEAD SERVER (goal/G49.18, wsl's find after the flag day; Andy: "fix
        // it. you may"): a forward that reached nobody (client mode, a stale relay stream) comes back with status 0, and
        // res.writeHead(0) throws and ended the whole app server. It goes out as target-unreached, 502, with what the
        // forward said.
        if (!(Number.isInteger(a.status) && a.status >= 100 && a.status <= 599)) {
          const said = a.body && typeof a.body === 'object' ? { code: a.body.code || '', error: a.body.error || '' } : undefined;
          a = refusal('target-unreached', said);
        }
        let text = JSON.stringify(a.body);
        const max = limits.ANSWER_MAX;
        const bytes = Buffer.byteLength(text, 'utf8');
        const local = httpReq.headers['x-spirit-owner'] === '1' && httpReq.headers['x-spirit-loopback'] === '1';
        if (bytes > max && !local) {
          a = refusal('app-answer-too-large', { bytes: bytes, max: max });
          text = JSON.stringify(a.body);
        }
        const head = { 'Content-Type': 'application/json; charset=utf-8' };
        // The mark rides the pipe out of band, as the caller headers ride in
        // (fileTransfer goal/G1.3): the body stays the verb's answer alone.
        if (a.kind === 'background') head['X-Spirit-Kind'] = 'background';
        res.writeHead(a.status, head);
        res.end(text);
      });
    });
  }

  let server = null;
  return {
    route: route,
    // ── VERBS BORN AND DROPPED AT RUNTIME (fileTransfer goal/G1.3) ────
    //
    // spirit.verb lists an app's verbs from its script.js on disc (goal/G49.45), so a verb born here is not listed.
    // No republished announce: Andy, "nah, files added or dropped are
    // implicitly know to the user."
    addVerb: function (name, declaration) {
      if (Object.prototype.hasOwnProperty.call(verbs, name)) throw new Error('appServer: verb "' + name + '" already exists');
      // The whole start-up check, shapes and reserved keys included — a
      // verb born late obeys every rule a declared one does.
      const one = {};
      one[name] = declaration;
      checkVerbs(one);
      verbs[name] = declaration;
      runtime[name] = true;
    },
    dropVerb: function (name) {
      if (!runtime[name]) throw new Error('appServer: "' + name + '" is not a runtime verb and cannot be dropped');
      delete verbs[name];
      delete runtime[name];
    },
    // Listen on the pipe the node named, and on nothing else. A socket file
    // left by a process that died holds the name off Windows, so it is
    // cleared first. A number once meant a loopback port here, for the
    // by-hand start of faceServer; gone with goal/G13.2 (Andy, 2026-10-10:
    // "the \"number\" branch in appClient/appServer will be completely
    // gone."). A server that wants a port opens its own listener from its
    // own configuration; the pipe is the node's door to it.
    listen: function (target, cb) {
      server = http.createServer(handle);
      if (process.platform !== 'win32') { try { fs.unlinkSync(target); } catch (e) { /* none */ } }
      server.listen(target, cb);
      return server;
    },
    close: function (cb) { if (server) server.close(cb); else if (cb) cb(); },
  };
}

// A prototype as it reads in code: {a: 0, b: 0}, {name: ''}, [''].
function shape(v) {
  if (Array.isArray(v)) return '[' + (v.length ? shape(v[0]) : '') + ']';
  if (isPlain(v)) return '{' + Object.keys(v).map(function (k) { return k + ': ' + shape(v[k]); }).join(', ') + '}';
  return typeof v === 'string' ? "'" + v + "'" : String(v);
}
// PUBLISHING (desk/G2.3) is not here. It is shared by every spawned process, server or transient, so it lives in
// spirit.js (spirit.eventStream.publish) and spirit/job/processJob/script.js with their size check (goal/G40.6, goal/G49.19); this file
// keeps only what serving needs.

// ── AGENTS: AN APP'S RULES FOR AGENTS, FROM A FILE (slim/G1.8) ────────
//
//   Andy, 2026-09-29: "the verb would be upper-case "AGENTS"", "the response
//   to agents is a file on disc called AGENTS?"; 2026-09-30: "great idea!
//   than agent participation on an app cen be introduced without changing
//   code", "i can live with the AGENTS.md auto-detection mechanism in
//   appServer", "there is a file-size-limit (MAX_PAYLOAD)".
//
// SINCE goal/G30.4 THERE IS NO AGENTS VERB: an app's AGENTS.md lives in its
// branch folder, the app folder itself (spirit/app/<name>/, goal/G43.27,
// withAgents below), and is read with
// spirit.fs.loadFile at its path (goal/G43.27; Andy: "easily changed, no?"),
// an edit being the next read.

// DEBUG (desk/G2.5): "DEBUG auto-verb supplied by appServer is approved." Every server gets it:
// {} reads, {on: true|false} sets; both answer {debug} with the state that resulted. It flips this
// process's DEBUG, spirit.debugLog (goal/G40.6). A member reaches it only by a grant, as any verb (goal/G49.25).
function withDebug(verbs) {
  if (Object.prototype.hasOwnProperty.call(verbs, 'DEBUG')) return verbs;
  const all = Object.assign({}, verbs);
  all.DEBUG = {
    request: { on: false }, reply: { debug: false },
    accepts: function (a) { return isPlain(a) && (Object.keys(a).length === 0 || (Object.keys(a).length === 1 && typeof a.on === 'boolean')); },
    handler: function (a) {
      const was = spirit.debugLog();
      const now = spirit.debugLog(typeof a.on === 'boolean' ? a.on : undefined);
      if (now !== was) reportDebug();
      return { debug: now };
    },
  };
  return all;
}
// DEBUG STREAMS (goal/G43.15; Andy: "the appServers API MUST STREAM changes, too for debug"): its state on this server's own job,
// in the job's data, which the node merges, so the server's next publish leaves it; every page hears it, no peer does. The node
// keeps it from there for an app of spirit/app/ (spirit/job/engine/script.js, Q2, Q3).
function reportDebug() {
  // Quietly, when this process has no job to report on (a suite's stand-in, a server started by hand): report refuses no-job.
  try {
    Promise.resolve(processJob.report({ data: { debug: spirit.debugLog() === true } })).catch(function () { /* not started by a node */ });
  } catch (e) { /* not started by a node */ }
}

// ── THE STREAM: ONE PROTOCOL FOR EVERY SERVER (goal/G41.12, box v15) ──────
//
//   Andy, the box: "One general stream protocol in appServer.js for every server, replacing what Desk and deskClient
//   each do on their own." "Client and server stay. Both bundle ... The bundling is appServer's alone; neither server
//   nor client sees it."
//
// A sender (opts.publisher) publishes rows; a client (opts.stream) follows a sender and keeps what it sends in its
// the spirit object through the stream's translator. Between them every delivery is one peerPost to the client's
// listener {json}, json one JSON array (a bundle), each element one entry:
//   { run, n, row }                     a row the sender published, numbered n in its run
//   { run, n, row, full: true }         a row of a full push, n the sender's newest number when the push began
//   { run, n, full: true, end: true }   the full push has landed whole
// THE POSITION (box v15): each sender numbers every row it publishes, one count per run of it, and keeps a bounded log
// of them. The client keeps the last (run, n) it took per sender and subscribes with it; the sender hands what came
// after it, oldest first, leaving out rows addressed to others. A different run (the sender restarted), or a number
// older than its log, means a full push, whose rows take precedence over the kept ones and drop none (goal/G41.15).
// The position moves only with what landed: a row's own number once it is taken, a push's only at its end, so a push
// cut short is asked for again from where the client stood.
const crypto = require('crypto');
// The run root, where spirit.js sits: a branch folder and a cache are found from here, never from the working folder.
const RUN_ROOT = path.resolve(__dirname, '..', '..', '..');

// ── listener: A SERVER FOLLOWS ANOTHER SERVER'S STREAM (goal/G33.4, box v40) ──────
//
//   Andy, approving it: "the listener verb is approved", a common component "built into the appServer module
//   rather than the application server itself, ... allowing appServers to be true clients to any other appServer".
//
// A server that follows a stream hands serve() opts.stream = { module, translator, onRow, cache }: the module the
// sender publishes as (spirit.app.<name>), the stream's translator (its client/script.js), a handler for each row if it wants
// one, and the cache switch. serve() then adds the verb listener {json} -> {heard: true}: one bundle. Each row
// goes straight into the server's spirit object (spirit/client/script.js) through the translator, exactly as a face app
// keeps it in the page, and then to onRow(row, from). The data set is appServer.data; the server keeps no mirror of its
// own. Only a sender the server follows is heard (server.follow(key)); any other caller is refused not-granted.
// follow(key) also grants that key the verb on this server's own node (spirit.grant.add <server>.listener, through the
// one spirit object), so the sender's peerPost passes the node's gate; a grant the node holds already is no fault.
//
// ONE REMOTE'S ROWS, SAVED BY ITS ID (goal/G49.39, box v12: "an app server keeps only that cache, saved as cache/<current remote
// id>.json, reloaded on a remote switch; its per-sender map and sibling copy go"; Andy: "WHY THE FUCK WOULD THE APP SERVER HOLD PER
// PEER SHIT IN MEMORY???? IT SIMPLY SAVES THE CACHE TO STATE BASED ON THE CURRENT MOTHERFUCKING REMOTE-ID"): this server holds the
// rows of the one sender it hears now, whether it follows a stream (heard, below) or, in client mode, its chosen sibling
// (siblingListener). Heard from another, it saves the cache it holds, lets those rows go, and reads the new one's file. The rows
// are kept as the sender sent them, placed by the branch's own client/script.js (its cache.keep and cache.shed, box v15: "That
// api.js is the client's own"; Andy, Q2: "it sits at the receiving end of the stream, it owns the cache") and kept within limits'
// CACHE_MAX (Andy: "THE CAP WILL BE REDUCED TO 1 MEGABYTE."); each row also written into that client's store, where its reads
// are. A client with no cache export keeps every row and sheds the oldest first. What a shed row wrote into the store goes with it.
const CACHE_LIMIT = limits.CACHE_MAX;
const CACHE_SAVE_MS = 10;
function dataSet() { return streamData; }
// THE ONE CACHE: { key, run, n, rows: [{ row, paths }], pushing: [{ row, paths }] | null, saving }; paths are what the row wrote
// into the client's store (spirit/client/script.js recording), so a row that goes takes them with it.
function blank(key) { return { key: String(key || ''), run: '', n: 0, rows: [], pushing: null, saving: null }; }
let C = blank('');
let following = null;            // { module, onRow, cache: bool, name } once serve() has a stream
// THE CACHE FILE BY THE REMOTE'S KEY (goal/G41.28): its name the key in base64url, <node id>.json, { key, run, n, rows } (no branch
// field: its folder names the branch, goal/G49.39). ITS FOLDER IS <its state folder>/cache/ (goal/G43.20; Andy: "cache, which is
// written by spirit/server/app/script.js was ALWAYS supposed to go into spirit/state/<name>/cache/", "NO FUCKING RESCUE CODE").
// THIS SERVER'S STATE FOLDER IS THE NODE'S TO NAME (goal/G49.17, box v5): the folder above the data/ folder the node hands over as
// --state, which the node named by spirit.statePath. Set by serve(), before anything reads it.
let stateHome = '';
function cacheDir() { return path.join(stateHome, 'cache'); }
function cacheFile(key) { return path.join(cacheDir(), dataSet().nodeId(key) + '.json'); }
// The branch whose rows the cache holds: the stream it follows, or in client mode its own, the sibling's.
function cacheBranch() { return following && following.module ? following.module : remote.name; }
// The clients loaded, by their file: the files differ from call to call, so what was loaded is kept (goal/G49.46).
const clients = new Map();
// That branch's client on this node, or null: none there, no cache. Its client/script.js, beside its script.js (goal/G41.24;
// Andy: "deskClient can get it form its own disc"), named by spirit.slashedPath (goal/G49.19).
function clientOf(branch) {
  if (!branch || !/^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(String(branch))) return null;
  // Its client's path as the spirit object names a folder's parts in one place (spirit.appParts; Andy: "all exeptions are kept to one sincle script"), so no path is glued here (fullPathRules).
  const file = spirit.appParts(spirit.slashedPath(String(branch))).client;
  if (clients.has(file)) return clients.get(file);
  if (!fs.existsSync(path.join(RUN_ROOT, file))) return null;
  try { const client = spirit.requireScript(file); clients.set(file, client); return client; } catch (e) { return null; }
}
// The client's own store, held by the client itself (goal/G49.39): its view, and a whole path this server recorded let go through it.
function storeOfBranch() { return dataSet().storeView(clientOf(cacheBranch())); }
function drop(p) {
  const v = storeOfBranch();
  const pre = cacheBranch() + '/';
  if (v && String(p).indexOf(pre) === 0) v.del(String(p).slice(pre.length)); else dataSet().delPath(p);
}
function rules() { const c = clientOf(cacheBranch()); return c && c.cache && typeof c.cache === 'object' ? c.cache : null; }
function caching() { return !!clientOf(cacheBranch()) && (clientMode() || !!(following && following.cache)); }
// A row into the client's store through its translator, answering the paths it wrote.
function written(row) {
  const D = dataSet();
  return D.recordPaths(function () { D.takeJob({ module: cacheBranch(), data: {}, app: row }); });
}
// THE ONE IT HEARS NOW: heard from another, what is held is saved and let go, and the new one's file read back.
function take(key) {
  const k = String(key || '');
  if (C.key === k) return C;
  if (C.key) { if (C.saving) { clearTimeout(C.saving); C.saving = null; } try { if (caching()) saveCache(); } catch (e) { /* kept as it was */ } }
  // Every row of the branch's store goes, whoever wrote it (wsl's red: a row the node's own stream wrote again stayed).
  dataSet().clearStore(clientOf(cacheBranch()));
  C = blank(k);
  if (k && caching()) restoreCache();
  return C;
}
// THE BYTES OF A CACHE FILE, counted, never characters: its envelope and each row's JSON, a comma between rows.
const rowBytes = new WeakMap();
function bytesOfRow(row) {
  if (!rowBytes.has(row)) rowBytes.set(row, Buffer.byteLength(JSON.stringify(row), 'utf8'));
  return rowBytes.get(row);
}
function bytesFor() {
  // The envelope as saved, its numbers at their longest, so the file never grows past what was counted.
  const envelope = Buffer.byteLength(JSON.stringify({ key: C.key, run: 'r'.repeat(16), n: Number.MAX_SAFE_INTEGER, rows: [] }), 'utf8');
  return function (rows) {
    let n = envelope + Math.max(0, rows.length - 1);
    rows.forEach(function (r) { n += bytesOfRow(r); });
    return n;
  };
}
function shedOldest(rows, limit, bytes) {
  let kept = rows.slice();
  while (kept.length > 1 && bytes(kept) > limit) kept.shift();
  return kept;
}
// A row taken into the kept rows: placed by the client's keep, and past the limit shed by its shed. What a shed row wrote goes
// from the store, and every kept row that wrote the same is written again, so the store holds what the kept rows make.
function keepRow(rec) {
  const R = rules();
  const byRow = new Map();
  C.rows.forEach(function (r) { byRow.set(r.row, r); });
  byRow.set(rec.row, rec);
  let rows = C.rows.map(function (r) { return r.row; });
  try { rows = R && typeof R.keep === 'function' ? R.keep(rows, rec.row) : rows.concat([rec.row]); } catch (e) { rows = rows.concat([rec.row]); }
  if (!Array.isArray(rows)) rows = C.rows.map(function (r) { return r.row; }).concat([rec.row]);
  const placed = rows.map(function (r) { return byRow.get(r); }).filter(Boolean);
  const bytes = bytesFor();
  let kept = placed;
  if (bytes(rows) > CACHE_LIMIT) {
    let left = rows;
    try { left = R && typeof R.shed === 'function' ? R.shed(rows, CACHE_LIMIT, bytes) : shedOldest(rows, CACHE_LIMIT, bytes); } catch (e) { left = shedOldest(rows, CACHE_LIMIT, bytes); }
    if (!Array.isArray(left)) left = shedOldest(rows, CACHE_LIMIT, bytes);
    const stay = new Set(left);
    kept = placed.filter(function (r) { return stay.has(r.row); });
    rewrite(kept, placed.filter(function (r) { return !stay.has(r.row); }));
  }
  C.rows = kept;
}
function rewrite(kept, gone) {
  const lost = new Set();
  gone.forEach(function (r) { r.paths.forEach(function (p) { lost.add(p); }); });
  if (!lost.size) return;
  lost.forEach(drop);
  kept.forEach(function (r) { if (r.paths.some(function (p) { return lost.has(p); })) r.paths = written(r.row); });
}
// THE PUSH HAS LANDED WHOLE: its rows take precedence over what was kept, and nothing kept is dropped (goal/G41.15; Andy: "make
// sure the deskClient doesn't loose cached info outside the current goal", and Q1: "nothing drops from the cache, unless the
// api.js from the server says so"). Each fresh row is placed by the client's keep, which replaces the rows it makes old.
function landed() {
  const fresh = C.pushing || [];
  C.pushing = null;
  fresh.forEach(function (r) { keepRow(r); });
}
function saveSoon() {
  if (!C.key || C.saving || !caching()) return;
  C.saving = setTimeout(function () {
    C.saving = null;
    try { saveCache(); } catch (e) { /* the next row saves again */ }
  }, CACHE_SAVE_MS);
}
// Whole, through a temporary file, so a kill leaves the last good one.
function saveCache() {
  if (!C.key) return;
  const file = cacheFile(C.key);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify({ key: C.key, run: C.run, n: C.n, rows: C.rows.map(function (r) { return r.row; }) }));
  fs.renameSync(file + '.tmp', file);
}
// READ BACK: the file of the one it hears, each row written again.
function restoreCache() {
  let kept = null;
  try { kept = JSON.parse(fs.readFileSync(cacheFile(C.key), 'utf8')); } catch (e) { kept = null; }
  if (!isPlain(kept) || kept.key !== C.key || !Array.isArray(kept.rows)) return;
  C.run = typeof kept.run === 'string' ? kept.run : '';
  C.n = Number.isInteger(kept.n) && kept.n >= 0 ? kept.n : 0;
  kept.rows.filter(isPlain).forEach(function (row) { C.rows.push({ row: row, paths: written(row) }); });
}
// The key of the remote heard last: the key held in the newest cache file, '' with none.
function lastHeard() {
  let best = null;
  try {
    fs.readdirSync(cacheDir()).filter(function (f) { return /^[A-Za-z0-9_-]+\.json$/.test(f); }).forEach(function (f) {
      const at = fs.statSync(path.join(cacheDir(), f)).mtimeMs;
      if (!best || at > best.at) best = { f: f, at: at };
    });
  } catch (e) { return ''; }
  if (!best) return '';
  try { const kept = JSON.parse(fs.readFileSync(path.join(cacheDir(), best.f), 'utf8')); return isPlain(kept) && typeof kept.key === 'string' ? kept.key : ''; } catch (e) { return ''; }
}
// One entry of a bundle, taken from the one it hears.
function heard(from, e) {
  take(from);
  if (!isPlain(e) || typeof e.run !== 'string' || typeof e.n !== 'number') return null;
  if (e.full === true && !C.pushing) C.pushing = [];
  if (e.end === true) {
    if (C.pushing) landed();
    C.run = e.run; C.n = e.n;
    saveSoon();
    return null;
  }
  if (!isPlain(e.row)) return null;
  const rec = { row: e.row, paths: written(e.row) };
  if (e.full === true) C.pushing.push(rec);
  else { keepRow(rec); C.run = e.run; C.n = e.n; saveSoon(); }
  // IN CLIENT MODE, ON TO ITS OWN PAGES (goal/G47.5, box v12: "the replies and reply stream data are cached as they are now, but
  // also published to its own faces"): a row the chosen sibling sent goes on the node's stream for this node's pages.
  if (clientMode() && from === remote.current) { try { spirit.eventStream.publish(e.row); } catch (err) { /* no page listens */ } }
  // Then the server's own word on it, when it follows a stream.
  return following ? following.onRow(e.row, from) : null;
}
function withStreamListener(verbs, stream, followed, name) {
  if (!stream || typeof stream !== 'object' || Object.prototype.hasOwnProperty.call(verbs, 'listener')) return verbs;
  dataSet();
  // A branch's client/script.js stands on this server's data set as it is required (goal/G41.24, goal/G43.7).
  if (stream.translator) spirit.requireScript(stream.translator);
  const cache = stream.cache === true || isPlain(stream.cache);
  following = {
    module: String(stream.module || ''),
    onRow: typeof stream.onRow === 'function' ? stream.onRow : function () {},
    cache: cache,
    name: String(name || 'server'),
  };
  // READ BACK AT START, BEFORE ANY SUBSCRIBE (box v15; wsl's red): the cache of the remote it heard last, its newest file.
  if (cache) take(lastHeard());
  const all = Object.assign({}, verbs);
  all.listener = {
    request: { json: '' }, reply: { heard: true },
    handler: function (a, caller) {
      if (!caller || caller.owner === true || !followed.has(String(caller.key || ''))) throw Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'this server follows no stream from this key' } });
      const bundle = streamBundle.unpack(a.json);
      if (!bundle) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'a delivery is one bundle: a JSON array of entries' } });
      const from = String(caller.key);
      // In order, each entry once the one before it is taken.
      let chain = Promise.resolve();
      bundle.forEach(function (e) { chain = chain.then(function () { return heard(from, e); }); });
      return chain.then(function () { return { heard: true }; });
    },
  };
  return all;
}

// ── streamPublisher: subscribe, unsubscribe, and the one publish (goal/G33.8, box v8) ──────
//
//   Andy: "spirit/server/app/script.js should provide both, a client (listener) interface and a server (streamPublisher)
//   interface", "the server part of it accepts connections from streamListeners in form of "ID-key.api-branch" where
//   the ID is implicit by the requestor, and then the publish function fans out and publishes to it's OWN id the way it
//   always has and to the connected peer id's via peerPosts to ID-branch-listener"; "Subscribe and unsubscribe are
//   verbs of the streamPublisher in js/appServer.js, approved and granted."
//
// A server that publishes a stream hands serve() opts.publisher = { bootstrap, logMax }: bootstrap(key) -> the
// rows a full push hands (the server's own best set), and how many published rows its log keeps. A delivery is not timed
// (goal/G49.28): it ends as its post does. It names no subscriber's branch: each subscriber names its own (clientListeners.json, below). serve() then
// adds two verbs:
//   subscribe {branch, run?, since?}   the caller's key subscribes as branch (its listener), from its position
//   unsubscribe {}                     the caller's key stops being sent anything
// Who may subscribe is the node's normal grant (<server>.subscribe, or the server as a whole); the caller's key is the
// subscriber, never named. publish(row) puts the row on the node's job stream for its pages, as it always has, and hands
// the same row to every subscriber through its branch's listener over peerPost (spirit.requireScript with a key: no packet
// built here). In order per subscriber.
// EVERY ROW TO EVERY SUBSCRIBER (goal/G48.8; Andy: "the MOTHERFUCKING server/app.js HAS BEEN MOTHERFUCKING POLLUTED WITH
// MOTHERFUCKING APP-SPECIFIC FUCKING GARBAGE", "GET RID OF THAT FUCKING SHIT IN THE APPSERVER!"): this file reads no field
// of a published row: whom a row is for is the row's own data, read by whoever receives it.
// ROWS THAT BACK UP GO TOGETHER (box v15: "the server its publishings when they back up"; "A bundle is a JSON array of
// rows in one peerPost, as many as a sized probability bucket fits in one answer"): while one bundle is in flight, the
// rows behind it wait, and the next bundle takes as many of them as fit.
// A DELIVERY IS A PLAIN peerPost (goal/G41.22; Andy: "take the 3 seconds out, appServer.js calls peerPost in the most
// basic way"): the 3 s race of goal/G41.12 counted the wait for the node's one sending slot as the subscriber not
// answering, and dropped live subscribers (traced 2026-10-30: one row through every 16 s). A bundle answered no, or not
// answered within the publisher's own wait, drops its subscriber and its queue; it is sent nothing more until it
// subscribes again, with its position, and is handed what it missed then.
// Past QUEUE_MAX waiting rows it is dropped the same way, so nothing it is owed is lost on the way.
// EACH SUBSCRIBER'S BRANCH IS KEPT (goal/G47.5; Andy: "it only lacks persistence, it probably needs to be stored in the
// server-apps node-owned state? spirit/state/<server-app>/clientListeners.json", "go!"; this supersedes box v8's "No
// subscriber list is kept beyond the grants", which sent every restored key to one hard-coded branch, deskClient):
// clientListeners.json holds { <key>: <branch> }, written at each subscribe and unsubscribe, and at a switch to client
// mode, which drops the peers. A subscriber dropped as away keeps its line: it is where it asked to be sent. At start the
// server's subscribers are the keys the node still grants it to (spirit.grant.search) that the file names, each sent to its own
// branch; a granted key the file does not name is sent nothing until it subscribes itself.
let publisher = null;
const subscribers = new Map();   // key -> { branch, busy, rows: [entry] }
let listenersName = '';          // the server's name, the branch a subscribe names
let listeners = {};              // key -> branch, as clientListeners.json holds it
function listenersFile() { return path.join(stateHome, 'clientListeners.json'); }
function readListeners() {
  let held = null;
  try { held = JSON.parse(fs.readFileSync(listenersFile(), 'utf8')); } catch (e) { held = null; }
  listeners = {};
  // Each saved subscriber's branch is an app's id, its folder in dots, spirit.app.desk (goal/G49.19).
  if (isPlain(held)) Object.keys(held).forEach(function (k) { if (k && typeof held[k] === 'string' && /^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(held[k])) listeners[k] = held[k]; });
}
function saveListeners() {
  if (!listenersName) return;
  try {
    fs.mkdirSync(path.dirname(listenersFile()), { recursive: true });
    fs.writeFileSync(listenersFile(), JSON.stringify(listeners));
  } catch (e) { /* kept for this run */ }
}
const QUEUE_MAX = 1000;
const LOG_MAX = 1000;
// This run of the sender, and the number of the newest row it published in it.
const RUN_ID = crypto.randomBytes(8).toString('hex');
let published = 0;
const log = [];                  // { run, n, row }, oldest first, bounded by publisher.logMax
// AN APP SERVER'S INTERFACE, BY ITS PATH (goal/G49.6; Andy: "ASKING FOR THE API BY FUCKING NAME MUST BE FUCKING FORBIDDEN",
// "spirit.branchPath() must die."): the name is what the wire carries (a subscriber's, a remote's), and the server is asked by
// that path. BY ITS ID (goal/G49.19): spirit.app.desk's is spirit/app/desk/script.js, its folder by spirit.slashedPath (goal/G49.30;
// the old api.js is read no more, goal/G49.38).
function appApiPath(id) {
  const parts = spirit.appParts(spirit.slashedPath(String(id)));
  return parts.script;
}
// A PEER'S INTERFACE, BOUND UNDER ITS KEY: the interface's whole path held in a name, as the loader takes it (fullPathRules).
// The peers and apps differ from call to call, so what was loaded is kept by key and path (goal/G49.46); a refused one is not kept.
const faces = new Map();
function peerFace(id, key) {
  const face = appApiPath(id);
  const at = String(key) + ' ' + face;
  if (faces.has(at)) return faces.get(at);
  const bound = spirit.requireScript(face, key);
  faces.set(at, bound);
  Promise.resolve(bound).then(null, function () { if (faces.get(at) === bound) faces.delete(at); });
  return bound;
}
// ONE AT A TIME TO EACH PEER (goal/G49.28, the box: "one open post per peer: while a client has a post open to a peer, it never
// sends a second peerPost to that peer"; "each starting when the one before has ended"; wsl's finds on his node: this server's own
// posts to the sibling went outside the owner's chain, and then one answer that never came held the chain ten minutes). Every
// ask of a peer's branch this server makes waits here for the one before it to that peer, and the next goes once that one's post
// has ended (delivered, failed or expired, the peer client's close), never waiting for its answer; none is timed. An ask the
// client refused, a post to that peer still open (post-open: nothing was posted), waits for the peer to be free and goes again.
// A peer with nothing queued holds no entry.
const peerChains = new Map();
function refusedOpen(r) { return !!r && typeof r === 'object' && !!r.body && r.body.code === 'post-open'; }
function onePerPeer(key, ask) {
  const k = String(key || '');
  const before = peerChains.get(k) || Promise.resolve();
  let free = null;
  const freed = new Promise(function (resolve) { free = resolve; });
  const run = before.then(function () {
    const off = peerClient.watch(k, function (s) { if (s === 'closed') free(); });
    const once = function () {
      return Promise.resolve(ask()).then(function (r) { return refusedOpen(r) ? peerClient.whenFree(k).then(once) : r; });
    };
    const done = once();
    done.then(function () { off(); free(); }, function () { off(); free(); });
    return done;
  });
  peerChains.set(k, freed);
  freed.then(function () { if (peerChains.get(k) === freed) peerChains.delete(k); });
  return run;
}
function deliver(key, q, bundle) {
  // The subscriber's branch, bound by the one spirit object under its key (goal/G40.6), one post at a time to that peer.
  return onePerPeer(key, function () {
    return peerFace(q.branch, key).then(function (branch) {
      if (!branch || typeof branch.listener !== 'function') return null;
      return spirit.callOutcome(branch.listener({ json: JSON.stringify(bundle) }));
    });
  }).then(function (r) { return r && r.status === 200 ? 'taken' : 'away'; }, function () { return 'away'; });
}
function pumpTo(key) {
  const q = subscribers.get(key);
  if (!q || q.busy || !q.rows.length) return;
  q.busy = true;
  const bundle = streamBundle.pack(q.rows);
  deliver(key, q, bundle).then(function (said) {
    // Away: dropped, its queue with it, until it subscribes again (a later subscribe is a new queue, kept).
    if (said !== 'taken') { if (subscribers.get(key) === q) subscribers.delete(key); return; }
    q.busy = false;
    q.rows.splice(0, bundle.length);
    pumpTo(key);
  });
}
function sendTo(key, entry) {
  const q = subscribers.get(key);
  if (!q) return;
  q.rows.push(entry);
  if (q.rows.length > QUEUE_MAX) { subscribers.delete(key); return; }
  pumpTo(key);
}
// THE ONE PUBLISH (goal/G33.4, box v43: "the desk server publishes its changes to the browser with the same function
// that it publishes its changes to the deskClients"). Numbered, logged, and handed to every subscriber.
function publish(row) {
  const out = spirit.eventStream.publish(row);
  if (!publisher) return out;
  published += 1;
  const entry = { run: RUN_ID, n: published, row: row };
  log.push(entry);
  if (log.length > publisher.logMax) log.splice(0, log.length - publisher.logMax);
  subscribers.forEach(function (q, key) { sendTo(key, entry); });
  return out;
}
// A SUBSCRIBE CARRIES THE POSITION (box v15): the run and the number of the last row the subscriber took. Of this run
// and within the log, it is handed what came after, oldest first, and nothing replaces its cache.
// Anything else (no position, another run, a number older than the log) is a full push: the bootstrap, then its end.
function subscribe(key, branch, run, since) {
  const k = String(key || '');
  subscribers.set(k, { branch: branch, busy: false, rows: [] });
  const n = Number(since);
  const inLog = run === RUN_ID && Number.isInteger(n) && n >= 0 && n <= published && (n === published || (log.length > 0 && n >= log[0].n - 1));
  if (inLog) {
    log.forEach(function (e) { if (e.n > n) sendTo(k, e); });
    return true;
  }
  let rows = [];
  try { rows = (publisher.bootstrap && publisher.bootstrap(k)) || []; } catch (e) { rows = []; }
  const at = published;
  rows.forEach(function (row) { sendTo(k, { run: RUN_ID, n: at, row: row, full: true }); });
  sendTo(k, { run: RUN_ID, n: at, full: true, end: true });
  return true;
}
// A LOOPBACK CLIENT RECONNECTS AS A PEER DOES, WITH A SUBSCRIBE (goal/G47.5, part 2; Andy: "server/app.js knows when a peer
// reconnects. it not knowing when a loopback client reconnects is the gap. generically, for all server apps", "the node
// forwards a loopback connect to the as server as a normal request", "it will reach the app server with the local node's
// ID, that's how the app server knows it's loopback", "47.5 WILL NOT HAVE ANY APP-SPECIFIC SHIT IN IT", "Go on 47.5 fix,
// part two"): at a page's connect the node subscribes under its own key, naming this server itself as the branch
// (spirit/eventEngine/script.js, pageConnected). A subscribe of the node's own key under any other branch is a subscriber like
// any other (a server of this node following this one), and the owner's calls carry owner, so neither is taken for it.
// It is answered by publishing to this node's own pages, never by peerPost and never kept as a subscriber: the cache in
// client mode, as kept (the sibling listener's rows, or a following server's from its chosen sibling), the bootstrap in
// server mode; each row as it would be published, so a page files it as it always has.
function isLoopbackSubscribe(caller, a) {
  return !!caller && caller.owner !== true && String(caller.key || '') === selfKey() && !!selfKey() && String(a.branch) === listenersName;
}
function pushToPages() {
  let rows = [];
  if (clientMode()) {
    rows = C.key === remote.current ? C.rows.map(function (r) { return r.row; }) : [];
  } else {
    try { rows = (publisher && publisher.bootstrap && publisher.bootstrap(selfKey())) || []; } catch (e) { rows = []; }
  }
  rows.forEach(function (row) { if (isPlain(row)) { try { spirit.eventStream.publish(row); } catch (e) { /* no page listens */ } } });
}
function withPublisher(verbs, opts) {
  if (!opts || typeof opts !== 'object') return verbs;
  publisher = {
    bootstrap: typeof opts.bootstrap === 'function' ? opts.bootstrap : null,
    logMax: Number(opts.logMax) > 0 ? Math.floor(Number(opts.logMax)) : LOG_MAX,
  };
  const all = Object.assign({}, verbs);
  const refusedNoKey = function () { return Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'a subscriber is a peer\'s key' } }); };
  all.subscribe = {
    request: { branch: '', run: '', since: 0 }, reply: { subscribed: true },
    // The position (run and since together) is the caller's to leave out.
    accepts: function (x) {
      return isPlain(x) && typeof x.branch === 'string' && (x.run === undefined || typeof x.run === 'string') &&
        (x.since === undefined || typeof x.since === 'number') &&
        Object.keys(x).every(function (k) { return k === 'branch' || k === 'run' || k === 'since'; });
    },
    handler: function (a, caller) {
      if (!caller || !caller.key) throw refusedNoKey();
      // The subscriber's own app by its id, its folder's path in dots (goal/G49.19): spirit.app.desk.
      if (!/^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(String(a.branch || ''))) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'branch names the subscriber\'s branch, its listener\'s' } });
      if (isLoopbackSubscribe(caller, a)) { pushToPages(); return { subscribed: true }; }
      subscribe(caller.key, String(a.branch), a.run, a.since);
      if (listeners[String(caller.key)] !== String(a.branch)) { listeners[String(caller.key)] = String(a.branch); saveListeners(); }
      return { subscribed: true };
    },
  };
  all.unsubscribe = {
    request: {}, reply: { unsubscribed: true },
    handler: function (a, caller) {
      if (!caller || !caller.key) throw refusedNoKey();
      subscribers.delete(String(caller.key));
      if (Object.prototype.hasOwnProperty.call(listeners, String(caller.key))) { delete listeners[String(caller.key)]; saveListeners(); }
      return { unsubscribed: true };
    },
  };
  return all;
}
// AFTER A RESTART THE SUBSCRIBERS ARE THE GRANTED KEYS clientListeners.json NAMES (above): every key the node grants
// this server to, or its subscribe, sent to the branch it asked for.
function subscribersFromGrants(name) {
  if (!publisher) return Promise.resolve(0);
  readListeners();
  return spirit.callOutcome(grantBranch.then(function (grant) { return grant.search({ text: name }); })).then(function (r) {
    // spirit.grant.search answers the new search (goal/G29.7): items {key, label}, each label {name, key, path} as JSON. Read as
    // records, as it once answered, it restored nobody, and after every restart the desk sent its clients nothing
    // (found 2026-10-27, goal/G41.11: his "all:" lines woke nobody once the clients no longer subscribed again on a
    // silence).
    const items = (r.body && Array.isArray(r.body.items)) ? r.body.items : [];
    const records = items.map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean);
    let n = 0;
    records.forEach(function (g) {
      const p = String(g.path || '');
      if (!g.key || (p !== name && p !== name + '.subscribe') || subscribers.has(String(g.key))) return;
      const branch = listeners[String(g.key)];
      if (!branch) return;
      // Each handed a full push, as a new run's subscriber is; one that does not answer subscribes again itself.
      subscribe(String(g.key), branch);
      n += 1;
    });
    return n;
  }, function () { return 0; });
}

// THE BRANCH FOLDER (introSpector.js): a verb file naming a verb this server never declared is said at boot. Its verbs
// are the server's own: NO FS SET ON A BRANCH (goal/G43.20; Andy: "those owner only FS verbs are no longer needed, because not the api ID
// spirit.fs or spirit.api.desk ARE the path to all those files"): a branch's files are reached through spirit.fs, by the path
// its id names.
// THE BRANCH FOLDER IS THE APP FOLDER (goal/G43.27; Andy: "spirit/app/<name>/ folders are now ALMOST the same shape as
// spirit/jobs/ ...", "i think the shape needs alignment."): a server is spirit/app/<name>/server/script.js, its branch's script.js at the app folder's top (goal/G49.29).
function withAgents(verbs, script) {
  const resolved = path.resolve(String(script || ''));
  introSpector.stale(path.dirname(resolved), Object.keys(verbs)).forEach(function (file) {
    console.error('appServer: ' + file + ' names a verb this server does not declare');
  });
  return Object.assign({}, verbs);
}

// THE WHOLE OF AN APP SERVER'S START: verbs in, the node's pipe from argv.
// Started by the node, it ends with the node (processes/G1.3).
// opts: { fallback, codes, stream, publisher }: fallback as createAppServer takes it, codes as declareCodes, stream
// and publisher as withStreamListener and withPublisher above.
// EVERY CALL CHECKED BY THE APP'S script.js, IN THE APP'S OWN PROCESS (goal/G43.32, the box, decided 9). Andy: "the arguments
// for an API call MUST be validated twice: a) on the browser ... b) ON THE FUCKING NODE ... and it MUST be the same code",
// and "appClient.js has no business running or parsing code. that must be done by the plugin. i don't care if it's
// spirit/server/app/script.js, since it'll crash with the server process and leave the node intact." So the same spirit.checkArgs the
// page runs, against what the branch's script.js puts out, loaded by its path, before the handler. THE AUTO-VERBS' ARGUMENTS NAME THEIR TYPES TOO (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*";
// Andy: "aren't there more undefined args?"): appServer's own DEBUG, listener and remote, which no branch's script.js declares, are
// checked by the same spirit.checkArgs against AUTO_RULES; a verb neither declares goes on unchecked, as before.
// THE VERBS EVERY SERVER GETS BESIDE ITS script.js'S (goal/G49.45): what run() composes for every app below (withDebug, withRemote,
// withPublisher), named here once, so the node's door lists them for every served app from disc (spirit/peer/door/script.js
// branchTable) and the grants' check knows them served. A server gaining or losing one changes this list in the same edit.
const AUTO_VERBS = ['DEBUG', 'listener', 'remote', 'subscribe', 'unsubscribe'];
const AUTO_RULES = {
  DEBUG: { on: 'spirit/type/boolean/script.js?' },
  listener: { json: 'spirit/type/string/json/script.js' },
  remote: { id: 'spirit/type/string/IDNew/script.js?' },
};
function withChecked(verbs, script) {
  // AN APP'S SERVER IS <app>/server/script.js, ITS INTERFACE <app>/script.js (goal/G49.30; box v15 of goal/G49.29), a cgi app's
  // cgi/script.js the same (goal/G49.31, box v9): the app is the folder above, the one holding its manifest.json. Any other script is
  // checked by nothing here (the old <name>.js and its api.js went with goal/G49.38).
  const rel = path.relative(RUN_ROOT, path.resolve(String(script || ''))).split(path.sep).join('/');
  const dir = /\/(server|cgi)\/script\.js$/.test(rel) ? rel.slice(0, rel.lastIndexOf('/', rel.length - '/script.js'.length - 1)) : '';
  if (!dir || rel.indexOf('..') === 0 || !fs.existsSync(path.join(RUN_ROOT, spirit.appParts(dir).manifest))) return verbs;
  const apiPath = spirit.appParts(dir).script;
  // The branch a refusal names: the app's id, its folder in dots (goal/G49.19).
  const branch = spirit.dottedPath(dir);
  if (!fs.existsSync(path.join(RUN_ROOT, apiPath))) return verbs;
  // THE DEFINITION AS THE REQUIRE HANDS IT BACK (goal/G49.23; Andy: "if you know a branches path, you know how to load the
  // branches ./script.js"): spirit.requireScript of the app's script.js by its path answers the branch, its verbs each with its
  // argument rules; never read at a place on the spirit object (goal/G49.9). A call waits for that answer, then is checked.
  // One that cannot be had leaves every call refused, never unchecked.
  const NO_VERBS = {};
  let defined = null;
  // Its replies with them (goal/G49.42), as the loader read them from the same verb files.
  let replies = {};
  try { defined = Promise.resolve(spirit.requireScript(apiPath)).then(function (b) { replies = (b && b.replies) || {}; return b && b.verbs && typeof b.verbs === 'object' ? b.verbs : NO_VERBS; }, function () { return null; }); } catch (e) { return verbs; }
  const out = Object.assign({}, verbs);
  Object.keys(out).forEach(function (v) {
    if (!out[v] || typeof out[v].handler !== 'function') return;
    const own = out[v].handler;
    const request = out[v].request;
    // A verb's own acceptance test, when it has one, stands where the script declares nothing.
    const ownAccepts = typeof out[v].accepts === 'function' ? out[v].accepts : null;
    const shapeFits = function (args) { return ownAccepts ? ownAccepts(args) : matches(request, args); };
    const shapeRefused = function () { return Object.assign(new Error('no-such-argument'), { refusal: 'no-such-argument', extra: { verb: v } }); };
    out[v] = Object.assign({}, out[v], {
      // THE SCRIPT'S CHECK JUDGES, NOT THE SHAPE MATCH (goal/G49.42; Andy: "assert the equal response to garbage/invalid verb arguments
      // on both sides of the wire"): route's own key match ran first and refused an unknown or missing argument in words of its own;
      // a verb the app's script.js declares now goes straight to spirit.checkArgs below, the sender's very check and words. A verb it
      // does not declare keeps the old shape match there.
      accepts: function () { return true; },
      handler: function () {
        const self = this;
        const given = arguments;
        return defined.then(function (declaredVerbs) {
          if (!declaredVerbs) throw Object.assign(new Error('its interface did not load'), { refusal: 'bad-request', extra: { why: branch + ': its interface did not load' } });
          // A branch's script.js that declares no verbs checks nothing, the auto-verbs neither, as before.
          if (declaredVerbs === NO_VERBS) { if (!shapeFits(given[0])) throw shapeRefused(); return own.apply(self, given); }
          const declared = Object.prototype.hasOwnProperty.call(declaredVerbs, v);
          // A verb neither its script.js nor AUTO_RULES declares goes on unchecked, as before.
          const rule = declared ? declaredVerbs[v] : AUTO_RULES[v];
          if (rule) {
            const bad = spirit.checkArgs(branch + '.' + v, rule, given[0]);
            if (bad) throw Object.assign(new Error(String(bad.message || 'bad-request')), { checked: spirit.checkRefusal(bad) });
          } else if (!shapeFits(given[0])) {
            throw shapeRefused();
          }
          // ITS REPLY BY ITS <verb>.json, THE ONE CHECK THE CALLER RUNS ON IT AS IT ARRIVES (goal/G49.42; Andy: "write the red to assert
          // that reply types are checked by the same scheme and code, on both sides of the wire"): one that does not fit is not sent.
          return Promise.resolve(own.apply(self, given)).then(function (reply) {
            if (declared && Object.prototype.hasOwnProperty.call(replies, v)) {
              const badReply = spirit.checkReply(branch + '.' + v, replies[v], reply);
              if (badReply) throw Object.assign(new Error(String(badReply.message)), { checked: spirit.checkRefusal(badReply) });
            }
            return reply;
          });
        });
      },
    });
  });
  return out;
}

// ── remote: ONE SERVER, TWO MODES (goal/G47.5, box v12) ────────────────────────────────────────────────────────────
//   Andy: "for a always-on server it would always run in one of two modes. by default it runs in server mode.", "it
//   created an auto-verb called \"remote\"", "this selection persists in the appservers state at
//   spirit/state/<appServerName>/remote.json and belongs to the node".
// remote {} answers { current, items: [{ key, label }], more }: the id it runs on now (this node's own in server mode) and
// the peers that let this node into this app, this node first, from what remote.json holds; asking them again happens in
// the background (refreshRemote), so an empty call never waits on a peer. remote { id } switches and answers { current }:
// this node's id is server mode, any other client mode on that peer's sibling server. The owner's alone.
// In client mode (gateRemote) the owner's calls go to the sibling and its answer comes back; a peer's post is refused
// client-mode, other than the chosen sibling's stream deliveries; the subscribers it had are dropped at the switch. The
// subscribe a server makes to another kind of server (deskClient to desk) is untouched: remote routes toward its own kind.
const remote = { name: '', current: '', known: [], refreshing: false, server: null, hasListener: false, refused: false };
function remoteFile() { return path.join(stateHome, 'remote.json'); }
function selfKey() { return String((spirit.nodeFacts && typeof spirit.nodeFacts.key === 'string' && spirit.nodeFacts.key) || ''); }
function selfLabel() { return String((spirit.nodeFacts && (spirit.nodeFacts.label || spirit.nodeFacts.name)) || ''); }
function clientMode() { return !!remote.current && remote.current !== selfKey(); }
function readRemote() {
  let held = null;
  try { held = JSON.parse(fs.readFileSync(remoteFile(), 'utf8')); } catch (e) { held = null; }
  remote.current = held && typeof held.current === 'string' ? held.current : '';
  remote.known = held && Array.isArray(held.known) ? held.known.filter(function (r) { return isPlain(r) && typeof r.key === 'string' && r.key; })
    .map(function (r) { return { key: r.key, label: String(r.label || '') }; }) : [];
}
function saveRemote() {
  try {
    fs.mkdirSync(path.dirname(remoteFile()), { recursive: true });
    fs.writeFileSync(remoteFile(), JSON.stringify({ current: remote.current, known: remote.known }));
  } catch (e) { /* the choice holds for this run */ }
}
// The list, this node first, cut to fit one answer.
function remoteList() {
  const me = selfKey();
  const rows = [{ key: me, label: selfLabel() }].concat(remote.known.filter(function (r) { return r.key !== me; }));
  const out = [];
  let more = false;
  for (let i = 0; i < rows.length; i++) {
    if (Buffer.byteLength(JSON.stringify({ current: remote.current || me, items: out.concat([rows[i]]), more: true }), 'utf8') > ANSWER_ROOM) { more = true; break; }
    out.push(rows[i]);
  }
  return { current: remote.current || me, items: out, more: more };
}
// TO ITS OWN LOOPBACK CLIENTS AND ITS RELAY-FACE ONLY (Andy, box v12): on the node's stream for its pages, never to the
// peers subscribed to this server.
function publishRemote() {
  try { spirit.eventStream.publish({ remote: remoteList() }); } catch (e) { /* no page listens */ }
}
// THE LIST CHECKED AGAIN AT LEISURE (box v12: "the appServer then leisurely asks again in the background whether the list
// is still current"): each kept contact's server of this kind is asked remote {}, the one verb every appServer has with
// no side effect. A peer counts when its server answers, refused owner-only as a peer's remote always is: its node's door
// let this node through. Refused not-granted, at that door, or silent, it does not ("items: one row per peer that lets
// this node into this app"; wsl: "a verb answered, not an interface loaded"). One check at a time; what changed is kept
// and published.
const REMOTE_ASK_MAX = 32;
function refreshRemote() {
  if (remote.refreshing) return;
  remote.refreshing = true;
  const me = selfKey();
  Promise.resolve(contactBranch).then(function (c) {
    return c && typeof c.search === 'function' ? c.search({ q: '', keep: true }) : { items: [] };
  }).then(function (got) {
    const people = ((got && got.items) || []).filter(function (i) { return i && i.key && i.key !== me; }).slice(0, REMOTE_ASK_MAX);
    return Promise.all(people.map(function (p) {
      // A contact search's row rides as its label, the row as JSON (a list's shape): its name is in there.
      let named = null;
      try { named = typeof p.label === 'string' ? JSON.parse(p.label) : null; } catch (e) { named = null; }
      const row = { key: String(p.key), label: String((named && (named.myLabel || named.name || named.publicLabel)) || p.name || '') };
      return onePerPeer(row.key, function () {
        return spirit.callOutcome(Promise.resolve(peerFace(remote.name, row.key)).then(function (branch) {
          if (!branch || typeof branch.remote !== 'function') throw Object.assign(new Error('no remote'), { status: 0 });
          return branch.remote({});
        }));
      }).then(function (r) {
        const code = String((r && r.body && r.body.code) || '');
        return r && (r.status === 200 || code === 'owner-only') ? row : null;
      }, function () { return null; });
    }));
  }).then(function (rows) {
    const known = rows.filter(Boolean);
    if (JSON.stringify(known) !== JSON.stringify(remote.known)) { remote.known = known; saveRemote(); publishRemote(); }
  }, function () { /* the list stands as it was */ }).then(function () { remote.refreshing = false; });
}
// EVERY SERVER HAS A listener, AN AUTO-VERB (goal/G47.5; Andy: "the listener must be an auto-verb of
// spirit/server/app/script.js!"; box v12: "the replies and reply stream data ... also published to its own faces"): one that
// follows no stream of its own (the desk) is given siblingListener below, which takes the chosen sibling's deliveries
// alone, in client mode, keeps it in the one cache (heard, above) and hands each row to this node's pages. On a switch the sibling is granted <server>.listener
// and asked to subscribe this server. A server that follows a stream uses its own (heard, above).
const siblingListener = {
  request: { json: '' }, reply: { heard: true },
  handler: function (a, caller) {
    if (!clientMode() || !caller || caller.owner === true || String(caller.key || '') !== remote.current) throw Object.assign(new Error('not-granted'), { refusal: 'not-granted', extra: { why: 'this server hears its chosen sibling alone, in client mode' } });
    const bundle = streamBundle.unpack(a.json);
    if (!bundle) throw Object.assign(new Error('bad-request'), { refusal: 'bad-request', extra: { why: 'a delivery is one bundle: a JSON array of entries' } });
    // Each entry into the one cache, the place it got to with it, each row on to this node's pages (heard, above).
    bundle.forEach(function (e) { heard(remote.current, e); });
    return { heard: true };
  },
};
// IN CLIENT MODE IT STAYS CONNECTED (goal/G47.5; Andy: "while my server runs in client mode it sould make every effort to
// stay connected...", "let's ensure a bit more stability by reconnecting if the server side goes down for a few
// minutes...", "agreed."): it subscribes to its sibling at a switch and at start, then again every SIBLING_EVERY_MS,
// handing the place it got to so the sibling sends only what it missed; until a subscribe is taken it tries every
// SIBLING_RETRY_MS. That covers the sibling down for a while, this node down, and the sibling dropping it as away.
const SIBLING_RETRY_MS = 15000;
const SIBLING_EVERY_MS = 60000;
// Its timer alone (goal/G49.39): what it heard is the one cache's (C, above), saved by the sibling's id.
const sibling = { timer: null };
function siblingAgain(taken) {
  if (sibling.timer) clearTimeout(sibling.timer);
  sibling.timer = null;
  if (!clientMode()) return;
  sibling.timer = setTimeout(listenToSibling, taken ? SIBLING_EVERY_MS : SIBLING_RETRY_MS);
  if (sibling.timer && typeof sibling.timer.unref === 'function') sibling.timer.unref();
}
function listenToSibling() {
  const s = remote.server;
  if (!s || !clientMode()) return Promise.resolve(false);
  const key = remote.current;
  // A sibling not heard from in this run: its cache file, if kept, gives the place to subscribe from.
  take(key);
  let asked;
  if (remote.hasListener) {
    asked = typeof s.subscribe === 'function' ? s.subscribe(key, remote.name).catch(function () { return false; }) : Promise.resolve(false);
  } else {
    const position = C.run ? { branch: remote.name, run: C.run, since: C.n } : { branch: remote.name };
    asked = spirit.callOutcome(Promise.resolve(grantBranch).then(function (grant) { return grant.add({ key: key, path: remote.name + '.listener' }); })).then(function () {
      return onePerPeer(key, function () {
        return spirit.callOutcome(Promise.resolve(peerFace(remote.name, key)).then(function (p) {
          if (!p || typeof p.subscribe !== 'function') throw Object.assign(new Error('the sibling takes no subscribe'), { status: 0 });
          return p.subscribe(position);
        }));
      });
    }).then(function (r) { return !!(r && r.status === 200 && r.body && r.body.subscribed === true); }, function () { return false; });
  }
  return asked.then(function (taken) { siblingAgain(taken === true); return taken === true; });
}
function switchRemote(id) {
  const me = selfKey();
  remote.current = id === me ? '' : id;
  saveRemote();
  if (clientMode()) {
    // The peers it served are dropped; this node's own subscription is not a peer's.
    subscribers.forEach(function (q, key) { if (key !== me) subscribers.delete(key); });
    Object.keys(listeners).forEach(function (key) { if (key !== me) delete listeners[key]; });
    saveListeners();
    listenToSibling();
  }
  publishRemote();
  return { current: remote.current || me };
}
// AN APP CAN REFUSE CLIENT MODE (goal/G49.8, box v3; Andy: "apps like testicle overwhelm the network with HUGE quantities of
// streamed rows", "node:remote is a new manifest entry"; wsl reviewed it): its manifest spirit/app/<name>/manifest.json saying
// remote false makes remote refuse every call, "no remote support", and this server never runs in client mode, whatever
// its remote.json held. Left out, client mode is allowed as before.
// IT SAYS IT IN ITS manifest.json (goal/G49.29, box v15: "remote:spirit.type.boolean (only applies to appservers and is
// presumed to be true if not specified)"): its remote false, read by the one reader, coreFiles' appFacts (the old <name>.json's node.remote no more, goal/G49.38).
function remoteRefused(id) {
  const facts = coreFiles.appFacts(path.resolve(RUN_ROOT, '..', '..'), spirit.slashedPath(String(id)));
  return !!facts && facts.remote === false;
}
function withRemote(verbs, name) {
  remote.name = String(name || '');
  remote.hasListener = Object.prototype.hasOwnProperty.call(verbs, 'listener');
  remote.refused = remoteRefused(remote.name);
  readRemote();
  if (remote.refused) remote.current = '';
  const all = Object.assign({}, verbs);
  if (!remote.hasListener) all.listener = siblingListener;
  all.remote = {
    request: { id: '' }, reply: { current: '' },
    // Called empty, or with the id to switch to.
    accepts: function (x) { return isPlain(x) && Object.keys(x).every(function (k) { return k === 'id'; }) && (x.id === undefined || (typeof x.id === 'string' && !!x.id)); },
    handler: function (a, caller) {
      if (remote.refused) throw Object.assign(new Error('no-remote-support'), { refusal: 'no-remote-support' });
      if (!caller || caller.owner !== true) throw Object.assign(new Error('owner-only'), { refusal: 'owner-only', extra: { why: 'remote is the owner\'s alone' } });
      // An empty call publishes the list too, to this node's own pages alone, so every open page's spirit.<server>.remote
      // holds it (spirit/client/script.js files it), and then the peers are checked again in the background.
      if (a.id === undefined) { publishRemote(); refreshRemote(); return remoteList(); }
      return switchRemote(String(a.id));
    },
  };
  return all;
}
// In client mode: the owner's call goes to the sibling; a peer's is refused, other than the chosen sibling's deliveries.
// remote and DEBUG stay this server's own. Server mode passes everything on.
// ONE CALL AT A TIME TO THE SIBLING (goal/G49.28, the box: "the desk in client mode chains its calls to its remote desk, each
// starting when the one before has ended"): the owner's calls queue on the sibling's one queue (onePerPeer), with this server's
// own posts to it; none is timed, a delivered post being no failure however late its answer comes.
function gateRemote(verb, args, caller) {
  if (!clientMode() || verb === 'remote' || verb === 'DEBUG') return null;
  const key = String((caller && caller.key) || '');
  if (caller && caller.owner === true) {
    return onePerPeer(remote.current, function () {
      return spirit.callOutcome(Promise.resolve(peerFace(remote.name, remote.current)).then(function (p) {
        if (!p || typeof p[verb] !== 'function') throw Object.assign(new Error('the sibling serves no verb ' + verb), { code: 'no-such-verb' });
        return p[verb](args);
      }));
    }).then(function (r) { return { status: r.status, body: r.body }; });
  }
  if (verb === 'listener' && key === remote.current) return null;
  if (key && key === selfKey()) return null;
  return Promise.resolve(refusal('client-mode', { verb: verb }));
}

function serve(verbs, opts) {
  const argv = process.argv;
  const at = argv.indexOf('--pipe');
  const pipe = at !== -1 ? argv[at + 1] : '';
  if (!pipe) {
    console.error('appServer: no --pipe; the node that starts an app server names its pipe');
    process.exit(2);
  }
  if (typeof process.send === 'function') process.on('disconnect', function () { process.exit(0); });
  // A malformed declaration stops the start, by name: the throw lands
  // before anything listens, and the exit says why.
  // goal/G33.4: the stream a server follows, if it follows one (withStreamListener).
  const followed = new Set();
  // THE NAME FIRST, because this server's own codes wear it (goal/G16.11), and its cache folder is named by it
  // (goal/G41.12); the declaration lands before anything listens so a malformed one stops the start.
  // ITS ID IS ITS FOLDER'S PATH IN DOTS (goal/G49.19; box: "ALL aspects of jobs/processes identify them by the full path of
  // their branch"): the folder of its script, spirit/app/desk/server/script.js's, is spirit.app.desk, by spirit.dottedPath.
  // A NEW APP'S SERVER OR CGI SCRIPT STANDS ONE FOLDER DOWN (goal/G49.29, box v15: <appFolder>/server/script.js; goal/G49.31, box v9:
  // <appFolder>/cgi/script.js, the one-shot kind's run/script.js gone): its app is the folder above, the one holding its manifest.json.
  let ownDir = path.dirname(path.resolve(String(argv[1] || '')));
  const isCgi = path.basename(ownDir) === 'cgi' && fs.existsSync(path.join(path.dirname(ownDir), 'manifest.json'));
  if (/^(server|cgi)$/.test(path.basename(ownDir)) && fs.existsSync(path.join(path.dirname(ownDir), 'manifest.json'))) ownDir = path.dirname(ownDir);
  const name = spirit.dottedPath(path.relative(RUN_ROOT, ownDir).split(path.sep).join('/'));
  // ITS STATE FOLDER, FROM THE NODE (goal/G49.17): the one above the --state data/ folder; with none, no start.
  const stateAt = argv.indexOf('--state');
  if (stateAt === -1 || !argv[stateAt + 1]) {
    console.error(name + ': no --state; the node that starts a server names its state folder');
    process.exit(2);
  }
  stateHome = path.dirname(path.resolve(String(argv[stateAt + 1])));
  // THE DEBUG IT HAD (goal/G43.15, Q2: "i think we should persist it, always."): the node hands it over as --debug.
  const debugAt = argv.indexOf('--debug');
  if (debugAt !== -1) spirit.debugLog(argv[debugAt + 1] === 'true');
  try {
    // goal/G33.8: both halves, the stream it publishes (withPublisher) and the streams it listens to (withStreamListener).
    // THE PUBLISHER AND THE LISTENER ON EVERY SERVER (goal/G47.5; Andy: "both: \"publisher\" and \"listener\" belong in
    // spirit/server/app/script.js"): a server that names no publisher publishes with no bootstrap, so any server can be a sibling
    // that a remote in client mode subscribes to; withRemote gives every server its listener.
    listenersName = name;
    verbs = withDebug(withRemote(withAgents(withPublisher(withStreamListener(verbs, opts && opts.stream, followed, name), (opts && opts.publisher) || {}), argv[1]), name));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  try {
    declareCodes(name, opts && opts.codes);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  verbs = withChecked(verbs, argv[1]);
  // A CGI APP'S run LETS GO OF THE PIPE ONCE IT HAS ANSWERED (goal/G49.31, box v9; wsl: "a cgi app has one pipe, named by its folder,
  // and each start clears the socket left there"): its process works on without a listener, so the app's next call starts its own
  // process on the same pipe; what the run publishes goes through the node's door, never the pipe.
  let letGo = false;
  if (isCgi && verbs.run && typeof verbs.run.handler === 'function') {
    const runHandler = verbs.run.handler;
    verbs = Object.assign({}, verbs, { run: Object.assign({}, verbs.run, { handler: function () { letGo = true; return runHandler.apply(this, arguments); } }) });
  }
  const s = createAppServer(verbs, { fallback: opts && typeof opts.fallback === 'function' ? opts.fallback : null, gate: gateRemote });
  remote.server = s;
  // IT SAYS WHO IT IS, AND WHAT IT ANSWERS. Andy, 2026-09-29: "after
  // starting the listener, it should announce itself with its name, and a
  // nicely formatted overview of it's api." Published, not printed (desk/G2.3).
  const srv = s.listen(pipe, function () {
    spirit.eventStream.publish({ announce: { name: name, verbs: Object.keys(verbs).sort().map(function (n) {
      return { verb: n, request: shape(verbs[n].request), reply: shape(verbs[n].reply) };
    }) } });
    subscribersFromGrants(name);
    // AT START, THE MODE remote.json HOLDS (box v12): in client mode it connects to that one sibling and asks nobody else.
    if (clientMode()) listenToSibling();
    reportDebug();
  });
  if (isCgi) srv.on('request', function (req, res) { res.on('finish', function () { if (letGo) { letGo = false; srv.close(); } }); });
  srv.on('error', function (e) {
    console.error('appServer: could not listen on ' + pipe + ': ' + ((e && e.code) || e));
    process.exit(1);
  });
  // THE CLIENT HALF (goal/G33.8): subscribe(key, branch) follows the stream of branch on the node of key: its rows are
  // heard from that key (follow, which also grants the key this server's listener on its own node), then the
  // publisher is asked to subscribe this server, as this server's branch, over peerPost through the publisher's branch
  // interface. Answers whether the publisher took it. Asked again whenever this server thinks it may have been dropped.
  // THE POSITION GOES WITH IT (box v15): the run and the number of the last row it took from that sender; with none
  // (never subscribed, or its cache gone) it is left out, and the sender pushes in full.
  s.subscribe = function (key, branch) {
    const k = String(key || '');
    const fam = String(branch || '');
    if (!k || !fam || !verbs.listener) return Promise.resolve(false);
    // THE CACHE IS KEPT THROUGH A SUBSCRIBE (goal/G41.11, Q5). Andy: "deskClient keeps it's cache (all clients using
    // spirit-client services, that's where the fix belongs) through new subscribes", and YES to: "May a subscribe keep
    // the old cache until the new push lands, then replace it whole". A push cut short is not waited for: what it brought
    // is kept as rows of the sender, and the position stays where it was.
    take(k);
    if (C.pushing) { const cut = C.pushing; C.pushing = null; cut.forEach(function (r) { keepRow(r); }); }
    const position = C.run ? { branch: name, run: C.run, since: C.n } : { branch: name };
    // A SUBSCRIBE IS A PLAIN peerPost TOO (goal/G41.22; Andy: "take the 3 seconds out"): answered no, or not within the
    // binding's wait, it answers false, and the caller asks again later.
    return s.follow(k).catch(function () { return false; }).then(function () {
      // The publisher's branch, bound by the one spirit object under its key (goal/G40.6), with its own wait.
      return onePerPeer(k, function () {
        return spirit.callOutcome(peerFace(fam, k).then(function (p) {
          if (!p || typeof p.subscribe !== 'function') return { ok: false };
          return p.subscribe(position);
        }));
      });
    }).then(function (r) { return !!(r && r.status === 200 && r.body && r.body.subscribed === true); }, function () { return false; });
  };
  // FOLLOW A SENDER'S STREAM (goal/G33.4): heard from now on, and granted the verb on this node. Answers whether the
  // node holds the grant (true when it did already).
  s.follow = function (key) {
    const k = String(key || '');
    if (!k || !verbs.listener) return Promise.resolve(false);
    followed.add(k);
    return spirit.callOutcome(grantBranch.then(function (grant) { return grant.add({ key: k, path: name + '.listener' }); })).then(function (r) {
      return r.status === 200 || (r.body && r.body.code === 'already-granted');
    });
  };
  s.unfollow = function (key) { followed.delete(String(key || '')); };
  // THE CLIENT QUERIES ITS OWN CACHE THROUGH THE SENDER'S client/script.js (box v15): "a query with includeServer goes on to the
  // server for what the cache lacks." query(key, verb, args, { includeServer }) answers the sender's verb from the cache
  // by its branch's cache.answer(verb, args, data, room), as the sender would answer it; what the cache lacks is null,
  // or, with includeServer, the sender's own answer, asked through its branch under its key and taken into the data set
  // by the branch's cache.took(verb, args, answer, data) when it has one. cached(key, verb, args) is the cache's answer
  // alone, at once.
  s.cached = function (key, verb, args) {
    const R = rules();
    if (C.key !== String(key || '') || !R || typeof R.answer !== 'function') return null;
    try { return R.answer(String(verb), args || {}, storeOfBranch(), ANSWER_ROOM) || null; } catch (e) { return null; }
  };
  s.query = function (key, verb, args, how) {
    const k = String(key || '');
    const kept = s.cached(k, verb, args);
    if (kept || !(how && how.includeServer === true)) return Promise.resolve(kept);
    if (C.key !== k || !cacheBranch()) return Promise.resolve(null);
    const v = String(verb);
    return onePerPeer(k, function () {
      return spirit.callOutcome(peerFace(cacheBranch(), k).then(function (p) {
        if (!p || typeof p[v] !== 'function') throw Object.assign(new Error('the sender serves no verb ' + v), { code: 'no-such-verb' });
        return p[v](args || {});
      }));
    }).then(function (r) {
      if (r.status !== 200 || !isPlain(r.body)) return null;
      const R = rules();
      if (R && typeof R.took === 'function') { try { R.took(v, args || {}, r.body, storeOfBranch()); } catch (e) { /* the answer stands */ } }
      return r.body;
    });
  };
  return s;
}
// One answer's room, as a server fills its own (the desk's ANSWER_ROOM): the answer limit less 512 bytes.
const ANSWER_ROOM = limits.ANSWER_MAX - 512;
// THE CACHE SAVED NOW (deskClient's cache.dump): the one cache, to its remote's file. Answers
// [{ file, bytes }], the file's name in this server's cache folder.
function saveCaches() {
  const out = [];
  if (C.key && caching()) {
    if (C.saving) { clearTimeout(C.saving); C.saving = null; }
    saveCache();
    const file = cacheFile(C.key);
    out.push({ file: path.basename(file), bytes: fs.statSync(file).size });
  }
  return out;
}

// THE NODE'S FACTS ON THE SPIRIT OBJECT (goal/G19.10, goal/G40.6): its port, name, key and owner are spirit.nodeFacts, which
// spirit.js reads itself as it is required: the port from spirit/state/environment.json, the rest from --node.

module.exports = {
  // goal/G33.4: the data set a following server keeps (spirit/client/script.js), filled by its stream's translator.
  get data() { return dataSet(); },
  // goal/G33.8: the one publish, to the pages and to the subscribers.
  publish: publish,
  // goal/G41.12: the one branch path function, spirit.js's own (Q3), handed out here too.
  appApiPath: appApiPath,
  // goal/G41.12: the client's cache, saved now (deskClient's cache.dump).
  saveCaches: saveCaches,
  createAppServer: createAppServer,
  serve: serve,
  matches: matches,
  RESERVED: RESERVED,
  AUTO_VERBS: AUTO_VERBS,
};

// THE NODE STARTS EVERY SERVER PROCESS THROUGH THE LAUNCHER, THE APP'S SCRIPT AFTER --app (goal/G48.5, the box: "the node starts
// every server process as "node spirit/server/script.js --app <script>""; before it goal/G43.32, decided 9: "for one-shot servers, appClient
// launches appServer with the argument "spirit/app/<name>/name.js", then the appServer module "requires" that script"):
// spirit/server/script.js hands its --app here with the arguments as they stand after it, so the script stands where it always stood
// (argv[1]), is required through spirit.requireScript, and serves through serve() above, where each call is checked by its branch's script.js.
function start(script) {
  // Its run path as the node hands it, required as it is (goal/G49.13; Andy: "did you finally get rid of the fucking
  // spirit.requireScript().resolve FUCKING CRAP").
  spirit.requireScript(String(script));
}
module.exports.start = start;
