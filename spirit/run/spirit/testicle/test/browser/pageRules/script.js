'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const REPO = path.join(RUN, '..', '..');
let test = null;

function appliesTo(scriptPath) {
  return !!scriptPath;
}
let full = '';
let rel = '';
let ADDRESS = '';
function useScript(a) {
  full = '';
  for (const p of [path.resolve(a), path.join(RUN, a), path.join(REPO, a)]) { if (a && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; } }
  rel = full ? path.relative(RUN, full).split(path.sep).join('/') : a;
  ADDRESS = '/spirit/app/testicle/pages/mount.html?module=' + rel.replace(/\.js$/, '');
}
function pageScript(file) {
  const f = String(file || '');
  return EXEMPT.indexOf(f) === -1 && /^spirit\/.+\.js$/.test(f) && !underTest(f) && SERVABLE.fileServable(f);
}
const SERVABLE = SPIRIT.requireScript('spirit/fs/fileSystem/script.js');
const WAIT = 20000;
const SERVERS = { servers: ['spirit.app.agent'] };
const OWN_PROOF = {
  'spirit/element/joinList/script.js': { test: 'spirit/element/joinList/test/script.js', check: 'a new join on the spirit job, taken into the client of the job branch, redraws the steps' },
  'spirit/app/join/element/script.js': { test: 'spirit/element/joinList/test/script.js', check: 'a new join on the spirit job, taken into the client of the job branch, redraws the steps' },
};
const MOST_BYTES = (function () {
  const out = [];
  (function walk(d) {
    let es = []; try { es = fs.readdirSync(path.join(RUN, d), { withFileTypes: true }); } catch (e) { es = []; }
    es.forEach(function (e) {
      const rel = d + '/' + e.name;
      if (e.isDirectory() && e.name !== 'test') walk(rel);
      else if (e.name === 'script.js') { let T = null; try { T = SPIRIT.requireScript(rel); } catch (x) { T = null; } if (T && typeof T.MAX_BYTES === 'number') out.push(T.MAX_BYTES); }
    });
  })('spirit/type');
  return out.length ? Math.max.apply(null, out) : 0;
})();
const LOADER_REL = path.relative(RUN, require.resolve('../../../../script.js')).split(path.sep).join('/');
const WATCH = String.raw`(function () {
  // The watch keeps to the page's document, under the rules' own path (goal/G49.42): nothing of it on the window, nothing in
  // the spirit object, where a plain object would stand in the loader's way.
  var PR = document["spirit/testicle/test/browser/pageRules"] = {};
  var W = PR.watch = { net: [], subs: [], writes: [], moved: [], out: 0, searches: [], branches: [], required: [], selfCalls: [] };
  W.listeners = []; W.intervals = [];
  [window, document].forEach(function (t) {
    var add = t.addEventListener, remove = t.removeEventListener;
    t.addEventListener = function (type, fn, opt) { W.listeners.push({ t: t, type: type, fn: fn, capture: !!(opt === true || (opt && opt.capture)), live: true }); return add.apply(this, arguments); };
    t.removeEventListener = function (type, fn, opt) { var c = !!(opt === true || (opt && opt.capture)); W.listeners.forEach(function (x) { if (x.t === t && x.type === type && x.fn === fn && x.capture === c) x.live = false; }); return remove.apply(this, arguments); };
  });
  var setI = window.setInterval, clearI = window.clearInterval;
  window.setInterval = function () { var id = setI.apply(window, arguments); W.intervals.push({ id: id, live: true }); return id; };
  window.clearInterval = function (id) { W.intervals.forEach(function (x) { if (x.id === id) x.live = false; }); return clearI.apply(window, arguments); };
  // What lives now: listeners, intervals, and the elements on the page.
  W.held = function () { return { listeners: W.listeners.filter(function (x) { return x.live; }).length, intervals: W.intervals.filter(function (x) { return x.live; }).length, nodes: document.querySelectorAll('*').length }; };
  // goal/G49.23: the loader's own file as this process resolved it (spirit/script.js since it moved into the spirit folder).
  var SPIRIT = new RegExp('(\\/' + ${JSON.stringify(LOADER_REL)}.replace(/[.\/]/g, '\\$&') + '|spirit-interface\\/|spirit\\/client\\/|spirit\\/client\\/script\\.js|shell\\/boot\\.js)$');
  function frames() { return String(new Error().stack || '').split('\n').slice(1).map(function (l) { return l.trim(); }).filter(function (l) { return l.indexOf('spiritWatch.js') === -1 && /^at /.test(l); }); }
  function file(f) { var m = /\(?([^()\s]+?):\d+:\d+\)?$/.exec(f); return m ? m[1].replace(/^https?:\/\/[^/]+/, '') : ''; }
  function spirits(f) { return SPIRIT.test(file(f)); }
  function caller() { var f = frames()[0] || ''; return { file: file(f), spirit: spirits(f) }; }
  function moduleMade() { return frames().some(function (f) { var x = file(f); return !!x && !SPIRIT.test(x); }); }
  var REL = String(new URLSearchParams(location.search).get('module') || '') + '.js';
  function itself() { return frames().some(function (f) { return file(f).replace(/^\//, '') === REL; }); }
  var READ_OPS = ['search', 'get', 'list', 'status', 'card', 'read', 'tree', 'history'];
  var READ_VERB = /\.(search|get|list|status|card|read|tree|history|load|loadFile|ls|stat)$/;
  function isWrite(body) {
    var b = null; try { b = JSON.parse(String(body || '')); } catch (e) { return null; }
    // Spirit's own asks are no write: the stream (spirit.subscribe, event.subscribe before goal/G49.23) and the node's lists, spirit.branch
    // and spirit.verb (api before goal/G49.45).
    if (!b || typeof b.call !== 'string' || b.call === 'spirit.subscribe' || b.call === 'spirit.branch' || b.call === 'spirit.verb') return null;
    var op = b.args && b.args.op;
    if (op ? READ_OPS.indexOf(String(op)) !== -1 : READ_VERB.test(b.call)) return null;
    // DEBUG asked without on reads the switch; only DEBUG with on writes it (goal/G49.41, cw's trace of serverDEBUG's ask).
    if (/\.DEBUG$/.test(b.call) && !(b.args && Object.prototype.hasOwnProperty.call(b.args, 'on'))) return null;
    return b.call + (op ? ' ' + op : '');
  }
  // A PRESS WATCHED: from the press until the node has answered every write it sent; judged only when it sent one.
  var watching = null; var buf = []; var w0 = 0;
  function allowed(r) {
    var t = r.target && r.target.nodeType === 1 ? r.target : r.target && r.target.parentElement;
    if (!t) return true;
    if (r.type === 'attributes' && t.tagName === 'BUTTON' && /^(disabled|aria-busy|class)$/.test(r.attributeName)) return true;
    // A CHILD ADDED OR TAKEN IS JUDGED BY ITSELF, not by the node it went into: a busy mark put into a button is a busy mark
    // (busyButton.js inserts its .shell-busy span into the button it marks, and takes it out after).
    var moved = Array.prototype.slice.call(r.addedNodes || []).concat(Array.prototype.slice.call(r.removedNodes || []));
    var nodes = r.type === 'childList' && moved.length ? moved : [t];
    if (nodes.every(function (n) { return n.nodeType === 1 ? (n.classList.contains('shell-busy') || !!n.closest('.shell-busy')) : !!(t.closest && t.closest('.shell-busy')); })) return true;
    return !!(t.closest && t.closest('.job-manifest-note, .job-start-error, .job-refusal, .fine-print'));
  }
  function stop() { if (!watching) return; buf = buf.concat(watching.takeRecords()); watching.disconnect(); watching = null; }
  function opened() { W.out += 1; }
  function closed() { W.out = Math.max(0, W.out - 1); if (!W.out && W.writes.length > w0) stop(); }
  // THE STREAM ANSWERED (rule/19, the box: "after a press, until the stream answers"): a stream event that comes while a write
  // is out ends the watch, even before the write's own reply; what the element draws from it is its stream's, not its own.
  // So does a search answer seated into the store (spirit.client), "merged into the tree like any event" (spirit/client/script.js seatRows): what it
  // brings is the node's word, drawn from the store.
  function streamed() { if (watching && W.writes.length > w0) stop(); }
  var STREAMED = ['onSnapshot', 'onUpdate', 'onDelete', 'onPacket', 'onRelayEvent', 'onContactRename'];
  W.press = function (i) {
    var box = document.getElementById("mount-box").report && document.getElementById("mount-box").report.box;
    var b = box && Array.prototype.slice.call(box.querySelectorAll('button')).filter(function (x) { return x.isConnected && !x.disabled && x.getClientRects().length; })[i];
    if (!b) return false;
    // AN OPEN DROPDOWN SHUT FIRST, BEFORE THE WATCH (wsl, on the model row's red: "It presses the icon dropdown first, which
    // opens and stays open. Then it presses Add; that click closes the dropdown, and the close is counted as drawing while the
    // add is out"): a press on the page outside every element shuts it, as a press elsewhere does (spirit/element/search/script.js).
    try { document.body.click(); } catch (e) { /* nothing open */ }
    stop(); buf = []; w0 = W.writes.length;
    watching = new MutationObserver(function (list) { buf = buf.concat(list); });
    watching.observe(box, { subtree: true, childList: true, attributes: true, characterData: true });
    try { b.click(); } catch (e) { /* its own fault, judged above */ }
    return true;
  };
  W.settle = function () {
    stop();
    if (W.writes.length > w0) buf.forEach(function (r) { if (!allowed(r)) W.moved.push(true); });
    buf = [];
    return W.out;
  };
  var realFetch = window.fetch;
  window.fetch = function (url, o) {
    W.net.push(Object.assign({ kind: 'fetch', url: String(url) }, caller()));
    // A write is the module's: made with its code on the way, spirit carrying it.
    // EVERY BRANCH IT CALLS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING INTERFACES IT FUCKING NEEDS"): the
    // branch of each call its code made, read or write, spirit's own asks (the stream, the node's lists spirit.branch and spirit.verb;
    // goal/G49.45) left out.
    if (moduleMade()) { try { var cb = JSON.parse(String((o && o.body) || '')); var fam = cb && typeof cb.call === 'string' && cb.call !== 'spirit.branch' && cb.call !== 'spirit.verb' && cb.call !== 'spirit.subscribe' ? cb.call : ''; if (fam && W.branches.indexOf(fam) === -1) W.branches.push(fam); if (fam && itself()) W.selfCalls.push({ name: fam, req: W.required.slice() }); } catch (e) { /* no call */ } }
    var w = moduleMade() ? isWrite(o && o.body) : null;
    if (!w) return realFetch.apply(this, arguments);
    W.writes.push(w); opened();
    return realFetch.apply(this, arguments).then(function (r) { Promise.resolve().then(closed); return r; }, function (e) { Promise.resolve().then(closed); throw e; });
  };
  var xo = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, url) { W.net.push(Object.assign({ kind: 'XMLHttpRequest', url: String(url) }, caller())); return xo.apply(this, arguments); };
  ['WebSocket', 'EventSource'].forEach(function (k) { var C = window[k]; if (!C) return; window[k] = function (url) { W.net.push(Object.assign({ kind: k, url: String(url) }, caller())); return new (Function.prototype.bind.apply(C, [null].concat(Array.prototype.slice.call(arguments))))(); }; window[k].prototype = C.prototype; });
  if (navigator.sendBeacon) { var sb = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (url) { W.net.push(Object.assign({ kind: 'sendBeacon', url: String(url) }, caller())); return sb.apply(null, arguments); }; }
  function kept(kind, fn) {
    return function () {
      var watching = kind === 'data.watch' || kind === 'data.watchPath';
      var s = { kind: kind, mine: moduleMade(), self: watching && itself(), req: W.required.slice(), live: true, path: watching ? String(arguments[0] || '') : '' }; W.subs.push(s);
      // A WATCH ANSWERED IS THE NODE'S WORD (rule/19: "what it draws from the stream is its stream's, not its own"): the store's change reaches
      // a watcher while a write is out, and what the watcher then draws ends the watch, as a stream event does.
      var args = Array.prototype.map.call(arguments, function (a) { return kind === 'data.watch' && typeof a === 'function' ? function () { streamed(); return a.apply(this, arguments); } : a; });
      var off = fn.apply(this, args);
      return function () { s.live = false; return typeof off === 'function' ? off.apply(this, arguments) : undefined; };
    };
  }
  // EVERY SEARCH THE PAGE MAKES, as it is made (goal/G41.28): its branch of the store, and whether it ranks rows of its own.
  function searches(els) {
    if (!els || typeof els !== 'object' || els.__searched) return;
    try { Object.defineProperty(els, '__searched', { value: true }); } catch (e) { return; }
    // The search element stands at its path, spirit.element.search since goal/G49.23 (no spirit.required), searches handed
    // spirit.element: every step of the path is followed as it is made, and the element wrapped when it is placed or read.
    function along(o, keys, done) {
      if (!o || typeof o !== 'object') return;
      var k = keys[0];
      var last = keys.length === 1;
      var at = o[k];
      function took(v) { if (last) done(v); else along(v, keys.slice(1), done); }
      try { Object.defineProperty(o, k, { configurable: true, enumerable: true, get: function () { if (last) done(at); return at; }, set: function (v) { at = v; took(v); } }); } catch (e) { /* kept as it is */ }
      if (at) took(at);
    }
    function wrap(v) { if (v && typeof v.create === 'function' && !v.create.__kept) { var c = v.create; v.create = function (host, o) { var x = o || {}; var hd = x.data && typeof x.data === 'object' && typeof x.data.rows === 'function' ? x.data : null; (document["spirit/testicle/test/browser/pageRules"].searchHandles = document["spirit/testicle/test/browser/pageRules"].searchHandles || [])[W.searches.length] = hd; W.searches.push({ data: typeof x.data === 'string' ? x.data : hd ? String(hd.path || '') : '', rows: typeof x.rows === 'function', verb: String(x.verb || ''), face: String(x.face || 'pane'), mount: !!host && (host === (document.getElementById("mount-box").report && document.getElementById("mount-box").report.box) || (typeof host.hasAttribute === 'function' && host.hasAttribute('data-spirit-cycle'))) }); (document["spirit/testicle/test/browser/pageRules"].searchHosts = document["spirit/testicle/test/browser/pageRules"].searchHosts || []).push(host); return c.apply(this, arguments); }; v.create.__kept = true; } }
  // WHAT IT WATCHES, IT DRAWS FROM: a marked row written into each path of the store (spirit.client) the module watches, and whether its
  // box changed for it within a second. A watch path is the branch path, then its table, then the row (goal/G49.39: no node in it):
  // '<branch path>/<table>' a table, '<branch path>/<table>/<row>' a row.
  W.probe = function () {
    var D = window.spirit && window.spirit.client;
    var box = document.getElementById("mount-box").report && document.getElementById("mount-box").report.box;
    var paths = []; W.subs.forEach(function (x) { if (x.mine && x.live && x.kind === 'data.watch' && x.path && paths.indexOf(x.path) === -1) paths.push(x.path); });
    if (!D || !box || typeof D.setPath !== 'function') return Promise.resolve([]);
    // A box that shows nothing (a selector hidden until its branch is chosen) has nothing to redraw: not judged.
    var shown = Array.prototype.some.call(box.querySelectorAll('*'), function (el) { return el.getClientRects().length > 0; });
    if (!shown) return Promise.resolve(paths.slice(0, 6).map(function (p) { return { path: p, hidden: true }; }));
    return paths.slice(0, 6).reduce(function (chain, p, i) {
      return chain.then(function (out) {
        // A STORE PATH IS <branch path>/<table>/<row> (goal/G49.39: no node in it): the path watched is the path written.
        var real = String(p);
        var parts = real.split('/');
        // A row's path names its row; a branch's gets a marked row of its own; a branch's whole watch, a branch of its own.
        var whole = parts.length >= 3 && parts[2] !== '';
        var at = whole ? real : parts.length >= 2 && parts[1] !== '' ? parts.slice(0, 2).join('/') + '/zz-probe-' + i : parts[0] + '/zz-probe/zz-probe-' + i;
        var before = whole && typeof D.getPath === 'function' ? D.getPath(at) : undefined;
        var mark = 'zzprobe' + i;
        var changed = 0;
        // ENDED BY ITS REDRAW (box v144: no fixed sleeps): the wait ends at the first change of its box; one that never
        // redraws by the second drawn frame is red (goal/G49.70: no wait on a clock).
        var redrawn = null;
        var mo = new MutationObserver(function (l) { changed += l.length; if (redrawn) redrawn(); });
        mo.observe(box, { subtree: true, childList: true, attributes: true, characterData: true });
        // A row that is there keeps its shape, each of its text fields marked and each true or false field flipped, so a
        // reader that checks its fields still takes it; a new row is the marked fields alone. Flipped (goal/G47.1; wsl, of
        // testicle's settings panel: "the preferences row holds only interactive, true or false, so it writes the same row
        // back and nothing can redraw").
        var probe = { key: whole ? undefined : 'zz-probe-' + i, label: mark, name: mark, title: mark, text: mark, id: whole ? undefined : 'zz-probe-' + i };
        if (whole && before && typeof before === 'object') {
          probe = Object.assign({}, before);
          Object.keys(probe).forEach(function (k) { if (typeof probe[k] === 'string') probe[k] = mark; else if (typeof probe[k] === 'boolean') probe[k] = !probe[k]; });
        }
        try { D.setPath(at, probe); } catch (e) { /* the branch refused it */ }
        // A TABLE'S NEW ROW, NOT DRAWN, IS TRIED AGAIN AS A COPY OF ONE THE TABLE HOLDS (goal/G49.41, cw: "on a table watch it writes a
        // bare row, and the email form shows relay rows only, so it rightly redraws nothing", "a copy of the table's first held row under
        // the new key, its text fields marked, info redrew at once"): its text fields marked, its true or false fields as they are, so a
        // list that shows only some rows still takes it. A table holding none has no row of the shape its element shows: not judged,
        // as a box that shows nothing is not.
        var table = !whole && parts.length >= 2 && parts[1] !== '' ? parts.slice(0, 2).join('/') : '';
        function waited() { return new Promise(function (r) { redrawn = r; requestAnimationFrame(function () { requestAnimationFrame(r); }); }); }
        return waited().then(function () {
          try { if (whole && before !== undefined) D.setPath(at, before); else D.delPath(at); } catch (e) { /* left */ }
          if (changed > 0 || !table || typeof D.rowsOf !== 'function') return { redrew: changed > 0 };
          var held = (D.rowsOf(table) || []).filter(function (r) { return r && typeof r === 'object' && !/^zz-probe-/.test(String(r.key)); })[0];
          if (!held) return { hidden: true };
          var copy = Object.assign({}, held);
          Object.keys(copy).forEach(function (k) { if (typeof copy[k] === 'string') copy[k] = mark; });
          copy.key = 'zz-probe-copy-' + i;
          copy.id = 'zz-probe-copy-' + i;
          var copyAt = table + '/' + copy.key;
          changed = 0;
          try { D.setPath(copyAt, copy); } catch (e) { /* the branch refused it */ }
          return waited().then(function () { try { D.delPath(copyAt); } catch (e) { /* left */ } return { redrew: changed > 0 }; });
        }).then(function (r) {
          mo.disconnect();
          out.push(r.hidden ? { path: p, hidden: true } : { path: p, redrew: r.redrew });
          return out;
        });
      });
    }, Promise.resolve([]));
  };
  // What each search draws that its branch of the store does not hold: the keys of its rows on screen, against the branch.
  W.drawnOutside = function () {
    var D = window.spirit && window.spirit.client;
    return W.searches.map(function (x, i) {
      var host = (document["spirit/testicle/test/browser/pageRules"].searchHosts || [])[i];
      // goal/G49.23: a search is handed a handle on its branch (<client>.handle(branch)): its rows are the handle's own.
      var hd = (document["spirit/testicle/test/browser/pageRules"].searchHandles || [])[i];
      if (!host || !host.isConnected || !x.data || (!hd && (!D || typeof D.rowsOf !== 'function'))) return { verb: x.verb, data: x.data, drawn: 0, outside: [] };
      var held = {}; ((hd ? hd.rows() : D.rowsOf(x.data)) || []).forEach(function (r) { held[String(r.key)] = true; });
      // A search mounted inside another's host (branch's branch filter in its 🪣 row) draws its own rows: they are judged
      // against its own branch, not this one's.
      var inner = (document["spirit/testicle/test/browser/pageRules"].searchHosts || []).filter(function (h, j) { return j !== i && h && h !== host && host.contains(h); });
      // DRAWN MEANS SHOWN: a list hides a row its branch no longer holds where it stands (spirit/element/search/script.js), so a
      // row hidden is no row drawn.
      var keys = Array.prototype.filter.call(host.querySelectorAll('[data-key]'), function (el) { return !inner.some(function (h) { return h.contains(el); }) && el.getClientRects().length > 0; }).map(function (el) { return String(el.getAttribute('data-key')); });
      return { verb: x.verb, data: x.data, drawn: keys.length, outside: keys.filter(function (k) { return !held[k]; }).slice(0, 5) };
    });
  };
    along(els, ['search'], wrap);
  }
  function hook(o) {
    if (!o || typeof o !== 'object' || o.__watched) return;
    Object.defineProperty(o, '__watched', { value: true });
    var rq = o.requireScript;
    var keepReq = function (f) { if (typeof f !== 'function' || f.__kept) return f; var g = function (want) { if (itself()) W.required.push(String(want)); return f.apply(this, arguments); }; g.__kept = true; return g; };
    Object.defineProperty(o, 'requireScript', { configurable: true, enumerable: true, get: function () { return rq; }, set: function (v) { rq = keepReq(v); } });
    rq = keepReq(rq);
    var els = o.element;
    Object.defineProperty(o, 'element', { configurable: true, enumerable: true, get: function () { return els; }, set: function (v) { els = v; searches(v); } });
    searches(els);
    // THE DATA SET STANDS AT ITS PATH (goal/G49.4, step 1; Andy: "spirit.requireScript() places the loaded script at the exact
    // same location/path in the spirit object"), since goal/G49.23 on the spirit object itself, spirit.client (no
    // spirit.required): its watches are kept there, the stream's on spirit; a watch on it is kept as a data watch.
    // A level not made yet is waited for, as spirit.js places it as it goes.
    function at(obj, keys, then) {
      if (!obj || typeof obj !== 'object') return;
      if (!keys.length) return then(obj);
      var key = keys[0], cur = obj[key];
      if (cur && typeof cur === 'object') return at(cur, keys.slice(1), then);
      Object.defineProperty(obj, key, { configurable: true, enumerable: true, get: function () { return cur; }, set: function (v) { cur = v; Object.defineProperty(obj, key, { configurable: true, enumerable: true, writable: true, value: v }); at(v, keys.slice(1), then); } });
    }
    // The store's watch is watchPath (spirit/client/script.js, goal/G49.39).
    [[['event', 'subscribe'], []], [['client', 'watchPath'], []]].forEach(function (kk) {
      var k = kk[0];
      var kind = k[0] === 'client' ? 'data' : k[0];
      at(o, kk[1], function (place) {
      var cur = place[k[0]];
      function wrap(v) {
          if (kind === 'data' && v && typeof v.seatRows === 'function' && !v.seatRows.__kept) {
            var seat = v.seatRows;
            v.seatRows = function () { streamed(); return seat.apply(this, arguments); };
            v.seatRows.__kept = true;
          }
          if (v && typeof v[k[1]] === 'function' && !v[k[1]].__kept) {
            var f = kept(kind + '.' + k[1], v[k[1]]);
            // Each stream handler told first that the stream spoke (streamed, above).
            if (k[0] === 'event') f = (function (inner) { return function (h) { var hh = {}; Object.keys(h || {}).forEach(function (n) { hh[n] = typeof h[n] === 'function' && STREAMED.indexOf(n) !== -1 ? function () { streamed(); return h[n].apply(this, arguments); } : h[n]; }); return inner.call(this, hh); }; }(f));
            f.__kept = true; v[k[1]] = f;
          }
          // A branch's view (goal/G41.28), the store's viewAt(branch path): a manager watches through it, so its watch is kept
          // as one on the store, under the whole path it watches.
          // The store names it viewAt (spirit/client/script.js); a watch through the view is the module's own watch.
          var VIEW = v && typeof v.viewAt === 'function' ? 'viewAt' : 'at';
          // A view's watch kept as one on the store, under the whole path it watches: the branch path the view is of, then p
          // (goal/G49.39: no node in it).
          function keepView(view) {
            if (!view || typeof view.watch !== 'function' || view.watch.__kept) return view;
            var own = view.watch;
            var vw = kept('data.watch', function (whole, fn) { return own(whole.rel, fn); });
            view.watch = function (p, fn) {
              var whole = new String(String(view.name) + '/' + String(p || ''));
              whole.rel = p;
              return vw(whole, fn);
            };
            view.watch.__kept = true;
            return view;
          }
          if (kind === 'data' && v && typeof v[VIEW] === 'function' && !v[VIEW].__kept) {
            var at = v[VIEW];
            v[VIEW] = function () { return keepView(at.apply(this, arguments)); };
            v[VIEW].__kept = true;
          }
          // EVERY BRANCH CLIENT WATCHES THROUGH THE VIEW makeStore HANDS IT (goal/G49.39, box v12; cw's trace, goal/G49.41): that view,
          // and its tables' handles, which watch through the same view, are kept as it is made.
          if (kind === 'data' && v && typeof v.makeStore === 'function' && !v.makeStore.__kept) {
            var mk = v.makeStore;
            v.makeStore = function (out, name, make) { return mk.call(this, out, name, typeof make === 'function' ? function (view) { return make(keepView(view)); } : make); };
            v.makeStore.__kept = true;
          }
        }
        Object.defineProperty(place, k[0], { configurable: true, enumerable: true, get: function () { return cur; }, set: function (v) { cur = v; wrap(v); } });
        wrap(cur);
      });
    });
  }
  var real = window.spirit;
  Object.defineProperty(window, 'spirit', { configurable: true, get: function () { return real; }, set: function (v) { real = v; hook(v); } });
  hook(real);
}());
//# sourceURL=spiritWatch.js`;
const { sleep, until, findChrome, chromePage } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
function placeKeys(rel) { const k = rel.replace(/\.js$/, '').split('/'); if (k.length > 1 && k[k.length - 1] === 'script') k.pop(); return k.slice(1); }
function listed(bad) { return !bad.length; }

