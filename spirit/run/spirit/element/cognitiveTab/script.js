'use strict';
(function () {
  var PANEL = 'spirit/element/search/file/script.js';
  var FS = 'spirit/fs/script.js';
  var FIELD = 'documentationJudged';
  var COLUMNS = ['Severity', 'Confidence', 'Gap', 'Quote'];
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  function loaded(paths) {
    return Promise.all(paths.map(keepAnswer)).then(function (all) { paths.forEach(function (p, i) { ANSWER[p] = all[i]; }); });
  }

  function isState(row) { return /(^|\/)test\/script\.json$/.test(String((row && (row.path || row.key)) || '')); }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var panel = null;
    var box = document.createElement('div');
    box.className = 'cognitive-tab fill';
    box.style.cssText = 'overflow:hidden';
    container.appendChild(box);

    loaded([PANEL]).then(function () {
      if (gone) return;
      panel = ANSWER[PANEL].create(box, {
        face: 'pane',
        flat: true,
        accept: isState,
        within: 'script.json',
        placeholder: 'search the judged scripts…',
        empty: 'No script judged yet.',
        pick: function (row, key) { if (key && typeof o.open === 'function') o.open(String(key)); },
      });
    }, function () { if (!gone) box.textContent = 'the file search could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (panel) panel.destroy();
        panel = null;
        container.innerHTML = '';
      },
    };
  }

  function newestRun(text) {
    var value = null;
    try { value = JSON.parse(text); } catch (e) { return null; }
    var said = value && typeof value === 'object' ? value[FIELD] : null;
    var runs = said && typeof said === 'object' && Array.isArray(said.runs) ? said.runs : [];
    return runs[0] && typeof runs[0] === 'object' ? runs[0] : null;
  }

  function lineOf(tag, cells) {
    var tr = document.createElement('tr');
    cells.forEach(function (c) {
      var cell = document.createElement(tag);
      cell.style.cssText = 'text-align:left;vertical-align:top';
      cell.textContent = String(c);
      tr.appendChild(cell);
    });
    return tr;
  }

  function gaps(container, options) {
    var file = String((options && options.file) || '');
    var gone = false;
    var release = null;
    var box = document.createElement('div');
    box.className = 'cognitive-gaps fill';
    box.style.cssText = 'overflow:auto';
    container.appendChild(box);

    function say(text) { box.innerHTML = ''; box.textContent = text; }
    function draw(run) {
      if (!run) { say('not judged'); return; }
      var list = Array.isArray(run.gaps) ? run.gaps : [];
      if (!list.length) { say('nothing wrong'); return; }
      var table = document.createElement('table');
      table.className = 'jobs-table';
      table.appendChild(lineOf('th', COLUMNS));
      list.forEach(function (g) { table.appendChild(lineOf('td', [g.severity, g.confidence, g.sentence || '', g.quote || ''])); });
      box.innerHTML = '';
      box.appendChild(table);
    }
    function read() {
      return Promise.resolve(ANSWER[FS].loadFile(file)).then(function (text) { if (!gone) draw(newestRun(text)); }, function (e) { if (!gone) say(String((e && e.message) || e || 'the file could not be read')); });
    }

    loaded([FS]).then(function () {
      if (gone) return;
      read();
      var C = ANSWER[FS].client;
      if (C && typeof C.watch === 'function') release = C.watch(file, function () { read(); });
    }, function () { if (!gone) say('the files could not be loaded.'); });

    return {
      destroy: function () {
        gone = true;
        if (typeof release === 'function') release();
        release = null;
        container.innerHTML = '';
      },
    };
  }

  if (typeof module !== 'undefined' && module) module.exports = { create: create, gaps: gaps };
}());
