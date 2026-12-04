'use strict';
require('../../script.js');

// spirit/run/spirit/grant/auth/script.js
// WHO MAY CALL WHICH API: the owner's allow-table and the verbs that keep it (apiAuth/G1.3, G1.4).
//
//   Andy: "apiAuth will enforce an active consent scheme: denial is the absence of authorization. only
//   authorization is stored", "it will know absolutely nothing about faces, or apps, or grantFace, it will only
//   only now how to grant peerPost() access to an api-tree, based on a lookup table that matches caller ID's with
//   paths in the api tree", and on the verbs (their own node branch, auth, since goal/G30.6: "move auth stuff into
//   its own node branch."), "approved
//   with dropping label out of grant.input", "please fix the api, to be consistent with your practices in terms of
//   precise answer shapes." Since goal/G49.21 its verbs are the spirit.grant, spirit.bundle and spirit.bundle.entry branches' (goal/G49.39).
//
// The rows are nodeStore's (node.db: grants, bundle and branch; a grant's label is his contacts' name for its key).
// A record is { key, label, path }; a path is 'app' or 'app.verb', matched exactly. Every verb answers an object or a refusal { refusal: code }; server.js turns the
// refusal into { ok: false, code, error } with the catalogue's status. The auth branch sits in the flat table as every
// node branch does: the owner calls it on loopback, a peer only through a grant (apiDoor).

