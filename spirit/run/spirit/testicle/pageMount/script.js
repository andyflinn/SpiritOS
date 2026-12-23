'use strict';
const SPIRIT = spirit;
const { sleep, until } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const LOADER_REL = 'spirit/script.js';
const WAIT = 20000;
const QUIET_POLL_MS = 20;
const QUIET_LIMIT_MS = 2000;
const WATCH = String.raw`(function () {
  var PR = document["spirit/testicle/test/browser/pageRules"] = {};
  var W = PR.watch = { net: [], subs: [], writes: [], moved: [], out: 0, searches: [], branches: [], asked: [], unjudged: [], selfCalls: [] };
  W.listeners = []; W.intervals = [];
  [window, document].forEach(function (t) {
    var add = t.addEventListener, remove = t.removeEventListener;
    t.addEventListener = function (type, fn, opt) { W.listeners.push({ t: t, type: type, fn: fn, capture: !!(opt === true || (opt && opt.capture)), live: true }); return add.apply(this, arguments); };
    t.removeEventListener = function (type, fn, opt) { var c = !!(opt === true || (opt && opt.capture)); W.listeners.forEach(function (x) { if (x.t === t && x.type === type && x.fn === fn && x.capture === c) x.live = false; }); return remove.apply(this, arguments); };
  });
  var setI = window.setInterval, clearI = window.clearInterval;
  window.setInterval = function () { var id = setI.apply(window, arguments); W.intervals.push({ id: id, live: true }); return id; };
  window.clearInterval = function (id) { W.intervals.forEach(function (x) { if (x.id === id) x.live = false; }); return clearI.apply(window, arguments); };
  W.held = function () { return { listeners: W.listeners.filter(function (x) { return x.live; }).length, intervals: W.intervals.filter(function (x) { return x.live; }).length, nodes: document.querySelectorAll('*').length }; };
  var SPIRIT = new RegExp('(\\/' + ${JSON.stringify(LOADER_REL)}.replace(/[.\/]/g, '\\$&') + '|spirit-interface\\/|spirit\\/client\\/|spirit\\/client\\/script\\.js|shell\\/boot\\.js|app\\/testicle\\/pages\\/mount\\.html\\?.*)$');
  function frames() { return String(new Error().stack || '').split('\n').slice(1).map(function (l) { return l.trim(); }).filter(function (l) { return l.indexOf('spiritWatch.js') === -1 && /^at /.test(l); }); }
  function file(f) { var m = /\(?([^()\s]+?):\d+:\d+\)?$/.exec(f); return m ? m[1].replace(/^https?:\/\/[^/]+/, '') : ''; }
  function spirits(f) { return SPIRIT.test(file(f)); }
  function caller() { var f = frames()[0] || ''; return { file: file(f), spirit: spirits(f) }; }
  function moduleMade() { return frames().some(function (f) { var x = file(f); return !!x && !SPIRIT.test(x); }); }
  var REL = String(new URLSearchParams(location.search).get('module') || '') + '.js';
  var PASSING = ['spirit/element/search/script.js'];
  function itself() { var own = frames().map(function (f) { return file(f).replace(/^\//, ''); }).filter(function (x) { return !!x && !SPIRIT.test('/' + x) && PASSING.indexOf(x) === -1; })[0]; return own === REL; }
  var READ_OPS = ['search', 'get', 'list', 'status', 'card', 'read', 'tree', 'history'];
  var READ_VERB = /\.(search|get|list|status|card|read|tree|history|load|loadFile|ls|stat)$/;
  function isWrite(body) {
    var b = null; try { b = JSON.parse(String(body || '')); } catch (e) { return null; }
    if (!b || typeof b.call !== 'string' || b.call === 'spirit.subscribe' || b.call === 'spirit.branch' || b.call === 'spirit.verb') return null;
    var op = b.args && b.args.op;
    if (op ? READ_OPS.indexOf(String(op)) !== -1 : READ_VERB.test(b.call)) return null;
    if (/\.DEBUG$/.test(b.call) && !(b.args && Object.prototype.hasOwnProperty.call(b.args, 'on'))) return null;
    return b.call + (op ? ' ' + op : '');
  }
  var watching = null; var buf = []; var w0 = 0;
  function allowed(r) {
    var t = r.target && r.target.nodeType === 1 ? r.target : r.target && r.target.parentElement;
    if (!t) return true;
    if (r.type === 'attributes' && t.tagName === 'BUTTON' && /^(disabled|aria-busy|class)$/.test(r.attributeName)) return true;
    var moved = Array.prototype.slice.call(r.addedNodes || []).concat(Array.prototype.slice.call(r.removedNodes || []));
    var nodes = r.type === 'childList' && moved.length ? moved : [t];
    if (nodes.every(function (n) { return n.nodeType === 1 ? (n.classList.contains('shell-busy') || !!n.closest('.shell-busy')) : !!(t.closest && t.closest('.shell-busy')); })) return true;
    return !!(t.closest && t.closest('.job-manifest-note, .job-start-error, .job-refusal, .fine-print'));
  }
  function stop() { if (!watching) return; buf = buf.concat(watching.takeRecords()); watching.disconnect(); watching = null; }
  function opened() { W.out += 1; }
  function closed() { W.out = Math.max(0, W.out - 1); if (!W.out && W.writes.length > w0) stop(); }
  function streamed() { if (watching && W.writes.length > w0) stop(); }
  var STREAMED = ['onSnapshot', 'onUpdate', 'onDelete', 'onPacket', 'onRelayEvent', 'onContactRename'];
  W.press = function (i) {
    var box = document.getElementById("mount-box").report && document.getElementById("mount-box").report.box;
    var b = box && Array.prototype.slice.call(box.querySelectorAll('button')).filter(function (x) { return x.isConnected && !x.disabled && x.getClientRects().length; })[i];
    if (!b) return false;
    try { document.body.click(); } catch (e) {  }
    stop(); buf = []; w0 = W.writes.length;
    watching = new MutationObserver(function (list) { buf = buf.concat(list); });
    watching.observe(box, { subtree: true, childList: true, attributes: true, characterData: true });
    try { b.click(); } catch (e) {  }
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
    if (moduleMade()) { try { var cb = JSON.parse(String((o && o.body) || '')); var fam = cb && typeof cb.call === 'string' && cb.call !== 'spirit.branch' && cb.call !== 'spirit.verb' && cb.call !== 'spirit.subscribe' ? cb.call : ''; if (fam && W.branches.indexOf(fam) === -1) W.branches.push(fam); if (fam && itself()) W.selfCalls.push({ name: fam, req: W.asked.slice() }); } catch (e) {  } }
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
      var s = { kind: kind, mine: moduleMade(), self: watching && itself(), req: W.asked.slice(), live: true, path: watching ? String(arguments[0] || '') : '' }; W.subs.push(s);
      var args = Array.prototype.map.call(arguments, function (a) { return kind === 'data.watch' && typeof a === 'function' ? function () { streamed(); return a.apply(this, arguments); } : a; });
      var off = fn.apply(this, args);
      return function () { s.live = false; return typeof off === 'function' ? off.apply(this, arguments) : undefined; };
    };
  }
  function searches(els) {
    if (!els || typeof els !== 'object' || els.__searched) return;
    try { Object.defineProperty(els, '__searched', { value: true }); } catch (e) { return; }
    function along(o, keys, done) {
      if (!o || typeof o !== 'object') return;
      var k = keys[0];
      var last = keys.length === 1;
      var at = o[k];
      function took(v) { if (last) done(v); else along(v, keys.slice(1), done); }
      try { Object.defineProperty(o, k, { configurable: true, enumerable: true, get: function () { if (last) done(at); return at; }, set: function (v) { at = v; took(v); } }); } catch (e) {  }
      if (at) took(at);
    }
    function wrap(v) { if (v && typeof v.create === 'function' && !v.create.__kept) { var c = v.create; v.create = function (host, o) { var x = o || {}; var hd = x.data && typeof x.data === 'object' && typeof x.data.rows === 'function' ? x.data : null; (document["spirit/testicle/test/browser/pageRules"].searchHandles = document["spirit/testicle/test/browser/pageRules"].searchHandles || [])[W.searches.length] = hd; W.searches.push({ data: typeof x.data === 'string' ? x.data : hd ? String(hd.path || '') : '', rows: typeof x.rows === 'function', verb: String(x.verb || ''), face: String(x.face || 'pane'), mount: !!host && (host === (document.getElementById("mount-box").report && document.getElementById("mount-box").report.box) || (typeof host.hasAttribute === 'function' && host.hasAttribute('data-spirit-cycle'))) }); (document["spirit/testicle/test/browser/pageRules"].searchHosts = document["spirit/testicle/test/browser/pageRules"].searchHosts || []).push(host); return c.apply(this, arguments); }; v.create.__kept = true; } }
  W.probe = function () {
    var D = window.spirit && window.spirit.client;
    var box = document.getElementById("mount-box").report && document.getElementById("mount-box").report.box;
    var paths = []; W.subs.forEach(function (x) { if (x.mine && x.live && x.kind === 'data.watch' && x.path && paths.indexOf(x.path) === -1) paths.push(x.path); });
    if (!D || !box || typeof D.setPath !== 'function') return Promise.resolve([]);
    var shown = Array.prototype.some.call(box.querySelectorAll('*'), function (el) { return el.getClientRects().length > 0; });
    if (!shown) return Promise.resolve(paths.slice(0, 6).map(function (p) { return { path: p, hidden: true }; }));
    return paths.slice(0, 6).reduce(function (chain, p, i) {
      return chain.then(function (out) {
        var real = String(p);
        var parts = real.split('/');
        var whole = parts.length >= 3 && parts[2] !== '';
        var at = whole ? real : parts.length >= 2 && parts[1] !== '' ? parts.slice(0, 2).join('/') + '/zz-probe-' + i : parts[0] + '/zz-probe/zz-probe-' + i;
        var before = whole && typeof D.getPath === 'function' ? D.getPath(at) : undefined;
        var mark = 'zzprobe' + i;
        var changed = 0;
        var redrawn = null;
        var mo = new MutationObserver(function (l) { changed += l.length; if (redrawn) redrawn(); });
        mo.observe(box, { subtree: true, childList: true, attributes: true, characterData: true });
        var probe = { key: whole ? undefined : 'zz-probe-' + i, label: mark, name: mark, title: mark, text: mark, id: whole ? undefined : 'zz-probe-' + i };
        if (whole && before && typeof before === 'object') {
          probe = Object.assign({}, before);
          Object.keys(probe).forEach(function (k) { if (typeof probe[k] === 'string') probe[k] = mark; else if (typeof probe[k] === 'boolean') probe[k] = !probe[k]; });
        }
        try { D.setPath(at, probe); } catch (e) {  }
        var table = !whole && parts.length >= 2 && parts[1] !== '' ? parts.slice(0, 2).join('/') : '';
        function waited() { return new Promise(function (r) { var n = 0; redrawn = r; (function look() { if (++n > 30) r(); else requestAnimationFrame(look); })(); }); }
        function gone(key) { return new Promise(function (r) { var n = 0; (function look() { if (!key || !document.querySelector('[data-key="' + key + '"]') || ++n > 120) r(); else requestAnimationFrame(look); })(); }); }
        return waited().then(function () {
          try { if (whole && before !== undefined) D.setPath(at, before); else D.delPath(at); } catch (e) {  }
          return gone(whole ? '' : 'zz-probe-' + i);
        }).then(function () {
          if (changed > 0 || !table || typeof D.rowsOf !== 'function') return { redrew: changed > 0 };
          var held = (D.rowsOf(table) || []).filter(function (r) { return r && typeof r === 'object' && !/^zz-probe-/.test(String(r.key)); })[0];
          if (!held) return { hidden: true };
          var copy = Object.assign({}, held);
          Object.keys(copy).forEach(function (k) { if (typeof copy[k] === 'string') copy[k] = mark; });
          copy.key = 'zz-probe-copy-' + i;
          copy.id = 'zz-probe-copy-' + i;
          var copyAt = table + '/' + copy.key;
          changed = 0;
          try { D.setPath(copyAt, copy); } catch (e) {  }
          return waited().then(function () { try { D.delPath(copyAt); } catch (e) {  } var redrew = changed > 0; return gone(copy.key).then(function () { return { redrew: redrew }; }); });
        }).then(function (r) {
          mo.disconnect();
          out.push(r.hidden ? { path: p, hidden: true } : { path: p, redrew: r.redrew });
          return out;
        });
      });
    }, Promise.resolve([]));
  };
  W.drawnOutside = function () {
    var D = window.spirit && window.spirit.client;
    return W.searches.map(function (x, i) {
      var host = (document["spirit/testicle/test/browser/pageRules"].searchHosts || [])[i];
      var hd = (document["spirit/testicle/test/browser/pageRules"].searchHandles || [])[i];
      if (!host || !host.isConnected || !x.data || (!hd && (!D || typeof D.rowsOf !== 'function'))) return { verb: x.verb, data: x.data, drawn: 0, outside: [] };
      var held = {}; ((hd ? hd.rows() : D.rowsOf(x.data)) || []).forEach(function (r) { held[String(r.key)] = true; });
      var inner = (document["spirit/testicle/test/browser/pageRules"].searchHosts || []).filter(function (h, j) { return j !== i && h && h !== host && host.contains(h); });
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
    var ASK_WALKS = 20, askedOwn = Object.create(null), askedSeen = Object.create(null);
    var keepReq = function (f) { if (typeof f !== 'function' || f.__kept) return f; var g = function (want) { var w = String(want); askedSeen[w] = (askedSeen[w] || 0) + 1; if (!askedOwn[w] && askedSeen[w] <= ASK_WALKS && itself()) { askedOwn[w] = true; W.asked.push(w); } else if (!askedOwn[w] && askedSeen[w] === ASK_WALKS + 1) W.unjudged.push(w); return f.apply(this, arguments); }; g.__kept = true; return g; };
    Object.defineProperty(o, 'requireScript', { configurable: true, enumerable: true, get: function () { return rq; }, set: function (v) { rq = keepReq(v); } });
    rq = keepReq(rq);
    var els = o.element;
    Object.defineProperty(o, 'element', { configurable: true, enumerable: true, get: function () { return els; }, set: function (v) { els = v; searches(v); } });
    searches(els);
    function at(obj, keys, then) {
      if (!obj || typeof obj !== 'object') return;
      if (!keys.length) return then(obj);
      var key = keys[0], cur = obj[key];
      if (cur && typeof cur === 'object') return at(cur, keys.slice(1), then);
      Object.defineProperty(obj, key, { configurable: true, enumerable: true, get: function () { return cur; }, set: function (v) { cur = v; Object.defineProperty(obj, key, { configurable: true, enumerable: true, writable: true, value: v }); at(v, keys.slice(1), then); } });
    }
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
            if (k[0] === 'event') f = (function (inner) { return function (h) { var hh = {}; Object.keys(h || {}).forEach(function (n) { hh[n] = typeof h[n] === 'function' && STREAMED.indexOf(n) !== -1 ? function () { streamed(); return h[n].apply(this, arguments); } : h[n]; }); return inner.call(this, hh); }; }(f));
            f.__kept = true; v[k[1]] = f;
          }
          var VIEW = v && typeof v.viewAt === 'function' ? 'viewAt' : 'at';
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
function quietOf(page) {
  return async function () {
    const t0 = Date.now();
    while (Date.now() - t0 < QUIET_LIMIT_MS && await page.evaluate('(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.out) || 0')) await sleep(QUIET_POLL_MS);
    await page.evaluate('new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () { r(true); }); }); })');
  };
}
function vendoredFaceScripts() {
  let html = '';
  try { html = require('fs').readFileSync(require('path').join(SPIRIT.runRoot, 'spirit', 'shell', 'face.html'), 'utf8'); } catch (e) { html = ''; }
  const head = html.split('</head>')[0];
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  return (head.match(/<script[^>]*\ssrc="[^"]+"/g) || []).map(function (t) { return /\ssrc="([^"]+)"/.exec(t)[1]; }).filter(function (src) { return PATH.isVendored(src.replace(/^\//, '')); });
}
async function loadMount(P, page, node, rel, answerMs) {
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
    const asked = page.evaluate('JSON.stringify(document.getElementById("mount-box").report ? { state: document.getElementById("mount-box").report.state, error: String(document.getElementById("mount-box").report.error || ""), loaded: document.getElementById("mount-box").report.loaded === true, exposed: document.getElementById("mount-box").report.exposed || [], loadErrors: document.getElementById("mount-box").report.loadErrors || [] } : null)').then(function (s) {
      if (P.hung) return true;
      report = s ? JSON.parse(s) : null; return !!report && report.state !== 'loading';
    });
    if (!(answerMs > 0)) return asked;
    let timer = null;
    const late = new Promise(function (r) { timer = setTimeout(function () { P.hung = true; r(true); }, answerMs); });
    return Promise.race([asked, late]).then(function (v) { clearTimeout(timer); return v; }, function (e) { clearTimeout(timer); throw e; });
  }, WAIT);
  if (P.hung) { P.report = null; return P; }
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
    const loaded = await page.evaluate('new Promise(function (r) { var w = document.getElementById(' + JSON.stringify(FRAME) + ').contentWindow; var tags = ' + JSON.stringify(['/spirit/script.js'].concat(vendoredFaceScripts())) + '; var left = tags.length; var failed = false; tags.forEach(function (src) { var s = w.document.createElement("script"); s.async = false; s.src = src; s.onload = function () { left -= 1; if (!left) r(!failed); }; s.onerror = function () { failed = true; left -= 1; if (!left) r(false); }; w.document.head.appendChild(s); }); })');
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
function staged(P) {
  if (P.debugStatus !== 200) return P;
  const report = P.report;
  if (report && report.state === 'failed' && /(?:places|hands back) no element with a create/.test(report.error)) { P.noElement = true; P.stage = 'no element'; return P; }
  if (!report || report.state !== 'mounted') return P;
  P.stage = 'mounted';
  return P;
}

module.exports = { WATCH: WATCH, quietOf: quietOf, loadMount: loadMount, staged: staged };
