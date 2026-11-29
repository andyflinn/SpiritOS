'use strict';
// spirit/run/spirit/peer/client/script.js
// WHAT A CLIENT KNOWS OF THE peer FAMILY, IN ITS OWN FOLDER (goal/G41.28). Andy: "WSL, make sure you assert that every
// family in the api tree HAS a clientCacheManager"; its api.js requires it, and no other file does.
//
// IT KEEPS NO ROWS, AND NAMES NO BRANCH: peer.post carries a packet and peer.acquire files a key, whose row the contact family's manager keeps (spirit.required.spirit.data.contact.data).
// What it does keep is each open post's hash, by peer, until its end (goal/G49.28, below).
// A verb of this family that comes to answer rows a client reads again names its branch here, and its readers ask
// spirit.required.spirit.data.peer.data for them, as every family's readers do.
(function family(given, out) {
  // WHAT IT PUTS OUT, ITS READS (goal/G49.23, box v22 Part 1: "they stand at <branch path>.client, where the loader puts the
  // branch's client/script.js by its path"; an old-shape data.js at <its folder>.data): the object is put out as the file runs, so
  // the loader places it, and filled with what the store made once it has come back.
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  // ── ALL THE TRACKING OF A PEER POST (goal/G49.28, the box: "spirit.peer.client holds all the tracking: a caller keeps the hash it
  // got and the client follows that hash's rows to its end") ──
  //   post(args, poster)   asks the node's spirit.peer.post through poster(args), and answers what the node answered: 202 { hash },
  //                        or its refusal. ONE OPEN POST PER PEER (Andy: "the client refuses to even send a second peerPost to it's
  //                        own node"): while a post to args.to is open, a second is refused here, 409 { code: 'post-open', hash },
  //                        naming the post still open, and the node is never asked. Per peer, so a post to each of many goes.
  //   status(ev)           a spirit.peer event: the hash's status; an end (delivered, failed, expired) closes its post
  //   close(hash)          the caller is done with that post (its answer came, or it was refused): it is no longer open, whatever
  //                        the stream still says of it
  //   watch(to, fn)        fn('open') as a post to that peer opens, fn('closed') as it ends; answers its release
  //   whenFree(to)         a promise kept once no post to that peer is open
  // spirit.peerPost follows its own hash to its end (spirit/script.js) and hands this each status it hears.
  // THE CLIENT'S OWN CLOCK (the box: "the client also ends a hash by its own clock after the same 10 minutes, so a missed end
  // never makes it refuse that peer for good"): an open post older than that is no longer open.
  // On a page it also hears the stream itself (spirit.eventStream's onPeerStatus), so a post begun by any caller closes.
  // ONCE: on a page this file runs again once the store has loaded, and the tracking it put out stays the one (a post begun on
  // the first run is ended on it).
  if (typeof OUT.post !== 'function') {
  var LIFE_MAX_MS = 10 * 60 * 1000;
  var openTo = Object.create(null);    // peer key -> { hash, at }
  var endedEarly = Object.create(null); // hash -> true, an end heard before its 202 was read
  var endedOrder = [];
  var hearing = false;
  function hear() {
    if (hearing) return;
    hearing = true;
    var sp = typeof window !== 'undefined' && window && window.spirit ? window.spirit : null;
    if (sp && sp.eventStream && typeof sp.eventStream.subscribe === 'function') sp.eventStream.subscribe({ onPeerStatus: status });
  }
  function isEnd(ev) { return !!ev && (ev.status === 'delivered' || ev.status === 'failed' || ev.status === 'expired'); }
  var watchers = Object.create(null); // peer key -> [fn]
  function tellTo(to, state) { (watchers[to] || []).slice().forEach(function (fn) { try { fn(state); } catch (e) { /* one watcher's fault */ } }); }
  function close(hash) {
    var open = false;
    Object.keys(openTo).forEach(function (to) { if (openTo[to].hash === hash) { delete openTo[to]; open = true; tellTo(to, 'closed'); } });
    return open;
  }
  function status(ev) {
    if (!ev || !ev.hash || !isEnd(ev)) return;
    if (close(ev.hash)) return;
    // An end before its 202 was read: kept a little, so the post it ends is not held open.
    endedEarly[ev.hash] = true;
    endedOrder.push(ev.hash);
    while (endedOrder.length > 64) delete endedEarly[endedOrder.shift()];
  }
  function post(args, poster) {
    var to = String((args && args.to) || '');
    var o = openTo[to];
    if (o && Date.now() - o.at < LIFE_MAX_MS) {
      return Promise.resolve({ status: 409, body: { ok: false, code: 'post-open', error: 'a post to that peer is still open: ' + (o.hash || 'being made'), hash: o.hash } });
    }
    if (o) close(o.hash);
    openTo[to] = { hash: '', at: Date.now() };
    hear();
    return Promise.resolve().then(function () { return poster(args); }).then(function (r) {
      var b = r && r.body;
      if (r && r.status === 202 && b && b.hash) {
        if (endedEarly[b.hash]) { delete openTo[to]; tellTo(to, 'closed'); return r; }
        openTo[to] = { hash: b.hash, at: Date.now() };
        tellTo(to, 'open');
      } else if (openTo[to] && !openTo[to].hash) { delete openTo[to]; tellTo(to, 'closed'); }
      return r;
    }, function (e) {
      if (openTo[to] && !openTo[to].hash) { delete openTo[to]; tellTo(to, 'closed'); }
      throw e;
    });
  }
  OUT.post = post;
  OUT.status = status;
  OUT.close = function (hash) { if (hash) close(String(hash)); };
  OUT.watch = function (to, fn) {
    var k = String(to || '');
    (watchers[k] = watchers[k] || []).push(fn);
    return function () { watchers[k] = (watchers[k] || []).filter(function (x) { return x !== fn; }); if (!watchers[k].length) delete watchers[k]; };
  };
  OUT.whenFree = function (to) {
    var k = String(to || '');
    var o = openTo[k];
    if (!o || Date.now() - o.at >= LIFE_MAX_MS) return Promise.resolve();
    // KEPT BY THE CLIENT'S OWN CLOCK TOO (wsl's find): an open post whose end is never heard is no longer open at its 10 minutes, so
    // a wait for it ends then, and the post is let go, told closed to whoever watches.
    return new Promise(function (resolve) {
      var timer = null;
      var off = OUT.watch(k, function (s) { if (s === 'closed') { off(); if (timer) clearTimeout(timer); resolve(); } });
      timer = setTimeout(function () {
        if (openTo[k] === o) { delete openTo[k]; tellTo(k, 'closed'); }
        else { off(); resolve(); }
      }, Math.max(0, LIFE_MAX_MS - (Date.now() - o.at)));
      if (timer && typeof timer.unref === 'function') timer.unref();
    });
  };
  OUT.LIFE_MAX_MS = LIFE_MAX_MS;
  }

  // Its reads stand at spirit.required.spirit.data.peer.data as every family's do, and it has none yet.
  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): this file runs
  // again with it once it has loaded.
  // THE DATA SET IT FILES INTO, REQUIRED BY ITSELF (goal/G47.1, box v182: "It is loaded by that path with spirit.requireScript,
  // data.js exactly as api.js"): on a page that has not loaded spirit/client/script.js yet, this file loads it and runs again.
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) family(got, OUT); }); return; }
  D.handOut(OUT, D.makeFamily('spirit.peer'));
}());
