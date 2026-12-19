'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var LINES = 'lines';
  var CHATS = 'chats';
  function keyOf(peer, sent, seq) { return String(peer) + '\n' + Number(sent) + ':' + Number(seq); }
  function lineOf(peer, l) {
    return { peer: String(peer), sent: Number(l.sent), seq: Number(l.seq), created: Number(l.created || 0), text: String(l.text || ''),
      received: Number(l.received || 0), re: l.re || { writer: '', seq: 0 }, refused: String(l.refused || '') };
  }
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.app.chat', function (HOME) {
    function put(V, peer, l) {
      if (!peer || !l || l.seq === undefined || l.sent === undefined) return;
      V.set(LINES + '/' + keyOf(peer, l.sent, l.seq), lineOf(peer, l));
    }
    var heard = [];
    D.addTranslator({
      onJob: function (job) {
        var l = job && job.module === 'spirit.app.chat' && job.app && job.app.line;
        if (!l || !l.peer) return;
        var V = HOME;
        var fresh = !V.get(LINES + '/' + keyOf(l.peer, l.sent, l.seq));
        put(V, l.peer, l);
        var kept = lineOf(l.peer, l);
        heard.slice().forEach(function (fn) { try { fn(kept.peer, kept, fresh); } catch (e) {  } });
      },
    });
    var chatReads = {
      keep: function (peer, lines) { (lines || []).forEach(function (l) { put(HOME, peer, l); }); },
      keepChats: function (answer) {
        ((answer && answer.items) || []).forEach(function (it) {
          var row = null;
          try { row = JSON.parse(it.label || '{}'); } catch (e) { row = null; }
          if (it && it.key && row && typeof row === 'object') HOME.set(CHATS + '/' + it.key, row);
        });
      },
      chat: function (peer) { return peer ? HOME.get(CHATS + '/' + peer) || null : null; },
      line: function (peer, sent, seq) { return HOME.get(LINES + '/' + keyOf(peer, sent, seq)) || null; },
      lines: function (peer) {
        var all = HOME.branch(LINES);
        var pre = String(peer) + '\n';
        return Object.keys(all).filter(function (k) { return k.indexOf(pre) === 0; }).map(function (k) { return all[k]; })
          .sort(function (a, b) { return a.created < b.created ? -1 : a.created > b.created ? 1 : a.seq - b.seq; });
      },
      watch: function (fn) { return HOME.watch(LINES, function (whole, v) { if (v && typeof fn === 'function') fn(v.peer, v); }); },
      forgot: function (fn) { return HOME.watch(LINES, function (whole, v) { if (v === undefined && String(whole) === String(HOME.path(LINES)) && typeof fn === 'function') fn(); }); },
      published: function (fn) {
        if (typeof fn !== 'function') return function () {};
        heard.push(fn);
        return function () { heard = heard.filter(function (x) { return x !== fn; }); };
      },
      get branch() { return HOME.path(LINES); },
      keyOf: keyOf,
    };
    return chatReads;
  });
}());
