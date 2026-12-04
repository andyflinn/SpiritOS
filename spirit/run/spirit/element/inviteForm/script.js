'use strict';
// spirit/run/spirit/element/inviteForm/script.js
// THE INVITE FORM, ONE SHELL ELEMENT (goal/G49.37; Andy, of lifting the relay details' redeem-invite form into an element of its
// own, shared by Join and the relay details: "yes."). Lifted from spirit/element/search/contact/detail/script.js, where it stood
// since goal/G28.1 (Andy, 2026-10-16: "if a natter detail knows there is no seat, it MUST offer the redeem-invite interface"). An
// invite needs no third party: a relay mints one for a name (relay.invite), and its token and that name take the seat through
// contact.claim, a verb the node already has (the box: "any relay: an invite field, the invite and its label, taking the seat
// through contact.claim").
//
//   create(container, opts) -> { destroy() }
//     opts.relays     relay rows ({ key, url, label }) the claim may go to: a dropdown when there are more than one
//     opts.key        a function answering the relay's row key to claim on, in place of the dropdown (the join form's pick)
//     opts.claimed(r) called with the claim's answer once a seat is taken (the relay details close their layer)
//   send(o) -> Promise of { ok, text }: o.key, o.invite (the token), o.inviteLabel (the name on it), o.name (my public label)
//
// THE ORDER IS THE ORDER OF THE PHONE CALL (Andy: "the redeem token should start with the same fields labeled invite name and
// invite token and the last (optional) my public label."): the two things somebody read out first, then the one thing this form
// leaves to you. Left empty, the public label falls back to the invite name, here and not on the relay: the relay has no business
// inventing a label for somebody.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1): a require made while this file runs is part of its tree.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13): the invite name and token are words, the public label a label.
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/word/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') {
    keepAnswer('spirit/element/fieldInput/script.js');
    keepAnswer('spirit/type/string/word/script.js');
    keepAnswer('spirit/type/string/label/script.js');
  }
  function esc(s) { return window.spirit.escapeHtml(s == null ? '' : s); }
  function labelProblem(name) {
    var T = ANSWER['spirit/type/string/label/script.js'];
    if (!T) return '';
    try { T.isValid(name); return ''; } catch (e) { return (e && e.message) || 'not a label'; }
  }

  // ASKED HERE FIRST, so a space costs nothing (Andy: "an input field should validate before taxing the wire"); the relay still decides.
  function send(o) {
    var a = o || {};
    var key = String((typeof a.key === 'function' ? a.key() : a.key) || '');
    var token = String(a.invite || '').trim();
    var onInvite = String(a.inviteLabel || '').trim();
    var wanted = String(a.name || '').trim() || onInvite;
    if (!key) return Promise.resolve({ ok: false, text: 'no relay to claim on' });
    if (!wanted) return Promise.resolve({ ok: false, text: 'type the invite name you were given, or a public label of your own' });
    var bad = labelProblem(wanted);
    if (bad) return Promise.resolve({ ok: false, text: bad });
    // A token with no word is a half-copied invite: said before the request, which saves a round trip nobody learns from.
    if (token && !onInvite) return Promise.resolve({ ok: false, text: 'an invite needs the name the owner put on it, as well as the token' });
    var body = { key: key, name: wanted };
    if (token) body.invite = token;
    if (onInvite) body.inviteLabel = onInvite;
    // Through the contact branch as spirit.requireScript hands it back (goal/G49.9): the require waits for what it needs itself.
    return Promise.resolve(keepAnswer('spirit/contact/script.js')).then(function (c) { return c.claim(body); }).then(function (said) {
      said = said || {};
      if (said.ok === false) return { ok: false, text: String(said.error || 'the relay did not take the claim') };
      return { ok: true, said: said, text: said.mine ? 'already yours here, as ' + wanted : 'claimed — this relay calls you ' + wanted };
    }, function (e) {
      var b = (e && e.body) || {};
      // A 409 is ours only when the seat on the relay carries this node's key: the node says so as mine.
      if (b.mine) return { ok: true, said: b, text: 'already yours here, as ' + wanted };
      return { ok: false, text: String(b.error || (e && e.message) || e) };
    });
  }

  function create(container, opts) {
    var o = opts || {};
    var relays = Array.isArray(o.relays) ? o.relays.filter(function (r) { return r && r.key; }) : [];
    var pickOwn = typeof o.key !== 'function' && relays.length > 1;
    // ONE BOX OF ITS OWN IN ITS CONTAINER, DECLARING ITS CONSTRAINT (goal/G47.1, -browser: "the box it puts into its container declares
    // a constraint: overflow not visible"): the form and its two notes inside it, nothing loose beside it.
    container.innerHTML = '<div class="sp-invite" style="overflow:hidden">' +
      '<div class="start-job-form card sp-invite-form">' +
      (pickOwn ? '<select class="sp-invite-relay">' + relays.map(function (r) { return '<option value="' + esc(r.key) + '">' + esc(r.label || r.url) + '</option>'; }).join('') + '</select>' : '') +
      '<label class="field-label grow">Invite name' +
        '<input type="text" class="sp-invite-label" placeholder="(the word the owner read out)"></label>' +
      '<label class="field-label">Invite token' +
        '<input type="text" class="sp-invite-token" placeholder="(the token they sent you)"></label>' +
      '<label class="field-label grow">My public label' +
        '<input type="text" class="sp-invite-mine" placeholder="(optional — the name peers see)"></label>' +
      '<button type="button" class="sp-invite-go">Claim</button>' +
      '</div>' +
      '<div class="job-manifest-note">If you own this relay, claim the owner name with no token.</div>' +
      '<div class="job-manifest-note sp-invite-out"></div>' +
      '</div>';
    var FI = ANSWER['spirit/element/fieldInput/script.js'];
    var one = function (sel) { return container.querySelector(sel); };
    if (FI) {
      FI.attach(one('.sp-invite-label'), 'spirit/type/string/word/script.js');
      FI.attach(one('.sp-invite-token'), 'spirit/type/string/word/script.js');
      FI.attach(one('.sp-invite-mine'), 'spirit/type/string/label/script.js');
    }
    function keyNow() {
      if (typeof o.key === 'function') return o.key();
      var sel = one('.sp-invite-relay');
      return sel ? sel.value : (relays[0] ? relays[0].key : '');
    }
    var busy = false;
    function go() {
      if (busy) return;
      busy = true;
      var out = one('.sp-invite-out');
      send({ key: keyNow(), invite: one('.sp-invite-token').value, inviteLabel: one('.sp-invite-label').value, name: one('.sp-invite-mine').value }).then(function (r) {
        busy = false;
        if (out) { out.className = 'job-manifest-note sp-invite-out ' + (r.ok ? 'is-token' : 'is-error'); out.textContent = r.text; }
        if (r.ok && typeof o.claimed === 'function') o.claimed(r.said);
      });
    }
    one('.sp-invite-go').addEventListener('click', go);
    // ENTER IS THE BUTTON (Andy, 2026-09-15): a form submits on Return.
    container.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target || !e.target.closest || !e.target.closest('.sp-invite-form') || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      go();
    });
    return { destroy: function () { container.innerHTML = ''; } };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, send: send };
}());
