'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var BRANCH = 'spirit/provider/script.js';
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/URL/script.js'); window.spirit.requireScript('spirit/type/string/wordSelect/script.js'); window.spirit.requireScript('spirit/type/string/fileContent/script.js'); }
  var parts = Promise.all(['spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js',
    'spirit/element/search/provider/offer/script.js', 'spirit/fs/script.js', BRANCH]
    .map(function (p) { return keepAnswer(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));
  function line(box, words, node) {
    var l = document.createElement('div');
    l.className = 'fact';
    var s = document.createElement('span');
    s.className = 'fact-label';
    s.textContent = words;
    l.appendChild(s);
    l.appendChild(node);
    box.appendChild(l);
    return node;
  }
  function note(box) {
    var n = document.createElement('div');
    n.className = 'job-manifest-note';
    n.style.overflow = 'hidden';
    box.appendChild(n);
    return n;
  }

  function iconPick(host, changed) {
    var at = document.createElement('span');
    host.appendChild(at);
    var picker = null;
    var held = '';
    function make(v) {
      if (picker) picker.destroy();
      held = String(v || '');
      picker = ANSWER['spirit/element/search/icon/script.js'].create(at, { value: held, placeholder: 'icon' });
      picker.addEventListener('change', function () { held = String(picker.value || ''); if (changed) changed(held); });
    }
    make('');
    return { value: function () { return held; }, show: function (v) { if (String(v || '') !== held) make(v); }, clear: function () { make(''); }, destroy: function () { if (picker) picker.destroy(); picker = null; } };
  }
  function reason(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && (e.message || e.refusal)) || 'not done'); }
  function mount(host, o) {
    var id = String(o.id || '');
    host.innerHTML = '<div data-provider="detail" class="fill" style="height:100%;overflow:auto"></div>';
    var box = host.firstElementChild;
    var S = ANSWER[BRANCH];
    var inputs = {};
    var held = { plugin: '' };
    function why(e) { return reason(e); }
    function save(change) {
      said.textContent = '';
      return S.set(Object.assign({ id: id }, change)).then(read, function (e) { said.textContent = why(e); });
    }
    function field(name, words, size) {
      var input = document.createElement('input');
      input.type = 'text';
      input.size = size;
      input.maxLength = 1024;
      input.style.maxWidth = '100%';
      inputs[name] = line(box, words, input);
      input.addEventListener('change', function () { var change = {}; change[name] = input.value; save(change); });
      return input;
    }
    var icon = iconPick(line(box, 'Icon', document.createElement('div')), function (v) { save({ icon: v }); });
    ANSWER['spirit/element/fieldInput/script.js'].attach(field('label', 'Label', 30), 'spirit/type/string/label/script.js');
    ANSWER['spirit/element/fieldInput/script.js'].attach(field('url', 'Url', 40), 'spirit/type/string/URL/script.js');
    var plugin = document.createElement('select');
    plugin.appendChild(new Option('none', ''));
    inputs.plugin = line(box, 'Plugin', plugin);
    plugin.addEventListener('change', function () { save({ plugin: plugin.value }); });
    Promise.resolve(ANSWER['spirit/fs/script.js'].search({ q: 'provider/plugin effort.json' })).then(function (r) {
      ((r && r.items) || []).forEach(function (it) {
        var m = /^spirit\/provider\/plugin\/([A-Za-z0-9._-]+)\/effort\.json$/.exec(String(it.key || ''));
        if (m && !Array.prototype.some.call(plugin.options, function (op) { return op.value === m[1]; })) plugin.appendChild(new Option(m[1], m[1]));
      });
      plugin.value = held.plugin;
    }, function () {  });
    var key = document.createElement('input');
    key.type = 'text';
    key.autocomplete = 'off';
    key.spellcheck = false;
    key.style.setProperty('-webkit-text-security', 'disc');
    key.setAttribute('data-secret', 'key');
    key.maxLength = 1024;
    key.size = 40;
    key.style.maxWidth = '100%';
    ANSWER['spirit/element/fieldInput/script.js'].attach(key, 'spirit/type/string/fileContent/script.js');
    line(box, 'Key', key);
    key.addEventListener('change', function () {
      if (!key.value) return;
      var secret = key.value;
      key.value = '';
      save({ secrets: { key: secret } });
    });
    var removeBox = document.createElement('div');
    removeBox.style.overflow = 'hidden';
    removeBox.style.textAlign = 'center';
    removeBox.style.flex = '0 0 auto';
    box.appendChild(removeBox);
    var remove = ANSWER['spirit/element/armingButton/script.js'].create(removeBox, { label: 'Remove key', run: function () { return save({ secrets: { key: '' } }); } });
    var one = document.createElement('input');
    one.type = 'checkbox';
    line(box, 'One request at a time', one);
    one.addEventListener('change', function () { save({ refuseMultipleRequests: !!one.checked }); });
    var state = line(box, 'State', document.createElement('span'));
    var said = note(box);
    var pairingBox = document.createElement('div');
    pairingBox.style.overflow = 'hidden';
    pairingBox.style.height = '22em';
    pairingBox.style.flex = '0 0 auto';
    pairingBox.style.display = 'flex';
    pairingBox.style.flexDirection = 'column';
    box.appendChild(pairingBox);
    var pairings = ANSWER['spirit/element/search/provider/offer/script.js'].create(pairingBox, { face: 'pane', provider: id, open: o.open });
    var del = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '❌', button: 'Delete' });
    del.span.textContent = 'Delete this provider';
    var delSaid = note(box);
    ANSWER['spirit/element/armingButton/script.js'].attach(del.button, { label: 'Delete', run: function () {
      delSaid.textContent = '';
      return S.delete({ id: id }).then(null, function (e) { delSaid.textContent = why(e); });
    } });

    function show(r) {
      icon.show(r.icon);
      held.plugin = String(r.plugin || '');
      if (held.plugin && !Array.prototype.some.call(plugin.options, function (op) { return op.value === held.plugin; })) plugin.appendChild(new Option(held.plugin, held.plugin));
      Object.keys(inputs).forEach(function (k) { if (document.activeElement !== inputs[k]) inputs[k].value = String(r[k] || ''); });
      var set = (r.secretsSet || []).indexOf('key') !== -1;
      key.placeholder = set ? 'set; type to replace' : 'not set';
      remove.disabled = !set;
      one.checked = !!r.refuseMultipleRequests;
      state.textContent = r.unusable ? '⚠️ unusable: it last failed' : 'ok';
      if (typeof o.title === 'function') o.title({ icon: String(r.icon || ''), label: String(r.label || '') });
    }
    function read() { return S.get({ id: id }).then(show, function (e) { said.textContent = why(e); }); }
    var off = S.client.watch(function (k, v) {
      if (String(k) !== id) return;
      if (v) show(v); else if (typeof o.close === 'function') o.close();
    });
    read();
    return { destroy: function () { if (off) off(); icon.destroy(); pairings.destroy(); host.innerHTML = ''; } };
  }

  function create(host, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(host, options || {}); });
    return { destroy: function () { gone = true; if (made) made.destroy(); made = null; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