const PAGE_MS = 300000;
function quietOf(page) {
  return async function () {
    const t0 = Date.now();
    while (Date.now() - t0 < QUIET_LIMIT_MS && await page.evaluate('(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.out) || 0')) await sleep(QUIET_POLL_MS);
    await page.evaluate('new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () { r(true); }); }); })');
  };
}
async function loadMount(P, page, node, rel) {
  const quiet = quietOf(page);
  P.stage = 'debug page';
  const address = '/spirit/app/testicle/pages/mount.html?module=' + rel.replace(/\.js$/, '');
  const mountPage = await fetch(node.base + address);
  P.debugStatus = mountPage.status;
  if (mountPage.status !== 200) return P;
  const heardFrom = page.heard.length;
  const added = await page.send('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  P.watchId = (added && added.result && added.result.identifier) || '';
  await page.send('Page.navigate', { url: node.base + address });
  let report = null;
  await until(function () {
    return page.evaluate('JSON.stringify(document.getElementById("mount-box").report ? { state: document.getElementById("mount-box").report.state, error: String(document.getElementById("mount-box").report.error || ""), required: document.getElementById("mount-box").report.required === true, exposed: document.getElementById("mount-box").report.exposed || [], loadErrors: document.getElementById("mount-box").report.loadErrors || [] } : null)').then(function (s) {
      report = s ? JSON.parse(s) : null; return !!report && report.state !== 'loading';
    });
  }, WAIT);
  await quiet();
  P.report = report;
  const heard = page.heard.slice(heardFrom);
  P.pageNames = JSON.parse(await page.evaluate('JSON.stringify(Object.getOwnPropertyNames(window))'));
  P.pageLexical = await page.send('Runtime.globalLexicalScopeNames', {}).then(function (r) { return (r.result && r.result.names) || null; }, function () { return null; });
  P.thrown = heard.filter(function (m) { return m.method === 'Runtime.exceptionThrown'; }).map(function () { return true; });
  const notFile = function (url) { return /\/spirit(\?|$)|\/spirit\/relay\/|\/favicon\.ico$/.test(String(url || '').replace(/^[a-z]+:\/\/[^/]+/, '')); };
  P.errors = heard.filter(function (m) { return (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') || (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !notFile(m.params.entry.url)); })
    .map(function () { return true; });
  P.missing = heard.filter(function (m) { return m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !notFile(m.params.response.url); }).map(function () { return true; })
    .concat(heard.filter(function (m) { return m.method === 'Network.loadingFailed' && !m.params.canceled; }).map(function () { return true; }));
  P.leaked = await (async function () {
    const FRAME = 'zz-window-probe';
    await page.evaluate('new Promise(function (r) { var f = document.createElement("iframe"); f.id = ' + JSON.stringify(FRAME) + '; f.style.display = "none"; f.src = "about:blank"; f.onload = function () { r(true); }; document.body.appendChild(f); })');
    const loaded = await page.evaluate('new Promise(function (r) { var w = document.getElementById(' + JSON.stringify(FRAME) + ').contentWindow; var s = w.document.createElement("script"); s.src = "/spirit/script.js"; s.onload = function () { r(true); }; s.onerror = function () { r(false); }; w.document.head.appendChild(s); })');
    if (loaded !== true) return null;
    const tree = await page.send('Page.getFrameTree');
    const kids = ((tree.result && tree.result.frameTree && tree.result.frameTree.childFrames) || []).map(function (c) { return c.frame; });
    const frameId = (kids.filter(function (f) { return f.name === FRAME || /about:blank/.test(f.url); }).pop() || {}).id;
    const ctx = (page.heard.slice(heardFrom).filter(function (m) { return m.method === 'Runtime.executionContextCreated' && m.params.context.auxData && m.params.context.auxData.frameId === frameId && m.params.context.auxData.isDefault; }).pop() || { params: { context: {} } }).params.context.id;
    const lexical = async function () { if (!ctx) return null; const r = await page.send('Runtime.globalLexicalScopeNames', { executionContextId: ctx }); return (r.result && r.result.names) || null; };
    const lexBefore = await lexical();
    const bare = JSON.parse(await page.evaluate('JSON.stringify(Object.getOwnPropertyNames(document.getElementById(' + JSON.stringify(FRAME) + ').contentWindow))'));
    P.pageLeaked = (Array.isArray(P.pageNames) && Array.isArray(P.pageLexical) && lexBefore) ?
      P.pageNames.filter(function (k) { return bare.indexOf(k) === -1; }).concat(P.pageLexical.filter(function (k) { return lexBefore.indexOf(k) === -1; })) : null;
    const own = await page.evaluate('new Promise(function (r) { var w = document.getElementById(' + JSON.stringify(FRAME) + ').contentWindow; if (w.spirit) w.spirit.requireScript = function () { return new Promise(function () {}); }; var before = Object.getOwnPropertyNames(w); var s = w.document.createElement("script"); s.src = ' + JSON.stringify('/' + rel) + '; var done = function () { r(JSON.stringify(Object.getOwnPropertyNames(w).filter(function (k) { return before.indexOf(k) === -1; }))); }; s.onload = done; s.onerror = function () { r(null); }; w.document.head.appendChild(s); })');
    const lexAfter = await lexical();
    await page.evaluate('(function () { var f = document.getElementById(' + JSON.stringify(FRAME) + '); if (f) f.remove(); return true; }())');
    if (own === null || lexBefore === null || lexAfter === null) return null;
    return JSON.parse(own).concat(lexAfter.filter(function (k) { return lexBefore.indexOf(k) === -1; }));
  }());
  if (P.watchId) await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: P.watchId });
  return P;
}
function closeOf(P) {
  return async function () {
    const page = P.page;
    if (page && page.sock) try { page.sock.close(); } catch (e) {  }
    if (page && page.kid) try { page.kid.kill(); } catch (e) {  }
    if (page && page.profile) { if (page.kid && page.kid.exitCode === null && page.kid.signalCode === null && page.kid.once) await new Promise(function (r) { page.kid.once('exit', r); }); try { fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  } }
  };
}
function opened(one, tools) {
  const make = function () { return bounded(open(one, tools)).then(function (P) { if (!P.close) P.close = closeOf(P); return P; }); };
  return tools && typeof tools.shared === 'function' ? tools.shared('page:' + one, make) : make();
}
async function session(tools) {
  const P = await opened(rel, tools);
  if (P.stage !== 'mounted') return P;
  return bounded(probes(P));
}
async function open(rel, tools) {
  const P = { stage: 'chrome', fail: false };
  const chrome = findChrome();
  if (!chrome) { P.fail = true; return P; }
  const own = (/^spirit\/app\/([^/]+)\//.exec(rel) || [])[1];
  const ownServer = !!own && fs.existsSync(path.join(RUN, 'spirit', 'app', own, 'manifest.json')) && fs.existsSync(path.join(RUN, 'spirit', 'app', own, 'server', 'script.js'));
  const ownId = own ? SPIRIT.dottedPath('spirit/app/' + own) : '';
  const needed = [];
  try {
    const src = fs.readFileSync(path.join(RUN, rel), 'utf8');
    const seen = /spirit\/app\/[A-Za-z0-9_-]+(?=\/script\.js)/g;
    let m;
    while ((m = seen.exec(src))) {
      const id = SPIRIT.dottedPath(m[0]);
      const parts = SPIRIT.appParts(m[0]);
      if (id !== ownId && needed.indexOf(id) === -1 && fs.existsSync(path.join(RUN, ...m[0].split('/'), 'manifest.json')) && fs.existsSync(path.join(RUN, ...parts.server.split('/')))) needed.push(id);
    }
  } catch (e) {  }
  const given = tools && tools.node && tools.node.node;
  if (!given || !given.base) { P.fail = true; return P; }
  const node = P.node = { base: given.base, run: given.run || (given.root ? path.join(given.root, 'spirit', 'run') : ''), root: given.root, shared: true, up: true, debug: true };
  for (const id of SERVERS.servers.concat(ownServer && SERVERS.servers.indexOf(ownId) === -1 ? [ownId] : []).concat(needed.filter(function (x) { return SERVERS.servers.indexOf(x) === -1; }))) {
    await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.active', args: { key: id, active: true } }) }).then(null, function () {  });
  }
  if (ownServer) {
    const served = await until(function () {
      return fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.verb', args: { branch: ownId, which: '' } }) })
        .then(function (r) { return r.json(); }).then(function (b) { return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; }, function () { return false; });
    }, 30000);
    if (!served) { P.fail = true; return P; }
  }
  const page = P.page = await chromePage(chrome);
  OPENED.push(page);
  drawing = P;
  if (page.error) { P.fail = true; return P; }
  await loadMount(P, page, node, rel);
  return staged(P);
}
function staged(P) {
  if (P.debugStatus !== 200) return P;
  const report = P.report;
  if (report && report.state === 'failed' && /(?:places|hands back) no element with a create/.test(report.error)) { P.noElement = true; P.stage = 'no element'; return P; }
  if (!report || report.state !== 'mounted') return P;
  P.stage = 'mounted';
  return P;
}
async function probes(P) {
  const page = P.page;
  const quiet = quietOf(page);

  P.unbounded = JSON.parse(await page.evaluate('JSON.stringify(Array.prototype.map.call(document.getElementById("mount-box").report.box.children, function (el) { var cs = getComputedStyle(el); return { x: cs.overflowX, y: cs.overflowY }; }).filter(function (b) { return b.x === "visible" || b.y === "visible"; }))'));
  P.boxCount = await page.evaluate('document.getElementById("mount-box").report.box.children.length');
  const INPUTS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("textarea, input"), function (el) { return el.tagName === "TEXTAREA" || /^(|text|email|search|url|tel|password|number)$/.test(el.type || ""); })';
  P.inputCount = await page.evaluate(INPUTS + '.length');
  P.noMax = JSON.parse(await page.evaluate('JSON.stringify(' + INPUTS + '.filter(function (el) { return !(el.maxLength > 0); }).map(function () { return true; }))'));
  const PRESSABLE = 'Array.prototype.concat.call([], ' + INPUTS + ', Array.prototype.slice.call(document.getElementById("mount-box").report.box.querySelectorAll("button")))';
  P.pressableCount = await page.evaluate(PRESSABLE + '.length');
  P.deaf = [];
  for (let i = 0; i < P.pressableCount; i++) {
    const way = await page.send('Runtime.evaluate', { expression: '(function () { var box = document.getElementById("mount-box").report.box; var el = ' + PRESSABLE + '[' + i + ']; var a = []; for (var n = el; n && n !== box; n = n.parentElement) a.push(n); return a; }())' });
    const arr = way.result && way.result.result && way.result.result.objectId;
    if (!arr) { P.deaf.push(true); continue; }
    const props = await page.send('Runtime.getProperties', { objectId: arr, ownProperties: true });
    const nodes = ((props.result && props.result.result) || []).filter(function (p) { return /^\d+$/.test(p.name) && p.value && p.value.objectId; });
    let heard = false;
    for (const n of nodes) {
      const l = await page.send('DOMDebugger.getEventListeners', { objectId: n.value.objectId });
      if (l.result && (l.result.listeners || []).length) { heard = true; break; }
    }
    if (!heard) P.deaf.push(true);
  }
  const SPACING = '/(^|;)\\s*(margin|padding|gap|row-gap|column-gap)(-[a-z-]+)?\\s*:/i';
  P.spacedNodes = JSON.parse(await page.evaluate('JSON.stringify(Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("*"), function (el) { return !el.closest(".CodeMirror-sizer") && ' + SPACING + '.test(el.getAttribute("style") || ""); }).map(function () { return true; }))'));
  P.spacedRules = JSON.parse(await page.evaluate('JSON.stringify([].concat.apply([], Array.prototype.filter.call(document.styleSheets, function (s) { var o = s.ownerNode; return o && o.tagName === "STYLE" && !/^\\s*html, body \\{ height: 100%; margin: 0; \\}/.test(o.textContent); }).map(function (s) { var out = []; try { Array.prototype.forEach.call(s.cssRules, function (r) { if (r.style && !/(^|[\s,>+~])\.(CodeMirror|cm-)/.test(r.selectorText || "") && ' + SPACING + '.test(r.style.cssText)) out.push(true); }); } catch (e) { out.push(true); } return out; })))'));

  const PROBE = '(function () { var box = document.getElementById("mount-box").report.box; var out = [];' +
    ' function seen(el) { var r = el.getBoundingClientRect(); var v = { top: r.top, left: r.left, bottom: r.bottom, right: r.right };' +
    '  for (var n = el.parentElement; n; n = n.parentElement) { var cs = getComputedStyle(n); if (cs.overflowX === "visible" && cs.overflowY === "visible") { if (n === box) break; continue; } var c = n.getBoundingClientRect();' +
    '   if (cs.overflowX !== "visible") { v.left = Math.max(v.left, c.left); v.right = Math.min(v.right, c.right); } if (cs.overflowY !== "visible") { v.top = Math.max(v.top, c.top); v.bottom = Math.min(v.bottom, c.bottom); } if (n === box) break; }' +
    '  v.height = Math.max(0, v.bottom - v.top); v.width = Math.max(0, v.right - v.left); return v; }' +
    ' function grows(el, prop, kid) { var before = seen(el)[prop]; el.appendChild(kid); var after = seen(el); var bx = box.getBoundingClientRect();' +
    '  var r = { kept: Math.abs(after[prop] - before) <= 1, inside: after.bottom <= bx.bottom + 1 && after.right <= bx.right + 1, spilt: box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1 }; el.removeChild(kid); return r; }' +
    ' Array.prototype.forEach.call(box.querySelectorAll("*"), function (el) { var cs = getComputedStyle(el); if (!/auto|scroll/.test(cs.overflowY + cs.overflowX) || !el.getClientRects().length) return;' +
    '  if (el.closest(".CodeMirror") && /(^|\\s)CodeMirror-[vh]scrollbar(\\s|$)/.test(el.className)) return;' +
    '  var tall = document.createElement("div"); tall.style.cssText = "height:5000px;width:1px;flex:none";' +
    '  var wide = document.createElement("div"); wide.style.cssText = "width:5000px;min-width:5000px;height:1px;flex:none";' +
    '  var t = grows(el, "height", tall), w = grows(el, "width", wide);' +
    '  out.push({ tall: t, wide: w }); }); return out; }())';
  const ICONS = '(function () { var box = document.getElementById("mount-box").report.box; var mark = document["spirit/testicle/test/browser/pageRules"].iconMark || ""; var out = [];' +
    ' var walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); var n;' +
    ' while ((n = walk.nextNode())) { var g = n.textContent.match(/\\p{Extended_Pictographic}/gu); if (!g) continue; var el = n.parentElement;' +
    '  if (!el || el.textContent.replace(/[\\p{Extended_Pictographic}\\uFE0F\\u200D\\u{1F3FB}-\\u{1F3FF}\\s]/gu, "") !== "") continue;' +
    '  var inIcon = !!mark && !!el && !!el.closest("." + mark); if (inIcon || !el.getClientRects().length) continue;' +
    '  out.push(true); } return out; }())';
  await page.evaluate('Promise.resolve().then(function () { return spirit.requireScript("spirit/element/icon/script.js"); }).then(function (icon) { var p = document.createElement("div"); var i = icon.create(p, { glyph: "A" }); document["spirit/testicle/test/browser/pageRules"].iconMark = String(i && i.className || "").trim().split(/\\s+/)[0] || ""; }, function () { document["spirit/testicle/test/browser/pageRules"].iconMark = ""; })');
  P.iconMark = await page.evaluate('document["spirit/testicle/test/browser/pageRules"].iconMark || ""');
  const loose = {};
  const iconProbe = async function () { const s = await page.evaluate('JSON.stringify(' + ICONS + ')'); (s ? JSON.parse(s) : []).forEach(function (x) { loose[x] = true; }); };
  await quiet();
  await iconProbe();
  const seen = P.boxes = {};
  const bounded = function (p) { return p.tall.kept && p.tall.inside && !p.tall.spilt && p.wide.kept && p.wide.inside && !p.wide.spilt; };
  const probe = async function () { const s = await page.evaluate('JSON.stringify(' + PROBE + ')'); (s ? JSON.parse(s) : []).forEach(function (p) { if (!seen[p.box] || bounded(seen[p.box])) seen[p.box] = p; }); };
  await probe();
  const count = await page.evaluate('document.getElementById("mount-box").report.box.querySelectorAll("[data-tool],[data-tab]").length');
  for (let i = 0; i < count; i++) {
    await page.evaluate('(function () { var b = document.getElementById("mount-box").report.box.querySelectorAll("[data-tool],[data-tab]")[' + i + ']; if (b) b.click(); }())');
    await quiet();
    await probe();
    await iconProbe();
  }
  P.loose = Object.keys(loose);
  P.spills = await page.evaluate('(function () { var b = document.getElementById("mount-box").report.box; return b.scrollHeight > b.clientHeight + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth + 1; }())');

  if (/^spirit\/app\/[^/]+\/element\.js$/.test(rel)) {
    const ROWS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("[data-key]"), function (x) { return x.getClientRects().length && !x.closest(".app-container"); })';
    const BOXES = 'Array.prototype.slice.call(document.getElementById("mount-box").report.box.querySelectorAll(".app-container"))';
    const SHOWN = BOXES + '.filter(function (x) { return x.style.display !== "none" && x.getClientRects().length; }).pop()';
    const press = function (i) { return page.evaluate('(function () { var r = ' + ROWS + '; if (!r[' + i + ']) return ""; r[' + i + '].click(); return String(r[' + i + '].getAttribute("data-key")); }())'); };
    const closeShown = function () { return page.evaluate('(function () { var b = ' + SHOWN + '; var x = b && b.querySelector(".app-container-close"); if (x) x.click(); return !!x; }())'); };
    const R = P.rowPanels = { judged: false };
    const n0 = await page.evaluate(BOXES + '.length');
    const k1 = await press(0);
    await quiet();
    const n1 = await page.evaluate(BOXES + '.length');
    if (k1 && n1 > n0 && await page.evaluate('(function () { var b = ' + SHOWN + '; if (!b) return false; b.__zzFirstRow = true; return true; }())')) {
      await closeShown(); await quiet();
      const k2 = await press(1);
      await quiet();
      if (k2 && k2 !== k1) {
        R.judged = true;
        R.own = await page.evaluate('(function () { var b = ' + SHOWN + '; return !!b && b.__zzFirstRow !== true && ' + BOXES + '.length === ' + (n1 + 1) + '; }())');
        await closeShown(); await quiet();
        await press(0);
        await quiet();
        R.left = await page.evaluate('(function () { var b = ' + SHOWN + '; return !!b && b.__zzFirstRow === true; }())');
        await closeShown(); await quiet();
      }
    }
  }
  const typed = 'x'.repeat(MOST_BYTES * 2);
  const FIELDS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("textarea, input"), function (el) { return (el.tagName === "TEXTAREA" || /^(|text|email|search|url|tel|password)$/.test(el.type || "")) && el.getClientRects().length && !el.disabled && !el.readOnly; })';
  const fieldCount = await page.evaluate(FIELDS + '.length');
  const fields = P.fields = [];
  for (let i = 0; i < fieldCount; i++) {
    const at = await page.evaluate('(function () { var box = document.getElementById("mount-box").report.box; var el = ' + FIELDS + '[' + i + ']; if (!el) return ""; el.focus(); el.value = "";' +
      ' return true; }())');
    if (!at) continue;
    await page.send('Input.insertText', { text: typed });
    const kept = await page.evaluate('(function () { var el = ' + FIELDS + '[' + i + ']; var n = el ? new TextEncoder().encode(el.value).length : 0; if (el) el.value = ""; return n; }())');
    fields.push({ at: at, kept: kept });
  }

  let pressed = 0;
  for (let i = 0; i < 60; i++) {
    if (!(await page.evaluate('document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.press(' + i + ')'))) break;
    pressed += 1;
    const t0 = Date.now();
    await quiet();
    await page.evaluate('document["spirit/testicle/test/browser/pageRules"].watch.settle()');
  }
  const W = P.W = JSON.parse(await page.evaluate('JSON.stringify(document["spirit/testicle/test/browser/pageRules"].watch || null, function (k, v) { return k === "listeners" || k === "intervals" ? undefined : v; })')) || { net: [], subs: [], writes: [], moved: [] };
  const branchOfName = function (name) {
    const n = String(name || '');
    const parts = (n === 'spirit' || n.indexOf('spirit.') === 0 ? n : 'spirit.' + n).split('.');
    for (let i = parts.length; i > 1; i--) {
      const dir = path.join(RUN, ...parts.slice(0, i));
      try { if (fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, 'script.js')) && fs.existsSync(path.join(dir, 'client', 'script.js'))) return parts.slice(0, i).join('.'); } catch (e) {  }
    }
    return '';
  };
  P.usedBranches = [];
  const used = function (name) { const b = branchOfName(name); if (b && P.usedBranches.indexOf(b) === -1) P.usedBranches.push(b); };
  (W.branches || []).forEach(used);
  (W.subs || []).forEach(function (x) { if (x.mine && (x.kind === 'data.watch' || x.kind === 'data.watchPath') && x.path) used(String(x.path).split('/')[0]); });
  const before = function (name, req) { const b = branchOfName(name); if (!b) return true; const dir = b.split('.').join('/'); return (req || []).some(function (r) { const w = String(r).replace(/^\.?\//, '').replace(/\.js$/, ''); return w === dir + '/script' || w === dir + '/client/script' || w === dir; }); };
  P.unrequired = [];
  const unrequired = function (name, req) { const b = branchOfName(name); if (b && !before(name, req) && P.unrequired.indexOf(b) === -1) P.unrequired.push(b); };
  (W.subs || []).forEach(function (x) { if (x.self && (x.kind === 'data.watch' || x.kind === 'data.watchPath') && x.path) unrequired(String(x.path).split('/')[0], x.req); });
  (W.selfCalls || []).forEach(function (c) { unrequired(c.name, c.req); });
  P.unloaded = JSON.parse(await page.evaluate('JSON.stringify(' + JSON.stringify(P.usedBranches) + '.filter(function (f) { var at = f.split(".").slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, window.spirit || {}); return !(at && (at.api || at.verbs)); }))'));

  await until(function () {
    return page.evaluate('(function () { var D = window.spirit && window.spirit.client; var paths = []; ((document["spirit/testicle/test/browser/pageRules"].watch || {}).subs || []).forEach(function (x) { if (x.mine && x.live && x.kind === "data.watch" && x.path && /^[^/]+\\/[^/]+\\/[^/]+/.test(x.path)) paths.push(x.path); }); return !D || typeof D.getPath !== "function" || paths.every(function (p) { return D.getPath(p) !== undefined; }); }())').then(function (held) { return !!held; }, function () { return true; });
  }, HELD_LIMIT_MS);
  let probed = JSON.parse(await page.evaluate('Promise.resolve(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.probe ? document["spirit/testicle/test/browser/pageRules"].watch.probe() : []).then(function (x) { return JSON.stringify(x); })'));
  const DROPDOWNS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("button[id$=field]"), function (b) { var p = document.getElementById(b.id.replace(/field$/, "popup")); return p && p.hidden && b.getClientRects().length; })';
  const closed = probed.some(function (x) { return x.redrew; }) ? 0 : await page.evaluate(DROPDOWNS + '.length');
  for (let i = 0; i < closed; i++) {
    await page.evaluate('(function () { var b = ' + DROPDOWNS + '[' + i + ']; if (b) b.click(); }())');
    await quiet();
    let again = [];
    try { again = JSON.parse(await page.evaluate('Promise.resolve(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.probe ? document["spirit/testicle/test/browser/pageRules"].watch.probe() : []).then(function (x) { return JSON.stringify(x || []); })') || '[]'); } catch (e) { again = []; }
    probed = probed.map(function (x) { const y = again.filter(function (z) { return z.path === x.path; })[0]; return y && y.redrew ? Object.assign({}, x, { redrew: true, hidden: false }) : x; });
    await page.evaluate('document.body.click()');
    await quiet();
  }
  P.probed = probed;
  P.outside = JSON.parse(await page.evaluate('JSON.stringify(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.drawnOutside ? document["spirit/testicle/test/browser/pageRules"].watch.drawnOutside() : [])'));
  P.destroyed = await page.evaluate('(function () { var m = document.getElementById("mount-box").report; if (typeof m.destroy !== "function") return "none"; m.destroy(); return m.box.childElementCount === 0 ? "empty" : "left"; }())');
  if (P.destroyed !== 'none') {
    await quiet();
    P.after = JSON.parse(await page.evaluate('JSON.stringify((document["spirit/testicle/test/browser/pageRules"].watch || { subs: [] }).subs)'));
    P.cycle = JSON.parse(await page.evaluate('(function () { var W = document["spirit/testicle/test/browser/pageRules"].watch; var file = ' + JSON.stringify(rel) + ';' +
      ' var el = ' + JSON.stringify(placeKeys(rel)) + '.reduce(function (o, k) { return o == null ? undefined : o[k]; }, window.spirit);' +
      ' if (!W || !W.held || !el || typeof el.create !== "function") return JSON.stringify(null);' +
      ' var frames = function () { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); };' +
      ' var box = document.createElement("div"); box.setAttribute("data-spirit-cycle", ""); document.body.appendChild(box); var before = W.held(); box.remove();' +
      ' document.body.appendChild(box);' +
      ' return Promise.resolve(el.create(box)).then(function (m) { return frames().then(function () { if (m && typeof m.destroy === "function") m.destroy(); return frames(); }); })' +
      '   .then(function () { var after = W.held(); return JSON.stringify({ before: before, after: after, emptied: box.childElementCount === 0 }); }, function (e) { return JSON.stringify({ error: String(e && e.message || e) }); }); }())'));
  }
  P.stage = 'done';
  return P;
}
const PING_MS = 500;
const QUIET_POLL_MS = 20;
const QUIET_LIMIT_MS = 2000;
const HELD_LIMIT_MS = 10000;
const KILL_LIMIT_MS = 20000;
const HANG_MS = 1000;
let drawing = null;
let drawingGen = 0;
const OPENED = [];
function hungPage(gen) {
  return new Promise(function (resolve) {
    const tick = async function () {
      const P = drawing;
      if (P && P.page && P.page.evaluate && P.stage === 'debug page') {
        const answered = await Promise.race([Promise.resolve(P.page.evaluate('1')).then(function () { return true; }, function () { return true; }), new Promise(function (r) { setTimeout(function () { r(false); }, HANG_MS); })]);
        if (!answered && gen === drawingGen && drawing === P && P.stage === 'debug page') { try { P.page.kid.kill(); } catch (e) {  } resolve({ stage: P.stage, fail: true }); return; }
      }
      if (gen === drawingGen) setTimeout(tick, PING_MS); else resolve(null);
    };
    setTimeout(tick, PING_MS);
  });
}
function bounded(work) {
  drawing = null;
  const gen = ++drawingGen;
  const stall = hungPage(gen).then(function (h) { return h || new Promise(function () {  }); });
  return Promise.race([work.then(null, function () { return { stage: 'chrome', fail: true }; }), stall,
    new Promise(function (r) { setTimeout(function () { r({ stage: 'chrome', fail: true }); }, PAGE_MS); })]).then(function (P) { drawing = null; if (gen === drawingGen) drawingGen += 1; return P; });
}

function oneFile(P) {
  const ownRel = rel, ownFull = full;
  test.run('a scratch node with its DEBUG on and a Chrome page are ready', 0.2, function () {
    return !P.fail || false;
  }, test.limit.quick);
  const before = function () { return !!P.fail; };
  test.run('the node answers its DEBUG page for it', 0.4, function () {
    return !before() && P.debugStatus === 200;
  }, test.limit.quick);
  const noMount = function () { return before() || P.debugStatus !== 200; };
  if (P.noElement) {
    test.run('with no element installed, nothing it runs throws', 0.8, function () { return !noMount() && !P.thrown.length; }, test.limit.quick);
    test.run('with no element installed, every file it asks for is there', 0.4, function () { return !noMount() && !P.missing.length; }, test.limit.quick);
    test.run('with no element installed, it says no error on the console', 0.4, function () { return !noMount() && !P.errors.length; }, test.limit.quick);
    test.run('with no element installed, it does not pollute the window namespace: no name of its own lands on the window', 0.7, function () { return Array.isArray(P.leaked) && !P.leaked.length; }, test.limit.quick);
    test.run('with no element installed, the page it is loaded on holds no name on the window but spirit', 0.7, function () { return Array.isArray(P.pageLeaked) && !P.pageLeaked.length; }, test.limit.quick);
    pageAfter(P);
    return;
  }
  const ownCode = fs.readFileSync(ownFull, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  test.run('it mounts by itself on a bare page that loads spirit.js and then this file alone', 0.8, function () {
    return !noMount() && !!P.report && P.report.state === 'mounted';
  }, test.limit.quick);
  test.run('nothing it runs throws', 0.8, function () { return !noMount() && !P.thrown.length; }, test.limit.quick);
  test.run('every file it asks for is there', 0.4, function () { return !noMount() && !P.missing.length; }, test.limit.quick);
  test.run('it says no error on the console', 0.4, function () { return !noMount() && !P.errors.length; }, test.limit.quick);
  test.run('it does not pollute the window namespace: no name of its own lands on the window', 0.7, function () { return Array.isArray(P.leaked) && !P.leaked.length; }, test.limit.quick);
  test.run('the page it is mounted on holds no name on the window but spirit', 0.7, function () { return Array.isArray(P.pageLeaked) && !P.pageLeaked.length; }, test.limit.quick);
  const mounted = P.stage === 'done';
  const notDrawn = function () { return noMount() || !mounted; };
  if (mounted && !P.boxCount) {}
  else test.run('mounted empty, the box it puts into its container declares a constraint: overflow not visible', 0.4, function () {
    if (notDrawn()) return false;
    return !P.unbounded.length || false;
  }, test.limit.quick);
  if (mounted && !P.inputCount) {}
  else {
    test.run('mounted empty, every input it draws has a maxlength', 0.4, function () {
      if (notDrawn()) return false;
      return !P.noMax.length || false;
    }, test.limit.quick);
  }
  if (mounted && !P.pressableCount) {}
  else {
    test.run('mounted empty, every input and button it draws has a listener on itself or on a node between it and its box', 0.6, function () {
      if (notDrawn()) return false;
      return !P.deaf.length || false;
    }, test.limit.quick);
  }
  test.run('mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them', 0.4, function () {
    if (notDrawn()) return false;
    const bad = (P.spacedNodes || []).concat(P.spacedRules || []);
    return !bad.length || false;
  }, test.limit.quick);
  if (!mounted || Object.keys(P.boxes).length) {
    test.run('it keeps its height and its width when given far more than it holds', 0.4, function () {
      if (notDrawn()) return false;
      return listed(Object.keys(P.boxes).filter(function (k) {
        const p = P.boxes[k];
        return !p.tall.kept || !p.wide.kept || !p.tall.inside || !p.wide.inside || p.tall.spilt || p.wide.spilt;
      }));
    }, test.limit.quick);
  }
  test.run('every pictograph it draws lies inside the icon element', 0.4, function () {
    if (notDrawn()) return false;
    return (!!P.iconMark && !P.loose.length) || false;
  }, test.limit.quick);
  test.run('it never grows its box, and the page never scrolls sideways', 0.4, function () {
    if (notDrawn()) return false;
    return P.spills === false || false;
  }, test.limit.quick);
  if (mounted && !P.fields.length) {}
  else {
    test.run('every field it draws stops at its limit, typed past it', 0.4, function () {
      if (notDrawn()) return false;
      const free = P.fields.filter(function (f) { return f.kept > MOST_BYTES; });
      return !free.length || false;
    }, test.limit.quick);
  }
  const W = (P.W) || { net: [], subs: [], writes: [], moved: [], searches: [] };
  test.run('every call it puts on the wire goes through spirit', 0.4, function () {
    if (notDrawn()) return false;
    const own = W.net.filter(function (c) { return !c.spirit; });
    return !own.length || false;
  }, test.limit.quick);

  const probed = P.probed || [];
  const seenProbe = probed.filter(function (x) { return !x.hidden; });
  if (mounted && !probed.length) {}
  else if (mounted && !seenProbe.length) {}
  else if (mounted && OWN_PROOF[ownRel] && !seenProbe.some(function (x) { return x.redrew; })) {
    test.run('what it watches redraws it, proved in its own test', 0.4, function () {
      const p = OWN_PROOF[ownRel];
      const said = require('child_process').spawnSync(process.execPath, [path.join(RUN, p.test)], { cwd: RUN, encoding: 'utf8', timeout: 120000 }).stdout || '';
      return said.split('\n').some(function (l) { return l.indexOf(p.check + ' \u2705') !== -1; }) || false;
    }, test.limit.long, { why: 'it runs its own test in a child process' });
  }
  else {
    test.run('a change written into what it watches redraws it', 0.4, function () {
      if (notDrawn()) return false;
      return seenProbe.some(function (x) { return x.redrew; }) || false;
    }, test.limit.quick);
  }
  if (mounted && !(P.usedBranches || []).length) {}
  else {
    test.run('every BRANCH it calls or watches, it required that BRANCH\'s interface itself, before the call or the watch', 0.8, function () {
      if (notDrawn()) return false;
      return (!P.unloaded.length && !(P.unrequired || []).length) || false;
    }, test.limit.quick);
  }
  if (mounted && !W.writes.length) {}
  else {
    test.run('it sent writes and watches the store\'s paths for them', 0.4, function () {
      if (notDrawn()) return false;
      const watching = W.subs.filter(function (x) { return x.mine && x.live && x.kind === 'data.watch'; }).length;
      return watching > 0 || false;
    }, test.limit.quick);
  }
  if (mounted && !W.writes.length) {}
  else {
    test.run('while its writes were out it changed only busy marks, disabled buttons and fine print', 0.4, function () {
      if (notDrawn()) return false;
      return !W.moved.length || false;
    }, test.limit.quick);
  }
  const made = (W.searches || []).filter(function (x) { return !x.mount; });
  if (mounted && !made.length) {}
  else {
    test.run('its searches are each made with a branch of the store, no rows of their own', 0.4, function () {
      if (notDrawn()) return false;
      const off = made.filter(function (x) { return !x.data || x.rows; });
      return !off.length || false;
    }, test.limit.quick);
  }
  const outside = P.outside || [];
  const drew = outside.reduce(function (n, x) { return n + x.drawn; }, 0);
  if (mounted && !drew) {}
  else {
    test.run('every row its searches draw is a row their branch of the store holds', 0.4, function () {
      if (notDrawn()) return false;
      const strays = outside.filter(function (x) { return x.outside.length; });
      return !strays.length || false;
    }, test.limit.quick);
  }
  if (P.rowPanels && P.rowPanels.judged) {
    test.run('a row pressed in it opens its detail in a panel of its own, not in another row\'s', 0.4, function () { return P.rowPanels.own === true || false; }, test.limit.quick);
    test.run('a row pressed again shows its own panel as it was left, not a new one', 0.4, function () { return P.rowPanels.left === true || false; }, test.limit.quick);
  }
  if (mounted && P.destroyed === 'none') test.run('it has no destroy of its own (an app is closed by the face)', 0.4, function () { return P.destroyed === 'none' || false; }, test.limit.quick);
  else {
    test.run('destroyed, its box is empty', 0.4, function () {
      if (notDrawn()) return false;
      return P.destroyed === 'empty' || false;
    }, test.limit.quick);
    const mine = (P.after || []).filter(function (x) { return x.mine; });
    if (mounted && !mine.length) {}
    else {
      test.run('destroyed, it lets every subscription it made go', 0.4, function () {
        if (notDrawn()) return false;
        const held = mine.filter(function (x) { return x.live; });
        return !held.length || false;
      }, test.limit.quick);
    }
    test.run('created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page', 0.4, function () {
      if (notDrawn()) return false;
      const c = P.cycle;
      return (!!c && !c.error && c.emptied && c.after.listeners <= c.before.listeners && c.after.intervals <= c.before.intervals && c.after.nodes <= c.before.nodes) || false;
    }, test.limit.quick);
  }
  pageAfter(P);
}
function pageAfter(P) {
  test.after(closeOf(P));
}

function handedMissing() { test.run('the file it was handed is there', 0.2, function () { return false; }, test.limit.quick); }
function handedNoPage() { test.run('the file it was handed is a page script of the tree', 0.2, function () { return false; }, test.limit.quick); }

const EXEMPT = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_LOADERS;
function checks(scriptPath, tools) {
  test = tools.test;
  const one = String(scriptPath || '');
  if (!tools.batch) {
    useScript(one);
    if (EXEMPT.indexOf(rel) !== -1) return Promise.resolve();
    if (!full) { handedMissing(); return Promise.resolve(); }
    if (!pageScript(rel)) { handedNoPage(); return Promise.resolve(); }
    return session(tools).then(oneFile);
  }
  return (async function () {
    useScript(one);
    const d = { rel: rel, full: full };
    if (EXEMPT.indexOf(rel) !== -1) { test.forScript(rel, function () {  }); return; }
    d.P = d.full && pageScript(d.rel) ? await session(tools) : null;
    OPENED.splice(0).concat(d.P && d.P.page && !d.P.keep ? [d.P.page] : []).forEach(function (pg) {
      try { if (pg.sock) pg.sock.close(); } catch (e) {  }
      try { if (pg.kid) pg.kid.kill(); } catch (e) {  }
    });
    useScript(d.full || d.rel);
    test.forScript(d.rel, function () {
      if (!d.full) handedMissing();
      else if (!d.P) handedNoPage();
      else oneFile(d.P);
    });
  }());
}

const FORBIDS_NAMES = [];
module.exports = { loadMount: loadMount, staged: staged, opened: opened, appliesTo: appliesTo, resource: 'browser', own: false, stage: 1, forbids: FORBIDS_NAMES, checks: checks };
