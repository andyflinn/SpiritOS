'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js', 'spirit/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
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
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/panel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/changeMyLabel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/changeMyDescription/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/changeMyLabel/script.js', 'spirit/element/changeMyDescription/script.js', 'spirit/element/joinForm/script.js',
    'spirit/element/faceForm/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/panel/script.js'].map(function (p) { return window.spirit.requireScript(p); })
    .concat([Promise.resolve(window.spirit.readyPromise)])).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var relays = [];
    var stack = null;
    var made = [];
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    box.style.overflow = 'hidden';
    var page = document.createElement('div');
    page.className = 'stack';
    page.innerHTML =
      '<div class="stat-tile wide stack">' +
        '<div class="label">What this node says about itself</div>' +
        '<div class="job-manifest-note">Anybody who asks this node is told these two ' +
          'things, whether or not you have ever met. Nothing else about this box is ' +
          'answered to a stranger.</div>' +
        '<div data-info="name"></div>' +
        '<div data-info="description"></div>' +
        '<div data-info="said" class="job-start-error"></div>' +
      '</div>' +
      '<div class="stat-tile wide" data-info="email"></div>' +
      '<div class="stat-tile wide" data-info="face"></div>' +
      '<div data-info="rotate"></div>';
    box.appendChild(page);
    container.appendChild(box);
    function slot(name) { return page.querySelector('[data-info="' + name + '"]'); }
    function say(text) { var s = slot('said'); if (s) s.textContent = text || ''; }

    var forms = {};
    function drawForm(key, file, slotName, opts) {
      var F = window.spirit.requireScript(file);
      if (!F) return;
      if (forms[key]) F.mount(slot(slotName), opts);
      else { forms[key] = F.create(slot(slotName), opts); made.push(forms[key]); }
    }
    function drawForms() {
      if (gone) return;
      drawForm('email', 'spirit/element/joinForm/script.js', 'email', { relays: relays });
      drawForm('face', 'spirit/element/faceForm/script.js', 'face', { relays: relays, reload: loadRelays });
    }
    function loadRelays() {
      return Promise.resolve(S.readyPromise).then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return relaysOf(s, ''); }).then(function (r) {
        var said = (r && r.body) || {};
        relays = Array.isArray(said.rows) ? said.rows : [];
      }, function () { relays = []; }).then(function () { return parts.then(drawForms, function () {  }); });
    }

    function openRotate() {
      var into = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
      return into('rotateKey', { icon: '🆘', label: 'Rotate this node\'s cipher key', fill: function (pane, closed) {
        return Promise.resolve(window.spirit.requireScript('spirit/element/rotateKey/script.js')).then(function () {
          if (closed()) return null;
          return window.spirit.requireScript('spirit/element/rotateKey/script.js').create(pane, {});
        });
      } });
    }

    var fields = parts.then(function () {
      if (gone) return null;
      if (typeof o.open !== 'function') stack = window.spirit.requireScript('spirit/element/panel/script.js').create(box, page);
      made.push(window.spirit.requireScript('spirit/element/changeMyLabel/script.js').create(slot('name')));
      made.push(window.spirit.requireScript('spirit/element/changeMyDescription/script.js').create(slot('description')));
      var rotate = window.spirit.requireScript('spirit/element/rowForm/script.js').create(slot('rotate'), { icon: '🆘', button: 'Rotate this node\x27s cipher key' });
      rotate.button.addEventListener('click', function () { openRotate(); });
      return Promise.resolve(window.spirit.requireScript('spirit/script.js')).then(function () {
        return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return window.spirit.requireScript('spirit/script.js'); }).then(function (s) { return s.card({}); }));
      }).then(function (r) {
        if (gone) return;
        var card = r && r.body;
        if (!card || r.status !== 200) { say((card && card.error) || 'spirit.card did not answer'); return; }
        window.spirit.requireScript('spirit/script.js').client.card.keep(card);
      });
    }, function (e) { say((e && e.message) || 'Info could not be loaded.'); });
    loadRelays();

    return {
      ready: fields,
      destroy: function () {
        gone = true;
        made.forEach(function (m) { try { if (m && m.destroy) m.destroy(); } catch (e) {  } });
        made = [];
        if (stack) stack.destroy();
        stack = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
