'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/word/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') {
    window.spirit.requireScript('spirit/element/fieldInput/script.js');
    window.spirit.requireScript('spirit/type/string/word/script.js');
    window.spirit.requireScript('spirit/type/string/label/script.js');
  }
  function esc(s) { return window.spirit.escapeHtml(s == null ? '' : s); }
  function labelProblem(name) {
    var T = window.spirit.requireScript('spirit/type/string/label/script.js');
    if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
    if (!T) return '';
    try { T.isValid(name); return ''; } catch (e) { return (e && e.message) || 'not a label'; }
  }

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
    if (token && !onInvite) return Promise.resolve({ ok: false, text: 'an invite needs the name the owner put on it, as well as the token' });
    var body = { key: key, name: wanted };
    if (token) body.invite = token;
    if (onInvite) body.inviteLabel = onInvite;
    return Promise.resolve(window.spirit.requireScript('spirit/contact/script.js')).then(function (c) { return c.claim(body); }).then(function (said) {
      said = said || {};
      if (said.ok === false) return { ok: false, text: String(said.error || 'the relay did not take the claim') };
      return { ok: true, said: said, text: said.mine ? 'already yours here, as ' + wanted : 'claimed — this relay calls you ' + wanted };
    }, function (e) {
      var b = (e && e.body) || {};
      if (b.mine) return { ok: true, said: b, text: 'already yours here, as ' + wanted };
      return { ok: false, text: String(b.error || (e && e.message) || e) };
    });
  }

  function create(container, opts) {
    var o = opts || {};
    var relays = Array.isArray(o.relays) ? o.relays.filter(function (r) { return r && r.key; }) : [];
    var pickOwn = typeof o.key !== 'function' && relays.length > 1;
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
    var FI = window.spirit.requireScript('spirit/element/fieldInput/script.js');
    if (FI instanceof Error || typeof (FI && FI.then) === 'function') FI = null;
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
    container.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target || !e.target.closest || !e.target.closest('.sp-invite-form') || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      go();
    });
    return { destroy: function () { container.innerHTML = ''; } };
  }

  module.exports = { create: create, send: send };
}());
