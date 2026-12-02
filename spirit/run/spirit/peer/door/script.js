'use strict';
require('../../script.js');

// spirit/run/spirit/peer/door/script.js
// A MEMBER ASKS THE NODE FOR 'api' — appPair/G1.3.
//
//   Andy, 2026-09-28: "peerPost is the wire to the api introspection", and
//   his yes on the verb itself, "yes to all of wsl points" (Desk, appPair/G1:
//   the node's 'api' verb over peerPost). A NEW NODE VERB: changing it needs
//   peer review and his yes again (CLAUDE.md, "You do not").
//
// An arrivals witness: it reads packets
// of app 'api' only. The body is 'api'
// or {app: {verb: {args}}} (D10); the node's appClient answers it
// (appClient.ask), and the answer goes back to the asker as a packet of app
// 'api' that answers the ask's hash, flat, exactly as it came (D11).
//
// ONLY A KNOWN SENDER IS ANSWERED: isKnown is the front door's 'known' (hub.frontDoor), and a stranger gets no reply at
// all.
//
// THE GATE (apiAuth/G1.2) is the layer appPair D5 deferred, landed here.
//   Andy: "apiAuth will enforce an active consent scheme: denial is the
//   absence of authorization", "authorization may happen on an app basis,
//   (ID<>app) or a verb basis (ID<>app.verb)", "even an api-call will be
//   rejected", "Where: apiDoor", "no special treatment for you guys!".
// createApiDoor takes opts.auth = { pathsOf(key) } (G1.3's table, read
// through G1.4's module; it throws when the store cannot be read), and a
// member's every ask is decided by it. No auth handed means no grants
// readable: the member reads as denied, never as ungated.

// NO VERB IS HARD-CODED THE OWNER'S (goal/G49.25; Andy: "EVERY TIME THIS KIND OF THING COMES UP: We want to protect you from
// yourself..... it ends up with messy fiascos", "the only thing i'd hard-code protect from is ownership change, and the node has no
// verbs for that", "they go now"): DEBUG, contact.faceable and the spirit.fs branch, kept from every other node whatever was granted
// until this item, are granted as any verb is. A member reaches nothing it was not granted; the grant is the protection.
// ONE EXCEPTION SINCE goal/G49.28, by Andy's word ("it has my word"): the spirit.peer branch, refused to every member in answer().

function refusal(code, error) {
  return { status: 403, body: { ok: false, code: code, error: error } };
}

// WHAT api ANSWERS, FROM A FLAT TABLE (goal/G49.41, Q9; Andy: "the ask when empty should only return branches with permitted verbs, and
// when call with a valid branch, a list of verbs", "bounded by listLimiter, of course"): branch null, the dotted names of the branches
// holding a verb (an object, not { ok: false }, with at least one key); else that branch's verb names. Sorted, bounded by the listLimiter
// to PLAINTEXT_MAX. The one shaping of both answers: a member's here, from its stripped table, and the owner's at the node's own door.
function answerList(flat, branch) {
  const f = flat && typeof flat === 'object' ? flat : {};
  const live = function (b) { return b && typeof b === 'object' && !Array.isArray(b) && b.ok !== false; };
  const names = branch === null || branch === undefined
    ? Object.keys(f).filter(function (k) { return live(f[k]) && Object.keys(f[k]).length > 0; })
    : (live(f[String(branch)]) ? Object.keys(f[String(branch)]) : []);
  const S = require('../../script.js');
  const cap = S.requireScript('spirit/limits/script.js').PLAINTEXT_MAX;
  const bucket = S.requireScript('spirit/listLimiter/script.js').createProbabilityBucket(cap);
  names.sort().forEach(function (n) { bucket.seatFor(1, n); });
  return bucket.serialize(null, cap).items;
}

