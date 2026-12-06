'use strict';
require('../../script.js');

// spirit/run/spirit/peer/door/script.js
// A MEMBER CALLS THE NODE — appPair/G1.3, in one shape since goal/G49.45.
//
//   Andy, 2026-09-28: "peerPost is the wire to the api introspection", and
//   his yes on the verb itself, "yes to all of wsl points" (Desk, appPair/G1).
//   Since goal/G49.45 (box v11) a peer's call is a post of kind 'call' holding
//   { call: '<branch>.<verb>', args }, the envelope the node's own door takes,
//   and what it may reach is asked with spirit.branch and spirit.verb.
//
// An arrivals witness: it reads packets of kind 'call' only; the node's door
// answers the call (servers.ask), and the answer goes back to the asker as a
// packet of kind 'call' that answers the ask's hash, flat, exactly as it came.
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

// THE BRANCHES THIS DOOR SERVES, FROM DISC (goal/G49.45, box v11, points 1 to 3; cw and wsl, reviewed: "the node needs to ask its
// servers nothing ... the door builds its branch and verb answers from those", and wsl: "answers built from disc must still leave out
// branches not active"): { branch: [verb names] }, the trunk spirit with its own verbs, every node branch of the tree (a folder under
// spirit/ with the branch mark, spirit.isBranchPath, outside spirit/app/; spirit/relay on a relay alone, as the fs cache marks it), and
// each app servers.apps() names as served now, the switched-off left out. A branch's verb names are its script.js's list, read from
// this node's own disc; what a verb takes and answers is never here (point 3). The node branches are read once: they change with the
// code, and the code changes with a restart.
const path = require('path');
const fs = require('fs');
const RUN_ROOT = path.join(__dirname, '..', '..', '..');
const S = require('../../script.js');
const limits = S.requireScript('spirit/limits/script.js');
const listLimiter = S.requireScript('spirit/listLimiter/script.js');
const appServer = S.requireScript('spirit/server/app/script.js');
// Each branch's script.js, whose path differs from branch to branch: kept by it once required.
const required = Object.create(null);
const SKIP = ['test', 'state', '.git'];
const VENDORED = S.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
let nodeBranches = null;
function verbNamesAt(scriptPath) {
  try {
    if (!required[scriptPath]) required[scriptPath] = require(path.join(RUN_ROOT, scriptPath));
    const v = required[scriptPath].verbs;
    return Array.isArray(v) ? v.slice() : Object.keys(v || {});
  } catch (e) { return []; }
}
function treeBranches() {
  if (nodeBranches) return nodeBranches;
  const has = function (q) { return fs.existsSync(path.join(RUN_ROOT, q)); };
  const found = [];
  (function walk(dir) {
    let entries = [];
    try { entries = fs.readdirSync(path.join(RUN_ROOT, dir), { withFileTypes: true }); } catch (e) { return; }
    entries.forEach(function (e) {
      if (!e.isDirectory() || SKIP.indexOf(e.name) !== -1) return;
      const q = dir + '/' + e.name;
      if (VENDORED.holds(q)) return;
      if (q === 'spirit/relay' && !S.IS_RELAY) return;
      // spirit/app is a node branch itself (search, active, label, icon); what lies under it are the apps, listed as served, never here.
      if (q === 'spirit/app') { if (S.isBranchPath(q, has)) found.push(q); return; }
      if (S.isBranchPath(q, has)) found.push(q);
      walk(q);
    });
  }('spirit'));
  const out = {};
  out.spirit = Object.keys(S.verbs || {});
  found.forEach(function (dir) { out[S.dottedPath(dir)] = verbNamesAt(S.appParts(dir).script); });
  nodeBranches = out;
  return out;
}
// servers.handles(call), where the node gives it: whether a node branch's verb has its node work mounted; a verb its script.js names
// that nothing answers is reached by no call, so no list names it (a branch with no node work is listed with none, and so not at all).
function branchTable(servers) {
  const tree = treeBranches();
  const handles = servers && typeof servers.handles === 'function' ? servers.handles : null;
  const out = {};
  Object.keys(tree).forEach(function (b) {
    out[b] = handles ? tree[b].filter(function (v) { return handles(b + '.' + v); }) : tree[b].slice();
  });
  const apps = servers && typeof servers.apps === 'function' ? (servers.apps() || []) : [];
  // An app's verbs are its script.js's and the auto-verbs its appServer gives every server (spirit/server/app/script.js AUTO_VERBS).
  const auto = apps.length ? appServer.AUTO_VERBS : [];
  apps.forEach(function (id) {
    const own = verbNamesAt(S.appParts(S.slashedPath(String(id))).script);
    out[String(id)] = own.concat(auto.filter(function (v) { return own.indexOf(v) === -1; }));
  });
  return out;
}
// The branch a call is of: the longest branch of the table it starts with, followed by a dot (goal/G49.19: an app's id holds dots of
// its own, spirit.app.desk, and so may a verb, chat.add); a branch no table holds is the call up to its last dot.
function splitCall(call, table) {
  const c = String(call || '');
  let best = '';
  Object.keys(table).forEach(function (b) { if (b.length > best.length && c.length > b.length + 1 && c.indexOf(b + '.') === 0) best = b; });
  if (!best) { const at = c.lastIndexOf('.'); best = at > 0 ? c.slice(0, at) : ''; }
  return { branch: best, verb: best ? c.slice(best.length + 1) : c };
}
// A list as a reply may carry it: sorted, bounded by the listLimiter to PLAINTEXT_MAX (goal/G49.41, Q9; Andy: "bounded by listLimiter,
// of course").
function bounded(names) {
  const cap = limits.PLAINTEXT_MAX;
  const bucket = listLimiter.createProbabilityBucket(cap);
  names.slice().sort().forEach(function (n) { bucket.seatFor(1, n); });
  return bucket.serialize(null, cap).items;
}

