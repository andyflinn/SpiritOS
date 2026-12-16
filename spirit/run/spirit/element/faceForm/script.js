'use strict';

if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  var store = window.spirit && typeof window.spirit.requireScript === 'function' ? Promise.resolve(Promise.resolve(window.spirit.readyPromise)) : Promise.resolve();
  function contacts() { var b = ANSWER['spirit/contact/script.js']; return (b && b.client) || null; }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/word/script.js'); }
  function esc(s) { return window.spirit.escapeHtml(s == null ? '' : s); }

  function offered(relays, o) {
    var list = (Array.isArray(relays) ? relays : []).filter(function (r) { return r && (r.claimed || r.owned) && r.faceable === true; });
    return o && o.fixed ? list.filter(function (r) { return r.url === o.fixed; }) : list;
  }

  function holds(r) {
    var face = (r && r.face) || {};
    return face.name ? 'This node holds ' + face.name + ' on this relay.' : 'No face name on this relay yet.';
  }

  function form(box, relays, opts) {
    var o = opts || {};
    var escape = esc;
    var list = offered(relays, o);
    box.innerHTML = '';
    box.style.display = !list.length && !o.none ? 'none' : '';
    if (!list.length && !o.none) return;
    var picked = list.filter(function (r) { return r.url === o.picked; })[0] || list[0] || null;
    box.innerHTML = '<div class="label">A face name on one relay</div>' +
      '<div class="sp-face-form"></div>' +
      '<div class="job-manifest-note sp-face-now">' + escape(holds(picked)) + '</div>' +
      '<div class="job-start-error sp-face-out"></div>';
    var f = ANSWER['spirit/element/rowForm/script.js'].create(box.querySelector('.sp-face-form'), { icon: '❓', button: 'Ask', press: function () {
      var go = box._spFace && box._spFace.press;
      return typeof go === 'function' ? go() : null;
    } });
    f.button.className = 'sp-face-go';
    f.button.disabled = !picked;
    f.span.innerHTML =
      '<select class="sp-face-relay"' + (o.fixed ? ' disabled' : '') + '>' +
        list.map(function (r) { return '<option value="' + escape(r.url) + '"' + (r === picked ? ' selected' : '') + '>' + escape(r.label || r.url) + '</option>'; }).join('') +
      '</select>' +
      '<input type="text" class="sp-face-name" placeholder="face name: one word, letters and digits" value="' +
        escape(o.name != null ? o.name : ((picked && picked.face && picked.face.name) || '')) + '">';
    var FI = ANSWER['spirit/element/fieldInput/script.js'];
    if (FI) FI.attach(f.span.querySelector('.sp-face-name'), 'spirit/type/string/word/script.js');
    if (!picked) box.querySelector('.sp-face-out').textContent = String(o.none);
  }

  function mount(box, opts) {
    if (!box) return;
    var o = opts || {};
    var was = box.querySelector && box.querySelector('.sp-face-relay');
    var typed = box.querySelector && box.querySelector('.sp-face-name');
    box._spFace = { relays: Array.isArray(o.relays) ? o.relays : [], fixed: o.fixed, reload: o.reload, none: o.none, press: save };
    function draw(picked, name) {
      var now = box._spFace;
      form(box, now.relays, { fixed: now.fixed, picked: picked, name: name, none: now.none });
      if (box._faceSaid) say(box._faceSaid.text, box._faceSaid.bad);
    }
    function say(text, bad) {
      var out = box.querySelector('.sp-face-out');
      if (!out) return;
      out.className = (bad ? 'job-start-error' : 'job-manifest-note') + ' sp-face-out';
      out.textContent = text || '';
    }
    draw(was ? was.value : '', typed && typed.value ? typed.value : null);
    if (box._spFaceBound) return;
    box._spFaceBound = true;
    function shown() {
      return JSON.stringify(offered(box._spFace.relays, { fixed: box._spFace.fixed }).map(function (r) { return [r.url, r.label, (r.face && r.face.name) || '']; }));
    }
    var heard = shown();
    var stop = null;
    function take(key, row) {
      if (!key) return;
      if (!box.isConnected) { if (stop) stop(); return; }
      var now = box._spFace.relays;
      var mineNow = function (r) { return r && (r.key === key || (row && row.url && r.url === row.url)); };
      if (!row) {
        if (contacts().contact(key)) return;
        box._spFace.relays = now.filter(function (r) { return !mineNow(r); });
      } else {
        if (row.relay !== true) return;
        var plain = Object.assign({}, row);
        if (typeof plain.face === 'string') plain.face = { name: plain.face };
        if (!now.some(mineNow)) {
          if (!row.url) return;
          box._spFace.relays = now.concat([plain]);
        } else box._spFace.relays = now.map(function (r) { return mineNow(r) ? Object.assign({}, r, plain) : r; });
      }
      var asJson = shown();
      if (asJson === heard) return;
      heard = asJson;
      var pick = box.querySelector('.sp-face-relay');
      var name = box.querySelector('.sp-face-name');
      draw(pick ? pick.value : '', name && name.value !== name.defaultValue ? name.value : null);
    }
    var left = false;
    Promise.all([keepAnswer('spirit/contact/script.js'), store]).then(function () {
      if (!left && contacts()) stop = contacts().watch(take);
    });
    box._spFaceStop = function () { left = true; if (typeof stop === 'function') stop(); stop = null; };

    var busy = false;
    function save() {
      var relay = box.querySelector('.sp-face-relay');
      var name = box.querySelector('.sp-face-name');
      if (!relay || !name || busy) return Promise.resolve();
      if (!name.value.trim()) { box._faceSaid = { text: 'a face name is needed', bad: true }; say(box._faceSaid.text, true); return Promise.resolve(); }
      busy = true;
      say('asking the relay…', false);
      var picked = (box._spFace.relays || []).filter(function (r) { return r && r.url === relay.value; })[0] || {};
      return spirit.readyPromise.then(function () { return keepAnswer('spirit/contact/script.js'); }).then(function (s) { return s.face({ key: picked.key || '', name: name.value }); }).then(function (said) { return said || {}; }, function (e) { return { ok: false, error: (e && e.message) || 'the relay did not answer' }; }).then(function (said) {
        box._faceSaid = said.url
          ? { text: 'the relay confirmed ' + said.name + ' for ' + said.email, bad: false }
          : { text: said.error || 'the relay did not answer', bad: true };
        say(box._faceSaid.text, box._faceSaid.bad);
        var reload = box._spFace && box._spFace.reload;
        if (said.url && typeof reload === 'function') return reload();
      }).then(function () { busy = false; }, function () { busy = false; });
    }
    box.addEventListener('change', function (e) {
      if (!e.target || !e.target.classList || !e.target.classList.contains('sp-face-relay')) return;
      box._faceSaid = null;
      draw(e.target.value, null);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('sp-face-name')) { e.preventDefault(); var go = box.querySelector('.sp-face-go'); if (go) go.click(); else save(); }
    });
  }

  function create(container, options) {
    mount(container, options);
    return { destroy: function () { if (container && typeof container._spFaceStop === 'function') container._spFaceStop(); if (container) container.innerHTML = ''; } };
  }
  module.exports = { create: create, mount: mount, offers: function (relays) { return offered(relays).length > 0; } };
}());
