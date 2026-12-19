'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/suite/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/suite/script.js', 'spirit/app/testicle/script.js'].map(function (p) { return S.requireScript(p); }));
  parts.catch(function () {});
  var paths = Promise.resolve(S.requireScript('spirit/path/script.js'));
  paths.catch(function () {});

  function filesOf(P, file) {
    return { script: file, test: P.ownTestOf(file), md: P.ownDocOf(file) };
  }
  function drawDates(box, file) {
    var lines = [['script last modified', 'script'], ['own suite last modified', 'test'], ['own md file last modified', 'md']];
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
    Promise.all([window.spirit.requireScript('spirit/fs/script.js'), window.spirit.requireScript('spirit/time/script.js'), paths]).then(function (m) {
      var f = filesOf(m[2], file);
      lines.forEach(function (l, i) {
        Promise.resolve(m[0].statFile(f[l[1]])).then(function (st) { cells[i].textContent = st && typeof st.changed === 'number' ? m[1].local(st.changed) : ''; }, function () {  });
      });
    }, function () {  });
  }
  function view(container, options) {
    var file = String((options && options.script) || '');
    var kind = String((options && options.kind) || 'script');
    var shown = '';
    var gone = false;
    var made = null;
    container.innerHTML = '<div class="testicle-detail fill" style="overflow:hidden"><div class="testicle-title"></div><div class="testicle-dates"></div>' +
      '<div class="testicle-file-body text-view fill" style="overflow:hidden"></div></div>';
    drawDates(container.querySelector('.testicle-dates'), file);
    var body = container.querySelector('.testicle-file-body');
    Promise.all([window.spirit.requireScript('spirit/fs/script.js'), paths]).then(function (m) {
      var f = filesOf(m[1], file);
      shown = kind === 'test' ? f.test : kind === 'document' ? f.md : f.script;
      if (!gone) container.querySelector('.testicle-title').textContent = shown;
      return m[0].loadFile(shown);
    }).then(function (text) {
      if (gone) return null;
      if (text === null) { body.textContent = 'no such file'; return null; }
      if (kind === 'document') {
        return Promise.resolve(window.spirit.requireScript('spirit/element/mdViewer/script.js')).then(function (md) { if (!gone) made = md.create(body, { text: text }); });
      }
      return Promise.resolve(window.spirit.requireScript('spirit/element/codeEditor/script.js')).then(function (cm) { if (!gone) return cm.create(body, { mode: 'read', text: text, path: shown }).then(function (c) { made = c; }); });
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
    container.innerHTML = '<div class="testicle-detail fill" style="overflow:auto"><div class="testicle-title"></div><div class="testicle-own-missing" style="color:#c00"></div><div class="testicle-dates"></div><div class="testicle-buttons"></div>' +
      '<div class="testicle-below fill"></div></div>';
    container.querySelector('.testicle-title').textContent = file;
    if (file) {
      drawDates(container.querySelector('.testicle-dates'), file);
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
      var loaded = false;
      var own = '';
      paths.then(function (P) { own = P.ownTestOf(file); drawOwn(); }, function () {  });
      var drawOwn = function () {
        var T = keptRows('spirit/app/testicle/script.js');
        if (gone || !T || !loaded || !own) return;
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
        asked().then(function () { var T = keptRows('spirit/app/testicle/script.js'); if (!gone && T && T.suite) release = T.suite.watch(function () { drawOwn(); }); }, function () {  });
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

  module.exports = { create: create, view: view };
}());
}());
