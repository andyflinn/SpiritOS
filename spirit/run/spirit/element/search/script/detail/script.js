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
//   spirit.element.search.script.detail.create(container, { script, open(script, kind) }) -> { destroy() }; .view(container, { script, kind }) is a file's own tab (goal/G49.59)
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

  // THE THREE FILES OF A SCRIPT (goal/G49.59, box v21): the script, its own test (the folder test/ beside it, the same file name) and
  // its own md file (the same name, .md).
  function filesOf(file) {
    var dir = file.slice(0, file.lastIndexOf('/') + 1);
    var base = file.slice(file.lastIndexOf('/') + 1);
    return { script: file, test: dir + 'test/' + base, md: dir + 'test/' + base.replace(/\.js$/, '') + '.md' };
  }
  // THE THREE DATES (goal/G49.59): each the modified time of its file, from the file system (spirit.fs.stat, no verb change), painted by
  // the one painter, spirit/time/script.js; a file that is not there leaves its date blank.
  function drawDates(box, file) {
    var f = filesOf(file);
    var lines = [['script last modified', f.script], ['own suite last modified', f.test], ['own md file last modified', f.md]];
    box.innerHTML = '';
    var cells = lines.map(function (l) {
      var line = document.createElement('div');
      line.className = 'testicle-date';
      var name = document.createElement('span');
      name.textContent = l[0] + ': ';
      var value = document.createElement('span');
      line.appendChild(name);
      line.appendChild(value);
      box.appendChild(line);
      return value;
    });
    Promise.all([window.spirit.requireScript('spirit/fs/script.js'), window.spirit.requireScript('spirit/time/script.js')]).then(function (m) {
      lines.forEach(function (l, i) {
        Promise.resolve(m[0].statFile(l[1])).then(function (st) { cells[i].textContent = st && typeof st.mtimeMs === 'number' ? m[1].local(st.mtimeMs) : ''; }, function () { /* a refused stat leaves it blank */ });
      });
    }, function () { /* no painter, no dates */ });
  }
  // WHAT A FILE'S TAB SHOWS (goal/G49.59): the title (the file's full path), the same three dates, and the file below, in the CodeMirror
  // element read only, or, for the md file, in spirit.element.mdViewer. view(container, { script, kind }) -> { destroy() }; kind is
  // 'script', 'test' or 'document'.
  function view(container, options) {
    var file = String((options && options.script) || '');
    var kind = String((options && options.kind) || 'script');
    var f = filesOf(file);
    var shown = kind === 'test' ? f.test : kind === 'document' ? f.md : f.script;
    var gone = false;
    var made = null;
    // THE FILE FILLS WHAT IS LEFT OF ITS PANE (the browser rule for a container: it keeps the size it is given): the title and the dates take their own height, the body the rest, scrolling inside itself.
    container.innerHTML = '<div class="testicle-detail fill" style="overflow:hidden"><div class="testicle-title"></div><div class="testicle-dates"></div>' +
      '<div class="testicle-file-body text-view fill" style="overflow:hidden"></div></div>';
    container.querySelector('.testicle-title').textContent = shown;
    drawDates(container.querySelector('.testicle-dates'), file);
    var body = container.querySelector('.testicle-file-body');
    Promise.all([window.spirit.requireScript('spirit/fs/script.js')]).then(function (m) {
      return m[0].loadFile(shown);
    }).then(function (text) {
      if (gone) return null;
      if (text === null) { body.textContent = 'no such file'; return null; }
      if (kind === 'document') {
        return Promise.resolve(window.spirit.requireScript('spirit/element/mdViewer/script.js')).then(function (md) { if (!gone) made = md.create(body, { text: text }); });
      }
      return Promise.resolve(window.spirit.requireScript('spirit/element/codeMirror.js')).then(function (cm) { if (!gone) return cm.create(body, { mode: 'read', text: text, path: shown }).then(function (c) { made = c; }); });
    }).then(null, function (e) { if (!gone) body.textContent = String((e && e.message) || e || 'the file could not be shown'); });
    return {
      destroy: function () {
        gone = true;
        if (made && typeof made.destroy === 'function') made.destroy();
        made = null;
        container.innerHTML = '';
      },
    };
  }

  function create(container, options) {
    var file = String((options && options.script) || '');
    var gone = false;
    var made = null;
    var release = null;
    // Its box keeps what it holds inside (the box: "an element container always must constrain its children's display to
    // its own size"; overflow not visible).
    container.innerHTML = '<div class="testicle-detail fill" style="overflow:auto"><div class="testicle-title"></div><div class="testicle-own-missing" style="color:#c00"></div><div class="testicle-dates"></div><div class="testicle-buttons"></div>' +
      '<div class="testicle-below fill"></div></div>';
    container.querySelector('.testicle-title').textContent = file;
    if (file) {
      drawDates(container.querySelector('.testicle-dates'), file);
      // THE THREE BUTTONS (goal/G49.59): each opens a tab of the one thing it names, through the open the page hands in.
      var buttons = container.querySelector('.testicle-buttons');
      [['script', '✏️Script'], ['test', '🔴Test'], ['document', '📖Document']].forEach(function (b) {
        var el = document.createElement('button');
        el.type = 'button';
        el.textContent = b[1];
        el.addEventListener('click', function () { if (options && typeof options.open === 'function') options.open(file, b[0]); });
        buttons.appendChild(el);
      });
    }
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
  module.exports = { create: create, view: view };
}());
}());
