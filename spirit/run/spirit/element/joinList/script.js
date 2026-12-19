'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/job/script.js','spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  function relaysOf(c, name) {
    function said(e) { return { status: (e && e.status) || 0, text: '', body: (e && e.body) || { ok: false, error: String((e && e.message) || e) } }; }
    return Promise.resolve(c.search({ q: '*', relay: true, keep: true })).then(function (s) {
      if (!s || !Array.isArray(s.items)) return { status: 200, text: JSON.stringify(s || {}), body: s };
      return Promise.all((s.items || []).map(function (i) { return Promise.resolve(c.get({ key: i.key })).then(null, function () { return null; }); })).then(function (gets) {
        var rows = [];
        var relayStatus = {};
        gets.forEach(function (g) { if (!g || !g.relay) return; rows.push(g.relay); if (g.report) relayStatus[g.relay.url] = g.report; });
        var ownedUrls = rows.filter(function (r) { return r.owned; }).map(function (r) { return r.url; });
        var body = { name: name || '', rows: rows, ownedUrls: ownedUrls,
          claimedUrls: rows.filter(function (r) { return r.owned || r.claimed; }).map(function (r) { return r.url; }),
          mustPick: ownedUrls.length > 1, relayStatus: relayStatus, more: !!s.more };
        return { status: 200, text: JSON.stringify(body), body: body };
      });
    }, said);
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/joinSteps/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/joinForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/contact/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/contact/list/script.js');
  var S = window.spirit = window.spirit || {};
  var STEPS_OWN = [
    { until: 'email', name: 'Join', icon: '✉️', text: 'Join a relay with your email, or add your email to the relay you are on.' },
    { until: 'contact', name: 'Find someone', icon: '🔍', optional: true, text: 'Find someone on the network and add them. You can skip this.' },
  ];
  var parts = Promise.all(['spirit/element/joinSteps/script.js', 'spirit/element/joinForm/script.js',
    'spirit/element/search/contact/list/script.js', 'spirit/element/icon/script.js'].map(function (p) { return S.requireScript(p); })
    .concat([Promise.resolve(window.spirit.readyPromise)])).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  var DONE = '☑️';
  var OPEN = '⬜';

  function create(container, opts) {
    var gone = false;
    var steps = null;
    var job = null;
    var relays = [];
    var shown = '';
    var waiting = false;
    var offs = [];
    var made = [];
    container.innerHTML =
      '<div class="stack" style="height:100%;overflow:auto">' +
        '<div class="stat-tile wide"><div class="label">Becoming a SpiritOS participant</div>' +
          '<div class="job-manifest-note">A few steps, from joining a relay to opening your node from anywhere.</div></div>' +
        '<div class="join-list"><div class="job-manifest-note">Waiting for this node to say where you stand…</div></div>' +
      '</div>';
    var host = container.querySelector('.join-list');
    host.addEventListener('focusout', function () { setTimeout(function () { if (waiting) show(); }, 0); });

    function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
    function mark(glyph) { return '<span data-icon="' + glyph + '">' + glyph + '</span>'; }
    function icons() {
      var I = window.spirit.requireScript('spirit/element/icon/script.js');
      if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
      if (!I || typeof I.create !== 'function') return;
      Array.prototype.forEach.call(host.querySelectorAll('[data-icon]'), function (p) {
        if (p.querySelector('.shell-icon')) return;
        p.textContent = '';
        I.create(p, { glyph: p.getAttribute('data-icon') });
      });
    }
    function where() {
      var J = window.spirit.requireScript('spirit/element/joinSteps/script.js');
      if (J instanceof Error || typeof (J && J.then) === 'function') J = null;
      if (!J || !job || !steps) return null;
      var facts = J.fromJob(job, false);
      var open = J.current(steps, facts);
      return { facts: facts, open: open ? open.until : null, done: steps.map(function (st) { return J.done(st, facts); }) };
    }
    function show() {
      if (gone) return;
      var now = where();
      if (!now) return;
      var said = JSON.stringify(now);
      if (said === shown) return;
      if (host.contains(document.activeElement)) { waiting = true; return; }
      shown = said;
      waiting = false;
      draw(now);
    }
    function draw(now) {
      made.forEach(function (m) { try { if (m && m.destroy) m.destroy(); } catch (e) {  } });
      made = [];
      var reached = false;
      host.innerHTML = '<ol class="join-steps">' + steps.map(function (s, i) {
        var open = !now.done[i] && !reached;
        if (s.until === now.open) reached = true;
        return '<li class="stat-tile wide">' +
          '<div class="label">' + mark(now.done[i] ? DONE : OPEN) + ' ' + esc(s.icon || '') + ' ' + esc(s.name) +
            (s.optional ? ' <span class="job-manifest-note">(optional)</span>' : '') + '</div>' +
          (open ? '<div class="job-manifest-note">' + esc(s.text || '') + '</div><div data-step="' + i + '"></div>' : '') +
          '</li>';
      }).join('') + '</ol>' +
      (now.open ? '' : '<div class="job-manifest-note">' + DONE + ' Every step is done.</div>');
      icons();
      steps.forEach(function (s, i) {
        var box = host.querySelector('[data-step="' + i + '"]');
        if (box) form(s, box, now.facts);
      });
    }
    function withRelays(then) {
      Promise.resolve(S.readyPromise).then(function () { return S.requireScript('spirit/contact/script.js'); }).then(function (s) { return relaysOf(s, ''); }).then(function (r) {
        relays = (r && r.body && Array.isArray(r.body.rows)) ? r.body.rows : [];
      }, function () { relays = []; }).then(function () { if (!gone) then(); });
    }
    function form(step, box, facts) {
      if (step.until === 'email' && typeof window.spirit.requireScript('spirit/element/joinForm/script.js').create === 'function') {
        withRelays(function () { if (host.contains(box)) made.push(window.spirit.requireScript('spirit/element/joinForm/script.js').create(box, { relays: relays })); });
        return;
      }
      var list = window.spirit.requireScript('spirit/element/search/contact/list/script.js');
      if (!list || typeof list.create !== 'function') list = null;
      if (step.until === 'contact' && list) {
        box.innerHTML = '<div class="join-find-list"></div><div class="job-manifest-note join-find-said"></div>';
        made.push(list.create(box.querySelector('.join-find-list'), {
          say: function (text) { var s = box.querySelector('.join-find-said'); if (s) s.textContent = text; },
          empty: 'Nobody matches: the network is searched as you type.',
        }));
        return;
      }
    }

    steps = STEPS_OWN.slice();
    Promise.resolve(parts).then(function () {
      return S.requireScript('spirit/job/script.js');
    }).then(function (jobBranch) {
      if (gone) return;
      var J = (jobBranch && jobBranch.client) || null;
      if (!J) return;
      var take = function (j) { if (j && j.id === 'spirit' && j.data && j.data.join) { job = j.data.join; show(); } };
      take(J.job('spirit'));
      var off = J.watch(function (id, j) { take(j); });
      if (typeof off === 'function') offs.push(off);
    }, function (e) { if (!gone) host.textContent = (e && e.message) || 'Join could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        offs.forEach(function (off) { off(); });
        offs = [];
        made.forEach(function (m) { try { if (m && m.destroy) m.destroy(); } catch (e) {  } });
        made = [];
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
