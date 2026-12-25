'use strict';
(function () {
['spirit/app/testicle/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/testicle/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/time/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/description/script.js'); window.spirit.requireScript('spirit/type/number/count/script.js'); }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/testicle/row/script.js', 'spirit/app/testicle/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([window.spirit.requireScript('spirit/app/testicle/script.js')])).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  parts.catch(function () {});

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  function rowsOf(body) {
    return ((body && body.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }).filter(Boolean);
  }

  function create(container, options) {
    var o = options || {};
    var script = String(o.script || '');
    var suite = String(o.suite || '');
    var test = String(o.test || '');
    var gone = false;
    var release = null;
    container.innerHTML = '<div class="testicle-history fill" style="overflow:auto"><div data-history="runForm"></div>' +
      '<div data-history="titleForm"></div><div class="testicle-path shell-bubble" data-history="script"></div>' +
      '<div class="testicle-path shell-bubble" data-history="suite"></div><div class="testicle-said" data-history="said"></div>' +
      '<table class="testicle-flips" data-history="rows"><thead><tr><th style="text-align:left">Last run</th><th style="text-align:left">Result</th><th style="text-align:left">Severity</th></tr></thead><tbody></tbody></table><div data-history="grantForm"></div></div>';
    container.querySelector('[data-history="script"]').textContent = script;
    container.querySelector('[data-history="suite"]').textContent = suite;
    var titleLine = document.createElement('span');
    titleLine.className = 'testicle-title';
    titleLine.setAttribute('data-history', 'title');
    titleLine.textContent = test;
    var body = container.querySelector('tbody');

    var GRANT_FACTOR = 1.5;
    var grantShown = '';
    function grantForm(row) {
      var at = container.querySelector('[data-history="grantForm"]');
      if (!at) return;
      var ms = row ? Math.round(Number(row.ms) || 0) : 0;
      var cut = !!row && row.slow === true;
      var shown = row ? [row.key, ms, cut].join('|') : '';
      if (shown === grantShown) return;
      grantShown = shown;
      at.innerHTML = '';
      if (!row) return;
      if (cut || !(ms > 0)) {
        var note = document.createElement('div');
        note.setAttribute('data-history', 'grantNote');
        note.textContent = cut ? '⏱️ cut for time at ' + ms + ' ms: its real time is not measured yet, so no grant' : '⏱️ no time measured yet, so no grant';
        at.appendChild(note);
        return;
      }
      var RF = window.spirit.requireScript('spirit/element/rowForm/script.js');
      if (!RF || RF instanceof Error || typeof RF.create !== 'function') return;
      var grantMs = Math.ceil(ms * GRANT_FACTOR);
      var grant = RF.create(at, { icon: '⏱️', button: 'Grant ' + grantMs + ' ms', press: function () {
        said('');
        return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js').permit({ suite: suite, title: test })).then(function (r) {
          if (!gone) said('granted ' + ((r && r.grantMs) || '?') + ' ms, its ' + ((r && r.ms) || '?') + ' ms times 1.5, signed and pushed');
        }, function (e) { if (!gone) said((e && e.message) || String(e)); });
      } });
      grant.span.appendChild(document.createTextNode('measured ' + ms + ' ms, times 1.5 '));
      grant.button.title = 'grant this check ' + grantMs + ' ms, its measured ' + ms + ' ms times 1.5, signed with the repo owner\'s key';
    }
    var drawn = [];
    function draw(rows) {
      if (gone) return;
      drawn.forEach(function (el) { if (el && typeof el.destroy === 'function') el.destroy(); });
      drawn = [];
      body.innerHTML = rows.map(function (r) {
        var el = window.spirit.requireScript('spirit/element/search/testicle/row/script.js').create(r);
        drawn.push(el);
        var ran = r.tested && typeof window.spirit.requireScript('spirit/time/script.js').local === 'function' ? window.spirit.requireScript('spirit/time/script.js').local(Number(r.tested)) : '';
        return '<tr data-key="' + esc(r.key) + '"' + (r.current ? ' data-current="true" style="font-weight:bold"' : '') + '><td data-field="tested">' + esc(ran) + '</td>' +
          el.cells().filter(function (c) { return c.name !== 'test' && c.name !== 'script' && c.name !== 'suite'; }).map(function (c) { return '<td data-field="' + esc(c.name) + '">' + c.html + '</td>'; }).join('') + '</tr>';
      }).join('') || '<tr><td colspan="3">' + esc('No row of this test.') + '</td></tr>';
      grantForm(rows.filter(function (r) { return r.current && !r.verified && Number(r.severity) >= 0.7; })[0] || null);
    }
    var prefix = script + '|' + suite + '|' + test + '|';
    function fromBranch() {
      var D = keptRows('spirit/app/testicle/script.js');
      var b = D.rows('testicle');
      return Object.keys(b || {}).filter(function (k) { return k.indexOf(prefix) === 0; }).map(function (k) { return b[k]; })
        .sort(function (a, c) { return Number(c.id) - Number(a.id); });
    }
    function ask() {
      return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')['testicle.search']({ script: script, suite: suite, test: test, text: '' }))
        .then(function (b) { keptRows('spirit/app/testicle/script.js').keep('testicle', rowsOf(b)); draw(fromBranch()); }, function (e) { if (!gone) body.innerHTML = '<tr><td colspan="3">' + esc((e && e.message) || e) + '</td></tr>'; });
    }

    function said(text) { var el = container.querySelector('[data-history="said"]'); if (el) el.textContent = text || ''; }
    function forms() {
      var RF = window.spirit.requireScript('spirit/element/rowForm/script.js');
      if (RF instanceof Error || typeof (RF && RF.then) === 'function') RF = null;
      var run = RF.create(container.querySelector('[data-history="runForm"]'), { icon: '🏃‍♂️', button: 'run',
        press: function () { return script && suite ? window.spirit.requireScript('spirit/app/testicle/script.js').run({ script: script, suite: suite }) : undefined; } });
      run.button.title = 'run this suite now';
      run.span.appendChild(titleLine);
      var named = RF.create(container.querySelector('[data-history="titleForm"]'), { icon: '✏️', button: 'Change', press: rename });
      var input = document.createElement('input');
      input.type = 'text';
      input.setAttribute('data-history', 'newTitle');
      input.value = test;
      named.span.appendChild(document.createTextNode('Title '));
      named.span.appendChild(input);
      window.spirit.requireScript('spirit/element/fieldInput/script.js').attach(input, 'spirit/type/string/description/script.js');
      function rename() {
        var to = input.value;
        said('');
        return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')['testicle.rename']({ script: script, suite: suite, oldTitle: test, title: to })).then(function () {
          if (gone) return;
          test = window.spirit.normalizeString(String(to));
          prefix = script + '|' + suite + '|' + test + '|';
          input.value = test;
          titleLine.textContent = test;
          ask();
        }, function (e) { if (!gone) said((e && e.message) || String(e)); });
      }
    }

    parts.then(function () {
      if (gone) return;
      ask();
      forms();
      release = keptRows('spirit/app/testicle/script.js').testicle.watch(function () { draw(fromBranch()); });
    }, function (e) { container.textContent = (e && e.message) || 'The history could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (typeof release === 'function') release();
        release = null;
        drawn.forEach(function (el) { if (el && typeof el.destroy === 'function') el.destroy(); });
        drawn = [];
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