// A member's grants decide (apiAuth/G1): a granted branch reaches its every verb; a granted branch.verb that verb alone. Exact
// strings, no prefix, no case folding.
// ONE PERMISSION CHECK (goal/G49.41; Andy: "make sure that the permission check is THE SAME CODE THAT IS USED TO VALIDATE DURING A VERB
// CALL. PRECISELY. NO SECOND MOTHERFUCKING CHECK LOGIC!!!!"): what spirit.branch and spirit.verb answer a member and whether a member's
// call runs are both this function. The spirit.peer branch is no member's, granted or not (goal/G49.28, Andy: "it has my word"), so
// this function says so too, and no list names it.
function granted(paths, branch, verb) {
  // NOR ANY API OF spirit.api (goal/G49.47, box v18: "calls are the owner's alone, grants come later"): spending is his.
  if (branch === 'spirit.peer' || branch.indexOf('spirit.api.') === 0) return false;
  return paths.indexOf(branch) !== -1 || paths.indexOf(branch + '.' + verb) !== -1;
}
// THE TWO ASKS (goal/G49.45, box v11, points 1, 2 and 2b; Andy: "if you're at a branch spirit.bundle then you would only as for verbs,
// if you're at the door, wouldn't you only ask "branch"?", "the door it is."): spirit.branch {} answers { branches }, the branches
// holding a verb this caller reaches; spirit.verb { branch, which } answers { verbs }, that branch's verbs it reaches, which '' for all
// or one verb's name. paths null is the owner: for him the only check is active (Andy: "and for the "owner" the only check is
// active/inactive."), which the table already is. Both answered by the door itself, no server asked.
function reachable(table, paths, branch) {
  const verbs = Object.prototype.hasOwnProperty.call(table, branch) ? table[branch] : [];
  return verbs.filter(function (v) { return paths === null || granted(paths, branch, v); });
}
function asked(call, args, table, paths) {
  if (call === 'spirit.branch') {
    return { branches: bounded(Object.keys(table).filter(function (b) { return reachable(table, paths, b).length > 0; })) };
  }
  const which = String(args.which || '');
  const verbs = reachable(table, paths, String(args.branch || ''));
  return { verbs: bounded(which ? verbs.filter(function (v) { return v === which; }) : verbs) };
}
const ASKS = ['spirit.branch', 'spirit.verb'];

// ONE SHAPE FOR A CALL (goal/G49.45, box v11, point 5; Andy, of the old nested post: "is a pretty dumb duplication....."): { call: '<branch>.<verb>', args }, the envelope a node's own door takes, nothing beside them; any
// other shape is refused bad-request before the gate, the owner's too.
function envelopeOf(ask) {
  if (!ask || typeof ask !== 'object' || Array.isArray(ask)) return null;
  const keys = Object.keys(ask);
  if (keys.length !== 2 || typeof ask.call !== 'string' || !ask.call) return null;
  if (!ask.args || typeof ask.args !== 'object' || Array.isArray(ask.args)) return null;
  return ask;
}

