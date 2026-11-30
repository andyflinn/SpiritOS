'use strict';
// spirit/run/spirit/element/joinList/script.js
// THE JOIN STEPS, AN ELEMENT (goal/G43.26; Andy: "JOIN IS A FUCKING APP and DOES NOT FUCKING DRAG HALF OF THE OLD SHIT INTO
// THE NEW!"). The Join app (spirit/app/join/element/script.js) is its wrapper. It walks a new user through joining a relay and
// finding someone, as one to-do list (goal/G30.1, box v39). No face steps (goal/G43.26; Andy: "now remove these two steps
// from \"join\" - Configure your node's remote control - Open your face"): a face is named in Info.
//
//   spirit.required.spirit.element.joinList.create(container, {}) -> { destroy() }
//
// The steps are its own (goal/G49.37, the box: "they leave the manifest", "they go into spirit/element/joinList/script.js, the one
// file that reads them, as its own list"), each with its name, icon and the fact that ends it. Where the user stands is the join news on the node's spirit job (spirit/job/joinStepsJob/script.js), heard in the jobs family's cache
// and worked out with joinSteps.js: nothing is asked for it, and the list draws again only when the job changes. Done steps
// are ticked; every open step up to the open one is expanded with its form, so the optional Find someone never stands in
// the way of the step after it. The forms are the shell elements: joinForm and the contact list. Handed something new
// while a field in the list has focus, it waits until the focus leaves, so nothing he is typing is wiped. It writes no
// state of its own.
// WHAT IT NEEDS, IT GETS ITSELF (goal/G43.24, requirement 9): the spirit object's families, no api handed.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/job/script.js','spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // THE RELAYS AS A SCREEN WANTS THEM, built from the contact branch (goal/G49.11, box v9: "what a page needs of them it builds
  // from contact.search and contact.get"): the relays this node keeps, each got, { status, text, body: { name, rows, ownedUrls,
  // claimedUrls, mustPick, relayStatus, more } }, relayStatus by each relay's url; a refused search answers its own body.
  function relaysOf(c, name) {
    function said(e) { return { status: (e && e.status) || 0, text: '', body: (e && e.body) || { ok: false, error: String((e && e.message) || e) } }; }
    return Promise.resolve(c.search({ q: '*', relay: true, keep: true })).then(function (s) {
      if (!s || !s.ok) return { status: 200, text: JSON.stringify(s || {}), body: s };
      return Promise.all((s.items || []).map(function (i) { return Promise.resolve(c.get({ key: i.key })).then(null, function () { return null; }); })).then(function (gets) {
        var rows = [];
        var relayStatus = {};
        gets.forEach(function (g) { if (!g || !g.ok || !g.relay) return; rows.push(g.relay); if (g.report) relayStatus[g.relay.url] = g.report; });
        var ownedUrls = rows.filter(function (r) { return r.owned; }).map(function (r) { return r.url; });
        var body = { name: name || '', rows: rows, ownedUrls: ownedUrls,
          claimedUrls: rows.filter(function (r) { return r.owned || r.claimed; }).map(function (r) { return r.url; }),
          // One fact about this node, never a row: it owns more than one relay and picks which one it is known by.
          mustPick: ownedUrls.length > 1, relayStatus: relayStatus, more: !!s.more };
        return { status: 200, text: JSON.stringify(body), body: body };
      });
    }, said);
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/joinSteps/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/joinForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/list/script.js');
  var S = window.spirit = window.spirit || {};
  // THE STEPS, ITS OWN LIST (goal/G49.37, the box: "Join, then Find someone, each with its name, icon, text and the fact that ends
  // it, as join.json holds them today"): until names the fact that ends a step (spirit/element/joinSteps/script.js).
  var STEPS_OWN = [
    { until: 'email', name: 'Join', icon: '✉️', text: 'Join a relay with your email, or add your email to the relay you are on.' },
    { until: 'contact', name: 'Find someone', icon: '🔍', optional: true, text: 'Find someone on the network and add them. You can skip this.' },
  ];
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
  var parts = Promise.all(['spirit/element/joinSteps/script.js', 'spirit/element/joinForm/script.js',
    'spirit/element/search/contact/list/script.js', 'spirit/element/icon/script.js'].map(function (p) { return S.requireScript(p); })
    .concat([Promise.resolve(window.spirit.readyPromise)]));
  // ICONS ARE GLYPHS (goal/G41.1): a step names its own in its list above, and the marks are written here; no icon table.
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
      // Scrolling inside its container (goal/G47.1, -browser: the box it puts there declares its constraint).
      '<div class="stack" style="height:100%;overflow:auto">' +
        '<div class="stat-tile wide"><div class="label">Becoming a SpiritOS participant</div>' +
          '<div class="job-manifest-note">A few steps, from joining a relay to opening your node from anywhere.</div></div>' +
        '<div class="join-list"><div class="job-manifest-note">Waiting for this node to say where you stand…</div></div>' +
      '</div>';
    var host = container.querySelector('.join-list');
    host.addEventListener('focusout', function () { setTimeout(function () { if (waiting) show(); }, 0); });

    function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
    // A mark stands alone before its step's name, so it is an icon: a place naming its glyph, the icon element made there.
    function mark(glyph) { return '<span data-icon="' + glyph + '">' + glyph + '</span>'; }
    function icons() {
      var I = ANSWER['spirit/element/icon/script.js'];
      if (!I || typeof I.create !== 'function') return;
      Array.prototype.forEach.call(host.querySelectorAll('[data-icon]'), function (p) {
        if (p.querySelector('.shell-icon')) return;
        p.textContent = '';
        I.create(p, { glyph: p.getAttribute('data-icon') });
      });
    }
    function where() {
      var J = ANSWER['spirit/element/joinSteps/script.js'];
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
      made.forEach(function (m) { try { if (m && m.destroy) m.destroy(); } catch (e) { /* its own */ } });
      made = [];
      var reached = false;
      host.innerHTML = '<ol class="join-steps">' + steps.map(function (s, i) {
        // Every open step up to and including the open one is expanded.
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
    // THE RELAYS THE FORMS OFFER, read when a step is drawn (which is when the job changed): relaysOf() rows every relay
    // this node lists, its seat, email and face.
    function withRelays(then) {
      // relaysOf() answers { status, text, body: { rows, ... } } itself (goal/G49.11), so it is read as it comes.
      Promise.resolve(S.readyPromise).then(function () { return S.requireScript('spirit/contact/script.js'); }).then(function (s) { return relaysOf(s, ''); }).then(function (r) {
        relays = (r && r.body && Array.isArray(r.body.rows)) ? r.body.rows : [];
      }, function () { relays = []; }).then(function () { if (!gone) then(); });
    }
    // The form each step draws, from the shell elements.
    function form(step, box, facts) {
      // Step 1 (box v41): the one join control, its words where the node stands: Join with no seat, Add on a seat taken
      // without a verified email (by invite), Change once verified. THE EMAIL FORM, THE SAME EVERYWHERE (goal/G40.10).
      // Made by its create and kept with what a redraw or destroy lets go (rule/8: the form holds a contact watch); a box a
      // redraw already replaced gets none.
      if (step.until === 'email' && ANSWER['spirit/element/joinForm/script.js']) {
        withRelays(function () { if (host.contains(box)) made.push(ANSWER['spirit/element/joinForm/script.js'].create(box, { relays: relays })); });
        return;
      }
      // FIND SOMEONE: the same one list Contacts draws (goal/G30.19). The node republishes its join news once the contact is in.
      var list = ANSWER['spirit/element/search/script.js'] && ANSWER['spirit/element/search/contact/script.js'] && ANSWER['spirit/element/search/contact/list/script.js'];
      if (step.until === 'contact' && list) {
        box.innerHTML = '<div class="join-find-list"></div><div class="job-manifest-note join-find-said"></div>';
        made.push(list.create(box.querySelector('.join-find-list'), {
          say: function (text) { var s = box.querySelector('.join-find-said'); if (s) s.textContent = text; },
          empty: 'Nobody matches: the network is searched as you type.',
        }));
        return;
      }
    }

    // The steps, its own; the job, from the jobs family's cache, watched.
    steps = STEPS_OWN.slice();
    Promise.resolve(parts).then(function () {
      return S.requireScript('spirit/job/script.js');
    }).then(function (jobBranch) {
      if (gone) return;
      // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the jobs are the reads of the job branch the require handed back, at its client.
      var J = (jobBranch && jobBranch.client) || null;
      if (!J) return;
      // THE JOIN STEPS, news of spirit (goal/G43.20): { join }.
      var take = function (j) { if (j && j.id === 'spirit' && j.data && j.data.join) { job = j.data.join; show(); } };
      take(J.job('spirit'));
      var off = J.watch(function (id, j) { take(j); });
      if (typeof off === 'function') offs.push(off);
    }, function () { if (!gone) host.textContent = 'Join could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        offs.forEach(function (off) { off(); });
        offs = [];
        made.forEach(function (m) { try { if (m && m.destroy) m.destroy(); } catch (e) { /* its own */ } });
        made = [];
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
