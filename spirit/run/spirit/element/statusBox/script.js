'use strict';
(function () {
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([keepAnswer('spirit/element/icon/script.js'), keepAnswer('spirit/app/testicle/script.js'), keepAnswer('spirit/element/testicleWords/script.js')]);
  function W() { return ANSWER['spirit/element/testicleWords/script.js']; }
  parts.catch(function () {});

  function runningOf(m) {
    try { var r = m && m.running ? JSON.parse(m.running) : null; return r && typeof r === 'object' && (r.suite || r.classifier) ? r : null; } catch (e) { return null; }
  }
  function rowsOf(m) {
    var run = runningOf(m);
    if (!run) {
      var l = m && m.leaders;
      var t = l && l.test, s = l && l.script;
      var waiting = m && m.owed && typeof m.owed.classifications === 'number' ? m.owed.classifications : 0;
      var second = s ? W().leadScript(s.n, s.script) : (waiting > 0 ? [String(waiting), ' scripts waiting to be classified'] : ['', 'classify is finished']);
      return [t ? W().leadTest(t.n, t.test, t.suite) : ['', ''], second];
    }
    var owed = m.owed && typeof m.owed.suites === 'number' ? m.owed.suites : 0;
    if (run.classifier) return [W().counted(owed, run.classifier), run.script ? W().classified(Number(run.classified) || 0, Number(run.total) || 0, run.script) : ['', '']];
    return [W().counted(owed, run.suite), W().counted(Number(run.tested) || 0, run.script || '')];
  }

  var ROW = 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3em';
  var NUM = 'display:inline-block;width:4em;text-align:right';
  var ICON = 'display:inline-flex;align-items:center;height:100%';
  var ROW_HTML = '<span class="testicle-row" style="' + ROW + '"><span class="testicle-num" style="' + NUM + '"></span><span class="testicle-words"></span></span>';
  function create(container) {
    var gone = false;
    var release = null;
    var releaseMode = null;
    var shown = null;
    var shownMode = null;
    container.innerHTML = '<div class="testicle-status shell-bubble" style="display:flex;align-items:center;height:calc(2.6em + 0.6em + 2px);overflow:hidden;white-space:nowrap">' +
      '<span class="testicle-icons" style="display:inline-flex;align-items:center;flex:none;font-size:2em;line-height:1;align-self:stretch"><span class="testicle-mode" style="' + ICON + '"></span>&nbsp;<span class="testicle-busy" style="' + ICON + '"></span>&nbsp;</span>' +
      '<span class="testicle-rows" style="display:inline-flex;flex-direction:column;flex:1 1 0;width:0;min-width:0;overflow:hidden">' +
      ROW_HTML + ROW_HTML + '</span>' +
      '<span class="testicle-blues" data-blues="" style="flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;' +
      'width:3em;overflow:hidden;font-size:2em;font-weight:bold;line-height:1;color:#fff;background:#0057d9;border-radius:0.2em;visibility:hidden"></span>' +
      '<span class="testicle-reds" data-reds="" style="flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;' +
      'width:3em;overflow:hidden;font-size:2em;font-weight:bold;line-height:1;color:#fff;background:#d00;border-radius:0.2em;visibility:hidden"></span></div>';
    var redBox = container.querySelector('.testicle-reds');
    var blueBox = container.querySelector('.testicle-blues');
    var mode = container.querySelector('.testicle-mode');
    var icon = container.querySelector('.testicle-busy');
    var rows = container.querySelectorAll('.testicle-row');
    function paint(box, glyph) {
      var I = ANSWER['spirit/element/icon/script.js'];
      if (!I) return false;
      box.innerHTML = '';
      I.create(box, { glyph: glyph });
      return true;
    }
    function draw() {
      if (gone) return;
      var m = ANSWER['spirit/app/testicle/script.js'].client.monitor.get();
      var busy = !!(m && m.busy);
      var glyph = busy ? '🚶‍➡️' : '🛌';
      if (glyph !== shown && paint(icon, glyph)) shown = glyph;
      icon.title = busy ? 'working' : 'idle';
      var reds = m && typeof m.reds === 'number' ? m.reds : 0;
      if (redBox.getAttribute('data-reds') !== String(reds)) {
        redBox.setAttribute('data-reds', String(reds));
        redBox.textContent = String(reds);
        redBox.title = reds + ' red';
        redBox.style.visibility = reds ? '' : 'hidden';
      }
      var blues = m && typeof m.blues === 'number' ? m.blues : 0;
      if (blueBox.getAttribute('data-blues') !== String(blues)) {
        blueBox.setAttribute('data-blues', String(blues));
        blueBox.textContent = String(blues);
        blueBox.title = blues + ' with cognitive gaps';
        blueBox.style.visibility = blues ? '' : 'hidden';
      }
      var words = rowsOf(m || {});
      if (m && typeof m.alarm === 'string' && m.alarm) words[1] = ['', m.alarm];
      icon.style.outline = m && m.alarm ? '2px solid #d00' : '';
      icon.title = (busy ? 'working' : 'idle') + (m && m.alarm ? ': ' + m.alarm : '');
      [0, 1].forEach(function (i) {
        var num = rows[i].querySelector('.testicle-num'), say = rows[i].querySelector('.testicle-words'), w = words[i];
        if (num.textContent !== w[0]) num.textContent = w[0];
        num.style.visibility = /^0\D*$/.test(w[0]) ? 'hidden' : '';
        if (say.textContent !== w[1]) say.textContent = w[1];
        rows[i].title = w[0] + w[1];
      });
    }
    function drawMode(p) {
      if (gone || !p || typeof p.interactive !== 'boolean') return;
      var glyph = p.interactive ? '🖖' : '🤖';
      if (glyph !== shownMode && paint(mode, glyph)) shownMode = glyph;
      mode.title = p.interactive ? 'interactive' : 'auto';
    }
    parts.then(function () {
      if (gone) return;
      var D = ANSWER['spirit/app/testicle/script.js'].client;
      Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({})).then(function (p) { if (!gone) D.preferences.keep(p && p.preferences); }, function () {});
      draw();
      release = D.monitor.watch(draw);
      drawMode(D.preferences.get());
      releaseMode = D.preferences.watch(drawMode);
    }, function () {});
    return {
      destroy: function () {
        gone = true;
        [release, releaseMode].forEach(function (r) { if (typeof r === 'function') r(); });
        release = releaseMode = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