// THE ONE WAY IN (desk/G1 D4): a member's packet ends in this, so the gate has
// one place to live. caller is { owner: true } for the owner (the flat door
// passes it for loopback and puppeteering, goal/G30.6; a missing caller counts as the owner — Andy: "a call from your
// own machine counts as you"), else { key, auth } for a member. servers: { ask(envelope, who), apps() }, apps the ids served now.
function answer(servers, ask, caller) {
  const c = caller || { owner: true };
  const env = envelopeOf(ask);
  if (!env) return Promise.resolve({ status: 400, body: { ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' } });
  // The caller rides on to the servers (apiAuth/G1.13): the owner as
  // handed (the flat door gives his mark, key and name), a member as its
  // verified key with the label the auth table holds for it — never the
  // auth handle, which is the gate's own and no server's business.
  if (c.owner === true) {
    if (ASKS.indexOf(env.call) !== -1) return Promise.resolve({ status: 200, body: asked(env.call, env.args, branchTable(servers), null) });
    const own = { owner: true };
    if (typeof c.key === 'string' && c.key) own.key = c.key;
    if (typeof c.label === 'string' && c.label) own.label = c.label;
    if (c.loopback === true) own.loopback = true;
    return Promise.resolve(servers.ask(env, own));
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
  const table = branchTable(servers);
  // The two asks are answered to every known caller with no grant of their own, cut to its grants; the gate does not refuse the
  // question itself (box v11, point 2b). A key reaching nothing is answered empty lists.
  if (ASKS.indexOf(env.call) !== -1) return Promise.resolve({ status: 200, body: asked(env.call, env.args, table, paths) });
  // A call runs only when its branch or its exact branch.verb is granted; a granted branch's missing verb is the server's to answer,
  // never the gate's.
  // THE AGENTS SPECIAL CASE STOOD HERE (goal/G29.19): AGENTS and AGENTS.introspect opened by any grant in the app and
  // introspect's answer cut to the granted verbs. The AGENTS verbs are gone (goal/G30.4).
  const split = splitCall(env.call, table);
  // THE PEER BRANCH IS ITS OWN NODE'S ALONE (goal/G49.28; Andy: "it makes little sense to allow peerPost to be a remote api, that
  // would only invide recursion loops"; "it has my word"): a peer calling it is refused, even with a grant. The second
  // hard-coded refusal, beside ownership change.
  if (split.branch === 'spirit.peer') return Promise.resolve(refusal('not-granted', 'spirit.peer answers only its own node\'s faces and loopback clients'));
  if (!split.branch || !granted(paths, split.branch, split.verb)) return Promise.resolve(refusal('not-granted', env.call + ' is not granted to this key'));
  return Promise.resolve(servers.ask(env, who));
}

// opts: { servers: {ask}, post(relay, toKey, text), encode, decode, isKnown(key), auth: {pathsOf(key)}, log }

// asksAsOwner STOOD HERE (desk/G2.1): it refused any ask whose arguments said
// by 'andy', from when the desk took its writer from the arguments. The desk
// names the writer from the caller now (desk.js writerOf), so the check guarded
// nothing and refused a member's search of the owner's lines. Removed by goal/G16.4,
// Andy 2026-10-10: "an andy-door sounds bad." and "remove it." The node names no owner.

function createCallDoor(opts) {
  const o = opts || {};
  const say = o.log || function () {};

  function reply(message, answer, kind) {
    let made = o.encode('call', answer, { re: message.hash });
    // Too big for a packet is said, never dropped.
    if (!made || !made.text) {
      made = o.encode('call', { ok: false, code: 'answer-too-large', error: 'answer too large for a packet' }, { re: message.hash });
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
      say('call door: the answer to ' + String(message.hash).slice(0, 8) + ' could not be sent: ' + e.message);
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
    if (!info || info.app !== 'call') return;
    // AN ANSWER IS NEVER ASKED. A packet carrying 're' is a reply, and
    // answering it made two nodes (or one asking itself) answer each other
    // forever, about 9 a second (wsl-claude's hand check on a857b52).
    if (info.re) return;
    if (!o.isKnown(message.fromKey)) return;
    return answer(o.servers, info.body, { key: message.fromKey, auth: o.auth }).then(function (r) {
      return reply(message, r ? r.body : null, r && r.kind);
    }, function (e) {
      say('call door: ' + e.message);
    });
  };
}

module.exports = { createCallDoor: createCallDoor, answer: answer, branchTable: branchTable };