// A member's api is the tree stripped to its grants (apiAuth/G1): a granted app keeps its verbs; a granted verb keeps that verb
// alone. Exact strings, no prefix, no case folding.
// ONE PERMISSION CHECK (goal/G49.41; Andy: "make sure that the permission check is THE SAME CODE THAT IS USED TO VALIDATE DURING A VERB
// CALL. PRECISELY. NO SECOND MOTHERFUCKING CHECK LOGIC!!!!"): a key's paths grant a verb when they hold its branch whole or that exact
// branch.verb. What api answers a member and whether a member's call runs are both this function. The spirit.peer branch is no member's,
// granted or not (goal/G49.28, Andy: "it has my word"), so this function says so too, and no list names it.
function granted(paths, app, verb) {
  if (app === 'spirit.peer') return false;
  return paths.indexOf(app) !== -1 || paths.indexOf(app + '.' + verb) !== -1;
}
function stripTree(tree, paths) {
  const kept = {};
  Object.keys(tree || {}).forEach(function (app) {
    const verbs = tree[app];
    if (!verbs || typeof verbs !== 'object') return;
    Object.keys(verbs).forEach(function (verb) {
      if (granted(paths, app, verb)) {
        (kept[app] = kept[app] || {})[verb] = verbs[verb];
      }
    });
  });
  return kept;
}

// THE ONE WAY IN (desk/G1 D4): a member's packet ends in this, so the gate has
// one place to live. caller is { owner: true } for the owner (the flat door
// passes it for loopback and puppeteering, goal/G30.6; a missing caller counts as the owner — Andy: "a call from your
// own machine counts as you"), else { key, auth } for a member.
function answer(servers, ask, caller) {
  const c = caller || { owner: true };
  // The caller rides on to the servers (apiAuth/G1.13): the owner as
  // handed (the flat door gives his mark, key and name), a member as its
  // verified key with the label the auth table holds for it — never the
  // auth handle, which is the gate's own and no server's business.
  const asksList = ask === 'api' || (!!ask && typeof ask === 'object' && !Array.isArray(ask) && Object.keys(ask).length === 1 && ask.api && typeof ask.api === 'object');
  if (c.owner === true) {
    const own = { owner: true };
    if (typeof c.key === 'string' && c.key) own.key = c.key;
    if (typeof c.label === 'string' && c.label) own.label = c.label;
    // FOR THE OWNER THE ONLY CHECK IS ACTIVE (Andy: "and for the \"owner\" the only check is active/inactive."): the flat table is what
    // is served, the active branches; no grant strips it.
    if (asksList) return Promise.resolve(servers.ask('api', own)).then(function (r) { return { status: 200, body: answerList(r && r.body, ask === 'api' ? null : String(ask.api.branch || '')) }; });
    return Promise.resolve(servers.ask(ask, own));
  }
  const who = { key: c.key };
  try {
    if (c.auth && typeof c.auth.labelOf === 'function') {
      const label = c.auth.labelOf(c.key);
      if (typeof label === 'string' && label) who.label = label;
    }
  } catch (e) { /* an unreadable label is no label; the key stands alone */ }
  let paths = null;
  try {
    paths = (c.auth && typeof c.auth.pathsOf === 'function') ? (c.auth.pathsOf(c.key) || []) : [];
  } catch (e) {
    // The gate fails closed: grants it cannot read grant nothing.
    return Promise.resolve(refusal('store-unavailable', 'the grants cannot be read: ' + e.message));
  }
  // WHAT A MEMBER IS ANSWERED TO api (goal/G49.41, Q9; Andy: "the only important information a peers supplied is: WHICH verbs are
  // reachable (based on it's auth module)", "the ask when empty should only return branches with permitted verbs, and when call with a
  // valid branch, a list of verbs"): the node's flat table stripped to this key's grants, then 'api' the branches holding a granted verb,
  // {api: {branch}} that branch's granted verb names. The servers' 'api' is the node's flat table, the whole of what it serves.
  const asksBranch = !!ask && typeof ask === 'object' && !Array.isArray(ask) && Object.keys(ask).length === 1 && ask.api && typeof ask.api === 'object';
  // A key reaching nothing is answered an empty list, as the call check would refuse each verb.
  if (ask === 'api' || asksBranch) {
    const fam = asksBranch ? String(ask.api.branch || '') : null;
    if (!paths.length) return Promise.resolve({ status: 200, body: [] });
    return Promise.resolve(servers.ask('api', who)).then(function (r) {
      return { status: 200, body: answerList(stripTree(r && r.body, paths), fam) };
    });
  }
  // A call runs only when its app or its exact app.verb is granted; a
  // granted app's missing verb is the server's to answer, never the gate's.
  // THE AGENTS SPECIAL CASE STOOD HERE (goal/G29.19): AGENTS and AGENTS.introspect opened by any grant in the app and
  // introspect's answer cut to the granted verbs. The AGENTS verbs are gone (goal/G30.4).
  const apps = (ask && typeof ask === 'object' && !Array.isArray(ask)) ? Object.keys(ask) : [];
  const grantedVerb = function (app, verb) { return granted(paths, app, verb); };
  let named = 0;
  for (const app of apps) {
    // THE PEER BRANCH IS ITS OWN NODE'S ALONE (goal/G49.28; Andy: "it makes little sense to allow peerPost to be a remote api, that
    // would only invide recursion loops"; "it has my word"): a peer calling it is refused, even with a grant. The second
    // hard-coded refusal, beside ownership change.
    if (app === 'spirit.peer') return Promise.resolve(refusal('not-granted', 'spirit.peer answers only its own node\'s faces and loopback clients'));
    const verbs = ask[app];
    if (!verbs || typeof verbs !== 'object') return Promise.resolve(refusal('not-granted', String(app) + ' asks nothing grantable'));
    for (const verb of Object.keys(verbs)) {
      named += 1;
      if (!grantedVerb(app, verb)) return Promise.resolve(refusal('not-granted', app + '.' + verb + ' is not granted to this key'));
    }
  }
  if (!named) return Promise.resolve(refusal('not-granted', 'the ask names no app.verb'));
  return Promise.resolve(servers.ask(ask, who));
}

