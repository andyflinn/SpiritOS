'use strict';
(function () {
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([window.spirit.requireScript('spirit/element/icon/script.js'), window.spirit.requireScript('spirit/app/testicle/script.js'), window.spirit.requireScript('spirit/job/script.js'), window.spirit.requireScript('spirit/fs/script.js')]);
  parts.catch(function () {});

  var JOBS = ['spirit.app.testicle.job.run', 'spirit.app.testicle.job.classify', 'spirit.app.testicle.job.publishdata'];
  var ICON = 'display:inline-flex;align-items:center;height:100%';
  var BOX = 'flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;width:3em;overflow:hidden;font-size:2em;font-weight:bold;line-height:1;color:#fff;border-radius:0.2em;visibility:hidden;background:';

  function create(container) {
    var gone = false;
    var release = null;
    var releaseMode = null;
    var releaseJobs = null;
    var releaseHear = null;
    var shown = null;
    var shownMode = null;
    var faces = {};
    container.innerHTML = '<div class="testicle-status shell-bubble" style="display:flex;align-items:center;height:calc(2.6em + 0.6em + 2px);overflow:hidden;white-space:nowrap">' +
      '<span class="testicle-icons" style="display:inline-flex;align-items:center;flex:none;font-size:2em;line-height:1;align-self:stretch"><span class="testicle-mode" style="' + ICON + '"></span>&nbsp;<span class="testicle-busy" style="' + ICON + '"></span>&nbsp;<span class="testicle-jobs" style="' + ICON + '"></span></span>' +
      '<span style="flex:1 1 0;min-width:0"></span>' +
      '<span class="testicle-unclassified" data-unclassified="" style="' + BOX + '#6b7280"></span>' +
      '<span class="testicle-needrun" data-needrun="" style="' + BOX + '#2d7d46"></span>' +
      '<span class="testicle-blues" data-blues="" style="' + BOX + '#0057d9"></span>' +
      '<span class="testicle-reds" data-reds="" style="' + BOX + '#d00"></span></div>';
    var redBox = container.querySelector('.testicle-reds');
    var blueBox = container.querySelector('.testicle-blues');
    var unclassifiedBox = container.querySelector('.testicle-unclassified');
    var needRunBox = container.querySelector('.testicle-needrun');
    var mode = container.querySelector('.testicle-mode');
    var icon = container.querySelector('.testicle-busy');
    var jobsBox = container.querySelector('.testicle-jobs');
    function paint(box, glyph) {
      var I = window.spirit.requireScript('spirit/element/icon/script.js');
      if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
      if (!I) return false;
      box.innerHTML = '';
      I.create(box, { glyph: glyph });
      return true;
    }
    function count(box, attr, n, words) {
      var text = String(n);
      if (box.getAttribute(attr) !== text) {
        box.setAttribute(attr, text);
        var digits = box.firstElementChild;
        if (!digits) { box.textContent = ''; digits = document.createElement('span'); box.appendChild(digits); }
        digits.textContent = text;
        digits.style.fontSize = '';
        for (var size = 0.9; size > 0.35 && box.clientWidth > 0 && digits.offsetWidth > box.clientWidth; size -= 0.1) digits.style.fontSize = size.toFixed(1) + 'em';
        box.title = n + ' ' + words;
        box.style.visibility = n ? '' : 'hidden';
      }
    }
    function number(m, pick) { var n = pick(m); return typeof n === 'number' ? n : 0; }
    function draw() {
      if (gone) return;
      var m = window.spirit.requireScript('spirit/app/testicle/script.js').client.monitor.get();
      var busy = !!(m && m.busy);
      var glyph = busy ? '🚶‍➡️' : '🛌';
      if (glyph !== shown && paint(icon, glyph)) shown = glyph;
      count(redBox, 'data-reds', number(m, function (x) { return x && x.reds; }), 'red');
      count(blueBox, 'data-blues', number(m, function (x) { return x && x.blues; }), 'with cognitive gaps');
      count(unclassifiedBox, 'data-unclassified', number(m, function (x) { return x && x.owed && x.owed.classifications; }), 'scripts waiting to be classified');
      count(needRunBox, 'data-needrun', number(m, function (x) { return x && x.owed && x.owed.suites; }), 'suites need running');
      icon.style.outline = m && m.alarm ? '2px solid #d00' : '';
      icon.title = (busy ? 'working' : 'idle') + (m && m.alarm ? ': ' + m.alarm : '');
    }
    function drawMode(p) {
      if (gone || !p || typeof p.interactive !== 'boolean') return;
      var glyph = p.interactive ? '🖖' : '🤖';
      if (glyph !== shownMode && paint(mode, glyph)) shownMode = glyph;
      mode.title = p.interactive ? 'interactive' : 'auto';
    }
    var aliveTimer = null;
    function drawJobs() {
      if (gone) return;
      var J = window.spirit.requireScript('spirit/job/script.js') && window.spirit.requireScript('spirit/job/script.js').client;
      JOBS.forEach(function (id) {
        var j = J && typeof J.job === 'function' ? J.job(id) : null;
        var left = !!J && typeof J.aliveFor === 'function' ? J.aliveFor(id) : 0;
        var running = left > 0 && typeof J.running === 'function' && J.running(id);
        if (running) { if (aliveTimer) clearTimeout(aliveTimer); aliveTimer = setTimeout(function () { aliveTimer = null; drawJobs(); }, left + 50); }
        var span = jobsBox.querySelector('[data-job="' + id + '"]');
        if (!running || !faces[id]) { if (span) span.remove(); return; }
        if (span) return;
        span = document.createElement('span');
        span.setAttribute('data-job', id);
        span.style.cssText = ICON + ';font-size:1em';
        span.textContent = faces[id].icon;
        span.title = faces[id].label;
        jobsBox.appendChild(span);
      });
    }
    var releaseGaps = null;
    function drawGaps(g) {
      if (gone) return;
      var on = !!g && (g.state === 'running' || g.state === 'progress');
      var span = jobsBox.querySelector('[data-job="gaps"]');
      if (!on) { if (span) span.remove(); return; }
      if (span) return;
      span = document.createElement('span');
      span.setAttribute('data-job', 'gaps');
      span.style.cssText = ICON + ';font-size:1em';
      span.textContent = '🔎';
      span.title = 'Gaps';
      jobsBox.appendChild(span);
    }
    function readFaces() {
      var F = window.spirit.requireScript('spirit/fs/script.js');
      if (F instanceof Error || typeof (F && F.then) === 'function') F = null;
      JOBS.forEach(function (id) {
        Promise.resolve(F.loadFile(S.appParts(S.slashedPath(id)).manifest)).then(function (text) {
          var m = null;
          try { m = JSON.parse(String(text)); } catch (e) { m = null; }
          if (gone || !m || typeof m !== 'object') return;
          faces[id] = { icon: String(m.icon || ''), label: String(m.label || id) };
          drawJobs();
        }, function () {  });
      });
    }
    parts.then(function () {
      if (gone) return;
      var D = window.spirit.requireScript('spirit/app/testicle/script.js').client;
      var askedAt = 0;
      var askMode = function () {
        if (gone || shownMode || Date.now() - askedAt < 5000) return;
        askedAt = Date.now();
        Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js').preferences({})).then(function (p) { if (!gone) D.preferences.keep(p && p.preferences); }, function () {});
      };
      askMode();
      draw();
      release = D.monitor.watch(function () { draw(); if (!shownMode) { drawMode(D.preferences.get()); askMode(); } });
      drawMode(D.preferences.get());
      releaseMode = D.preferences.watch(drawMode);
      var J = window.spirit.requireScript('spirit/job/script.js') && window.spirit.requireScript('spirit/job/script.js').client;
      if (J && typeof J.watch === 'function') releaseJobs = J.watch(function () { drawJobs(); });
      if (J && typeof J.hear === 'function') releaseHear = J.hear(function () { drawJobs(); });
      readFaces();
      if (D.gaps) { drawGaps(D.gaps.get()); releaseGaps = D.gaps.watch(drawGaps); }
    }, function () {});
    return {
      destroy: function () {
        gone = true;
        [release, releaseMode, releaseJobs, releaseHear, releaseGaps].forEach(function (r) { if (typeof r === 'function') r(); });
        release = releaseMode = releaseJobs = releaseHear = releaseGaps = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
