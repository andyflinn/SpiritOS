'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  if (typeof OUT.post !== 'function') {
  var LIFE_MAX_MS = 10 * 60 * 1000;
  var openTo = Object.create(null);
  var endedEarly = Object.create(null);
  var endedOrder = [];
  var hearing = false;
  function hear() {
    if (hearing) return;
    hearing = true;
    var sp = typeof window !== 'undefined' && window && window.spirit ? window.spirit : null;
    if (sp && sp.eventStream && typeof sp.eventStream.subscribe === 'function') sp.eventStream.subscribe({ onPeerStatus: status });
  }
  function isEnd(ev) { return !!ev && (ev.status === 'delivered' || ev.status === 'failed' || ev.status === 'expired'); }
  var watchers = Object.create(null);
  function tellTo(to, state) { (watchers[to] || []).slice().forEach(function (fn) { try { fn(state); } catch (e) {  } }); }
  function close(hash) {
    var open = false;
    Object.keys(openTo).forEach(function (to) { if (openTo[to].hash === hash) { delete openTo[to]; open = true; tellTo(to, 'closed'); } });
    return open;
  }
  function status(ev) {
    if (!ev || !ev.hash || !isEnd(ev)) return;
    if (close(ev.hash)) return;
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

  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.peer');
}());
