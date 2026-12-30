'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/job/script.js'].map(function (p) { return S.requireScript(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));
  var JOB = null;
  Promise.resolve(S.requireScript('spirit/job/script.js')).then(function (b) { JOB = b || null; }, function () {  });

  function create(container, options) {
    var id = String((options && options.id) || '');
    var dir = id ? S.slashedPath(id) : '';
    var name = dir ? dir.slice(dir.lastIndexOf('/') + 1) : '';
    var box = document.createElement('div');
    box.style.overflow = 'clip';
    container.appendChild(box);
    var gone = false;
    var off = null;
    var form = null;
    var said = null;
    var lineEl = null;
    var stopEl = null;
    var label = name;
    var buttonWords = options && options.button ? String(options.button) : 'Run';
    var quiet = !!(options && options.quiet);
    var calls = S.appParts(dir).script;

    function cache() { return (JOB && JOB.client) || null; }
    function job() { var J = cache(); return J && typeof J.job === 'function' ? J.job(id) : null; }
    function word(b, text) {
      var t = null;
      for (var n = b.lastChild; n; n = n.previousSibling) if (n.nodeType === 3) { t = n; break; }
      if (t) { if (t.nodeValue !== text) t.nodeValue = text; } else b.appendChild(document.createTextNode(text));
    }
    var seen = false;
    var stamp = 0;
    var endText = '';
    var endUntil = 0;
    var endTimer = null;
    var stopping = false;
    function paint() {
      if (gone || !form) return;
      var j = job();
      var c = j && j.app && typeof j.app === 'object' ? j.app.job : null;
      var ended = !j || ['cancelled', 'stopped', 'failed', 'completed'].indexOf(String(j.status)) !== -1;
      if (quiet && !ended && cache() && typeof cache().running === 'function' && !cache().running(id)) ended = true;
      if (!ended) {
        seen = true;
        endText = '';
        endUntil = 0;
        if (endTimer) { clearTimeout(endTimer); endTimer = null; }
      } else if (j && (seen || (stamp !== j.updatedAt && Date.now() - Number(j.updatedAt || 0) < 5000))) {
        seen = false;
        stamp = j.updatedAt;
        endText = j.status === 'failed' ? (quiet ? 'failed' : 'failed: ' + String((c && c.text) || j.error || '')) : j.status === 'completed' ? 'finished' : 'cancelled';
        endUntil = Math.min(Date.now(), Number(j.updatedAt) || Date.now()) + 5000;
        if (endTimer) clearTimeout(endTimer);
        endTimer = setTimeout(function () { endTimer = null; endText = ''; paint(); }, Math.max(0, endUntil - Date.now()));
      }
      var m = !ended && !quiet ? String((c && c.text) || '') : '';
      var shown = endText && Date.now() < endUntil;
      var line = quiet ? (shown ? endText : '') : label + (shown ? ': ' + endText : m ? ': ' + m : '');
      if (lineEl && lineEl.textContent !== line) lineEl.textContent = line;
      word(form.button, buttonWords);
      var state = c ? String(c.state || '') : '';
      form.button.style.display = quiet && !ended ? 'none' : '';
      if (stopEl) stopEl.style.display = stopping || (!ended && (quiet || state === 'running' || state === 'progress')) ? '' : 'none';
    }
    function press() {
      said.textContent = '';
      return S.readyPromise.then(function () { return S.requireScript(calls); }).then(function (b) { return Promise.resolve(options && typeof options.args === 'function' ? options.args() : {}).then(function (a) { return b.run(a || {}); }); })
        .then(function () { paint(); }, function (e) { if (!gone) said.textContent = String((e && e.message) || e); });
    }

    function parsed(text) { try { var v = JSON.parse(String(text)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
    function facts(s) {
      var p = S.appParts(dir);
      return Promise.resolve(s.loadFile(p.manifest)).then(function (text) {
        var m = parsed(text);
        if (!m) return null;
        return Promise.resolve(s.statFile(p.cgi)).then(function (there) { return there ? { label: m.label, icon: m.icon } : null; }, function () { return null; });
      }, function () { return null; });
    }
    if (name) {
      Promise.all([parts, S.readyPromise.then(function () { return S.requireScript('spirit/fs/script.js'); }).then(facts)]).then(function (r) {
        var it = r[1];
        if (gone || !it) return;
        label = String(it.label || name);
        form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box, { icon: it.icon || '▶️', button: 'Run', press: press });
        form.button.setAttribute('data-part', 'run');
        if (options && options.fields && options.fields.nodeType === 1) form.span.appendChild(options.fields);
        lineEl = document.createElement('span');
        lineEl.setAttribute('data-part', 'status');
        form.span.appendChild(lineEl);
        stopEl = document.createElement('button');
        stopEl.type = 'button';
        stopEl.textContent = 'Cancel';
        stopEl.setAttribute('data-part', 'cancel');
        stopEl.style.cssText = 'display:none';
        stopEl.addEventListener('click', function () { var j = job(); if (!JOB || !j || stopping) return; stopping = true; Promise.resolve(JOB.cancel({ id: String(j.id || id) })).then(function () { stopping = false; paint(); }, function (e) { stopping = false; paint(); if (!gone) said.textContent = String((e && e.message) || e); }); });
        form.root.appendChild(document.createTextNode(' '));
        form.root.appendChild(stopEl);
        said = document.createElement('div');
        box.appendChild(said);
        var J = cache();
        if (J && typeof J.watch === 'function') off = J.watch(function (changed) { if (!changed || changed === id) paint(); });
        paint();
      }).then(null, function () {  });
    }

    return {
      destroy: function () {
        gone = true;
        if (endTimer) clearTimeout(endTimer);
        if (typeof off === 'function') off();
        off = null;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  module.exports = { create: create };
}());
