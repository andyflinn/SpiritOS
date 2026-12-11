'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/workBench/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/testicle/detail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  var parts = Promise.all(['spirit/element/workBench/script.js', 'spirit/element/search/app/rowFormToggle/script.js', 'spirit/element/search/script/script.js', 'spirit/element/tabContainer/script.js',
    'spirit/element/search/suite/script.js', 'spirit/element/search/testicle/script.js', 'spirit/element/search/testicle/detail/script.js',
    'spirit/app/testicle/script.js',
    'spirit/element/search/script/detail/script.js', 'spirit/element/statusBox/script.js', 'spirit/element/testicleSetting/script.js', 'spirit/element/testicleWords/script.js', 'spirit/element/cognitiveTab/script.js'].map(function (p) { return keepAnswer(p); }));
  parts.catch(function () {});


  function create(container) {
    var gone = false;
    var bench = null;
    var list = null;
    var tabs = null;
    var monitor = null;
    var config = null;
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
        } }, { name: 'configuration', icon: '⚙', title: '⚙ Configuration', mount: function (box) { config = ANSWER['spirit/element/testicleSetting/script.js'].create(box); } }],
        right: [],
      });
      tabs = ANSWER['spirit/element/tabContainer/script.js'].create(bench.center, { tabs: [{ name: 'testicle search', label: 'Testicle search', closable: false,
        mount: function (box) { box.className = 'fill'; return ANSWER['spirit/element/search/testicle/script.js'].create(box, { pick: function (row) { openTest(row); } }); } },
        { name: 'cognitive', label: '🔵Cognitive', closable: false, mount: function (box) { box.className = 'fill'; return ANSWER['spirit/element/cognitiveTab/script.js'].create(box, { open: openGaps }); } }] });
    }, function () { if (!gone) container.textContent = 'testicle could not be loaded.'; });
    function open(file) {
      if (gone || !tabs) return;
      var W = ANSWER['spirit/element/testicleWords/script.js'];
      tabs.add({ name: file, label: '📜 ' + (W && typeof W.name === 'function' ? W.name(file) : file.slice(file.lastIndexOf('/') + 1)), closable: true, mount: function (box) { return ANSWER['spirit/element/search/script/detail/script.js'].create(box, { script: file, open: openFile }); } });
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
