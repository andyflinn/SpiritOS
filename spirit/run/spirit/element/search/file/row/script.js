'use strict';
// spirit/run/spirit/element/search/file/row/script.js
// ONE FILE OR FOLDER, AS A ROW ELEMENT (goal/G30.18). Its subject is a path; its fields icon, name, size and changed;
// it reads the node's file tree as the fs branch's cache manager keeps it (spirit.fs.client, goal/G41.28), which the
// spirit.fs's stream keeps, so a change to a file repaints that file's cells and nothing else. row.js does the
// shared work; this file says what a file is.
//
// THE DISPATCH OF FILES: one watch on the file tree for every file row on the page, and an index by path. A row registers
// on create and leaves on destroy.
//
// Actions: open (the viewer the page hands in, ctx.open, or the text launcher) and remove (fs.delete). An action asks
// and paints nothing: the spirit.fs job's own event repaints, or marks the row gone. expandInfo asks fs.stat, once;
// no annotations, which are the node's only (goal/G43.20).
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fstat/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/time/script.js');
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/word/script.js');
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (goal/G41.3; Andy: "lazy-load, is a tree...."): its tree, through spirit.requireScript.
  // goal/G41.23: a file's icon is the icon element (spirit/element/icon/script.js), loaded here too.
  // goal/G43.17: a file's icon is its kind's, which fstat says.
  if (window.spirit.requireScript) ['spirit/element/row/script.js', 'spirit/element/icon/script.js', 'spirit/word/script.js', 'spirit/element/fstat/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var files = null;

  // THE NODE'S FILE TREE IS THE fs BRANCH'S CACHE (goal/G41.28): its translator and its branch are the branch's own
  // client's (spirit/fs/client/script.js), which this element loads itself (rule/26), with the data set
  // it fills; a row reads spirit.fs.client.
  var storeReady = Promise.resolve(window.spirit.readyPromise);
  // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the files are the reads of the fs branch
  // spirit.requireScript handed back, at its client.
  function fsReads() { var b = ANSWER['spirit/fs/script.js']; return (b && b.client) || null; }
  // Asked as this file runs, so it is part of this file's tree: whoever requires this element has the manager with it.
  var fsReady = Promise.all([keepAnswer('spirit/fs/script.js'), storeReady]).then(function () { return fsReads(); });

  // ICONS AS THEMSELVES (goal/G30.21): the glyph is written, never a key into a table.
  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  // AN ICON THAT STANDS ALONE IS THE ICON ELEMENT (goal/G41.23; Andy, goal/G41.21: "this element will replace icons painting
  // all shell elements and apps."): made by icon.create and handed on as its markup, since a cell is painted as text; the
  // glyph as plain text while icon.js has not loaded.
  function iconHtml(glyph) {
    var I = ANSWER['spirit/element/icon/script.js'];
    if (!I || typeof I.create !== 'function' || typeof document === 'undefined') return esc(glyph);
    var hold = document.createElement('span');
    I.create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function iconOf(p) { return ANSWER['spirit/element/fstat/script.js'] && typeof ANSWER['spirit/element/fstat/script.js'].iconOf === 'function' ? ANSWER['spirit/element/fstat/script.js'].iconOf(p) : '❔'; }
  function bytes(n) {
    var f = window.spirit && spirit.formatBytes;
    return typeof n !== 'number' ? '' : (f ? f(n) : n + ' B');
  }
  function when(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    // PAINTED BY THE ONE SHARED PAINTER, spirit/time/script.js local(ms) (goal/G49.59, dates everywhere).
    var T = ANSWER['spirit/time/script.js'];
    return isNaN(d.getTime()) || !T ? String(iso) : T.local(d.getTime());
  }

  // THE RESERVED WORDS IN COLOUR (goal/G43.4; Andy, the box: a path element coloured "if their names match a reserved word
  // AND the browsers spirit object contains the corresponding javascript Object at that path.", another colour "if folders
  // and the browser spirit object disagree."; "the colors will follow word.json changes live."). Each element of a path under spirit/: its name up to the first dot against the word system, its object on
  // the spirit object at that path. spirit itself always holds; a name that is no reserved word has no colour.
  // A word that holds is light blue (goal/G43.18; Andy: "file app: please change the green colored paths/files in light blue instead.").
  // Where the folders and the spirit object disagree it is light purple, not red (goal/G43.18; Andy: "ONLY REPLACE RED WITH
  // LIGHT PURPLE, KEEP THE BLUE"; red is kept for the next part of the mission).
  var WORD_COLOUR = { holds: '#87cefa', red: '#d8b4fe' };
  function wordColours(p) {
    var parts = String(p || '').split('/');
    if (parts[0] !== 'spirit' || !(ANSWER['spirit/word/script.js'] || {}).check) return Promise.resolve({});
    var out = { spirit: WORD_COLOUR.holds };
    return Promise.all(parts.slice(1).map(function (part, i) {
      var stem = part.split('.')[0];
      return ANSWER['spirit/word/script.js'].check(parts.slice(0, i + 1).join('.'), stem).then(function (word) {
        if (!word) return;
        var at = window.spirit;
        parts.slice(1, i + 1).forEach(function (up) { at = at ? at[up.split('.')[0]] : undefined; });
        var held = at ? at[word] : undefined;
        out[part] = held && (typeof held === 'object' || typeof held === 'function') ? WORD_COLOUR.holds : WORD_COLOUR.red;
      });
    })).then(function () { return out; });
  }
  function wordSpan(text, name, colours) {
    var c = colours && colours[name];
    return c ? '<span style="color:' + c + '">' + esc(text) + '</span>' : esc(text);
  }
  function dirHtml(dir, colours) {
    return dir.split('/').filter(Boolean).map(function (part) { return wordSpan(part, part, colours) + '/'; }).join('');
  }

  function known(p) { var F = fsReads(); return F ? F.file(p) : null; }
  // A write to the fs branch's files, by path, to the rows that show that path; its release answered to the index, which lets it go
  // with the kind's last row (row.index).
  // Made once the fs branch's manager is on the page; let go at once if the index lets it go first.
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(F) {
      if (gone || !F || off) return;
      off = F.watch(function (p, v) {
        if (!p) return;
        idx.forKey(p).forEach(function (el) {
          if (!v) { el.apply({ gone: true }); el.leave(); }
          else el.apply({ kind: v.kind, size: v.size, modified: v.modified, core: v.core === true, gone: false });
        });
      });
    }
    // At once when the manager is on the page already, so a change in the tick a row mounts is heard.
    listen(fsReads());
    if (!off) fsReady.then(listen);
    return function () { gone = true; if (typeof off === 'function') off(); };
  }

  function index() { files = files || ANSWER['spirit/element/row/script.js'].index(dispatch); return files; }

  function create(row) {
    var r = row || {};
    var p = String(r.path || '');
    var k = known(p) || {};
    var el = ANSWER['spirit/element/row/script.js'].create({
      kind: 'file',
      key: p,
      index: index(),
      row: { path: p, name: p.slice(p.lastIndexOf('/') + 1), kind: r.kind || k.kind || 'file',
        size: r.size !== undefined ? r.size : k.size, modified: r.modified || k.modified, core: (r.core !== undefined ? r.core : k.core) === true, gone: false, open: r.open === true },
      fields: [
        // ONE CELL: the indent, the icon, then where it lives and what it is (goal/G30.16). The depth rides along (one per
        // slash) for a tree view to indent; the folders dimmed, the name at full strength (a list of bare names read as if
        // every file sat at the top). A tree view hides the folders, the indent saying them.
        // A CORE FILE'S NAME IN YELLOW (goal/G30.21), the node's word on the spirit.fs job's command.
        { name: 'name', from: ['path', 'kind', 'gone', 'core', 'words', 'open'], paint: function (v) {
          // BY ITS KIND (goal/G43.17; the box: "text 📜, video 📹, image 🌇, audio 🔊; a folder 📁 shut and 📂 open; any other file, of
          // unknown kind, ❔"). A folder's open or shut is the list's to say, as it draws the tree.
          var glyph = v.gone ? '❌' : v.kind === 'folder' ? (v.open ? '📂' : '📁') : iconOf(v.path);
          var p = String(v.path || '');
          var cut = p.lastIndexOf('/');
          return '<span class="file-depth" style="--depth:' + (p.split('/').length - 1) + '">' + iconHtml(glyph) + '</span> ' +
            (cut >= 0 ? '<span class="path-dir">' + dirHtml(p.slice(0, cut + 1), v.words) + '</span>' : '') + '<span class="path-file"' + (v.core ? ' style="color:var(--spirit-core, #e6c200)" title="core: write-protected"' : '') + '>' + wordSpan(p.slice(cut + 1), p.slice(cut + 1), v.words) + '</span>';
        } },
        { name: 'size', paint: function (v) { return v.kind === 'folder' ? '' : esc(bytes(v.size)); } },
        { name: 'changed', from: ['modified'], paint: function (v) { return esc(when(v.modified)); } },
      ],
      actions: [
        { name: 'open', label: 'Open', run: function (el, ctx) {
          if (typeof ctx.open === 'function') return ctx.open(el.row.path, el);
          if (typeof ctx.launchApp === 'function') return ctx.launchApp('text-file-launcher', { path: el.row.path });
          return null;
        } },
        // Through the spirit object (goal/G32.2): checked calls answering the reply's body.
        { name: 'remove', label: 'Remove', run: function (el) { return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/fs/script.js'); }).then(function (s) { return s.delete({ path: el.row.path }); }); } },
      ],
      expand: function (el) {
        return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/fs/script.js'); }).then(function (f) {
          return f.stat({ path: el.row.path });
        }).then(function (stat) { return { stat: stat && stat.ok === false ? null : stat }; });
      },
    });
    // Its colours, once the word system has answered, and again whenever a word.json changes.
    var live = true;
    var paintWords = function () { wordColours(p).then(function (words) { if (live) el.apply({ words: words }); }); };
    var offWords = null;
    var listen = function () {
      if (!live || !(ANSWER['spirit/word/script.js'] || {}).check) return;
      offWords = ANSWER['spirit/word/script.js'].changed(paintWords);
      paintWords();
    };
    if ((ANSWER['spirit/word/script.js'] || {}).check) listen();
    else if (window.spirit.requireScript) Promise.resolve(window.spirit.requireScript('spirit/word/script.js')).then(listen, function () { /* no colours */ });
    var destroy = el.destroy;
    el.destroy = function () { live = false; if (offWords) offWords(); return destroy.apply(el, arguments); };
    // A FILE DELETED ON DISC TAKES ITS ROW OUT OF THE LIST (goal/G47.1; Andy: "why would the file row not listen to a file
    // delete???", "go, fix the fucking file row."): the line its cells stand in leaves the list at once, with no search and no
    // redraw; its list holds a gone row back from every later draw (../list/script.js, visible).
    var cells = null;
    var mount = el.mount;
    el.mount = function (h) { cells = h || null; return mount.apply(el, arguments); };
    el.leave = function () {
      var td = cells ? cells[Object.keys(cells)[0]] : null;
      // A row has cells only in the table, where its line is the <tr> the list made (spirit/element/search/script.js rowNode).
      var line = td && typeof td.closest === 'function' ? td.closest('tr') : null;
      if (line && line.parentNode) line.parentNode.removeChild(line);
    };
    return el;
  }

  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
