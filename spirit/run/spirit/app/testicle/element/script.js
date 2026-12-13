'use strict';
(function () {
  var ANSWER = {};
  var PUBEND = { seen: false, stamp: 0, text: '', until: 0 };
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/workBench/script.js');
  ['spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeMirror.js', 'spirit/fs/script.js', 'spirit/app/testicle/cognitive/job/gaps/element/script.js', 'spirit/app/testicle/job/publishdata/script.js', 'spirit/job/script.js'].forEach(function (p) { if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer(p); });
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/testicle/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  var parts = Promise.all(['spirit/element/workBench/script.js', 'spirit/element/search/app/rowFormToggle/script.js', 'spirit/element/search/script/script.js', 'spirit/element/tabContainer/script.js',
    'spirit/element/search/suite/script.js', 'spirit/element/search/testicle/script.js', 'spirit/element/search/testicle/detail/script.js',
    'spirit/app/testicle/script.js',
    'spirit/element/search/script/detail/script.js', 'spirit/element/statusBox/script.js', 'spirit/element/testicleSetting/script.js', 'spirit/element/testicleWords/script.js', 'spirit/element/cognitiveTab/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeMirror.js', 'spirit/fs/script.js', 'spirit/app/testicle/cognitive/job/gaps/element/script.js', 'spirit/element/monitor/value/script.js'].map(function (p) { return keepAnswer(p); }));
  parts.catch(function () {});


  function create(container) {
    var gone = false;
    var bench = null;
    var list = null;
    var tabs = null;
    var monitor = null;
    var config = null;
    var running = null;
    var docs = null;
    container.innerHTML = '<div class="testicle-face" style="display:flex;flex-direction:column;height:100%;overflow:hidden">' +
      '<div class="testicle-monitor" style="flex:none;overflow:hidden"></div>' +
      '<div class="testicle-bench" style="flex:1;min-height:0;position:relative"></div></div>';
    var benchBox = container.querySelector('.testicle-bench');
    parts.then(function () {
      if (gone) return;
      monitor = ANSWER['spirit/element/statusBox/script.js'].create(container.querySelector('.testicle-monitor'));
      bench = ANSWER['spirit/element/workBench/script.js'].create(benchBox, {
        left: [{ name: 'files', icon: '📁', title: 'Production scripts', mount: function (box) {
          box.className = 'fill';
          list = ANSWER['spirit/element/search/script/script.js'].create(box, { face: 'pane', pick: function (row, key) { if (key) open(String(key)); } });
        } }, { name: 'run', icon: '🏃‍♂️', title: 'Run', mount: function (box) { running = makeRun(box); } },
        { name: 'documentation', icon: '📖', title: '📖 Documentation', mount: function (box) {
          box.className = 'fill';
          docs = ANSWER['spirit/element/search/file/script.js'].create(box, { face: 'pane', folder: function (row) { return !!row && row.branch === true; }, placeholder: 'choose a branch…', empty: 'No branch matches.', pick: function (row, key) { if (key) openDoc(String(key)); } });
        } }, { name: 'configuration', icon: '⚙', title: '⚙ Configuration', mount: function (box) { config = ANSWER['spirit/element/testicleSetting/script.js'].create(box); } }],
        right: [],
      });
      tabs = ANSWER['spirit/element/tabContainer/script.js'].create(bench.center, { tabs: [{ name: 'testicle search', label: 'Testicle search', closable: false,
        mount: function (box) { box.className = 'fill'; return ANSWER['spirit/element/search/testicle/script.js'].create(box, { pick: function (row) { openTest(row); } }); } },
        { name: 'cognitive', label: '🔵Cognitive', closable: false, mount: function (box) { box.className = 'fill'; return ANSWER['spirit/element/cognitiveTab/script.js'].create(box, { open: openGaps }); } },
        { name: 'status', label: '🕵 status', closable: false, mount: function (box) { box.className = 'fill'; return statusTab(box); } }] });
    }, function () { if (!gone) container.textContent = 'testicle could not be loaded.'; });
    function statusTab(box) {
      var D = ANSWER['spirit/app/testicle/script.js'].client;
      var V = ANSWER['spirit/element/monitor/value/script.js'];
      var jobsNow = ANSWER['spirit/job/script.js'] && ANSWER['spirit/job/script.js'].client;
      var grid = document.createElement('div');
      grid.className = 'stats-grid';
      var rows = document.createElement('div');
      box.appendChild(grid);
      box.appendChild(rows);
      var count = function (n) { return typeof n === 'number' ? String(n) : '–'; };
      var tiles = [
        { label: 'Unclassified', icon: '❓', of: function (m) { return m && m.owed && m.owed.classifications; } },
        { label: 'Red', icon: '🔴', of: function (m) { return m && m.reds; } },
        { label: 'Blue', icon: '🔵', of: function (m) { return m && m.blues; } },
        { label: 'Need running', icon: '📋', of: function (m) { return m && m.owed && m.owed.suites; } },
      ].map(function (d) { return { of: d.of, tile: V.create(grid, { icon: d.icon, label: d.label }) }; });
      var jobsShown = [
        { id: 'spirit.app.testicle.job.publishdata', label: 'Publish data', words: function (c) { return c && c.state === 'progress' ? 'step ' + (Number(c.done) || 0) + ' of ' + (Number(c.total) || 0) + ': ' + String(c.text || '') : 'started'; } },
        { id: 'spirit.app.testicle.cognitive.job.gaps', label: 'Gaps', words: function (c) { return String((c && c.text) || 'started'); } },
      ];
      function paintTiles() { var m = D.monitor.get(); tiles.forEach(function (x) { x.tile.set(count(x.of(m))); }); }
      function paintRows() {
        rows.textContent = '';
        jobsShown.forEach(function (d) {
          var j = jobsNow && typeof jobsNow.job === 'function' ? jobsNow.job(d.id) : null;
          if (!j || ['completed', 'failed', 'cancelled', 'stopped'].indexOf(String(j.status)) !== -1) return;
          var row = document.createElement('div');
          row.className = 'shell-bubble';
          row.textContent = d.label + ': ' + d.words(j.app && typeof j.app === 'object' ? j.app.job : null);
          rows.appendChild(row);
        });
      }
      paintTiles();
      paintRows();
      var offTiles = D.monitor.watch(paintTiles);
      var offRows = jobsNow && typeof jobsNow.watch === 'function' ? jobsNow.watch(function () { paintRows(); }) : null;
      return { destroy: function () { if (typeof offTiles === 'function') offTiles(); if (typeof offRows === 'function') offRows(); tiles.forEach(function (x) { x.tile.destroy(); }); if (grid.parentNode) grid.parentNode.removeChild(grid); if (rows.parentNode) rows.parentNode.removeChild(rows); } };
    }
    function open(file) {
      if (gone || !tabs) return;
      var W = ANSWER['spirit/element/testicleWords/script.js'];
      tabs.add({ name: file, label: '📜 ' + (W && typeof W.name === 'function' ? W.name(file) : file.slice(file.lastIndexOf('/') + 1)), closable: true, mount: function (box) { return ANSWER['spirit/element/search/script/detail/script.js'].create(box, { script: file, open: openFile }); } });
    }
    function makeRun(box) {
      box.className = 'fill';
      box.innerHTML = '<div data-run="all"></div><div data-run="publish"></div><div data-run="gaps"></div><div data-run="clear"></div>';
      var said = null;
      var all = ANSWER['spirit/element/rowForm/script.js'].create(box.querySelector('[data-run="all"]'), { icon: '🏃‍♂️', button: 'Run all', press: function () {
        Promise.resolve(ANSWER['spirit/app/testicle/script.js']['run.all']({})).then(function () { if (said) said.textContent = 'every suite is marked, and runs'; }, function (e) { if (said) said.textContent = 'not started: ' + String((e && (e.message || e.code)) || 'refused'); });
      } });
      all.span.textContent = 'Every suite, fastest of last time first';
      said = document.createElement('span');
      said.style.marginLeft = '0.5em';
      all.span.appendChild(said);
      var pubSaid = null;
      var pubJob = 'spirit.app.testicle.job.publishdata';
      var jobsNow = ANSWER['spirit/job/script.js'] && ANSWER['spirit/job/script.js'].client;
      var pubActive = false;
      var pubTimer = null;
      var pubSaid = null;
      var pub = ANSWER['spirit/element/rowForm/script.js'].create(box.querySelector('[data-run="publish"]'), { icon: '📝', button: 'Publish data', press: function () {
        if (pubActive) {
          var jobs = ANSWER['spirit/job/script.js'];
          return Promise.resolve(jobs.cancel({ id: pubJob })).then(function () { paintPub(); }, function (e) { if (pubSaid) pubSaid.textContent = 'not cancelled: ' + String((e && (e.message || e.code)) || 'refused'); });
        }
        return Promise.resolve(ANSWER['spirit/app/testicle/job/publishdata/script.js'].run({})).then(function () { if (pubSaid) pubSaid.textContent = 'started; its steps are on the publishdata job'; }, function (e) { if (pubSaid) pubSaid.textContent = 'not started: ' + String((e && (e.message || e.code)) || 'refused'); });
      } });
      pub.span.textContent = 'Measures this platform, then commits and pushes its data to platform/<platform>/';
      pubSaid = document.createElement('span');
      pubSaid.style.marginLeft = '0.5em';
      pub.span.appendChild(pubSaid);
      function armEnd() {
        if (pubTimer) clearTimeout(pubTimer);
        pubTimer = setTimeout(function () { pubTimer = null; PUBEND.text = ''; pubSaid.textContent = ''; paintPub(); }, Math.max(0, PUBEND.until - Date.now()));
      }
      function paintPub() {
        var j = jobsNow && typeof jobsNow.job === 'function' ? jobsNow.job(pubJob) : null;
        var c = j && j.app && typeof j.app === 'object' ? j.app.job : null;
        var ended = !j || ['completed', 'failed', 'cancelled', 'stopped'].indexOf(String(j.status)) !== -1;
        pubActive = !ended;
        if (pubActive) {
          PUBEND.seen = true;
          PUBEND.text = '';
          PUBEND.until = 0;
          if (pubTimer) { clearTimeout(pubTimer); pubTimer = null; }
          if (c && c.state === 'progress') pubSaid.textContent = 'step ' + (Number(c.done) || 0) + ' of ' + (Number(c.total) || 0) + ': ' + String(c.text || '');
          else if (c && c.state === 'start') pubSaid.textContent = 'started';
        } else if (j && (PUBEND.seen || (PUBEND.stamp !== j.updatedAt && Date.now() - Number(j.updatedAt || 0) < 5000))) {
          PUBEND.seen = false;
          PUBEND.stamp = j.updatedAt;
          PUBEND.text = j.status === 'failed' ? 'failed: ' + String((c && c.text) || j.error || '') : j.status === 'completed' ? 'finished' : 'cancelled';
          PUBEND.until = Date.now() + 5000;
          armEnd();
        }
        if (!pubActive) {
          var showing = PUBEND.text && Date.now() < PUBEND.until;
          pubSaid.textContent = showing ? PUBEND.text : '';
          if (showing && !pubTimer) armEnd();
        }
        pub.button.textContent = pubActive ? 'Cancel' : 'Publish data';
      }
      var stopPub = jobsNow && typeof jobsNow.watch === 'function' ? jobsNow.watch(function (changed) { if (!changed || changed === pubJob) paintPub(); }) : null;
      paintPub();
      var gaps = ANSWER['spirit/app/testicle/cognitive/job/gaps/element/script.js'].create(box.querySelector('[data-run="gaps"]'), { id: 'spirit.app.testicle.cognitive.job.gaps', app: 'spirit/app/testicle/cognitive/job/gaps/script.js' });
      var clearBox = box.querySelector('[data-run="clear"]');
      var clearBtn = null;
      var prefs = ANSWER['spirit/app/testicle/script.js'].client.preferences;
      function drawClear(p) {
        var manual = !!(p && p.interactive === true);
        if (manual && !clearBtn) {
          clearBtn = ANSWER['spirit/element/rowForm/script.js'].create(clearBox, { icon: '🧹', button: 'Clear generated info' });
          clearBtn.span.textContent = 'Wipes what testicle generated from every test/script.json; each file keeps only its spec';
          ANSWER['spirit/element/armingButton/script.js'].attach(clearBtn.button, { label: 'Clear generated info', armedLabel: 'Clear generated info? Press again', disarmAfter: 10000,
            run: function () { return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['script.json.clear']({})); } });
        } else if (!manual && clearBtn) { clearBox.innerHTML = ''; clearBtn = null; }
      }
      Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({})).then(function (p) { prefs.keep(p && p.preferences); }, function () {});
      drawClear(prefs.get());
      var stopWatching = prefs.watch(drawClear);
      return { destroy: function () { if (pubTimer) clearTimeout(pubTimer); if (typeof stopPub === 'function') stopPub(); if (typeof stopWatching === 'function') stopWatching(); if (gaps && typeof gaps.destroy === 'function') gaps.destroy(); gaps = null; box.innerHTML = ''; } };
    }
    function openDoc(folder) {
      if (gone || !tabs || !folder) return;
      var dir = String(folder).replace(/\/+$/, '');
      tabs.add({ name: dir + '|documentation', label: '📖 ' + window.spirit.dottedPath(dir), closable: true, mount: function (box) {
        box.className = 'fill';
        var place = document.createElement('div');
        place.className = 'text-view fill';
        box.appendChild(place);
        var made = null;
        var off = false;
        Promise.all([window.spirit.requireScript('spirit/fs/script.js'), window.spirit.requireScript('spirit/element/codeMirror.js')]).then(function (m) {
          return Promise.resolve(m[0].loadFile(dir + '/test/script.json')).then(function (text) {
            if (off) return null;
            if (text === null) { place.textContent = 'no such file'; return null; }
            return m[1].create(place, { mode: 'read', text: text, path: dir + '/test/script.json' }).then(function (c) { made = c; });
          });
        }).then(null, function (e) { if (!off) box.textContent = String((e && e.message) || e || 'the file could not be shown'); });
        return { destroy: function () { off = true; if (made && typeof made.destroy === 'function') made.destroy(); made = null; box.innerHTML = ''; } };
      } });
    }
    function openGaps(file) {
      if (gone || !tabs || !file) return;
      var dir = file.replace(/\/test\/script\.json$/, '');
      tabs.add({ name: file, label: '🧠 ' + dir.slice(dir.lastIndexOf('/') + 1), closable: true, mount: function (box) {
        box.className = 'fill';
        return ANSWER['spirit/element/cognitiveTab/script.js'].gaps(box, { file: file });
      } });
    }
    function openFile(file, kind) {
      if (gone || !tabs || !file) return;
      var dir = file.slice(0, file.lastIndexOf('/') + 1), base = file.slice(file.lastIndexOf('/') + 1);
      var path = kind === 'test' ? dir + 'test/' + base : kind === 'document' ? dir + 'test/' + base.replace(/.js$/, '') + '.md' : file;
      var name = kind === 'script' ? file + '|source' : path;
      var MARK = { test: '🔴', document: '📖', script: '✏️' };
      var W = ANSWER['spirit/element/testicleWords/script.js'];
      var label = MARK[kind] + ' ' + (W && typeof W.name === 'function' ? W.name(file) : file.slice(file.lastIndexOf('/') + 1));
      tabs.add({ name: name, label: label, closable: true, mount: function (box) {
        box.className = 'fill';
        return ANSWER['spirit/element/search/script/detail/script.js'].view(box, { script: file, kind: kind });
      } });
    }
    function openTest(row) {
      if (gone || !tabs || !row) return;
      var name = row.script + '|' + row.suite + '|' + row.test;
      tabs.add({ name: name, label: String(row.test || ''), closable: true, mount: function (box) {
        box.className = 'fill';
        return ANSWER['spirit/element/search/testicle/detail/script.js'].create(box, { script: row.script, suite: row.suite, test: row.test });
      } });
    }
    return {
      destroy: function () {
        gone = true;
        if (monitor) monitor.destroy();
        monitor = null;
        if (running && typeof running.destroy === 'function') running.destroy();
        running = null;
        if (docs && typeof docs.destroy === 'function') docs.destroy();
        docs = null;
        if (config) config.destroy();
        config = null;
        if (list && typeof list.destroy === 'function') list.destroy();
        list = null;
        if (tabs && typeof tabs.destroy === 'function') tabs.destroy();
        tabs = null;
        if (bench && typeof bench.destroy === 'function') bench.destroy();
        bench = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
