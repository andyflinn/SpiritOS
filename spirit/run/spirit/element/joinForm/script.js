'use strict';

if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/inviteForm/script.js');
  var store = window.spirit && typeof window.spirit.requireScript === 'function' ? Promise.resolve(Promise.resolve(window.spirit.readyPromise)) : Promise.resolve();
  function contacts() { var b = window.spirit.requireScript('spirit/contact/script.js'); return (b && b.client) || null; }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/email/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/string/email/script.js');
  function esc(s) { return window.spirit.escapeHtml(s == null ? '' : s); }

  function words(state) {
    var s = state || {};
    if (!s.seated) return { title: 'Join a relay', icon: '➕', button: 'Join', email: '' };
    return { title: 'Change email address', icon: '✏️', button: 'Change', email: '' };
  }
  function wordsFor(r) { return words({ seated: !!(r && (r.claimed || r.owned)) }); }

  function offered(relays, o) {
    var list = Array.isArray(relays) ? relays : [];
    return o && o.fixed ? list.filter(function (r) { return r.url === o.fixed; }) : list;
  }
  function sendsMail(r) { return !!(r && r.services && r.services.sendMail === true); }
  function ownsIt(r) {
    if (r && r.owned) return true;
    var mine = (window.spirit && window.spirit.nodeFacts && window.spirit.nodeFacts.key) || '';
    return !!(r && r.ownerKey && mine && r.ownerKey === mine);
  }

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
    var f = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box.querySelector('.sp-join-form'), { icon: w.icon, button: w.button, press: function () {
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
    var FI = window.spirit.requireScript('spirit/element/fieldInput/script.js');
    if (FI instanceof Error || typeof (FI && FI.then) === 'function') FI = null;
    if (FI && mail) FI.attach(f.span.querySelector('.sp-join-email'), 'spirit/type/string/email/script.js');
    var IF = window.spirit.requireScript('spirit/element/inviteForm/script.js');
    if (IF instanceof Error || typeof (IF && IF.then) === 'function') IF = null;
    if (IF && typeof IF.create === 'function' && !mail && !(picked.claimed || picked.owned)) IF.create(box.querySelector('.sp-join-invite'), { claimed: o.claimed, key: function () {
      var u = (box.querySelector('.sp-join-relay') || {}).value;
      return (list.filter(function (r) { return r.url === u; })[0] || {}).key || '';
    } });
  }

  function send(opts) {
    var o = opts || {};
    var key = String((typeof o.key === 'function' ? o.key() : o.key) || '');
    var email = String(o.email || '').trim();
    var T = emailType();
    var bad = '';
    if (T) { try { T.isValid(email); } catch (e) { bad = (e && e.message) || 'not an email address'; } } else if (!email) bad = 'an email address is needed';
    if (bad) return Promise.resolve({ ok: false, text: bad });
    if (!key) return Promise.resolve({ ok: false, text: 'no relay to send it to' });
    var loc = window.location || {};
    var joinLink = String(loc.origin || '') + String(loc.pathname || '') + '?app=join';
    var args = { key: key, email: email, code: '' };
    if (joinLink) args.link = joinLink;
    return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.join(args); }).then(function (said) {
      said = said || {};
      if (said.url) return { ok: true, text: 'An email in your inbox at ' + email + ' holds a confirmation link. Open it on this computer within 10 minutes.' };
      return { ok: false, text: String(said.error || 'the relay did not answer') };
    }, function (e) { return { ok: false, text: String((e && e.message) || e) }; });
  }

  function emailType() { return window.spirit.requireScript('spirit/type/string/email/script.js') || null; }
  function picking(rows, pick) {
    var list = Array.isArray(rows) ? rows : [];
    return pick === 'seated' ? list.filter(function (r) { return r && (r.claimed || r.owned); }) : list;
  }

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
    function relayKey() { var u = relayUrl(); return ((box._spJoin.relays || []).filter(function (r) { return r && r.url === u; })[0] || {}).key || ''; }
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
    Promise.all([window.spirit.requireScript('spirit/contact/script.js'), store]).then(function () {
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

  function create(container, options) {
    mount(container, options);
    return { destroy: function () { if (container && typeof container._spJoinStop === 'function') container._spJoinStop(); if (container) container.innerHTML = ''; } };
  }
  module.exports = { words: words, create: create, mount: mount, send: send };
}());
