'use strict';
// spirit/run/spirit/element/search/app/serverDEBUG/script.js
// ONE SERVER'S DEBUG, A rowFormToggle (goal/G43.15). Andy, box: "when the app is NOT mountable by the node (node.mount==false) it
// hides itself", "configured text: "turn on|off DEBUG <app-label>"", "it will use the OWNER-ONLYE VERB DEBUG in the appServer",
// Q1: it hides while its server is not running. Its contract and its test: ./test/script.md and ./test/serverDEBUG.js.
//
//   spirit.required.spirit.element.search.app.serverDEBUG.create(host, { key }) -> { destroy() }
//
// The state is the server's job's, data.debug, as the node streams it (appServer.js puts it there on every change), read from
// the jobs branch's cache; a press asks the server's DEBUG {on}, and the job's next change redraws it.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js','spirit/app/script.js','spirit/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/app/rowFormToggle/script.js');
  keepAnswer('spirit/app/script.js');
  keepAnswer('spirit/job/script.js');
  function readsOf(p) { var b = ANSWER[p]; return (b && b.client) || null; }

  var LIVE = { running: true, pending: true };

  function create(host, options) {
    var S = window.spirit;
    var key = String((options && options.key) || '');
    // The key is the app's id, its job's module itself (goal/G49.19).
    var module = key;
    var gone = false;
    var serves = false;
    var offJobs = function () {};
    function label() { var A = readsOf('spirit/app/script.js'); var r = A ? A.rows()[key] : null; return (r && r.label) || key; }
    function job() {
      var J = readsOf('spirit/job/script.js');
      return J ? J.find(function (j) { return !!j && j.kind === 'server' && j.module === module && LIVE[j.status] === true; }) : null;
    }
    // WHAT THE SERVER SAID WHEN ASKED (its DEBUG {}): a page opened after the server started finds no job in its cache, since the
    // stream's snapshot came before the jobs cache was loaded; the server's own answer stands in until its job next changes.
    var asked = null;
    function on() { var j = job(); return j ? !!(j.data && j.data.debug === true) : asked === true; }
    function press() {
      var want = !on();
      // Its answer is the toggle's to wait on, busy (goal/G47.1, Q20).
      return Promise.resolve(bound()).then(function (fam) { return fam.DEBUG({ on: want }); }).then(null, function () { /* the job stays */ });
    }
    var t = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(host, { on: false, words: '', press: press });
    t.root.hidden = true;
    // SHOWN OR HIDDEN ONLY WHEN THAT CHANGES (the -browser test's write watch: hidden set again to what it was is still a change of
    // the attribute, and it paints on every row change).
    function shown(on) { if (t.root.hidden === on) t.root.hidden = !on; }
    function paint() {
      if (gone) return;
      if (!serves || (!job() && asked === null)) { shown(false); return; }
      var now = on();
      t.set(now, 'turn ' + (now ? 'off' : 'on') + ' DEBUG ' + label());
      shown(true);
    }
    Promise.resolve(keepAnswer('spirit/job/script.js')).then(function () {
      if (gone) return;
      offJobs = readsOf('spirit/job/script.js').watch(function (id, j) { if (j && j.module === module) asked = null; paint(); });
      paint();
    }, function () { /* no jobs, no server to show */ });
    var offRow = readsOf('spirit/app/script.js').watch(key, function () { paint(); readServes(); });
    // WHETHER IT SERVES, FROM ITS ROW (goal/G49.29, box v15): the app manager's nodeMount, from its server/script.js (the old
    // <name>.json's node.mount is read no more, goal/G49.38). Its server is a branch, bound by its folder (the old api.js is asked no more, goal/G49.38).
    function bound() {
      // Its interface as the spirit object names a folder's parts in one place (spirit.appParts; Andy: "all exeptions are kept to one sincle script"), so no path is glued here (fullPathRules).
      var file = S.appParts(S.slashedPath(key)).script;
      return Promise.resolve(S.requireScript(file));
    }
    function readServes() {
      var A = readsOf('spirit/app/script.js');
      var r = A ? A.rows()[key] || null : null;
      var was = serves;
      serves = !!(r && r.nodeMount === true);
      paint();
      if (!serves || was) return;
      Promise.resolve(bound()).then(function (fam) { return fam.DEBUG({}); }).then(function (got) {
        if (!job()) asked = !!(got && got.debug === true);
        paint();
      }, function () { /* not running: it stays hidden */ });
    }
    Promise.resolve(keepAnswer('spirit/app/script.js')).then(function () { if (!gone) readServes(); }, function () { /* no app rows: nothing to switch */ });
    return { destroy: function () { gone = true; offJobs(); offRow(); t.destroy(); } };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
