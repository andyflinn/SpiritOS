'use strict';
// spirit/run/spirit/client/script.js
// THE FACELESS LAYER (goal/G30.16, box v14-v16). Andy: "we need to view the shell like a transient version of a node. it
// needs a 100% faceless layer", "accurately mirror the exact state of the node that is its partner". The UI is a fast reading
// of this; nothing here touches the page, so it runs and tests in node.
//
// EACH BRANCH'S ROWS AT ITS OWN CLIENT (goal/G49.39, box v12: "one cache, same code on a page and in a node: a branch's rows live
// at spirit.<branch path>.client, as table and row"; "no per-peer level in memory"; "the central map of branches by name goes; the
// store module keeps shared code only"; Andy: "THE IN-MEMORY CACHE IS THE SAME FOR MOTHERFUCKING NODE AND MOTHERFUCKING BROWSER",
// "WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."). This file keeps no branch's rows: a client's store stands on the client
// object itself, which the loader places at spirit.<branch path>.client, and every helper here works on that one store.
//
//   makeStore(out, name, make)  the one way a branch's client keeps its rows: a store for the branch named (its spirit path,
//                   spirit.app.desk), set on out, the object the client puts out; make(V) runs once with the store's view and
//                   answers the client's reads, which go onto out. Answers out.
//   a path          '<branch path>/<table>/<row>' (a row may hold slashes, a file's path does); '<branch path>/<table>' is the
//                   table. The branch path names the client whose store holds it, found at its place on the spirit object.
//   setPath(path, v)    the one write;  mergePath(path, f)  set(path, the value there with f's fields over it);  delPath(path)
//   watchPath(path, fn) the only event handling: fn(path, value) when that path is written, and for a table's watch when any row
//                   of it is; value undefined on a delete. Answers the unwatch.
//   rowsOf(table)   the table as [{ key, ...value }], what a list draws (a view: ranking is the list's)
//   readyBranch(table)   true once the stream has handed the whole table over (files: the watcher's treeComplete)
//   seatRows(table, items)  a search answer's items ({ key, label: json }) merged in like any event
//   viewAt(name)    a branch's view of its own store: get, set, merge, del, watch, rows, seat, ready, quietly and branch take
//                   '<table>/<row>' and '<table>', and path(table) is the table's whole path, for a list that is a view of it
//   nodeId(key)     a public key in base64url, as a cache file names its remote
//
//   followStream(o)       a server's ask for its own node's events (goal/G43.5): the one stream, into the translators; on a page it
//                   is fed anyway. o.onConnection(up) is told each time the stream comes up or goes down.
//   addTranslator(t)    a type's translator (goal/G30.20, G41.16): t.onJob(job, D), t.onRename(d, D), t.onDelete(gone, D),
//                   t.onRelay(event); answers its release; every one ends in set, merge or del. This file knows no type.
//   recordPaths(fn)   the paths fn wrote (set, merge, del), so a stream's row can take what it wrote with it (goal/G41.12)
//   byteCap(n?)       the cap of one client's cache: reads it, or sets it in a process
//
// ONE CLIENT, ONE BUCKET OF 1 MB (goal/G49.39, box v12: "each client cache is a listLimiter bucket of 1 MB (1024 x 1024 bytes): each
// row weighed once as it is seated, the lowest-ranked dropped; no byte tally beside it"; Andy: "THE CAP WILL BE REDUCED TO 1
// MEGABYTE.", and of the limitless page cache: "SPECIFICALLY TESTICLE SESSIONS"): every row written into a client's store is seated
// in that client's probabilityBucket of limits' CACHE_MAX bytes, at the client's own probability for it (its probability(job),
// from 0 to 1) or at 1 when it gives none, so the newest is kept (Andy, G49.8 Q1: "with the newest row highest where it gives none?
// Absolutely"). A row the bucket pushes out goes, told as a delete, unless a later write of the same row stands in it. The same on a
// page and in a node.
(function (root) {
  var watchers = Object.create(null);   // path -> [fn]
  var readyOf = Object.create(null);
  var quiet = Object.create(null);      // a table being filled without telling (the tree arriving)
  var onPage = !!(root.spirit && typeof root.spirit.isBrowser === 'function' && root.spirit.isBrowser());
  var STORE = '_store';                 // where a client object holds its store, not enumerable
  function capDefault() { var L = ranking().limits; return L && L.CACHE_MAX ? L.CACHE_MAX : 1024 * 1024; }
  var CAP = 0;                          // limits' CACHE_MAX once asked, or what a process set
  function cacheMax() { return CAP || capDefault(); }

  // A path cut where the stores are: the branch path, the table, and the row, which may hold slashes. type is the table's whole
  // path, the unit every watch, ready and quiet is kept by.
  function split(path) {
    var parts = String(path || '').split('/');
    var s = { name: parts[0] || '', table: parts[1] || '', key: parts.slice(2).join('/') };
    s.type = s.name + '/' + s.table;
    return s;
  }
  // THE STORE OF A BRANCH, AT ITS CLIENT'S PLACE (box v12): spirit.<branch path>.client, as the loader placed it; null while it
  // is not there. Nothing here keeps a list of them.
  function storeOf(name) {
    var o = root.spirit;
    var segs = String(name || '').split('.');
    if (segs[0] !== 'spirit') return null;
    for (var i = 1; i < segs.length && o; i += 1) o = o[segs[i]];
    var c = o && o.client;
    return c && c[STORE] ? c[STORE] : null;
  }
  // A READ MAKES NOTHING: a table not there answers empty, and only a write grows a store.
  var NONE = Object.freeze(Object.create(null));
  function tableOf(S, t, make) { return S.tables[t] || (make ? (S.tables[t] = Object.create(null)) : NONE); }
  function branch(path) {
    var s = split(path);
    var S = storeOf(s.name);
    return S && s.table ? tableOf(S, s.table, false) : NONE;
  }
  function tell(type, key, value) {
    if (quiet[type]) return;
    (watchers[type + '/' + key] || []).slice().forEach(function (fn) { try { fn(type + '/' + key, value); } catch (e) { /* one reader's fault */ } });
    (watchers[type] || []).slice().forEach(function (fn) { try { fn(type + '/' + key, value); } catch (e) { /* one reader's fault */ } });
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
    if (!(s.key in b)) return;
    delete b[s.key];
    S.last.delete(s.type + '/' + s.key);
    tell(s.type, s.key, undefined);
  }
  function del(path) {
    var s = split(path);
    var S = storeOf(s.name);
    if (!S || !s.table) return;
    delIn(S, s);
  }
  // THE BUCKET (box v12): each write seated once, weighed as its path and its value; one the bucket pushes out goes, if it is still
  // the last write of its row. The job it came with, kept on a page for a late translator, goes with it.
  var SEEN = '';                        // the seen job a write belongs to, while a job is handed over
  var JOB = null;                       // the job being handed over, which the client weighs
  function seated(S, path, value) {
    var make = rowBucket();
    if (!make) return;
    if (!S.bucket) { S.bucket = make(cacheMax()); S.seated = 0; }
    var p = 1;
    var weigh = S.reads && typeof S.reads.probability === 'function' ? S.reads.probability : null;
    if (weigh && JOB) { try { p = Number(weigh(JOB)); } catch (e) { p = 1; } if (!(p >= 0 && p <= 1)) p = 1; }
    var entry = { path: path, p: p, seen: SEEN, job: SEEN ? seenJobs.get(SEEN) : null, toJSON: function () { return [path, value]; } };
    S.last.delete(path);
    S.last.set(path, entry);
    seatEntry(S, entry, false);
  }
  // A ROW WRITTEN AGAIN LEAVES ITS OLD WRITE IN THE BUCKET, still weighed (goal/G49.39, wsl's red: spirit.fs's event list, written
  // again with every file, filled the job store's 1 MB with its old copies and pushed every other job out). So before the bucket
  // pushes out a live row while it holds old writes, it is seated again from the live writes alone, oldest first, each at its own
  // probability; only what then does not fit goes. Still the one bucket that weighs each row.
  function seatEntry(S, entry, again) {
    S.seated += 1;
    var out = S.bucket.seatFor(entry.p, entry);
    // WHAT THE BUCKET HOLDS IS COUNTED AS IT HOLDS IT (goal/G49.41, wsl's find: 1400 rows 2.5 s, 5200 rows 25 s): an entry pushed
    // out, or turned away, leaves the count, so S.seated past S.last.size means old writes still held, never rows long gone; it
    // counted every seat ever made, so past the first push every new row rebuilt the whole bucket.
    S.seated -= out === false ? 1 : out.length;
    var gone = (out === false ? [entry] : out).filter(function (g) { return S.last.get(g.path) === g; });
    if (gone.length && !again && S.seated > S.last.size) {
      S.bucket = rowBucket()(cacheMax());
      S.seated = 0;
      Array.from(S.last.values()).forEach(function (e) { seatEntry(S, e, true); });
      return;
    }
    gone.forEach(function (g) { dropped(S, g); });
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
  var askedBucket = false;
  // ITS BUCKET IT LOADS ITSELF (wsl's red 9b493e97; the rule that a part loads what it uses): on a page spirit/listLimiter/script.js is
  // asked for once, so a page where nothing else loaded it is capped too; the rows before it lands stay uncapped.
  function rowBucket() {
    if (!makeBucket) { var r = ranking(); makeBucket = typeof r.bucket === 'function' ? r.bucket : null; }
    if (!makeBucket && !askedBucket && root.spirit && typeof root.spirit.requireScript === 'function') {
      askedBucket = true;
      try { Promise.resolve(root.spirit.requireScript('spirit/listLimiter/script.js')).then(null, function () { askedBucket = false; }); } catch (e) { askedBucket = false; }
    }
    return makeBucket;
  }
  function cap(n) {
    if (n === undefined || onPage || !(Number(n) > 0)) return cacheMax();
    CAP = Number(n);
    return CAP;
  }
  // WHAT A WRITE TOUCHED (goal/G41.12): a stream's client keeps each row with the paths it wrote, so a row its cache sheds, or a
  // full push replaces, takes those with it (appServer). recordPaths(fn) answers every path fn set, merged or deleted, once each,
  // in order; a recording inside another counts for both.
  var recorders = [];
  function recorded(path) {
    recorders.forEach(function (r) { if (!r.seen[path]) { r.seen[path] = true; r.paths.push(path); } });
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
  // A public key as a cache file names its remote: base64url (Andy, Q8: "Shall the server key ... and in the cache file name be
  // base64url, - for + and _ for /?" "yes."), without the padding, as Buffer's base64url writes it.
  function nodeId(key) { return String(key || '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  // A BRANCH'S VIEW OF ITS OWN STORE: what its client or its row element addresses, its tables alone, so no reader spells a path.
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
      // The row's own key back from a whole path this view wrote, or '' when it is not this view's.
      row: function (whole, t) { var pre = full(t) + '/'; return String(whole || '').indexOf(pre) === 0 ? String(whole).slice(pre.length) : ''; },
    };
  }
  function at(name) { var S = storeOf(name); return S ? viewOn(S) : null; }
  // A CLIENT'S OWN STORE, BY THE CLIENT ITSELF (goal/G49.39, wsl's red): what a process holds a client by, its view and its emptying,
  // whether or not the loader placed it where a path finds it.
  function storeView(client) { var S = client && client[STORE]; return S ? viewOn(S) : null; }
  function clearStore(client) {
    var S = client && client[STORE];
    if (!S) return;
    Object.keys(S.tables).forEach(function (t) { Object.keys(S.tables[t]).forEach(function (k) { delIn(S, split(S.name + '/' + t + '/' + k)); }); });
    S.bucket = null;
    S.seated = 0;
    S.last = new Map();
  }

  // ── THE TRANSLATORS ARE THE TYPES' (goal/G30.20) ─────────────────────────────────────────────────────────────
  // Each branch's client registers here what it makes of the stream's events: addTranslator({ onJob(job, D), onRename(d, D),
  // onDelete(gone, D), onRelay(event) }). This file knows no type.
  // A TYPE LOADED LATE IS HANDED ITS DATA WHOLE (goal/G41.3, Q4: the translators are lazy, each loading with its app): on a page
  // every job as it now stands and every rename are kept as the stream hands them, and a translator registered later is handed
  // them all at once, so its tables are whole. A process's translator comes with its server, before any row, so nothing is kept
  // there. A job whose rows its client's bucket pushed out is no longer kept (seated, above).
  var translators = [];
  var seenJobs = new Map();             // job id (and kind of news, or path) -> the job as it now stands (a page only)
  // ONE OF THE NODE'S OWN JOBS CARRIES ONE KIND OF NEWS PER EVENT (goal/G43.20, box: "each event only its own news"): spirit.app
  // its app list or a face part, spirit its stats or its join steps. So such a job is kept once per kind, told by the fields its
  // data carries, and a translator registered later is handed every kind, not only the newest event.
  function seenKey(job) {
    var d = job.kind === 'permanent' && job.data && typeof job.data === 'object' ? Object.keys(job.data).sort().join(',') : '';
    return d ? job.id + '\n' + d : String(job.id);
  }
  var seenRenames = new Map();          // key -> the last rename (a page only)
  function one(t, name, arg) { if (typeof t[name] === 'function') { try { t[name](arg, api); } catch (e) { /* one type's fault */ } } }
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
  // A JOB WHOSE UPDATES EACH CARRY A PATH IS KEPT ONCE PER PATH (goal/G47.1, Andy: "ALL, then the choice is 1."): the node's files
  // come as one job, spirit.fs, one update per file, and a job kept only as it last stood handed a client loaded late its last file
  // alone, and then the tree's end. So the tree is kept as it stands: a file's update under its path, a file's delete taking its path
  // out, a folder's delete every path under it; any other update of a job is kept as it last stood, moved after what came before
  // it, so the tree's end is handed after its files.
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
  // EVERY SERVER'S remote ROW, FILED HERE ONCE (goal/G47.5; Andy: "all, agreed. spirit/client/script.js", not a server's own data.js,
  // which "would have to be duplicated for all servers"): a server publishes { remote: { current, items, more } } as a job of its
  // module, its id spirit.app.<name>; it is kept on that branch's store, a later row replacing it, and told to whoever watches
  // remote/<that id> (the title bar's Remote dropdown, spirit/element/panel/script.js). A client not loaded yet finds it among the
  // jobs a page kept, when it makes its store.
  function remoteOf(job) {
    var r = job && job.app && job.app.remote;
    if (!r || typeof r !== 'object' || Array.isArray(r)) return;
    var id = String(job.module || '');
    if (!/^[A-Za-z]\w*(\.[A-Za-z]\w*)+$/.test(id)) return;
    var S = storeOf(id);
    if (S) S.remote = r;
    (watchers['remote/' + id] || []).slice().forEach(function (fn) { try { fn('remote/' + id, r); } catch (e) { /* one reader's fault */ } });
  }
  // Every job is handed over, data or none: each translator reads what it needs.
  function onJob(job) {
    if (!job || typeof job !== 'object') return;
    remoteOf(job);
    var seen = onPage && job.id ? keep(job) : '';
    each('onJob', job, seen);
  }
  function onRename(d) {
    if (!d || !d.key) return;
    if (onPage) seenRenames.set(String(d.key), d);
    each('onRename', d, '');
  }
  // A JOB GONE FROM THE STREAM (goal/G41.28): every translator is told { id }, so a client that keeps the job itself lets it go.
  function onGone(id) {
    if (id == null) return;
    if (onPage) Array.from(seenJobs.keys()).forEach(function (k) { if (k === String(id) || k.indexOf(String(id) + '\n') === 0) seenJobs.delete(k); });
    each('onDelete', { id: String(id) }, '');
  }
  // A SNAPSHOT IS A CONNECT (spirit.eventStream hands one on every open of the stream, the first and each reconnect). THE CACHE IS
  // NOT WIPED (goal/G47.1, box v148: "on a reconnect spirit/client/script.js forgets nothing; the snapshot's jobs are laid over what is
  // kept, and every app's rows stay"; Andy: "THE FUCKING CACHE IS NOT WIPED OUT."): each job the snapshot brings is laid over it.
  function onSnapshot(jobs) { (jobs || []).forEach(function (job) { onJob(job); }); }
  // A table filled without telling (the file tree arriving), then one word to its watchers.
  function quietly(type, on) { quiet[type] = !!on; }
  function ready(type, now) {
    if (now === undefined) return !!readyOf[type];
    readyOf[type] = !!now;
    quiet[type] = false;
    (watchers[type] || []).slice().forEach(function (fn) { try { fn(type, undefined); } catch (e) { /* one reader's fault */ } });
  }

  // THE RANKING PARTS, IN NODE BY require AND ON A PAGE AS spirit.requireScript HANDED THEM BACK (goal/G49.23).
  function ranking() {
    if (typeof require === 'function' && typeof module !== 'undefined' && module) {
      return { bucket: require('../script.js').requireScript('spirit/listLimiter/script.js').createProbabilityBucket, limits: require('../script.js').requireScript('spirit/limits/script.js') };
    }
    return PAGE_RANK;
  }
  // ON A PAGE, WHAT THE CACHE NEEDS, REQUIRED AS THIS FILE RUNS (rule/26: a part loads what it uses), kept as each comes back.
  var PAGE_RANK = { bucket: null, limits: null };
  if (onPage && root.spirit && typeof root.spirit.requireScript === 'function') {
    // Each by its path written out whole (the general rule: a requireScript is handed one full path as one string).
    [[function () { return root.spirit.requireScript('spirit/listLimiter/script.js'); }, function (m) { PAGE_RANK.bucket = (m && m.createProbabilityBucket) || null; }],
      [function () { return root.spirit.requireScript('spirit/limits/script.js'); }, function (m) { PAGE_RANK.limits = m || null; }]].forEach(function (x) {
      try { Promise.resolve(x[0]()).then(x[1], function () { /* not there: no cap yet */ }); } catch (e) { /* not there */ }
    });
  }

  // A HELPER'S NAME HOLDS A CAPITAL, so it is no word and no branch's verb can land on it (goal/G43.7; Andy: "all the helperFunctions
  // in objects like spirit.data should potential "words" the should have a capital in it"). A view viewAt() hands back is no such object.
  var api = { makeStore: makeStore, getPath: get, setPath: set, mergePath: merge, delPath: del, watchPath: watch, rowsOf: rows, seatRows: seat,
    addTranslator: translate, setQuietly: quietly, readyBranch: ready, byteCap: cap, recordPaths: recording, nodeId: nodeId, viewAt: at, storeView: storeView, clearStore: clearStore,
    // For a suite: the stream's events fed by hand.
    takeJob: onJob, takeRename: onRename };
  // A BRANCH'S STORE, ON ITS CLIENT (box v12): set on out, the object the client puts out, which the loader places at the branch's
  // path; make(V) runs once, with the store's view, and what it answers, the client's reads, go onto out, a getter as a getter. A
  // client that runs again (on a page, once the store has loaded) keeps the store it made.
  //   out.handle(table)  { path, rows(), whole(), seat(items), watch(fn), ready(now), whenReconnected(fn) } for one of its own
  //                      tables, for a generic element (the search, a row form, the panel), which asks for no store
  //   out.remote, out.watchRemote(fn)  the row its server last published, and fn(row) on every new one (the Remote dropdown)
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
          // fn() once the node's stream is back after it dropped, so a search asks again by itself; answers its release.
          whenReconnected: function (fn) { return whenReconnected(fn); },
        };
      } });
    }
    if (!Object.prototype.hasOwnProperty.call(o, 'remote')) {
      Object.defineProperty(o, 'remote', { enumerable: false, configurable: true, get: function () { return S.remote; } });
      Object.defineProperty(o, 'watchRemote', { enumerable: false, configurable: true, value: function (fn) {
        return watch('remote/' + S.name, function (p, r) { if (typeof fn === 'function') fn(r); });
      } });
    }
    // Its remote row from a job a page kept before it loaded.
    seenJobs.forEach(function (job) { if (job && job.module === S.name && job.app && job.app.remote) S.remote = job.app.remote; });
    return o;
  }

  // FED BY THE PAGE'S ONE STREAM, spirit.eventStream.subscribe (goal/G40.6). A relay's own events go to whichever translator keeps
  // them (onRelay), as everything else on that stream does.
  var sp = root.spirit;
  function relayEvent(ev) { each('onRelay', ev, ''); }
  // A RECONNECT, SAID TO WHOEVER ASKS (goal/G47.1, the box, "Reload Problems with the face": "on a reconnect every search a page
  // shows ... runs once more"): the searches hear it here, since only this file takes the node's stream. whenReconnected(fn) answers
  // its release.
  var reconnected = [];
  function whenReconnected(fn) {
    if (typeof fn !== 'function') return function () {};
    reconnected.push(fn);
    return function () { reconnected = reconnected.filter(function (x) { return x !== fn; }); };
  }
  function onReconnect() { reconnected.slice().forEach(function (fn) { try { fn(); } catch (e) { /* one reader's fault */ } }); }
  api.whenReconnected = whenReconnected;
  if (onPage && sp.eventStream && typeof sp.eventStream.subscribe === 'function') {
    sp.eventStream.subscribe({ onSnapshot: onSnapshot, onUpdate: onJob, onDelete: function (id) { onGone(id); }, onContactRename: onRename, onRelayEvent: relayEvent, onReconnect: onReconnect });
  }
  // A SERVER THAT NEEDS ITS OWN NODE'S EVENTS ASKS FOR THEM HERE (goal/G43.5; Andy: "the rule covers everything, apps, element"):
  // follow({ onConnection(up) }): the one stream, opened at the first ask, into the same translators. No snapshot.
  var followers = [];
  var following = false;
  function follow(o) {
    if (onPage) return;
    if (o && typeof o.onConnection === 'function') followers.push(o.onConnection);
    // Asked now, not at load: this file may be required before the spirit object has its events.
    var s = root.spirit;
    if (following || !s || !s.eventStream || typeof s.eventStream.subscribe !== 'function') return;
    following = true;
    s.eventStream.subscribe({ onUpdate: onJob, onDelete: function (id) { onGone(id); }, onContactRename: onRename, onRelayEvent: relayEvent,
      onConnection: function (up) { followers.slice().forEach(function (fn) { try { fn(up); } catch (e) { /* one reader's fault */ } }); } });
  }
  api.followStream = follow;
  // THE SPIRIT BRANCH'S OWN READS (goal/G49.23, box v22 Part 2: "spirit/client/script.js is the spirit branch's client: the spirit
  // branch's own rows on the spirit branch, and the code every branch's client keeps its rows with"): what a client knows of its node
  // itself, on its own store, which stands on this file's object at spirit.client.
  //   card.keep(fields)  the node's card (spirit.card's answer, or one field a save stored), merged;  card.get()  it or null;
  //   card.watch(fn)     fn(card) on every change, answering its release
  //   keepTree(tree, index, party)  the api answer kept, index being apiTreeIndex (servers(tree), verbs(tree, name)), party '' for
  //                      this node's own, else the peer's key or relay's address that answered it (the introSpector's): a peer's
  //                      tree is a table of its own, the party in its name, never a level per node
  //   branches(party)  branch -> row;  verbs(party)  'branch.verb' -> row
  //   treeBranch, verbsBranch  this node's whole paths, for a list that is a view of one;  treeBranchOf(party), verbsBranchOf(party)
  makeStore(api, 'spirit', function (HOME) {
    var CARD = 'nodeCard';
    function tree(party) { var p = String(party || ''); return p ? 'apiTree@' + nodeId(p) : 'apiTree'; }
    function verbsOf(party) { var p = String(party || ''); return p ? 'apiVerbs@' + nodeId(p) : 'apiVerbs'; }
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
      keepTree: function (t, index, party) {
        var I = index;
        if (!I) return;
        var TREE = tree(party);
        var VERBS = verbsOf(party);
        var names = t ? I.servers(t) : [];
        var verbs = {};
        names.forEach(function (name) { I.verbs(t, name).forEach(function (v) { verbs[name + '.' + v] = { branch: name, name: v }; }); });
        Object.keys(HOME.branch(TREE)).forEach(function (k) { if (names.indexOf(k) === -1) HOME.del(TREE + '/' + k); });
        Object.keys(HOME.branch(VERBS)).forEach(function (k) { if (!verbs[k]) HOME.del(VERBS + '/' + k); });
        names.forEach(function (name) { HOME.set(TREE + '/' + name, { name: name }); });
        Object.keys(verbs).forEach(function (k) { HOME.set(VERBS + '/' + k, verbs[k]); });
      },
      branches: function (party) { return HOME.branch(tree(party)); },
      verbs: function (party) { return HOME.branch(verbsOf(party)); },
      get treeBranch() { return HOME.path(tree('')); },
      get verbsBranch() { return HOME.path(verbsOf('')); },
      treeBranchOf: function (party) { return HOME.path(tree(party)); },
      verbsBranchOf: function (party) { return HOME.path(verbsOf(party)); },
    };
  });
  // WHAT IT HANDS OUT GOES THROUGH THE LOADER (goal/G49.23, box v21: objects stand in the spirit object): its module box on a page as
  // in node; the loader places it at its path, spirit.client, and places nothing else.
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : globalThis));
