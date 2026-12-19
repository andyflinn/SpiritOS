'use strict';
(function () {
  var PANEL = 'spirit/element/search/file/script.js';
  var PATHS = 'spirit/path/script.js';
  var FS = 'spirit/fs/script.js';
  var TIME = 'spirit/time/script.js';
  var FILE_ROW = 'spirit/element/search/file/row/script.js';
  var SURE = 0.75;
  var SURE_TITLE = '> 75%: gaps of the latest run with a confidence above 75%';
  var COLUMNS = [{ word: 'Severity', field: 'severity' }, { word: 'Confidence', field: 'confidence' }, { word: 'Quote and gap', field: '' }];
  function loaded(paths) {
    return Promise.all(paths.map(function (p) { return window.spirit.requireScript(p); })).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  }

  function isState(row) { return window.spirit.requireScript(PATHS).isTestState(String((row && (row.path || row.key)) || '')); }

  function sureOf(text) {
    var run = newestRun(text);
    if (!run) return '';
    return String((Array.isArray(run.gaps) ? run.gaps : []).filter(function (g) { return Number(g && g.confidence) > SURE; }).length);
  }

  function rowWithSure(row) {
    var el = window.spirit.requireScript(FILE_ROW).create(row);
    var file = String((row && row.path) || '');
    var gone = false;
    var release = null;
    var cell = document.createElement('td');
    cell.className = 'cognitive-sure';
    cell.title = SURE_TITLE;
    cell.style.cssText = 'width:4em;text-align:right';
    function read() {
      return Promise.resolve(window.spirit.requireScript(FS).loadFile(file)).then(function (text) { if (!gone) cell.textContent = sureOf(text); }, function () { if (!gone) cell.textContent = ''; });
    }
    var onScreen = false;
    var eye = null;
    function see(now) {
      if (now && !onScreen) read();
      onScreen = now;
    }
    var mount = el.mount;
    el.mount = function (hosts) {
      var out = mount.apply(el, arguments);
      var first = hosts && hosts.name;
      if (first && first.parentNode) first.parentNode.appendChild(cell);
      if (typeof IntersectionObserver !== 'function') see(true);
      else {
        if (!eye) eye = new IntersectionObserver(function (seen) { see(seen[seen.length - 1].isIntersecting); });
        eye.observe(cell);
      }
      return out;
    };
    var destroy = el.destroy;
    el.destroy = function () {
      gone = true;
      if (eye) eye.disconnect();
      eye = null;
      if (typeof release === 'function') release();
      release = null;
      return destroy.apply(el, arguments);
    };
    var C = window.spirit.requireScript(FS).client;
    if (C && typeof C.watch === 'function') release = C.watch(file, function () { if (onScreen) read(); });
    return el;
  }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var panel = null;
    var box = document.createElement('div');
    box.className = 'cognitive-tab fill';
    box.style.cssText = 'overflow:hidden';
    container.appendChild(box);

    loaded([PANEL, FS, FILE_ROW, PATHS]).then(function () {
      if (gone) return;
      panel = window.spirit.requireScript(PANEL).create(box, {
        face: 'pane',
        flat: true,
        accept: isState,
        makeRow: rowWithSure,
        within: 'script.json',
        placeholder: 'search the judged scripts…',
        empty: 'No script judged yet.',
        pick: function (row, key) { if (key && typeof o.open === 'function') o.open(String(key)); },
      });
    }, function (e) { if (!gone) box.textContent = (e && e.message) || 'the file search could not be loaded.'; });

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
    var said = value && typeof value === 'object' ? value.cognitive : null;
    return said && typeof said === 'object' && !Array.isArray(said) && typeof said.hash === 'string' && Array.isArray(said.gaps) ? said : null;
  }

  function runLines(head) {
    var h = head && typeof head === 'object' ? head : {};
    var number = function (n) { return String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var time = window.spirit.requireScript(TIME);
    return [
      ['Model', [h.model, h.provider, h.mode].filter(Boolean).join(' · ')],
      ['Run', typeof h.startTime === 'number' && time ? time.local(h.startTime) : ''],
      ['Took', typeof h.executionTime === 'number' ? (Math.round(h.executionTime / 100) / 10) + ' s' : ''],
      ['Tokens', typeof h.tokensIn === 'number' ? number(h.tokensIn) + ' in, ' + number(h.tokensOut || 0) + ' out' : ''],
      ['Job', String(h.job || '')],
    ].filter(function (l) { return l[1]; });
  }

  function runBlock(head) {
    var block = document.createElement('div');
    block.className = 'cognitive-run shell-bubble';
    var lines = runLines(head);
    block.hidden = !lines.length;
    lines.forEach(function (l) {
      var line = document.createElement('div');
      line.style.cssText = 'display:flex';
      var word = document.createElement('span');
      word.style.cssText = 'flex:none;width:6em;opacity:0.7';
      word.textContent = l[0];
      var said = document.createElement('span');
      said.textContent = l[1];
      line.appendChild(word);
      line.appendChild(said);
      block.appendChild(line);
    });
    return block;
  }

  function twoDecimals(n) { var x = Number(n); return isFinite(x) ? String(Math.round(x * 100) / 100) : ''; }

  function gaps(container, options) {
    var file = String((options && options.file) || '');
    var gone = false;
    var release = null;
    var run = null;
    var sort = { field: '', down: true };
    var box = document.createElement('div');
    box.className = 'cognitive-gaps fill';
    box.style.cssText = 'overflow:auto';
    container.appendChild(box);

    function say(text) { box.innerHTML = ''; box.textContent = text; }
    function cellOf(tag, text, css) {
      var cell = document.createElement(tag);
      cell.style.cssText = 'text-align:left;vertical-align:top;' + (css || '');
      cell.textContent = text;
      return cell;
    }
    function heading() {
      var tr = document.createElement('tr');
      COLUMNS.forEach(function (c) {
        var mark = c.field && sort.field === c.field ? (sort.down ? ' ▼' : ' ▲') : '';
        var th = cellOf('th', c.word + mark, c.field ? 'width:6em;cursor:pointer' : '');
        if (c.field) th.onclick = function () { sort = { field: c.field, down: sort.field === c.field ? !sort.down : true }; draw(); };
        tr.appendChild(th);
      });
      return tr;
    }
    function lineOf(g) {
      var tr = document.createElement('tr');
      tr.appendChild(cellOf('td', twoDecimals(g.severity), 'width:6em'));
      tr.appendChild(cellOf('td', twoDecimals(g.confidence), 'width:6em'));
      var words = cellOf('td', '', 'overflow-wrap:anywhere');
      ['quote: ' + String(g.quote || ''), 'gap: ' + String(g.sentence || '')].forEach(function (text) {
        var line = document.createElement('div');
        line.textContent = text;
        words.appendChild(line);
      });
      tr.appendChild(words);
      return tr;
    }
    function draw() {
      if (!run) { say('not judged'); return; }
      var list = (Array.isArray(run.gaps) ? run.gaps : []).slice();
      if (!list.length) { say(''); box.appendChild(runBlock(run.head)); var fine = document.createElement('div'); fine.textContent = 'nothing wrong'; box.appendChild(fine); return; }
      if (sort.field) list.sort(function (a, b) { return (sort.down ? -1 : 1) * (Number(a[sort.field]) - Number(b[sort.field])); });
      var table = document.createElement('table');
      table.className = 'jobs-table';
      table.appendChild(heading());
      list.forEach(function (g) { table.appendChild(lineOf(g)); });
      box.innerHTML = '';
      box.appendChild(runBlock(run.head));
      box.appendChild(table);
    }
    function read() {
      return Promise.resolve(window.spirit.requireScript(FS).loadFile(file)).then(function (text) { if (!gone) { run = newestRun(text); draw(); } }, function (e) { if (!gone) say(String((e && e.message) || e || 'the file could not be read')); });
    }

    loaded([FS, TIME]).then(function () {
      if (gone) return;
      read();
      var C = window.spirit.requireScript(FS).client;
      if (C && typeof C.watch === 'function') release = C.watch(file, function () { read(); });
    }, function (e) { if (!gone) say((e && e.message) || 'the files could not be loaded.'); });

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