const fs = require('fs');
const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const contacts = spirit.requireScript('spirit/contact/engine/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
// What one search answer may hold: the plaintext room, less its own frame.
const SEARCH_ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

const PATH = /^[A-Za-z][A-Za-z0-9_-]*(\.[A-Za-z0-9_.-]+)?$/;
const refuse = function (code) { return { refusal: code }; };
const text = function (v) { return typeof v === 'string' && v !== ''; };

// THE BUNDLES (goal/G41.14; Andy, box): "A bundle is a clearly defined subset of an API, with no ID (user, process or
// agent,....) tied to it", kept in TWO tables, nodeStore's: bundle and entry. "a bundle is a bundle, and in itself does not
// constitute an authorization": the grants app copies a bundle's entries into grants, so nothing here touches one.
// NO NUMBER (goal/G49.39, box v12; Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly
// IDIOTIC"): a bundle is known by its owner and label, an entry by its bundle and one path. The verbs are the owner's until he
// grants them (apiGate), as every auth verb is.
const TABLE_OPS = ['add', 'delete', 'get', 'search'];

function createApiAuth(opts) {
  const o = opts || {};
  const rootDir = o.rootDir;
  // The live tree, to tell a served path: what the node serves, each branch and its verbs (server.js servedTree, goal/G49.45). Grant
  // and branch need it.
  const servedTree = typeof o.tree === 'function' ? o.tree : function () { return Promise.resolve({}); };
  const store = function () { return nodeStore.open(rootDir).auth; };
  // The two bundle tables, nodeStore's.
  function bundles() { return nodeStore.open(rootDir).bundles; }
  function entries() { return nodeStore.open(rootDir).entries; }
  // EVERY CHANGE TOLD, ROW BY ROW (goal/G41.14): fn({ table, row }) for a row added, the row as get shows it, and
  // fn({ table, row, gone: true }) for one deleted, the row its keys; the node publishes them on its stream (server.js). A
  // grant is told the same way, table 'grant', its row { key, path, label }, gone with { key, path }. A refused ask tells
  // nothing.
  const listeners = [];
  function told(change) { listeners.forEach(function (fn) { try { fn(change); } catch (e) { /* one listener's fault */ } }); }
  // One search answer: rows ranked by the probability modules over their words, best first; no words is every row in
  // the table's order. Each item is keyed by keyOf(row), its label the row as get shows it.
  function ranked(rows, words, wordsOf, keyOf) {
    const bucket = createProbabilityBucket(Infinity);
    rows.forEach(function (row, i) {
      const score = words ? probabilityStringObjectMatch(words, wordsOf(row)) : 0;
      if (words && !(score > 0)) return;
      bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (2 + i) : 1 / (2 + i), { key: keyOf(row), label: JSON.stringify(row) });
    });
    const res = bucket.serialize(null, SEARCH_ROOM);
    return { items: res.items, more: !!res.more };
  }
  // A row's key in a search answer and in the client's rows: its keys, a newline between, as a grant's is (key, path).
  function bundleKey(r) { return r.owner + '\n' + r.label; }
  function entryKey(r) { return r.owner + '\n' + r.label + '\n' + r.path; }
  // A bundle's owner: "node", or the path of the app server that made it (goal/G41.25); anything else is read as "node".
  // AN APP IS NAMED BY ITS DOTTED PATH (goal/G49.19), so an owner may hold dots (goal/G49.39: the word-only owner of before
  // read every app as "node", so no app got its own bundle).
  function ownerOf(v) { return typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_-]*(\.[A-Za-z][A-Za-z0-9_-]*)*$/.test(v) ? v : 'node'; }
  function owned(row) { return row ? { owner: ownerOf(row.owner), label: row.label } : row; }

  // THE BRANCH A PATH NAMES (goal/G49.19): the longest branch of the live tree the path starts with, '' for none. An app is
  // named by its folder's path in dots, spirit.app.desk, so its name holds dots of its own: never split at the first dot.
  function branchOf(tree, p) {
    let b = '';
    Object.keys(tree || {}).forEach(function (k) {
      const v = tree[k];
      if (k.length > b.length && (p === k || p.indexOf(k + '.') === 0) && v && typeof v === 'object' && v.ok !== false) b = k;
    });
    return b;
  }
  // A path against the live tree (Andy, box: "MUST be validated against the nodes API tree when a row is added or changed, and
  // refused if the values are not valid"): '' when the tree serves it, else the refusal's code; no-such-branch when no branch
  // of the tree holds it, no-such-verb when its branch is served and the verb is not.
  function pathWhy(tree, p) {
    const b = branchOf(tree, p);
    if (!b) return 'no-such-branch';
    if (p === b || Object.prototype.hasOwnProperty.call(tree[b], p.slice(b.length + 1))) return '';
    // UNDER THE TRUNK A NAME IS A BRANCH'S (wsl's red, goal/G49.39): spirit.zzNoSuchBranch is a branch no one serves, not a verb
    // of spirit missing; below any other branch, a name it does not serve is its verb missing.
    return b === 'spirit' ? 'no-such-branch' : 'no-such-verb';
  }
  // A path the live tree serves: the branch alone (the whole branch granted), or the branch, a dot and a verb it serves.
  function served(tree, p) { return pathWhy(tree, p) === ''; }
  // ONE PATH COVERS ANOTHER (goal/G49.39, box v12): a branch's path covers itself and each of its own verbs' paths, never
  // another branch below it (spirit.app is no cover for spirit.app.desk); which branch a path is of, the live tree says.
  function covers(tree, wide, p) { return p === wide || (p.indexOf(wide + '.') === 0 && branchOf(tree, p) === wide); }
  // The label at grant time: his contacts' name for the key, else none. No key's tail stands in for a name (Andy,
  // 2026-10-24, goal/G40.1: "we don't show the fucking tail anywhere anymore.").
  function labelFor(key) {
    let row = null;
    try { row = contacts.byPublicKey(rootDir, key); } catch (e) { row = null; }
    return row && row.myLabel ? String(row.myLabel) : '';
  }

  // NO BUNDLE SYNC (goal/G43.20; Andy: "just delete that file auth bundles, auth is the ONE api that REALLY can do without."):
  // no app's Bundles.json is read at boot and no record of them is kept. A bundle is a row of node.db, made and changed
  // through auth.bundle.

  // AN ENTRY OF A VERB ITS SERVER NO LONGER SERVES GOES (goal/G47.5; Andy: "the bundles that are registered for desk are out
  // of sync with the desk api"): at start, and once more a minute later, when the app servers are up, every entry whose
  // branch the live tree serves and whose verb that branch does not is deleted, and told as gone. A branch the tree does
  // not serve (its server switched off, or not up yet) keeps its entries: only a server that answers can say a verb went.
  function dropStaleEntries() {
    return Promise.resolve(servedTree()).then(function (tree) {
      entries().all().forEach(function (e) {
        if (pathWhy(tree, e.path) !== 'no-such-verb') return;
        if (entries().del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
      });
    }).catch(function () { /* the next pass tries again */ });
  }
  // EVERY SERVER'S OWN BUNDLE, enableRemote (goal/G47.5; Andy: "the fix is: desk provides a complete fucking bundle", "since
  // desk does NOT own those verbs, the node, maybe appServer.js all \"server bundles that are owned by the <appname>\"",
  // "maybe appServer can add this bundles as \"enableRemote\", belonging to <appServerName>?"; Q4, "yes."; "nope apiAuth
  // still needs to do that automatically."): in the same passes, every branch the live tree serves that serves remote, the
  // auto-verb every appServer has, gets one bundle enableRemote owned by its path, holding one entry, the branch's own path
  // (Andy: "if the bundle contains a branch only that can go into grants as branch, since the auth system recognizes that when
  // only a branch is named, it applies to all it's verbs."): made if missing, any other entry dropped, each change told. Owned
  // by the server, a user sees it read-only (spirit.bundle and spirit.bundle.entry refuse it); granting it is his.
  const OWN_LABEL = 'enableRemote';
  function keepServerBundles() {
    return Promise.resolve(servedTree()).then(function (tree) {
      Object.keys(tree || {}).forEach(function (b) {
        const served_ = tree[b];
        if (!served_ || typeof served_ !== 'object' || served_.ok === false || !Object.prototype.hasOwnProperty.call(served_, 'remote')) return;
        if (ownerOf(b) !== b) return;
        const B = bundles(), E = entries();
        if (!B.get(b, OWN_LABEL)) told({ table: 'bundle', row: B.add(b, OWN_LABEL) });
        E.all().filter(function (e) { return e.owner === b && e.label === OWN_LABEL && e.path !== b; }).forEach(function (e) {
          if (E.del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
        });
        if (!E.get(b, OWN_LABEL, b)) told({ table: 'entry', row: E.add(b, OWN_LABEL, b) });
      });
    }).catch(function () { /* the next pass tries again */ });
  }
  function startPass() { return dropStaleEntries().then(keepServerBundles); }
  if (rootDir) {
    startPass();
    const later = setTimeout(startPass, 60000);
    if (later && typeof later.unref === 'function') later.unref();
  }

  return {
    // goal/G41.14: fn(change) for each bundle and branch row added, set or deleted (told, above).
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },

    // THE GATE'S READ (G1.2): the paths granted to a key. Throws when node.db cannot be read; the gate fails closed.
    pathsOf: function (key) { return store().paths(key); },

    // THE DOOR'S LABEL (G1.13): the peers row's name for a key, forwarded
    // to the server beside it. null when the table knows no such peer.
    labelOf: function (key) { return store().label(key); },

    query: function (a) {
      if (!text(a.key) || !text(a.path)) return refuse('bad-request');
      return { allowed: store().has(a.key, a.path) };
    },

    // THE NEW SEARCH (goal/G29.7; Andy: "we're changing EVERYTHING to the new search one-by-one"): words ranked by
    // the probability modules over the peer's name and the words of the path, never the key, best first; no words is
    // every grant in the table's order. Each grant answers {key: key + newline + path, label: {name, key, path}},
    // bounded in bytes as every answer is.
    search: function (a) {
      // NO WORDS IS EVERY GRANT (spirit/grant/search.json, its text optional in spirit/grant/script.js): an ask without text is
      // the whole table, never refused.
      const words = typeof a.text === 'string' ? a.text.trim() : '';
      const bucket = createProbabilityBucket(Infinity);
      let i = 0;
      for (const r of store().all()) {
        i += 1;
        // THE ROW AS IT IS SERVED (goal/G41.28; Andy, box v15: "search the whole bloody ROW, as it is served"): its name,
        // its key and its path, the path's dots splitting its words as any separator does.
        const served = { name: r.label, key: r.key, path: r.path };
        const score = words ? probabilityStringObjectMatch(words, served) : 0;
        if (words && !(score > 0)) continue;
        bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (1 + i) : 1 / (1 + i),
          { key: r.key + '\n' + r.path, label: JSON.stringify(served) });
      }
      const res = bucket.serialize(null, SEARCH_ROOM);
      return { ok: true, items: res.items, more: !!res.more };
    },

    grant: function (a) {
      if (!text(a.key) || !text(a.path)) return Promise.resolve(refuse('bad-request'));
      if (!PATH.test(a.path)) return Promise.resolve(refuse('not-a-path'));
      // NO PATH IS HARD-CODED UNGRANTABLE (goal/G49.25; Andy: "the only thing i'd hard-code protect from is ownership change, and
      // the node has no verbs for that...", "they go now"): spirit.fs and contact.faceable are granted as any path is.
      const s = store();
      if (s.has(a.key, a.path)) return Promise.resolve(refuse('already-granted'));
      // Andy: "only if the path is known from a previous configuration, where owner has not pruned yet", so that
      // "an owner [can] suspend/repair an appServer and return it with auth configuration intact".
      return Promise.resolve(servedTree()).then(function (tree) {
        if (!served(tree, a.path) && !s.knownPath(a.path)) return refuse('unknown-path');
        const label = s.label(a.key);
        const use = label === null ? labelFor(a.key) : label;
        s.grant(a.key, a.path, use);
        // Told as the table holds it: { key, path, label } (goal/G41.14, the grants on the stream).
        told({ table: 'grant', row: { key: a.key, path: a.path, label: use } });
        return { key: a.key, label: use, path: a.path };
      });
    },

    revoke: function (a) {
      if (!text(a.key) || !text(a.path)) return refuse('bad-request');
      if (!store().revoke(a.key, a.path)) return refuse('not-granted');
      told({ table: 'grant', row: { key: a.key, path: a.path }, gone: true });
      return { revoked: true };
    },
    // A KEY'S RECORDS AND A NEW NAME FOR A KEY, TWO VERBS THAT STOOD HERE, ARE GONE (goal/G49.21, box v24: they "go. die.
    // perish."): nothing called either.

    // THE BUNDLE VERBS (goal/G41.14; Andy, box: "akin to the <tableName> verbs of the agent app: op add, set, delete, get and
    // search. Granted, no review."), one operation per verb; NO NUMBER (goal/G49.39, box v12: "a bundle is known by owner and
    // label (label unique per owner)"). spirit.bundle:
    //   add {label, owner?}     answers { owner, label }; a label never empty, unique per owner
    //   delete {owner, label}   removes the bundle and every entry of it; answers { owner, label }
    //   get {owner, label}      answers { owner, label }
    //   search {text?, owner?}  answers { items, more }, each keyed by owner, a newline and label, its label the bundle as get
    //                           shows it, best first; no words is every bundle, an owner that one's alone
    // THE OWNER (goal/G41.25; Andy, box: "the bundle table gains 1 field: \"owner\", which can contains either \"node\"
    // (default), or the name of an appServer"; "the owner field can never be changed after a bundle is added"): "node" for
    // every bundle a user adds (goal/G41.32), an app server's path for its own (enableRemote, above); read as node wherever it
    // is not valid.
    // NO RENAME (goal/G41.26; Andy, box: "A bundles label is determined when it's added, and cannot be modified."): a bundle's
    // label and owner are the add's.
    bundle: function (a) {
      const op = a && a.op;
      if (TABLE_OPS.indexOf(op) === -1) return refuse('bad-request');
      const B = bundles();
      if (op === 'add') {
        if (!text(a.label)) return refuse('bad-request');
        // A USER MAKES NODE-OWNED BUNDLES ALONE (goal/G41.32, the box: "A user can only create, change and delete node-owned
        // bundles and branches, and sees the others read-only"). A LABEL IS UNIQUE PER OWNER (the box: "Bundle labels should
        // be unique per owner"): only the exact same label is a duplicate.
        if (ownerOf(a.owner) !== 'node') return refuse('not-node-owned');
        if (B.get('node', a.label)) return refuse('label-taken');
        const made = B.add('node', a.label);
        told({ table: 'bundle', row: made });
        return made;
      }
      if (op === 'search') {
        if (a.text !== undefined && typeof a.text !== 'string') return refuse('bad-request');
        const of = typeof a.owner === 'string' && a.owner ? ownerOf(a.owner) : '';
        const rows = B.all().map(owned).filter(function (row) { return !of || row.owner === of; });
        return ranked(rows, String(a.text || '').trim(), function (row) { return { label: row.label }; }, bundleKey);
      }
      if (!text(a.owner) || !text(a.label)) return refuse('bad-request');
      const was = owned(B.get(a.owner, a.label));
      if (!was) return refuse('no-such-bundle');
      if (op === 'get') return was;
      // delete: the bundle and its entries go in one transaction; each is told gone.
      if (was.owner !== 'node') return refuse('not-node-owned');
      const its = entries().all().filter(function (e) { return e.owner === was.owner && e.label === was.label; });
      B.del(was.owner, was.label);
      its.forEach(function (e) { told({ table: 'entry', row: e, gone: true }); });
      told({ table: 'bundle', row: was, gone: true });
      return was;
    },

    // spirit.bundle.entry (goal/G49.39, box v12; Andy: "wsl wins"), what a bundle holds, one path each: a branch's path (all of
    // it) or a branch's and one verb (that verb):
    //   add {owner, label, path}      answers { owner, label, path }; the bundle must be there and node-owned, the path served
    //                                 by the live tree; one a wider entry of the bundle already covers is refused
    //                                 (already-in-bundle), and a wider one takes out the narrower ones it covers, each told gone
    //   delete {owner, label, path}   removes that entry alone; answers { owner, label, path }
    //   get {owner, label, path}      answers { owner, label, path }; not-in-bundle when the bundle does not hold that path
    //   search {text?, owner?, label?, path?}
    //                                 answers { items, more }, narrowed by each filter given that is not empty, a path filter
    //                                 keeping that path and the paths below it
    entry: function (a) {
      const op = a && a.op;
      if (TABLE_OPS.indexOf(op) === -1) return Promise.resolve(refuse('bad-request'));
      const E = entries();
      if (op === 'search') {
        if (a.text !== undefined && typeof a.text !== 'string') return Promise.resolve(refuse('bad-request'));
        const rows = E.all().filter(function (e) {
          return (!a.owner || e.owner === ownerOf(a.owner)) && (!a.label || e.label === a.label) && (!a.path || e.path === a.path || e.path.indexOf(a.path + '.') === 0);
        });
        return Promise.resolve(ranked(rows, String(a.text || '').trim(), function (e) { return { label: e.label, path: e.path.split('.').join(' ') }; }, entryKey));
      }
      if (!text(a.owner) || !text(a.label) || !text(a.path)) return Promise.resolve(refuse('bad-request'));
      const holder = owned(bundles().get(a.owner, a.label));
      if (!holder) return Promise.resolve(refuse('no-such-bundle'));
      if (op === 'get' || op === 'delete') {
        const was = E.get(holder.owner, holder.label, a.path);
        if (!was) return Promise.resolve(refuse('not-in-bundle'));
        if (op === 'get') return Promise.resolve(was);
        if (holder.owner !== 'node') return Promise.resolve(refuse('not-node-owned'));
        E.del(was.owner, was.label, was.path);
        told({ table: 'entry', row: was, gone: true });
        return Promise.resolve(was);
      }
      // add
      if (holder.owner !== 'node') return Promise.resolve(refuse('not-node-owned'));
      if (!PATH.test(a.path)) return Promise.resolve(refuse('not-a-path'));
      return Promise.resolve(servedTree()).then(function (tree) {
        const why = pathWhy(tree, a.path);
        if (why) return refuse(why);
        const its = E.all().filter(function (e) { return e.owner === holder.owner && e.label === holder.label; });
        if (its.some(function (e) { return covers(tree, e.path, a.path); })) return refuse('already-in-bundle');
        its.filter(function (e) { return covers(tree, a.path, e.path); }).forEach(function (e) {
          if (E.del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
        });
        const made = E.add(holder.owner, holder.label, a.path);
        told({ table: 'entry', row: made });
        return made;
      });
    },
  };
}

module.exports = { createApiAuth: createApiAuth, PATH: PATH };
