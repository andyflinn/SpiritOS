'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {}); else ANSWER[p] = a;
    return a;
  }
  var COGNITIVE_SUITE = 'spirit/app/cognitive/job/identifyDocStaleness/cognitive/job/identifyDocStaleness.json';
  var FIELD = 'documentationJudged';
  var parts = Promise.all([keepAnswer('spirit/app/testicle/script.js'), keepAnswer('spirit/fs/script.js')]);
  try { Promise.resolve(keepAnswer('spirit/time/script.js')).catch(function () {}); } catch (e) {}
  parts.catch(function () {});

  function hex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }
  function sha256(text) {
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text == null ? '' : text))).then(hex);
  }
  function judgedHash(fs, script) {
    var dir = script.slice(0, script.lastIndexOf('/'));
    return Promise.all([script, dir + '/test/script.js', dir + '/test/script.md'].map(function (f) {
      return Promise.resolve(fs.loadFile(f)).then(function (t) { return sha256(t); }, function () { return sha256(''); });
    })).then(function (hashes) { return sha256(hashes.join('')); });
  }
  var STATE = 'test/script.json';
  function runsOf(fs, script) {
    var dir = script.slice(0, script.lastIndexOf('/'));
    return Promise.resolve(fs.loadFile(dir + '/' + STATE)).then(function (text) {
      var value = null;
      try { value = JSON.parse(text); } catch (e) { return []; }
      var said = value && typeof value === 'object' ? value[FIELD] : null;
      return said && typeof said === 'object' && !Array.isArray(said) && Array.isArray(said.runs) ? said.runs.filter(function (r) { return r && typeof r === 'object'; }) : [];
    }, function () { return []; });
  }
  function product(g) { return Number(g.severity) * Number(g.confidence); }
  function scriptsOf(answer) {
    var seen = {};
    var order = [];
    ((answer && answer.items) || []).forEach(function (item) {
      var script = String(item.key || '').split('|')[0];
      if (script && !seen[script]) { seen[script] = true; order.push(script); }
    });
    return order.sort();
  }
  function olderLine(r) {
    var head = r.head && typeof r.head === 'object' ? r.head : {};
    var n = Array.isArray(r.gaps) ? r.gaps.length : 0;
    var time = ANSWER['spirit/time/script.js'] && typeof head.startTime === 'number' ? ANSWER['spirit/time/script.js'].local(head.startTime) + ', ' : '';
    return 'run: ' + String(head.model || 'a model') + ', ' + time + n + ' gap' + (n === 1 ? '' : 's');
  }
  function describe(fs, script) {
    return runsOf(fs, script).then(function (runs) {
      if (!runs.length) return { script: script, lines: ['not judged'] };
      var checkable = !!(window.crypto && window.crypto.subtle);
      return (checkable ? judgedHash(fs, script) : Promise.resolve('')).then(function (now) {
        var at = -1;
        runs.forEach(function (r, k) { if (at < 0 && r.hash === now) at = k; });
        var shown = at >= 0 ? runs[at] : runs[0];
        var head = function (state) { return String(shown.hash || '').slice(0, 8) + ' ' + state; };
        var older = runs.map(olderLine);
        if (!checkable) return { script: script, lines: [head('not checked')].concat(older) };
        if (at < 0) return { script: script, lines: [head('to be re-judged')].concat(older) };
        var gaps = (Array.isArray(shown.gaps) ? shown.gaps : []).slice().sort(function (a, b) { return product(b) - product(a); });
        var lines = gaps.length ? gaps.map(function (g) { return (Math.round(product(g) * 100) / 100).toFixed(2) + ' ' + String(g.sentence || ''); }) : ['nothing wrong'];
        return { script: script, lines: [head('current')].concat(lines).concat(older) };
      });
    });
  }

  function create(container) {
    var gone = false;
    var release = null;
    var timer = null;
    var root = document.createElement('div');
    root.className = 'cognitive-tab fill';
    root.style.cssText = 'overflow:auto;padding:0.5em;white-space:pre-wrap';
    container.appendChild(root);

    function draw() {
      var branch = ANSWER['spirit/app/testicle/script.js'];
      var fs = ANSWER['spirit/fs/script.js'];
      if (gone || !branch || !fs) return Promise.resolve();
      return Promise.resolve(branch['testicle.search']({ suite: COGNITIVE_SUITE, text: '' })).then(function (answer) {
        return Promise.all(scriptsOf(answer).map(function (s) { return describe(fs, s); }));
      }).then(function (blocks) {
        if (gone) return;
        root.textContent = '';
        if (!blocks.length) { root.textContent = 'no script judged yet'; return; }
        blocks.forEach(function (b) {
          var box = document.createElement('div');
          box.style.cssText = 'margin-bottom:0.8em';
          var title = document.createElement('div');
          title.style.cssText = 'font-weight:bold';
          title.textContent = b.script;
          box.appendChild(title);
          b.lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l; box.appendChild(d); });
          root.appendChild(box);
        });
      }, function (e) { if (!gone) root.textContent = String((e && e.message) || e || 'the cognitive rows could not be read'); });
    }
    function later() {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; draw(); }, 600);
    }

    parts.then(function () {
      if (gone) return;
      var D = ANSWER['spirit/app/testicle/script.js'].client;
      draw();
      if (D && D.monitor && typeof D.monitor.watch === 'function') release = D.monitor.watch(later);
    }, function () { if (!gone) root.textContent = 'testicle could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (timer) clearTimeout(timer);
        if (typeof release === 'function') release();
        release = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
