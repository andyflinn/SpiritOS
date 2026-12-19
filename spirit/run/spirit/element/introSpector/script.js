'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/branch/selector/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/contact/list/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/codeEditor/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/branch/selector/script.js', 'spirit/element/search/contact/list/script.js', 'spirit/element/codeEditor/script.js', 'spirit/element/fieldInput/script.js']
    .map(function (p) { return S.requireScript(p); })).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  function fieldsOf(request) {
    var r = request && typeof request === 'object' && !Array.isArray(request) ? request : {};
    return Object.keys(r).map(function (key) {
      var p = String(r[key] || '');
      var type = /^spirit\/type\/boolean\//.test(p) ? 'checkbox' : /^spirit\/type\/number\//.test(p) ? 'number' : /\/json\/script\.js\??$/.test(p) ? 'json' : 'text';
      return { key: key, type: type, value: type === 'checkbox' ? false : '' };
    });
  }
  function argsOf(fields, texts) {
    var t = texts || {};
    var out = {};
    (fields || []).forEach(function (f) {
      var raw = t[f.key];
      if (f.type === 'checkbox') { out[f.key] = raw === true || raw === 'true'; return; }
      if (f.type === 'text') { out[f.key] = raw == null ? '' : String(raw); return; }
      var s = raw == null ? '' : String(raw).trim();
      if (s === '') return;
      if (f.type === 'number') { out[f.key] = Number(s); return; }
      try { out[f.key] = JSON.parse(s); }
      catch (e) { throw new Error(f.key + ' is not JSON'); }
    });
    return out;
  }

  function bodyOf(got) { return got !== undefined && got !== null ? got : { ok: false, error: 'no answer' }; }
  function refusalOf(e) { return { ok: false, error: String((e && e.message) || e) }; }
  function namesOf(field) {
    return function (got) {
      var b = bodyOf(got);
      return b && Array.isArray(b[field]) ? b[field] : b;
    };
  }
  function treeOf(party, branch) {
    if (party.kind === 'self') {
      if (branch) return Promise.resolve(null);
      return Promise.resolve(S.readyPromise).then(function (s) { return s.branch(); }).then(namesOf('branches'), function (e) { return refusalOf(e); });
    }
    if (!branch) return S.peerPost(party.key, 'call', { call: 'spirit.branch', args: {} }).then(namesOf('branches'));
    return S.peerPost(party.key, 'call', { call: 'spirit.verb', args: { branch: branch, which: '' } }).then(namesOf('verbs'));
  }
  function branchesIn(answer) { return Array.isArray(answer) ? answer.filter(function (k) { return typeof k === 'string' && k; }) : []; }
  function verbSpec(fam, verb) {
    var file = S.appParts(S.slashedPath(fam)).script;
    return Promise.resolve(S.requireScript(file)).then(function (b) {
      var spec = b && b.verbs && typeof b.verbs === 'object' && b.verbs[verb] ? b.verbs[verb] : null;
      if (typeof spec !== 'string') return spec;
      var typePath = spec.replace(/\?$/, '');
      return Promise.resolve(S.requireScript(typePath)).then(function (T) { return T && T.members && typeof T.members === 'object' ? T.members : null; }, function () { return null; });
    }).then(null, function () { return null; });
  }
  function call(party, fam, verb, args) {
    var face = S.appParts(S.slashedPath(fam)).script;
    if (party.kind === 'self') return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(face); }).then(function (f) { return f[verb](args); })).then(function (o) {
      return o.body !== undefined && o.body !== null ? o.body : o;
    });
    var body = {};
    if (party.kind === 'relay' && fam === 'spirit.relay') {
      body[verb] = args;
      return S.peerPost(party.key, 'relay', body).then(bodyOf);
    }
    return S.peerPost(party.key, 'call', { call: fam + '.' + verb, args: args }).then(bodyOf);
  }

  function create(container) {
    var gone = false;
    var party = { kind: 'self', key: '', name: 'self' };
    var fields = [];
    var reply = null;
    var picker = null;
    var branchPick = null;
    container.innerHTML =
      '<div class="stat-tile wide stack" style="overflow:hidden">' +
        '<div data-is="line" class="introspector-line"></div>' +
        '<div data-is="form"></div>' +
        '<div data-is="reply"></div>' +
      '</div>';
    function part(n) { return container.querySelector('[data-is="' + n + '"]'); }

    function say(text) { var form = part('form'); if (form) form.innerHTML = '<div class="job-manifest-note">' + esc(text) + '</div>'; }
    function show(answer) {
      var text = JSON.stringify(answer, null, 2);
      if (reply && reply.cm) reply.cm.setValue(text == null ? '' : text);
    }
    function paintForm(pick) {
      var form = part('form');
      if (!pick.branch || !pick.verb) { form.innerHTML = '<div class="job-manifest-note">' + (pick.branch ? 'choose a verb' : 'choose a branch') + '</div>'; return; }
      var asked = pick.branch + '.' + pick.verb;
      verbSpec(pick.branch, pick.verb).then(function (spec) {
        if (gone || asked !== pick.branch + '.' + pick.verb) return;
        if (!spec) { form.innerHTML = '<div class="job-manifest-note">choose a verb</div>'; return; }
        paintFields(form, pick, spec);
      });
    }
    function paintFields(form, pick, spec) {
      fields = fieldsOf(spec);
      form.innerHTML =
        fields.map(function (f) {
          if (f.type === 'checkbox') return '<label style="display:block"><input type="checkbox" data-is-field="' + esc(f.key) + '"' + (f.value ? ' checked' : '') + '> ' + esc(f.key) + '</label>';
          var shown = f.type === 'json' ? 'JSON' : '';
          var tag = f.type === 'json' ? 'textarea rows="2"' : 'input type="' + (f.type === 'number' ? 'number' : 'text') + '"';
          return '<label style="display:block">' + esc(f.key) + ' <' + tag + ' data-is-field="' + esc(f.key) + '" placeholder="' + esc(shown) + '" style="width:100%">' +
            (f.type === 'json' ? '</textarea>' : '') + '</label>';
        }).join('') +
        '<button type="button" data-is="call">call</button>';
      var FI = window.spirit.requireScript('spirit/element/fieldInput/script.js');
      if (FI instanceof Error || typeof (FI && FI.then) === 'function') FI = null;
      Array.prototype.forEach.call(form.querySelectorAll('[data-is-field]'), function (x) {
        if (x.type === 'checkbox') return;
        if (x.type === 'number') { x.maxLength = 32; return; }
        if (FI && typeof FI.attach === 'function') FI.attach(x, 'spirit/type/string/paragraph/script.js'); else x.maxLength = 2048;
      });
      part('call').addEventListener('click', function () {
        var texts = {};
        fields.forEach(function (f) {
          var el = null;
          Array.prototype.forEach.call(form.querySelectorAll('[data-is-field]'), function (x) { if (x.getAttribute('data-is-field') === f.key) el = x; });
          texts[f.key] = f.type === 'checkbox' ? !!(el && el.checked) : (el ? el.value : '');
        });
        var args;
        try { args = argsOf(fields, texts); }
        catch (e) { show({ ok: false, error: e.message }); return; }
        show({ calling: pick.branch + '.' + pick.verb });
        call(party, pick.branch, pick.verb, args).then(show, function (e) { show(refusalOf(e)); });
      });
    }

    parts.then(function () {
      if (gone) return;
      var line = part('line');
      var hold = document.createElement('span');
      line.appendChild(hold);
      var pick = branchPick = window.spirit.requireScript('spirit/element/search/branch/selector/script.js').create(line, { branchPlaceholder: 'choose a branch…' });
      picker = window.spirit.requireScript('spirit/element/search/contact/list/script.js').create(hold, {
        face: 'dropdown',
        placeholder: 'self (this node)',
        all: 'self (this node)',
        pick: function (row, key) {
          var relay = !!row && row.relay === true;
          party = !row ? { kind: 'self', key: '', name: 'self' }
            : { kind: relay ? 'relay' : 'peer', key: key, name: String(row.name || key) };
          show('');
          say('asking ' + party.name + ' for its branches…');
          pick.load(function (branch) { return treeOf(party, branch); }, party.key || 'self');
        },
      });
      Promise.resolve(window.spirit.requireScript('spirit/element/codeEditor/script.js').create(part('reply'), { mode: 'read', text: '', path: 'reply.json' }))
        .then(function (view) { if (!gone) reply = view; }, function () {  });
      pick.addEventListener('tree', function () {
        var tree = pick.tree;
        var branches = branchesIn(tree);
        pick.hidden = !branches.length;
        if (!branches.length) {
          say('no verbs available' + (tree && tree.ok === false ? ': ' + (tree.error || tree.code || 'refused') : ''));
          return;
        }
        paintForm(pick);
      });
      pick.addEventListener('change', function () { paintForm(pick); });
      pick.load(function (branch) { return treeOf(party, branch); }, 'self');
    }, function (e) { container.textContent = (e && e.message) || 'introSpector could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (picker && typeof picker.destroy === 'function') picker.destroy();
        if (branchPick && typeof branchPick.destroy === 'function') branchPick.destroy();
        picker = null; branchPick = null;
        reply = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create, fieldsOf: fieldsOf, argsOf: argsOf };
}());
