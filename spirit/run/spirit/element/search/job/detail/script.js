'use strict';
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([window.spirit.requireScript('spirit/element/codeEditor/script.js'), window.spirit.requireScript('spirit/job/script.js'), window.spirit.requireScript('spirit/element/search/job/row/script.js'), window.spirit.requireScript('spirit/time/script.js'), Promise.resolve(window.spirit.readyPromise)]);

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  var STATUS_ICON = {
    pending: '⏳',
    running: '🏃‍♂️',
    completed: '✅',
    failed: '❌',
    cancelled: '🟠',
    stopped: '🟠',
    error: '⚠️',
  };

  function data() { var b = window.spirit.requireScript('spirit/job/script.js'); return (b && b.client) || null; }

  function factRow(pairs) {
    return '<div class="fact-row">' + pairs.map(function (p) {
      return '<div class="fact"><span class="fact-label">' + esc(p[0]) + '</span><span class="fact-value">' + esc(p[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  function buttonsHtml(job) {
    var a = window.spirit.requireScript('spirit/element/search/job/row/script.js').actionOf(job);
    if (a === 'cancel') return '<button type="button" class="cancel-btn" data-job="cancel">Cancel</button>';
    if (a === 'delete') return '<button type="button" class="cancel-btn" data-job="delete">Delete</button>';
    return '';
  }

  function create(host, options) {
    var o = options || {};
    var id = String(o.id || '');
    var gone = false;
    var view = null;
    var off = null;

    host.innerHTML =
      '<div class="stack" style="height:100%;overflow:auto">' +
        '<div class="stat-tile wide" data-job="head"></div>' +
        '<div class="stat-tile wide"><div class="job-manifest-note" data-job="window">Events</div>' +
          '<div class="job-log-panel" data-job="log" style="height:33vh;max-height:33vh;overflow:auto"></div></div>' +
        '<div class="stat-tile wide"><div class="job-manifest-note">Extract</div>' +
          '<div data-job="extract" style="height:33vh;overflow:auto"></div></div>' +
      '</div>';
    function part(n) { return host.querySelector('[data-job="' + n + '"]'); }

    function job() { var J = data(); return J && id ? J.job(id) : null; }
    function lines() { var J = data(); return J ? J.events(id) : []; }

    function logHtml() {
      var l = lines();
      if (!l.length) return '<div class="job-log-empty">(no events heard yet)</div>';
      return l.map(function (e, i) {
        return '<div class="job-log-entry" data-event="' + i + '" title="' + esc(typeof window.spirit.requireScript('spirit/time/script.js').local === 'function' ? window.spirit.requireScript('spirit/time/script.js').local(Number(e.at) || 0) : '') +
          '" style="cursor:pointer;white-space:nowrap">' + esc(e.json) + '</div>';
      }).join('');
    }

    function render() {
      var head = part('head');
      var log = part('log');
      if (gone || !head || !log) return;
      var j = job();
      if (typeof o.title === 'function') o.title({ icon: j ? STATUS_ICON[j.status] || '📋' : '📋', label: id });
      if (!j) {
        head.innerHTML = '<div class="job-log-empty">That job is no longer listed.</div>';
        log.innerHTML = '';
        return;
      }
      head.innerHTML = factRow([
        ['Status', (STATUS_ICON[j.status] || '') + ' ' + String(j.status || '')],
        ['Id', String(j.id)],
        ['Kind', String(j.kind || '') + (j.module ? ' (' + j.module + ')' : '')],
        ['Updated', j.updatedAt && typeof window.spirit.requireScript('spirit/time/script.js').local === 'function' ? window.spirit.requireScript('spirit/time/script.js').local(Number(j.updatedAt)) : ''],
      ]) + '<div class="start-job-form card">' + buttonsHtml(j) + '</div>';
      var stick = log.scrollHeight - log.scrollTop - log.clientHeight < 20;
      var top = log.scrollTop;
      log.innerHTML = logHtml();
      log.scrollTop = stick ? log.scrollHeight : top;
    }

    function extract(i) {
      var line = lines()[Number(i)];
      if (!line || !view || !view.cm) return;
      var pretty = line.json;
      try { pretty = JSON.stringify(JSON.parse(line.json), null, 2); } catch (e) {  }
      view.cm.setValue(pretty);
      if (typeof view.cm.refresh === 'function') view.cm.refresh();
    }

    part('log').addEventListener('click', function (event) {
      var t = event && event.target;
      var line = t && typeof t.closest === 'function' ? (t.closest('[data-event]') || t) : t;
      var i = line && typeof line.getAttribute === 'function' ? line.getAttribute('data-event') : null;
      if (i !== null && i !== '') extract(i);
    });

    part('head').addEventListener('click', function (event) {
      var what = event.target && typeof event.target.getAttribute === 'function' ? event.target.getAttribute('data-job') : '';
      function failed(word) { return function (e) { console.error(word + ' failed', e); }; }
      if (what === 'cancel') {
        Promise.all([S.readyPromise, parts]).then(function () { return window.spirit.requireScript('spirit/job/script.js'); }).then(function (j) { return j.cancel({ id: id }); }).then(null, failed('cancel'));
        return;
      }
      if (what === 'delete') {
        Promise.all([S.readyPromise, parts]).then(function () { return window.spirit.requireScript('spirit/job/script.js'); }).then(function (j) { return j.delete({ id: id }); }).then(function () {
          if (typeof o.close === 'function') o.close();
        }, failed('delete'));
      }
    });

    parts.then(function () {
      if (gone) return;
      var J = data();
      var win = part('window');
      if (win) win.textContent = 'Events (the last ' + ((J && J.eventWindow) || 256) + ')';
      Promise.resolve(window.spirit.requireScript('spirit/element/codeEditor/script.js').create(part('extract'), { mode: 'read', text: '', path: 'event.json' })).then(function (v) {
        if (gone) return;
        view = v;
        if (view && view.cm && typeof view.cm.setSize === 'function') view.cm.setSize('100%', '100%');
      }, function () {  });
      if (J && id) off = J.watch(function (changed) { if (!changed || changed === id) render(); });
      render();
    }, function () { part('head').innerHTML = '<div class="job-log-empty">That job is no longer listed.</div>'; });

    return {
      destroy: function () {
        gone = true;
        if (typeof off === 'function') off();
        off = null;
        if (view && typeof view.destroy === 'function') view.destroy();
        view = null;
        host.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
