'use strict';
(function () {
  var ENDS = {};
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/workBench/script.js');
  ['spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeEditor/script.js', 'spirit/fs/script.js', 'spirit/app/testicle/job/publishdata/script.js', 'spirit/job/script.js'].forEach(function (p) { if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript(p); });
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/testicle/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  var parts = Promise.all(['spirit/element/workBench/script.js', 'spirit/element/search/app/rowFormToggle/script.js', 'spirit/element/search/script/script.js', 'spirit/element/tabContainer/script.js',
    'spirit/element/search/suite/script.js', 'spirit/element/search/testicle/script.js', 'spirit/element/search/testicle/detail/script.js',
    'spirit/app/testicle/script.js',
    'spirit/element/search/script/detail/script.js', 'spirit/element/statusBox/script.js', 'spirit/element/testicleSetting/script.js', 'spirit/element/testicleWords/script.js', 'spirit/element/cognitiveTab/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeEditor/script.js', 'spirit/fs/script.js', 'spirit/element/monitor/value/script.js', 'spirit/path/script.js'].map(function (p) { return window.spirit.requireScript(p); })).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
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
      monitor = window.spirit.requireScript('spirit/element/statusBox/script.js').create(container.querySelector('.testicle-monitor'));
      bench = window.spirit.requireScript('spirit/element/workBench/script.js').create(benchBox, {
        left: [{ name: 'files', icon: '📁', title: 'Production scripts', mount: function (box) {
          box.className = 'fill';
          list = window.spirit.requireScript('spirit/element/search/script/script.js').create(box, { face: 'pane', pick: function (row, key) { if (key) open(String(key)); } });
        } }, { name: 'run', icon: '🏃‍♂️', title: 'Run', mount: function (box) { running = makeRun(box); } },
        { name: 'documentation', icon: '📖', title: '📖 Documentation', mount: function (box) {
          box.className = 'fill';
          docs = window.spirit.requireScript('spirit/element/search/file/script.js').create(box, { face: 'pane', flat: true, accept: function (row) { return !!row && window.spirit.requireScript('spirit/path/script.js').isTestState(String(row.path || row.key || '')); }, placeholder: 'choose a script…', empty: 'No script matches.', pick: function (row, key) { if (key) openDoc(String(key)); } });
        } }, { name: 'configuration', icon: '⚙', title: '⚙ Configuration', mount: function (box) { config = window.spirit.requireScript('spirit/element/testicleSetting/script.js').create(box); } }],
        right: [],
      });
      tabs = window.spirit.requireScript('spirit/element/tabContainer/script.js').create(bench.center, { tabs: [{ name: 'testicle search', label: 'Testicle search', closable: false,
        mount: function (box) { box.className = 'fill'; return window.spirit.requireScript('spirit/element/search/testicle/script.js').create(box, { pick: function (row) { openTest(row); } }); } },
        { name: 'cognitive', label: '🔵Cognitive', closable: false, mount: function (box) { box.className = 'fill'; return window.spirit.requireScript('spirit/element/cognitiveTab/script.js').create(box, { open: openGaps }); } },
        { name: 'status', label: '🕵 status', closable: false, mount: function (box) { box.className = 'fill'; return statusTab(box); } }] });
    }, function (e) { if (!gone) container.textContent = (e && e.message) || 'testicle could not be loaded.'; });
    function statusTab(box) {
      var D = window.spirit.requireScript('spirit/app/testicle/script.js').client;
      var V = window.spirit.requireScript('spirit/element/monitor/value/script.js');
      if (V instanceof Error || typeof (V && V.then) === 'function') V = null;
      var jobsNow = window.spirit.requireScript('spirit/job/script.js') && window.spirit.requireScript('spirit/job/script.js').client;
      var grid = document.createElement('div');
      grid.className = 'stats-grid';
      var rows = document.createElement('div');
      box.appendChild(grid);
      box.appendChild(rows);
      var count = function (n) { return typeof n === 'number' ? String(n) : '–'; };
      var tiles = [
        { label: 'Unclassified', icon: '⚪', of: function (m) { return m && m.owed && m.owed.classifications; } },
        { label: 'Red', icon: '🔴', of: function (m) { return m && m.reds; } },
        { label: 'Blue', icon: '🔵', of: function (m) { return m && m.blues; } },
        { label: 'Need running', icon: '🟢', of: function (m) { return m && m.owed && m.owed.suites; } },
      ].map(function (d) { return { of: d.of, tile: V.create(grid, { icon: d.icon, label: d.label }) }; });
      var jobsShown = [
        { id: 'spirit.app.testicle.job.publishdata', label: 'Publish data', words: function (c) { return c && c.state === 'progress' ? 'step ' + (Number(c.done) || 0) + ' of ' + (Number(c.total) || 0) + ': ' + String(c.text || '') : 'started'; } },
      ];
      var etaJobs = [['ETA publish', 'spirit.app.testicle.job.publishdata']].map(function (d) { return { label: d[0], id: d[1], tile: null }; });
      var eta = { tile: null, last: undefined };
      var jobGrace = null;
      function heard(id) {
        var left = jobsNow && typeof jobsNow.aliveFor === 'function' ? jobsNow.aliveFor(id) : 0;
        if (left <= 0) return false;
        if (jobGrace) clearTimeout(jobGrace);
        jobGrace = setTimeout(function () { jobGrace = null; paintRows(); paintEta(); }, left + 50);
        return true;
      }
      function paintEta() {
        etaJobs.forEach(function (x) {
          var j = jobsNow && typeof jobsNow.job === 'function' ? jobsNow.job(x.id) : null;
          var running = heard(x.id);
          var eta = running && j.app && typeof j.app === 'object' && j.app.job ? j.app.job.eta : undefined;
          if (running) {
            if (!x.tile) x.tile = V.create(grid, { icon: '⏳', label: x.label });
            var s = typeof eta === 'number' && isFinite(eta) && eta >= 0 ? window.spirit.formatTime(eta) : x.last || '–';
            if (x.last !== s) { x.last = s; x.tile.set(s); }
          } else if (x.tile) { x.tile.destroy(); x.tile = null; x.last = undefined; }
        });
      }
      var IDLE_MS = 3000;
      var idle = { runs: null, now: null };
      var later = function (which, fn) { if (!idle[which]) idle[which] = setTimeout(function () { idle[which] = null; fn(); }, IDLE_MS); };
      var busyAgain = function (which) { if (idle[which]) { clearTimeout(idle[which]); idle[which] = null; } };
      var newest = [];
      var avg = { tile: null, last: undefined };
      function noteTest(key, row) {
        newest = newest.filter(function (x) { return x.key !== key; });
        if (row && typeof row === 'object' && Number(row.tested) > 0 && Number(row.ms) > 0) {
          newest.push({ key: key, tested: Number(row.tested), ms: Number(row.ms) });
          newest.sort(function (p, q) { return q.tested - p.tested; });
          if (newest.length > 128) newest.length = 128;
        }
      }
      function paintRuns() {
        var m = D.monitor.get();
        var left = !!m && typeof m.ttl === 'number' && isFinite(m.ttl) && m.ttl > 0;
        var working = left || !!(m && m.busy === true);
        if (!working) {
          later('runs', function () {
            var n = D.monitor.get();
            if ((n && typeof n.ttl === 'number' && isFinite(n.ttl) && n.ttl > 0) || (n && n.busy === true)) return;
            if (eta.tile) { eta.tile.destroy(); eta.tile = null; eta.last = undefined; }
            if (avg.tile) { avg.tile.destroy(); avg.tile = null; avg.last = undefined; }
          });
          return;
        }
        busyAgain('runs');
        if (!eta.tile) eta.tile = V.create(grid, { icon: '⏳', label: 'ETA' });
        var s = left ? window.spirit.formatTime(m.ttl) : '–';
        if (eta.last !== s) { eta.last = s; eta.tile.set(s); }
        if (!avg.tile) avg.tile = V.create(grid, { icon: '⏱', label: 'time/test' });
        var total = newest.reduce(function (acc, x) { return acc + x.ms; }, 0);
        var s2 = newest.length ? window.spirit.formatTime(total / newest.length) : '–';
        if (avg.last !== s2) { avg.last = s2; avg.tile.set(s2); }
      }
      var gapsShown = { row: null, tile: null, last: undefined };
      function gapsOn(g) { return !!g && (g.state === 'running' || g.state === 'progress'); }
      function paintGaps() {
        var g = D.gaps ? D.gaps.get() : {};
        if (!gapsOn(g)) {
          if (gapsShown.row) { if (gapsShown.row.parentNode) gapsShown.row.parentNode.removeChild(gapsShown.row); gapsShown.row = null; }
          if (gapsShown.tile) { gapsShown.tile.destroy(); gapsShown.tile = null; gapsShown.last = undefined; }
          return;
        }
        var text = 'Gaps: ' + String(g.text || 'started');
        if (!gapsShown.row) { gapsShown.row = document.createElement('div'); gapsShown.row.className = 'shell-bubble'; rows.appendChild(gapsShown.row); }
        if (gapsShown.row.textContent !== text) gapsShown.row.textContent = text;
        if (!gapsShown.tile) gapsShown.tile = V.create(grid, { icon: '⏳', label: 'ETA gaps' });
        var s = typeof g.eta === 'number' && isFinite(g.eta) && g.eta >= 0 ? window.spirit.formatTime(g.eta) : gapsShown.last || '–';
        if (gapsShown.last !== s) { gapsShown.last = s; gapsShown.tile.set(s); }
      }
      function paintTiles() { var m = D.monitor.get(); tiles.forEach(function (x) { var s = count(x.of(m)); if (x.last !== s) { x.last = s; x.tile.set(s); } }); }
      var shown = Object.create(null);
      function paintRows() {
        jobsShown.forEach(function (d) {
          var j = jobsNow && typeof jobsNow.job === 'function' ? jobsNow.job(d.id) : null;
          var on = !!j && heard(d.id);
          if (!on) { if (shown[d.id]) { if (shown[d.id].parentNode) shown[d.id].parentNode.removeChild(shown[d.id]); delete shown[d.id]; } return; }
          var text = d.label + ': ' + d.words(j.app && typeof j.app === 'object' ? j.app.job : null);
          if (!shown[d.id]) { shown[d.id] = document.createElement('div'); shown[d.id].className = 'shell-bubble'; rows.appendChild(shown[d.id]); }
          if (shown[d.id].textContent !== text) shown[d.id].textContent = text;
        });
      }
      var now = { row: null, tick: null };
      var brokenRow = null;
      function paintBroken() {
        var m = D.monitor.get();
        var text = m && typeof m.broken === 'string' && m.broken ? 'Paused, ' + m.broken : '';
        if (!text) { if (brokenRow && brokenRow.parentNode) brokenRow.parentNode.removeChild(brokenRow); brokenRow = null; return; }
        if (!brokenRow) { brokenRow = document.createElement('div'); brokenRow.className = 'shell-bubble'; rows.insertBefore(brokenRow, rows.firstChild); }
        if (brokenRow.textContent !== text) brokenRow.textContent = text;
      }
      function nowRunning() {
        var m = D.monitor.get();
        var r = null;
        try { r = m && typeof m.running === 'string' && m.running ? JSON.parse(m.running) : null; } catch (e) { r = null; }
        if (!r || typeof r !== 'object') return null;
        if (r.classifier) return { text: 'Classifying: ' + String(r.script || r.classifier), started: Number(r.started) || null };
        if (!r.suite) return null;
        var suite = String(r.suite);
        var script = String(r.script || '');
        var own = !!script && suite === window.spirit.requireScript('spirit/path/script.js').ownTestOf(script);
        return { text: 'Running: ' + suite + (script && !own ? ' on ' + script : ''), started: Number(r.started) || null };
      }
      function paintNow() {
        var r = nowRunning();
        if (!r) {
          later('now', function () {
            if (nowRunning()) return;
            if (now.tick) { clearInterval(now.tick); now.tick = null; }
            if (now.row) { if (now.row.parentNode) now.row.parentNode.removeChild(now.row); now.row = null; }
          });
          return;
        }
        busyAgain('now');
        if (!now.row) { now.row = document.createElement('div'); now.row.className = 'shell-bubble'; rows.insertBefore(now.row, rows.firstChild); }
        if (!now.tick) now.tick = setInterval(paintNow, 1000);
        var text = r.text + (r.started ? ' ' + Math.max(0, Math.floor((Date.now() - r.started) / 1000)) + ' s' : '');
        if (now.row.textContent !== text) now.row.textContent = text;
      }
      paintTiles();
      paintBroken();
      paintNow();
      paintRows();
      paintEta();
      paintRuns();
      paintGaps();
      var offGaps = D.gaps && typeof D.gaps.watch === 'function' ? D.gaps.watch(paintGaps) : null;
      try { (window.spirit.client.rowsOf('spirit.app.testicle/testicle') || []).forEach(function (r) { noteTest(String(r.key), r); }); } catch (e) {  }
      var offTests = D.testicle && typeof D.testicle.watch === 'function' ? D.testicle.watch(function (key, row) { noteTest(String(key), row); paintRuns(); }) : null;
      var offTiles = D.monitor.watch(function () { paintTiles(); paintBroken(); paintRuns(); paintNow(); });
      var offRows = jobsNow && typeof jobsNow.watch === 'function' ? jobsNow.watch(function () { paintRows(); paintEta(); }) : null;
      var offHear = jobsNow && typeof jobsNow.hear === 'function' ? jobsNow.hear(function () { paintRows(); paintEta(); }) : null;
      return { destroy: function () { if (typeof offGaps === 'function') offGaps(); if (gapsShown.tile) gapsShown.tile.destroy(); if (gapsShown.row && gapsShown.row.parentNode) gapsShown.row.parentNode.removeChild(gapsShown.row); busyAgain('runs'); busyAgain('now'); if (jobGrace) clearTimeout(jobGrace); if (now.tick) clearInterval(now.tick); if (now.row && now.row.parentNode) now.row.parentNode.removeChild(now.row); if (typeof offTiles === 'function') offTiles(); if (typeof offTests === 'function') offTests(); if (avg.tile) avg.tile.destroy(); if (typeof offRows === 'function') offRows(); if (typeof offHear === 'function') offHear(); tiles.forEach(function (x) { x.tile.destroy(); }); etaJobs.forEach(function (x) { if (x.tile) x.tile.destroy(); }); if (eta.tile) eta.tile.destroy(); if (grid.parentNode) grid.parentNode.removeChild(grid); if (rows.parentNode) rows.parentNode.removeChild(rows); } };
    }
    function open(file) {
      if (gone || !tabs) return;
      var W = window.spirit.requireScript('spirit/element/testicleWords/script.js');
      if (W instanceof Error || typeof (W && W.then) === 'function') W = null;
      tabs.add({ name: file, label: '📜 ' + (W && typeof W.name === 'function' ? W.name(file) : file.slice(file.lastIndexOf('/') + 1)), closable: true, mount: function (box) { return window.spirit.requireScript('spirit/element/search/script/detail/script.js').create(box, { script: file, open: openFile }); } });
    }
    function makeRun(box) {
      box.className = 'fill';
      box.innerHTML = '<div data-run="all"></div><div data-run="red"></div><div data-run="publish"></div><div data-run="gaps"></div><div data-run="clear"></div>';
      var T = window.spirit.requireScript('spirit/app/testicle/script.js');
      if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
      var jobsNow = window.spirit.requireScript('spirit/job/script.js') && window.spirit.requireScript('spirit/job/script.js').client;
      var bound = [];
      function bindJobRow(host, icon, idle, id, start, cancel, arming) {
        var st = ENDS[id] || (ENDS[id] = { seen: false, stamp: 0, text: '', until: 0 });
        var active = false;
        var timer = null;
        var aliveTimer = null;
        var press = function () {
          if (active) return Promise.resolve(cancel()).then(function () { paint(); }, function () { flash('failed'); });
          return Promise.resolve(start()).then(null, function () { flash('failed'); });
        };
        var row = window.spirit.requireScript('spirit/element/rowForm/script.js').create(host, arming ? { icon: icon, button: idle } : { icon: icon, button: idle, press: press });
        if (arming) window.spirit.requireScript('spirit/element/armingButton/script.js').attach(row.button, { label: function () { return active ? 'Cancel' : idle; }, armedLabel: function () { return idle + '? Press again'; }, armWhen: function () { return !active; }, disarmAfter: 10000, run: press });
        function arm() {
          if (timer) clearTimeout(timer);
          timer = setTimeout(function () { timer = null; st.text = ''; row.span.textContent = ''; paint(); }, Math.max(0, st.until - Date.now()));
        }
        function flash(text) { st.text = text; st.until = Date.now() + 5000; row.span.textContent = text; arm(); }
        function paint() {
          var j = jobsNow && typeof jobsNow.job === 'function' ? jobsNow.job(id) : null;
          var left = jobsNow && typeof jobsNow.aliveFor === 'function' ? jobsNow.aliveFor(id) : 0;
          var works = !!jobsNow && typeof jobsNow.running === 'function' && jobsNow.running(id);
          active = left > 0 && works;
          if (active) { if (aliveTimer) clearTimeout(aliveTimer); aliveTimer = setTimeout(function () { aliveTimer = null; paint(); }, left + 50); }
          if (works) {
            st.seen = true;
            st.text = '';
            st.until = 0;
            if (timer) { clearTimeout(timer); timer = null; }
            row.span.textContent = '';
          } else if (j && (st.seen || (st.stamp !== j.updatedAt && Date.now() - Number(j.updatedAt || 0) < 5000))) {
            st.seen = false;
            st.stamp = j.updatedAt;
            st.text = j.status === 'failed' ? 'failed' : j.status !== 'completed' ? 'cancelled' : id === 'spirit.app.testicle.job.publishdata' ? '' : 'finished';
            st.until = Date.now() + 5000;
            arm();
          }
          if (!works) {
            var showing = st.text && Date.now() < st.until;
            row.span.textContent = showing ? st.text : '';
            if (showing && !timer) arm();
          }
          if (!(row.button.armed && row.button.armed())) row.button.textContent = active ? 'Cancel' : idle;
        }
        var stop = jobsNow && typeof jobsNow.watch === 'function' ? jobsNow.watch(function (changed) { if (!changed || changed === id) paint(); }) : null;
        var stopHear = jobsNow && typeof jobsNow.hear === 'function' ? jobsNow.hear(function (j) { if (j && String(j.id) === id) paint(); }) : null;
        paint();
        bound.push(function () { if (timer) clearTimeout(timer); if (aliveTimer) clearTimeout(aliveTimer); if (typeof stop === 'function') stop(); if (typeof stopHear === 'function') stopHear(); });
        return row;
      }
      bindJobRow(box.querySelector('[data-run="all"]'), '🏃‍♂️', 'Run All Suites', 'spirit.app.testicle.job.run',
        function () { return T['run.all']({}); },
        function () { return typeof T['run.all.cancel'] === 'function' ? T['run.all.cancel']({}) : undefined; }, true);
      var redRow = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box.querySelector('[data-run="red"]'), { icon: '🔴', button: 'Run Red', press: function () {
        return Promise.resolve(T['run.red']({})).then(function () { redRow.span.textContent = 'started'; }, function () { redRow.span.textContent = 'failed'; });
      } });
      bindJobRow(box.querySelector('[data-run="publish"]'), '📝', 'Publish Data', 'spirit.app.testicle.job.publishdata',
        function () { return window.spirit.requireScript('spirit/app/testicle/job/publishdata/script.js').run({}); },
        function () { return window.spirit.requireScript('spirit/job/script.js').cancel({ id: 'spirit.app.testicle.job.publishdata' }); });
      var gapsReads = T.client.gaps;
      var gapsActive = function () { var g = gapsReads.get(); return g.state === 'running' || g.state === 'progress'; };
      var gapsRow = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box.querySelector('[data-run="gaps"]'), { icon: '🔎', button: 'Identify Gaps', press: function () {
        return Promise.resolve(gapsActive() ? T['gaps.cancel']({}) : T['gaps.due']({})).then(null, function () { gapsRow.span.textContent = 'failed'; });
      } });
      var paintGapsRow = function (g) {
        gapsRow.button.textContent = gapsActive() ? 'Cancel' : 'Identify Gaps';
        gapsRow.span.textContent = g && (g.state === 'done' || g.state === 'failed') ? String(g.text || g.state) : '';
      };
      paintGapsRow(gapsReads.get());
      bound.push(gapsReads.watch(paintGapsRow));
      var clearBox = box.querySelector('[data-run="clear"]');
      var clearBtn = null;
      var prefs = T.client.preferences;
      function drawClear(p) {
        var manual = !!(p && p.interactive === true);
        if (manual && !clearBtn) {
          clearBtn = window.spirit.requireScript('spirit/element/rowForm/script.js').create(clearBox, { icon: '🧹', button: 'Erase All Data' });
          window.spirit.requireScript('spirit/element/armingButton/script.js').attach(clearBtn.button, { label: 'Erase All Data', armedLabel: 'Erase All Data? Press again', disarmAfter: 10000,
            run: function () { return Promise.resolve(T['script.json.clear']({})); } });
        } else if (!manual && clearBtn) { clearBox.innerHTML = ''; clearBtn = null; }
      }
      Promise.resolve(T.preferences({})).then(function (p) { prefs.keep(p && p.preferences); }, function () {});
      drawClear(prefs.get());
      var stopWatching = prefs.watch(drawClear);
      return { destroy: function () { bound.forEach(function (f) { f(); }); if (typeof stopWatching === 'function') stopWatching(); box.innerHTML = ''; } };
    }
    function openDoc(record) {
      if (gone || !tabs || !record) return;
      var script = window.spirit.requireScript('spirit/path/script.js').fileOfOwnRecord(String(record));
      var dir = script.slice(0, script.lastIndexOf('/'));
      tabs.add({ name: String(record) + '|documentation', label: '📖 ' + window.spirit.dottedPath(dir), closable: true, mount: function (box) {
        box.className = 'fill';
        var place = document.createElement('div');
        place.className = 'text-view fill';
        box.appendChild(place);
        var made = null;
        var off = false;
        Promise.all([window.spirit.requireScript('spirit/fs/script.js'), window.spirit.requireScript('spirit/element/codeEditor/script.js')]).then(function (m) {
          return Promise.resolve(m[0].loadFile(String(record))).then(function (text) {
            if (off) return null;
            if (text === null) { place.textContent = 'no such file'; return null; }
            return m[1].create(place, { mode: 'read', text: text, path: String(record) }).then(function (c) { made = c; });
          });
        }).then(null, function (e) { if (!off) box.textContent = String((e && e.message) || e || 'the file could not be shown'); });
        return { destroy: function () { off = true; if (made && typeof made.destroy === 'function') made.destroy(); made = null; box.innerHTML = ''; } };
      } });
    }
    function openGaps(file) {
      if (gone || !tabs || !file) return;
      var script = window.spirit.requireScript('spirit/path/script.js').fileOfOwnRecord(file);
      var dir = script.slice(0, script.lastIndexOf('/'));
      tabs.add({ name: file, label: '🧠 ' + dir.slice(dir.lastIndexOf('/') + 1), closable: true, mount: function (box) {
        box.className = 'fill';
        return window.spirit.requireScript('spirit/element/cognitiveTab/script.js').gaps(box, { file: file });
      } });
    }
    function openFile(file, kind) {
      if (gone || !tabs || !file) return;
      var path = kind === 'test' ? window.spirit.requireScript('spirit/path/script.js').ownTestOf(file) : kind === 'document' ? window.spirit.requireScript('spirit/path/script.js').ownDocOf(file) : file;
      var name = kind === 'script' ? file + '|source' : path;
      var MARK = { test: '🔴', document: '📖', script: '✏️' };
      var W = window.spirit.requireScript('spirit/element/testicleWords/script.js');
      if (W instanceof Error || typeof (W && W.then) === 'function') W = null;
      var label = MARK[kind] + ' ' + (W && typeof W.name === 'function' ? W.name(file) : file.slice(file.lastIndexOf('/') + 1));
      tabs.add({ name: name, label: label, closable: true, mount: function (box) {
        box.className = 'fill';
        return window.spirit.requireScript('spirit/element/search/script/detail/script.js').view(box, { script: file, kind: kind });
      } });
    }
    function openTest(row) {
      if (gone || !tabs || !row) return;
      var name = row.script + '|' + row.suite + '|' + row.test;
      tabs.add({ name: name, label: String(row.test || ''), closable: true, mount: function (box) {
        box.className = 'fill';
        return window.spirit.requireScript('spirit/element/search/testicle/detail/script.js').create(box, { script: row.script, suite: row.suite, test: row.test });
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
