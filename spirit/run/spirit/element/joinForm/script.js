'use strict';
// spirit/run/spirit/element/joinForm/script.js
// THE EMAIL FORM, ONE SHELL ELEMENT (goal/G30.1, box v33; Andy: "you better make that form a shell-element"). One row:
// the relay dropdown, the email field and its button, then the line under it, asking relay.join of the relay picked:
// the relay mails a link to this node, and opening it takes the seat or, for a key already seated, verifies the new
// email. THE SAME FORM EVERYWHERE (goal/G40.10, box v19; Andy: "the form is: [relay-dropdown] [email-adress-input]
// [change-or-join] the SAME FUCKING FORM EVERYWHERE"): Join, Info and the relay details draw it by mount, each with its
// relays; the relay details fix the dropdown to their one relay. None keeps a form of its own.
//
//   words(state)      -> { title, icon, button, email } for where the node stands on a relay (seated).
//   mount(box, opts)  -> draws the form into box and sends it: opts.relays, relay rows (url, label, claimed or owned);
//                        opts.pick ('seated': only relays with a seat; else every relay listed); opts.fixed, a url, gives
//                        the dropdown that one relay and fixes it. It follows each relay's row in the
//                        contact branch's cache, reading nothing, and redraws if the relays it shows changed
//                        (goal/G40.11, G41.32), keeping what is typed. The email field only on a relay that sends mail, and
//                        the invite form (spirit/element/inviteForm/script.js) where this node holds no seat; opts.claimed(r)
//                        hears a seat taken through it (goal/G49.37).
//   send(opts)        -> Promise of { ok, text }: the sentence the line shows.
// A ROWFORM (goal/G41.27; Andy: "joinForm? it has several modes"): the title above the bubble, then ➕ or ✏️, the relay
// dropdown and the email in its span, Join or Change its button, the line of what was sent below it. The icon follows the
// mode as the words do; a change of relay that changes the mode draws the form again, with its new icon and words.

// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the rowForm, asked as this file runs.
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/fuckingGarbage/joinLink/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/inviteForm/script.js');
  var store = window.spirit && typeof window.spirit.requireScript === 'function' ? Promise.resolve(Promise.resolve(window.spirit.readyPromise)) : Promise.resolve();
  // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the contacts are the reads of the contact branch spirit.requireScript
  // handed back, at its client.
  function contacts() { var b = ANSWER['spirit/contact/script.js']; return (b && b.client) || null; }
  // Its email field's limit, fieldInput's email rule (goal/G47.1, -browser: "every input it draws has a maxlength").
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
  // their fields are and require that type"): the types fieldInput holds its fields to.
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/email/script.js'); }
  // And the email type, which a send asks first (goal/G48.4: the types replace the old rules file).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/type/string/email/script.js');
  // IT ESCAPES WITH spirit.escapeHtml (goal/G43.24; Andy: "every element that accesses ANY api must require them
  // themselves"): no escape is handed to it.
  function esc(s) { return window.spirit.escapeHtml(s == null ? '' : s); }

  // ONE CONTROL FOR JOIN AND CHANGE (goal/G30.1, box v41; Andy: "Join, Add AND Change email address MUST be one and
  // the same control, a bit flexible..."). Its words follow where the node stands on that relay, so every caller asks
  // here and none keeps words of its own: no seat, Join; a seat, Change. THE FIELD IS NEVER PREFILLED (goal/G40.11, box
  // v24): the node keeps no email ("the email address holds no value to the personal node, it is injected only for
  // seating", Andy, 2026-10-26), so there is none to show.
  function words(state) {
    var s = state || {};
    if (!s.seated) return { title: 'Join a relay', icon: '➕', button: 'Join', email: '' };
    return { title: 'Change email address', icon: '✏️', button: 'Change', email: '' };
  }
  function wordsFor(r) { return words({ seated: !!(r && (r.claimed || r.owned)) }); }

  // The relays the dropdown offers: the one fixed, else all given.
  function offered(relays, o) {
    var list = Array.isArray(relays) ? relays : [];
    return o && o.fixed ? list.filter(function (r) { return r.url === o.fixed; }) : list;
  }
  // WHAT A RELAY TAKES (goal/G49.37, the box: "a relay whose card says services.sendMail: the email form, as today"; box v4: "a
  // relay that sends no mail: an invite field", "a relay that sends mail: the email form alone"; "the email form knows each relay's
  // mail support wherever it is drawn, in Join and in Info alike"): the email field on a relay that sends mail, since one without it
  // refuses a join by email ("this relay sends no mail, so it takes no join"); the invite form, the shell element inviteForm, on one
  // that does not.
  function sendsMail(r) { return !!(r && r.services && r.services.sendMail === true); }
  // THE OWNER'S OWN NODE STILL GETS THE EMAIL FORM (goal/G49.37, box v6): his relay says sendMail only once his own email is
  // confirmed, so his join by email is how it gets there. The row's ownerKey is the relay card's word; this page's node, its key.
  // Owned: seated as its owner, the node's own fact on the row; or, before that seat, the card naming this node's key its owner.
  function ownsIt(r) {
    if (r && r.owned) return true;
    var mine = (window.spirit && window.spirit.nodeFacts && window.spirit.nodeFacts.key) || '';
    return !!(r && r.ownerKey && mine && r.ownerKey === mine);
  }

  // The form drawn into box: the title, the rowForm, the line under it. relays are relay rows; o.fixed, o.picked the url
  // picked, o.email what is typed.
  function form(box, relays, opts) {
    var o = opts || {};
    var escape = esc;
    var list = offered(relays, o);
    box.innerHTML = '';
    if (!list.length) return;
    var picked = list.filter(function (r) { return r.url === o.picked; })[0] || list[0];
    var w = wordsFor(picked);
    if (o.email != null) w.email = o.email;
    var mail = sendsMail(picked) || ownsIt(picked);
    box.innerHTML = '<div class="label sp-join-title">' + escape(w.title) + '</div>' +
      '<div class="sp-join-form"></div>' +
      '<div class="job-manifest-note sp-join-out">' + (mail ? '' : 'This relay sends no mail, so it takes no join by email: claim a seat with an invite.') + '</div>' +
      '<div class="sp-join-invite"></div>';
    // ITS PRESS IS THE ROWFORM'S TO HEAR (goal/G47.1, Q20; Andy: "mark the button busy from press until the mounter's answer
    // comes"): handed as press, the mount's go, so Join or Change is busy until the relay answers.
    var f = ANSWER['spirit/element/rowForm/script.js'].create(box.querySelector('.sp-join-form'), { icon: w.icon, button: w.button, press: function () {
      var go = box._spJoin && box._spJoin.press;
      return typeof go === 'function' ? go() : null;
    } });
    f.button.className = 'sp-join-go';
    f.span.innerHTML =
      '<select class="sp-join-relay"' + (o.fixed ? ' disabled' : '') + '>' +
        list.map(function (r) { return '<option value="' + escape(r.url) + '"' + (r === picked ? ' selected' : '') + '>' + escape(r.label || r.url) + '</option>'; }).join('') +
      '</select>' +
      (mail ? '<input type="email" class="sp-join-email" placeholder="your email" autocomplete="email" value="' + escape(w.email) + '">' : '');
    if (!mail) f.button.hidden = true;
    var FI = ANSWER['spirit/element/fieldInput/script.js'];
    if (FI && mail) FI.attach(f.span.querySelector('.sp-join-email'), 'spirit/type/string/email/script.js');
    // The invite form below it, on the relay the dropdown has picked, where it sends no mail and this node holds no seat (goal/G49.37,
    // box v4: "a relay that sends mail: the email form alone, no invite field"; Andy: "Why offer a tedious method when a simple, more
    // automatic options is available?"); a seat is had already where it is Change. o.claimed, the mounter's, hears a seat taken.
    var IF = ANSWER['spirit/element/inviteForm/script.js'];
    if (IF && typeof IF.create === 'function' && !mail && !(picked.claimed || picked.owned)) IF.create(box.querySelector('.sp-join-invite'), { claimed: o.claimed, key: function () {
      var u = (box.querySelector('.sp-join-relay') || {}).value;
      return (list.filter(function (r) { return r.url === u; })[0] || {}).key || '';
    } });
  }

  function send(opts) {
    var o = opts || {};
    var key = String((typeof o.key === 'function' ? o.key() : o.key) || '');
    var email = String(o.email || '').trim();
    // The one email rule, the email type (spirit/type/string/email/script.js; goal/G40.10, box v20): a malformed address is told
    // what is wrong.
    var T = emailType();
    var bad = '';
    if (T) { try { T.isValid(email); } catch (e) { bad = (e && e.message) || 'not an email address'; } } else if (!email) bad = 'an email address is needed';
    if (bad) return Promise.resolve({ ok: false, text: bad });
    if (!key) return Promise.resolve({ ok: false, text: 'no relay to send it to' });
    // Through the spirit object (goal/G32.2): spirit.requireScript('spirit/contact/script.js')'s answer.join answers the reply's body, or refuses with
    // the node's words; the relay named by its row's public key (goal/G49.11).
    // THE CALLER'S LINK (goal/G40.10, box v25): the link the mail is to open, from spirit/fuckingGarbage/joinLink/script.js
    // (goal/G49.23, box v21: "joinLink to spirit/fuckingGarbage/joinLink/script.js, the join form requiring it by that path");
    // with none, the node puts its own face on the loopback.
    var J = ANSWER['spirit/fuckingGarbage/joinLink/script.js'];
    var joinLink = J && typeof J.joinLink === 'function' ? String(J.joinLink() || '') : '';
    var args = { key: key, email: email, code: '' };
    if (joinLink) args.link = joinLink;
    return spirit.readyPromise.then(function () { return keepAnswer('spirit/contact/script.js'); }).then(function (s) { return s.join(args); }).then(function (said) {
      said = said || {};
      // Andy (goal/G30.1): "an email in your inbox contains a confirmation link for the entered email".
      if (said.ok) return { ok: true, text: 'An email in your inbox at ' + email + ' holds a confirmation link. Open it on this computer within 10 minutes.' };
      return { ok: false, text: String(said.error || 'the relay did not answer') };
    }, function (e) { return { ok: false, text: String((e && e.message) || e) }; });
  }

  function emailType() { return ANSWER['spirit/type/string/email/script.js'] || null; }
  // The relays a place offers, out of relay.status' rows: 'seated' only those with a seat, else every one listed.
  function picking(rows, pick) {
    var list = Array.isArray(rows) ? rows : [];
    return pick === 'seated' ? list.filter(function (r) { return r && (r.claimed || r.owned); }) : list;
  }

  // Drawn into box; the picked relay and what is typed survive a redraw, and a change of relay redraws the words.
  // Delegated on box, so a redraw keeps the button and Enter working.
  function draw(box) {
    var now = box._spJoin || {};
    var was = box.querySelector('.sp-join-relay');
    var field = box.querySelector('.sp-join-email');
    var typed = field && field.value !== field.defaultValue ? field.value : null;
    form(box, now.relays, { fixed: now.fixed, picked: now.picked || (was ? was.value : ''), email: typed, claimed: now.claimed });
  }
  function mount(box, opts) {
    if (!box) return;
    var o = opts || {};
    box._spJoin = { relays: Array.isArray(o.relays) ? o.relays : [], pick: o.pick, fixed: o.fixed, picked: '', press: go, claimed: o.claimed };
    draw(box);
    if (box._spJoinBound) return;
    box._spJoinBound = true;
    function relayUrl() { var p = box.querySelector('.sp-join-relay'); return p ? p.value : ''; }
    // The picked relay's row key, the row the picked url is (goal/G49.11: contact.join names the relay by its key).
    function relayKey() { var u = relayUrl(); return ((box._spJoin.relays || []).filter(function (r) { return r && r.url === u; })[0] || {}).key || ''; }
    // THE ONE TABLE (goal/G40.11) IS THE CONTACT BRANCH'S CACHE (goal/G41.28): a relay's row carries what this form reads
    // (goal/G41.32), so a seat taken or left anywhere is followed with no read, and the form redraws only when what it shows of
    // its own relays changed. It lets go once its box has left the page.
    var all = (box._spJoin.relays || []).slice();
    function shown(list) { return JSON.stringify(list.map(function (r) { return [r.url, r.label, r.claimed, r.owned, r.services]; })); }
    var heard = shown(box._spJoin.relays);
    var stop = null;
    function take(key, row) {
      if (!key || !row || row.relay !== true) return;
      if (!box.isConnected) { if (stop) stop(); return; }
      var same = function (r) { return r && (r.key === key || (row.url && r.url === row.url)); };
      if (all.some(same)) all = all.map(function (r) { return same(r) ? Object.assign({}, r, row, { face: r.face }) : r; });
      else if (row.url) all = all.concat([Object.assign({}, row, { face: undefined })]);
      var next = picking(all, box._spJoin.pick);
      var asJson = shown(next);
      if (asJson === heard) return;
      heard = asJson;
      box._spJoin.relays = next;
      draw(box);
    }
    var left = false;
    Promise.all([keepAnswer('spirit/contact/script.js'), store]).then(function () {
      if (!left && contacts()) stop = contacts().watch(take);
    });
    box._spJoinStop = function () { left = true; if (typeof stop === 'function') stop(); stop = null; };
    function go() {
      var field = box.querySelector('.sp-join-email');
      var out = box.querySelector('.sp-join-out');
      return send({ key: relayKey(), email: field ? field.value : '' }).then(function (r) {
        if (out) { out.className = 'job-manifest-note sp-join-out ' + (r.ok ? 'is-token' : 'is-error'); out.textContent = r.text; }
      });
    }
    box.addEventListener('change', function (e) {
      if (!e.target || !e.target.classList || !e.target.classList.contains('sp-join-relay')) return;
      box._spJoin.picked = e.target.value;
      var field = box.querySelector('.sp-join-email');
      if (field) field.value = field.defaultValue;
      draw(box);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target || !e.target.classList || !e.target.classList.contains('sp-join-email')) return;
      var button = box.querySelector('.sp-join-go');
      if (button) { e.preventDefault(); button.click(); }
    });
  }

  // THE SHELL'S ELEMENT SHAPE (goal/G41.19; goal/G41.27, the general UI test): create(container, options) mounts the form
  // and answers its destroy, which lets the stream go and leaves the container empty.
  function create(container, options) {
    mount(container, options);
    return { destroy: function () { if (container && typeof container._spJoinStop === 'function') container._spJoinStop(); if (container) container.innerHTML = ''; } };
  }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { words: words, create: create, mount: mount, send: send };
}());