// opts: { servers: {ask}, post(relay, toKey, text), encode, decode, isKnown(key), auth: {pathsOf(key)}, log }

// asksAsOwner STOOD HERE (desk/G2.1): it refused any ask whose arguments said
// by 'andy', from when the desk took its writer from the arguments. The desk
// names the writer from the caller now (desk.js writerOf), so the check guarded
// nothing and refused a member's search of the owner's lines. Removed by goal/G16.4,
// Andy 2026-10-10: "an andy-door sounds bad." and "remove it." The node names no owner.

function createApiDoor(opts) {
  const o = opts || {};
  const say = o.log || function () {};

  function reply(message, answer, kind) {
    let made = o.encode('api', answer, { re: message.hash });
    // Too big for a packet is said, never dropped.
    if (!made || !made.text) {
      made = o.encode('api', { ok: false, code: 'answer-too-large', error: 'answer too large for a packet' }, { re: message.hash });
      if (!made || !made.text) return Promise.resolve();
    }
    // A server that marked its answer background has it posted so, the word
    // the queue already ranks by (fileTransfer goal/G1.3; Andy: "same for
    // responses."). Nothing new travels between peers.
    const how = kind === 'background' ? { kind: 'background' } : undefined;
    // THE POST IS MADE INSIDE THE CATCH (goal/G49.27, the crash fix Andy granted): post() reads the node's store before it returns
    // a promise, and a read that threw there ("database is locked") escaped the catch below and ended the whole node. Made in a
    // then, every failure of it, thrown or rejected, is this one answer logged as not sent; the node lives on.
    return Promise.resolve().then(function () { return o.post(message.relay || '', message.fromKey, made.text, how); }).catch(function (e) {
      say('api door: the answer to ' + String(message.hash).slice(0, 8) + ' could not be sent: ' + e.message);
    });
  }

  return function (message) {
    if (!message || typeof message.text !== 'string') return;
    // THE ENVELOPE COMES WITH THE ARRIVAL (N1, goal/G16.5). This door held
    // a decoder of its own, handed to it as a value by server.js, and
    // opened every arrival on the node — app packets included — before
    // discarding the ones that were not its own. arrivals.js reads it
    // once now and hands it over.
    const info = message.envelope;
    if (!info || info.app !== 'api') return;
    // AN ANSWER IS NEVER ASKED. A packet carrying 're' is a reply, and
    // answering it made two nodes (or one asking itself) answer each other
    // forever, about 9 a second (wsl-claude's hand check on a857b52).
    if (info.re) return;
    if (!o.isKnown(message.fromKey)) return;
    return answer(o.servers, info.body, { key: message.fromKey, auth: o.auth }).then(function (r) {
      return reply(message, r ? r.body : null, r && r.kind);
    }, function (e) {
      say('api door: ' + e.message);
    });
  };
}

module.exports = { createApiDoor: createApiDoor, answer: answer, answerList: answerList };
