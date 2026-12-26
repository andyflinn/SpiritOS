'use strict';
(function (root) {
  var watchers = Object.create(null);
  var readyOf = Object.create(null);
  var quiet = Object.create(null);
  var onPage = !!(root.spirit && typeof root.spirit.isBrowser === 'function' && root.spirit.isBrowser());
  var STORE = '_store';
  function capDefault() { var L = ranking().limits || {}; return onPage ? (L.CACHE_MAX_PAGE || 1024 * 1024) : (L.CACHE_MAX_NODE || 16 * 1024 * 1024); }
  var CAP = 0;
  function cacheMax() { return CAP || capDefault(); }

  function split(path) {
    var parts = String(path || '').split('/');
    var s = { name: parts[0] || '', table: parts[1] || '', key: parts.slice(2).join('/') };
    s.type = s.name + '/' + s.table;
    return s;
  }
  function storeOf(name) {
    var o = root.spirit;
    var segs = String(name || '').split('.');
    if (segs[0] !== 'spirit') return null;
    for (var i = 1; i < segs.length && o; i += 1) o = o[segs[i]];
    var c = o && o.client;
    return c && c[STORE] ? c[STORE] : null;
  }
  var NONE = Object.freeze(Object.create(null));
  function tableOf(S, t, make) { return S.tables[t] || (make ? (S.tables[t] = Object.create(null)) : NONE); }
  function branch(path) {
    var s = split(path);
    var S = storeOf(s.name);
    return S && s.table ? tableOf(S, s.table, false) : NONE;
  }
  function tell(type, key, value) {
    if (quiet[type]) return;
    (watchers[type + '/' + key] || []).slice().forEach(function (fn) { try { fn(type + '/' + key, value); } catch (e) {  } });
    (watchers[type] || []).slice().forEach(function (fn) { try { fn(type + '/' + key, value); } catch (e) {  } });
  }
  function get(path) { var s = split(path); return s.key ? (s.table ? branch(path)[s.key] : undefined) : branch(path); }
  function setIn(S, s, value) {
    recorded(s.type + '/' + s.key);
    tableOf(S, s.table, true)[s.key] = value;
    tell(s.type, s.key, value);
    seated(S, s.type + '/' + s.key, value);
  }
  function set(path, value) {
    var s = split(path);
    var S = storeOf(s.name);
    if (!S || !s.table || !s.key) return;
    setIn(S, s, value);
  }
  function merge(path, fields) { set(path, Object.assign({}, get(path) || {}, fields || {})); }
  function delIn(S, s) {
    var b = tableOf(S, s.table, false);
    recorded(s.type + '/' + s.key);
    if (held) held.delete(s.type + '/' + s.key);
    if (!(s.key in b)) return;
    delete b[s.key];
    unseated(S, s.type + '/' + s.key);
    tell(s.type, s.key, undefined);
  }
  function del(path) {
    var s = split(path);
    var S = storeOf(s.name);
    if (!S || !s.table) return;
    delIn(S, s);
  }
  var SEEN = '';
  var JOB = null;
  var held = null;
  function seated(S, path, value) {
    var make = rowBucket();
    if (!make) return;
    var p = 1;
    var weigh = S.reads && typeof S.reads.probability === 'function' ? S.reads.probability : null;
    if (weigh && JOB) { try { p = Number(weigh(JOB, path)); } catch (e) { p = 1; } if (!(p >= 0 && p <= 1)) p = 1; }
    var entry = { path: path, p: p, seen: SEEN, job: SEEN ? seenJobs.get(SEEN) : null, toJSON: function () { return [path, value]; } };
    if (held) { held.delete(path); held.set(path, { S: S, entry: entry }); return; }
    seatEntry(S, entry);
  }
  function seatEntry(S, entry) {
    var path = entry.path;
    if (!S.bucket) { S.bucket = rowBucket()(cacheMax()); }
    unseated(S, path);
    S.last.set(path, entry);
    var out = S.bucket.seatFor(entry.p, entry);
    (out === false ? [entry] : out).forEach(function (g) { dropped(S, g); });
  }
  function unseated(S, path) {
    var was = S.last.get(path);
    if (!was) return;
    S.last.delete(path);
    if (S.bucket) S.bucket.unseat(was);
  }
  function dropped(S, gone) {
    if (S.last.get(gone.path) !== gone) return;
    S.last.delete(gone.path);
    var s = split(gone.path);
    var b = tableOf(S, s.table, false);
    if (s.key in b) { delete b[s.key]; tell(s.type, s.key, undefined); }
    if (gone.seen && gone.job && seenJobs.get(gone.seen) === gone.job) seenJobs.delete(gone.seen);
  }
  var makeBucket = null;
  function rowBucket() {
    if (!makeBucket) { var r = ranking(); makeBucket = typeof r.bucket === 'function' ? r.bucket : null; }
    return makeBucket;
  }
  function cap(n) {
    if (n === undefined || onPage || !(Number(n) > 0)) return cacheMax();
    CAP = Number(n);
    return CAP;
  }
  var recorders = [];
  function recorded(path) {
    recorders.forEach(function (r) { if (!r.seen[path]) { r.seen[path] = true; r.paths.push(path); } });
  }
  function holding(fn) {
    if (held) return fn();
    held = new Map();
    try { return fn(); } finally {
      var h = held;
      held = null;
      h.forEach(function (x) { seatEntry(x.S, x.entry); });
    }
  }
  function recording(fn) {
    var r = { seen: Object.create(null), paths: [] };
    recorders.push(r);
    try { fn(); } finally { recorders.splice(recorders.indexOf(r), 1); }
    return r.paths;
  }
  function watch(path, fn) {
    if (typeof fn !== 'function') return function () {};
    var p = String(path || '');
    (watchers[p] = watchers[p] || []).push(fn);
    return function () { watchers[p] = (watchers[p] || []).filter(function (x) { return x !== fn; }); };
  }
  function rows(type) {
    var b = branch(type);
    return Object.keys(b).map(function (k) { return Object.assign({ key: k }, b[k]); });
  }
  function seat(type, items) {
    (items || []).forEach(function (it) {
      if (!it || it.key == null) return;
      var row = null;
      try { row = JSON.parse(it.label); } catch (e) { row = null; }
      if (row && typeof row === 'object') merge(type + '/' + it.key, row);
    });
  }
  function nodeId(key) { return String(key || '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function viewOn(S) {
    var name = S.name;
    function full(p) { return name + '/' + String(p || ''); }
    return {
      name: name,
      path: function (t) { return full(t); },
      get: function (p) { var s = split(full(p)); return s.key ? tableOf(S, s.table, false)[s.key] : tableOf(S, s.table, false); },
      set: function (p, v) { var s = split(full(p)); if (s.table && s.key) setIn(S, s, v); },
      merge: function (p, f) { var s = split(full(p)); if (s.table && s.key) setIn(S, s, Object.assign({}, tableOf(S, s.table, false)[s.key] || {}, f || {})); },
      del: function (p) { var s = split(full(p)); if (s.table) delIn(S, s); },
      watch: function (p, fn) { return watch(full(p), fn); },
      rows: function (t) { var b = tableOf(S, t, false); return Object.keys(b).map(function (k) { return Object.assign({ key: k }, b[k]); }); },
      seat: function (t, items) {
        (items || []).forEach(function (it) {
          if (!it || it.key == null) return;
          var row = null;
          try { row = JSON.parse(it.label); } catch (e) { row = null; }
          if (row && typeof row === 'object') { var s = split(full(t + '/' + it.key)); setIn(S, s, Object.assign({}, tableOf(S, s.table, false)[s.key] || {}, row)); }
        });
      },
      ready: function (t, now) { return ready(full(t), now); },
      quietly: function (t, on) { quietly(full(t), on); },
      branch: function (t) { return tableOf(S, t, false); },
      row: function (whole, t) { var pre = full(t) + '/'; return String(whole || '').indexOf(pre) === 0 ? String(whole).slice(pre.length) : ''; },
    };
  }
  function at(name) { var S = storeOf(name); return S ? viewOn(S) : null; }
  function storeView(client) { var S = client && client[STORE]; return S ? viewOn(S) : null; }
  function clearStore(client) {
    var S = client && client[STORE];
    if (!S) return;
    Object.keys(S.tables).forEach(function (t) { Object.keys(S.tables[t]).forEach(function (k) { delIn(S, split(S.name + '/' + t + '/' + k)); }); });
    S.bucket = null;
    S.last = new Map();
  }

  var translators = [];
  var seenJobs = new Map();
  function seenKey(job) {
    var d = job.kind === 'permanent' && job.data && typeof job.data === 'object' ? Object.keys(job.data).sort().join(',') : '';
    return d ? job.id + '\n' + d : String(job.id);
  }
  var seenRenames = new Map();
  function one(t, name, arg) { if (typeof t[name] === 'function') { try { t[name](arg, api); } catch (e) {  } } }
  function handOne(t, name, arg, seen) {
    var was = [SEEN, JOB];
    SEEN = seen || '';
    JOB = name === 'onJob' ? arg : null;
    try { one(t, name, arg); } finally { SEEN = was[0]; JOB = was[1]; }
  }
  function translate(t) {
    if (!t || typeof t !== 'object') return function () {};
    translators.push(t);
    var release = function () { var i = translators.indexOf(t); if (i !== -1) translators.splice(i, 1); };
    seenJobs.forEach(function (job, k) { handOne(t, 'onJob', job, k); });
    seenRenames.forEach(function (d) { handOne(t, 'onRename', d, ''); });
    return release;
  }
  function each(name, arg, seen) { translators.slice().forEach(function (t) { handOne(t, name, arg, seen); }); }
  function keep(job) {
    var cmd = job.data && typeof job.data === 'object' ? job.data.command : null;
    if (cmd && typeof cmd === 'object' && cmd.path) {
      var k = String(job.id) + '\npath\n' + String(cmd.path);
      if (cmd.op === 'deleteFile' || cmd.op === 'deleteDirectory') {
        seenJobs.delete(k);
        if (cmd.op === 'deleteDirectory') Array.from(seenJobs.keys()).forEach(function (x) { if (x.indexOf(k + '/') === 0) seenJobs.delete(x); });
        return '';
      }
      seenJobs.set(k, job);
      return k;
    }
    var s = seenKey(job);
    seenJobs.delete(s);
    seenJobs.set(s, job);
    return s;
  }
  function remoteOf(job) {
    var r = job && job.app && job.app.remote;
    if (!r || typeof r !== 'object' || Array.isArray(r)) return;
    var id = String(job.module || '');
    if (!/^[A-Za-z]\w*(\.[A-Za-z]\w*)+$/.test(id)) return;
    var S = storeOf(id);
    if (S) S.remote = r;
    (watchers['remote/' + id] || []).slice().forEach(function (fn) { try { fn('remote/' + id, r); } catch (e) {  } });
  }
  function listsOf(job) {
    var app = job && job.app;
    if (!app || typeof app !== 'object' || Array.isArray(app)) return;
    Object.keys(app).forEach(function (name) {
      var said = app[name];
      if (!said || typeof said !== 'object' || !Array.isArray(said.items)) return;
      var at = 'list/' + String(job.module || '') + '/' + name;
      (watchers[at] || []).slice().forEach(function (fn) { try { fn(at, said); } catch (e) {  } });
    });
  }
  var bareSaid = new Map();
  function taken(job) {
    var app = job.app;
    var id = String(job.module || '');
    if (!onPage || !app || typeof app !== 'object' || Array.isArray(app) || id.indexOf('spirit.') !== 0) return job;
    if (storeOf(id) || (watchers['spirit.job/jobs/' + job.id] || []).length) { bareSaid.delete(String(job.id)); return job; }
    var bare = Object.assign({}, job);
    delete bare.app;
    ['job', 'remote'].forEach(function (k) { if (app[k] !== undefined) { bare.app = bare.app || {}; bare.app[k] = app[k]; } });
    var said = JSON.stringify(Object.assign({}, bare, { updatedAt: 0 }));
    if (bareSaid.get(String(job.id)) === said) return null;
    bareSaid.set(String(job.id), said);
    return bare;
  }
  function onJob(job) {
    if (!job || typeof job !== 'object') return;
    if (job.alive === true && Object.keys(job).length === 2) { each('onJob', job, ''); return; }
    job = taken(job);
    if (!job) return;
    remoteOf(job);
    listsOf(job);
    var seen = onPage && job.id ? keep(job) : '';
    each('onJob', job, seen);
  }
  function onRename(d) {
    if (!d || !d.key) return;
    if (onPage) seenRenames.set(String(d.key), d);
    each('onRename', d, '');
  }
  function onGone(id) {
    if (id == null) return;
    bareSaid.delete(String(id));
    if (onPage) Array.from(seenJobs.keys()).forEach(function (k) { if (k === String(id) || k.indexOf(String(id) + '\n') === 0) seenJobs.delete(k); });
    each('onDelete', { id: String(id) }, '');
  }
  function onSnapshot(jobs) { (jobs || []).forEach(function (job) { onJob(job); }); }
  function quietly(type, on) { quiet[type] = !!on; }
  function ready(type, now) {
    if (now === undefined) return !!readyOf[type];
    readyOf[type] = !!now;
    quiet[type] = false;
    (watchers[type] || []).slice().forEach(function (fn) { try { fn(type, undefined); } catch (e) {  } });
  }

  var NODE_RANK = null;
  if (typeof require === 'function' && typeof module !== 'undefined' && module) {
    var LOADER = spirit;
    NODE_RANK = { bucket: LOADER.requireScript('spirit/listLimiter/script.js').createProbabilityBucket, limits: LOADER.requireScript('spirit/limits/script.js') };
  }
  function ranking() { return NODE_RANK || PAGE_RANK; }
  var PAGE_RANK = { bucket: null, limits: null };
  if (onPage && root.spirit && typeof root.spirit.requireScript === 'function') {
    try { Promise.resolve(root.spirit.requireScript('spirit/listLimiter/script.js')).then(function (m) { PAGE_RANK.bucket = (m && m.createProbabilityBucket) || null; }, function () {  }); } catch (e) {  }
    try { Promise.resolve(root.spirit.requireScript('spirit/limits/script.js')).then(function (m) { PAGE_RANK.limits = m instanceof Error ? null : m || null; }); } catch (e) {  }
  }

  var api = { makeStore: makeStore, getPath: get, setPath: set, mergePath: merge, delPath: del, watchPath: watch, rowsOf: rows, seatRows: seat,
    addTranslator: translate, setQuietly: quietly, readyBranch: ready, byteCap: cap, recordPaths: recording, holdSeats: holding, nodeId: nodeId, viewAt: at, storeView: storeView, clearStore: clearStore,
    takeJob: onJob, takeRename: onRename };
  function makeStore(out, name, make) {
    var o = out && typeof out === 'object' ? out : {};
    if (o[STORE]) return o;
    var S = { name: String(name), tables: Object.create(null), reads: null, remote: undefined, bucket: null, last: new Map() };
    Object.defineProperty(o, STORE, { enumerable: false, configurable: true, value: S });
    var V = viewOn(S);
    S.reads = (typeof make === 'function' && make(V)) || Object.freeze({});
    Object.getOwnPropertyNames(S.reads).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(o, k)) return;
      Object.defineProperty(o, k, Object.getOwnPropertyDescriptor(S.reads, k));
    });
    if (!Object.prototype.hasOwnProperty.call(o, 'handle')) {
      Object.defineProperty(o, 'handle', { enumerable: false, configurable: true, value: function (t) {
        var tb = String(t || '');
        return {
          get path() { return V.path(tb); },
          rows: function () { return V.rows(tb); },
          whole: function () { return V.branch(tb); },
          seat: function (items) { V.seat(tb, items); },
          watch: function (fn) { return V.watch(tb, fn); },
          ready: function (now) { return V.ready(tb, now); },
          whenReconnected: function (fn) { return whenReconnected(fn); },
        };
      } });
    }
    if (!Object.prototype.hasOwnProperty.call(o, 'remote')) {
      Object.defineProperty(o, 'remote', { enumerable: false, configurable: true, get: function () { return S.remote; } });
      Object.defineProperty(o, 'watchRemote', { enumerable: false, configurable: true, value: function (fn) {
        return watch('remote/' + S.name, function (p, r) { if (typeof fn === 'function') fn(r); });
      } });
      Object.defineProperty(o, 'watchList', { enumerable: false, configurable: true, value: function (name, fn) {
        return watch('list/' + S.name + '/' + String(name), function (p, r) { if (typeof fn === 'function') fn(r); });
      } });
    }
    seenJobs.forEach(function (job) { if (job && job.module === S.name && job.app && job.app.remote) S.remote = job.app.remote; });
    return o;
  }

  var sp = root.spirit;
  function relayEvent(ev) { each('onRelay', ev, ''); }
  var reconnected = [];
  function whenReconnected(fn) {
    if (typeof fn !== 'function') return function () {};
    reconnected.push(fn);
    return function () { reconnected = reconnected.filter(function (x) { return x !== fn; }); };
  }
  function onReconnect() { reconnected.slice().forEach(function (fn) { try { fn(); } catch (e) {  } }); }
  api.whenReconnected = whenReconnected;
  if (onPage && sp.eventStream && typeof sp.eventStream.subscribe === 'function') {
    sp.eventStream.subscribe({ onSnapshot: onSnapshot, onUpdate: onJob, onDelete: function (id) { onGone(id); }, onContactRename: onRename, onRelayEvent: relayEvent, onReconnect: onReconnect });
  }
  var followers = [];
  var following = false;
  function followStream(o) {
    if (onPage) return;
    if (o && typeof o.onConnection === 'function') followers.push(o.onConnection);
    var s = root.spirit;
    if (following || !s || !s.eventStream || typeof s.eventStream.subscribe !== 'function') return;
    following = true;
    s.eventStream.subscribe({ onUpdate: onJob, onDelete: function (id) { onGone(id); }, onContactRename: onRename, onRelayEvent: relayEvent,
      onConnection: function (up) { followers.slice().forEach(function (fn) { try { fn(up); } catch (e) {  } }); } });
  }
  api.followStream = followStream;
  makeStore(api, 'spirit', function (HOME) {
    var CARD = 'nodeCard';
    return {
      card: {
        keep: function (fields) {
          if (!fields || typeof fields !== 'object' || fields.ok === false) return;
          var was = HOME.get(CARD + '/self') || {};
          var card = { name: was.name, description: was.description };
          if (fields.name !== undefined) card.name = fields.name;
          if (fields.description !== undefined) card.description = fields.description;
          HOME.set(CARD + '/self', card);
        },
        get: function () { return HOME.get(CARD + '/self') || null; },
        watch: function (fn) { return HOME.watch(CARD + '/self', function (whole, v) { if (typeof fn === 'function') fn(v || null); }); },
      },
    };
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : globalThis));
