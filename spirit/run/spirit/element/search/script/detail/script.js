'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
// spirit/run/spirit/element/search/script/detail/script.js
// THE SCRIPT DETAIL, AN ELEMENT OF ITS OWN (goal/G47.1, box v134-135: "every part of testicle's face is an element of its own,
// just spirit/app/testicle/element/<element-name>.js", "element/scriptDetail.js (the script tab's file detail)"; Andy: "what
// you're doing with this monolith style of coding, your avoiding precise quality control"). It was fileDetail in
// ../element.js. Its test: ./test/script.js.
//
//   spirit.element.search.script.detail.create(container, { script }) -> { destroy() }
//
// THE FILE DETAIL (goal/G47.1, the UI cycle). The box: "The detail shows as title row the full file name, and below it a
// standard testicle.suite.search", "The tab opens first, with its title line; then file.get runs, and below the title line it
// shows either the error file.get gives (\"not a production script\", \"no such file\") or the suite search for that file".
// THE OWN TEST, IN RED WHEN MISSING (the box: "A script tab shows, right under its title line, the name of the script's own
// test in red when that test is missing on disc: the folder test/ beside the script, the same file name", "When the own test
// is there, nothing shows in that place"), known by the script's suite rows in testicle's suite table (goal/G49.58), once they have been asked.
// Mounted with no script it draws its empty box and asks nothing.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/suite/script.js');
  // ITS APP'S INTERFACE AND DATA, IT LOADS ITSELF (goal/G47.1, box v142: "all of testicle's elements must subscribe to the data they
  // display"; box v140; rule 26): testicle's script.js and its cache manager, client/script.js, which the page's one stream feeds; mounted
  // alone, on a page nothing else loaded them on, it has them.
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the suite search and testicle's interface.
  var parts = Promise.all(['spirit/element/search/suite/script.js', 'spirit/app/testicle/script.js'].map(function (p) { return S.requireScript(p); }));
  // A NODE WITH NO TESTICLE refuses its interface: the detail says so below its title; the refusal is never left unhandled.
  parts.catch(function () {});

  function create(container, options) {
    var file = String((options && options.script) || '');
    var gone = false;
    var made = null;
    var release = null;
    // Its box keeps what it holds inside (the box: "an element container always must constrain its children's display to
    // its own size"; overflow not visible).
    container.innerHTML = '<div class="testicle-detail fill" style="overflow:auto"><div class="testicle-title"></div>' +
      '<div class="testicle-own-missing" style="color:#c00"></div><div class="testicle-below fill"></div></div>';
    container.querySelector('.testicle-title').textContent = file;
    var below = container.querySelector('.testicle-below');
    var ownLine = container.querySelector('.testicle-own-missing');
    if (file) {
      var own = file.slice(0, file.lastIndexOf('/') + 1) + 'test/' + file.slice(file.lastIndexOf('/') + 1);
      // THE OWN TEST IS KNOWN BY THE SUITE TABLE (goal/G49.58, the box "Script search cleanup", step 4: every part reads testicle's tables): the table keeps a suite row for a
      // script's own test while that file is on disc and drops it when it goes, so the script's suite rows say whether it is there. Said once they have been asked.
      var loaded = false;
      var drawOwn = function () {
        var T = keptRows('spirit/app/testicle/script.js');
        if (gone || !T || !loaded) return;
        var rows = T.rows('suite') || {};
        var has = Object.keys(rows).some(function (k) { var r = rows[k]; return r && r.script === file && r.suite === own && !r.deleted; });
        ownLine.textContent = has ? '' : own;
      };
      var asked = function () {
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['suite.search']({ script: file, text: '' })).then(function (b) {
          var T = keptRows('spirit/app/testicle/script.js');
          if (T) T.keep('suite', ((b && b.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }).filter(Boolean));
          loaded = true;
          drawOwn();
        });
      };
      parts.then(function () {
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['script.get']({ script: file }));
      }).then(function () {
        if (gone) return;
        made = ANSWER['spirit/element/search/suite/script.js'].create(below, { script: file });
        asked().then(function () { var T = keptRows('spirit/app/testicle/script.js'); if (!gone && T && T.suite) release = T.suite.watch(function () { drawOwn(); }); }, function () { /* the suites are listed below */ });
      }, function (e) {
        if (gone) return;
        below.textContent = String((e && e.message) || e || 'script get failed');
      });
    }
    return {
      destroy: function () {
        gone = true;
        if (typeof release === 'function') release();
        release = null;
        if (made && typeof made.destroy === 'function') made.destroy();
        made = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
}());
