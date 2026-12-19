'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/contact/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/bundle/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/branch/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/armingButton/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/grant/script.js');
  var parts = Promise.all(['spirit/element/search/contact/script.js', 'spirit/element/search/bundle/script.js', 'spirit/element/search/branch/script.js',
    'spirit/element/search/grant/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].map(function (p) { return window.spirit.requireScript ? window.spirit.requireScript(p) : null; })
    .concat([window.spirit.requireScript('spirit/grant/script.js'), window.spirit.requireScript('spirit/bundle/entry/script.js'),
      window.spirit.requireScript ? Promise.resolve(window.spirit.readyPromise) : null]));
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/grant/script.js');
  function GRANTS() { return window.spirit.requireScript('spirit/grant/script.js').client; }

  function ask(api, verb, args) {
    var S = window.spirit;
    return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(api); }).then(function (f) {
      var at = String(verb || '').split('.');
      var owner = f;
      for (var i = 0; i < at.length - 1; i++) owner = owner ? owner[at[i]] : null;
      return owner[at[at.length - 1]](args || {});
    }));
  }

  function answered(a) {
    if (a && a.status === 200) return { ok: true };
    var b = (a && a.body) || {};
    return { ok: false, code: String(b.code || ''), error: String(b.error || b.code || 'refused') };
  }
  var nodeGrants = {
    get branch() { return GRANTS().handle('rows'); },
    watch: function (fn) { return GRANTS().watch(fn); },
    key: 'key',
    label: 'label',
    search: function (text) {
      return ask('spirit/grant/script.js', 'search', { text: String(text || '') }).then(function (a) {
        var b = (a && a.body) || {};
        var items = (b.items || []).map(function (i) {
          var r = null;
          try { r = JSON.parse(i.label); } catch (e) { r = null; }
          return r && typeof r === 'object' && r.label === undefined && r.name !== undefined ? { key: i.key, label: JSON.stringify(Object.assign({}, r, { label: r.name })) } : i;
        });
        return { items: items, more: !!b.more };
      });
    },
    grant: function (id, path) { return ask('spirit/grant/script.js', 'add', { key: id, path: path }).then(answered); },
    revoke: function (id, path) { return ask('spirit/grant/script.js', 'delete', { key: id, path: path }).then(answered); },
  };

  function create(host, config) {
    var c = config || {};
    var ids = c.ids;
    var g = c.grants;
    var missing = !ids || !ids.table ? 'an ID table is required ({ table, key, label })'
      : !g || !g.branch || !g.key || !g.label || typeof g.grant !== 'function' || typeof g.search !== 'function' || typeof g.watch !== 'function'
        ? 'a grants table is required ({ branch, key, label, search, grant, revoke, watch })' : '';
    if (missing) {
      var note = document.createElement('div');
      note.className = 'job-manifest-note';
      note.textContent = 'not configured: ' + missing;
      note.style.overflow = 'hidden';
      host.appendChild(note);
      return { destroy: function () { host.innerHTML = ''; } };
    }
    var list = null;
    var idSel = null;
    var bundleSel = null;
    var form = null;
    var filterId = null;
    var filterBranch = null;
    var del = null;
    var delId = null;
    var delBranch = null;
    var said = '';
    var saidError = false;
    var gone = false;
    function esc(text) { return window.spirit.escapeHtml(String(text == null ? '' : text)); }
    function refusal(body) { return (body && (body.error || body.code)) || 'refused'; }

    function redraw() { if (list) list.list.redraw(); }

    function selectors() {
      return [{ name: 'id', element: filterId,
        test: function (row) { var id = filterId ? filterId.value : ''; return !id || (row && row[g.key] === id) ? 1 : 0; } },
      { name: 'branch', element: filterBranch,
        test: function (row) {
          var branch = filterBranch ? filterBranch.branch : '';
          var verb = filterBranch ? filterBranch.verb : '';
          if (!branch) return 1;
          var p = String((row && row.path) || '');
          if (p !== branch && p.indexOf(branch + '.') !== 0) return 0;
          return !verb || p === branch + '.' + verb ? 1 : 0;
        } }];
    }

    function chosenText() {
      return [filterId ? filterId.value : '', filterBranch ? filterBranch.branch : '', filterBranch ? filterBranch.verb : '']
        .filter(function (w) { return !!w; }).join(' ');
    }
    function askAgain() {
      return Promise.resolve(g.search(chosenText())).then(function (got) {
        var B = g.branch;
        if (!gone && B && typeof B.seat === 'function' && got && Array.isArray(got.items)) B.seat(got.items);
        redraw();
      }, function () {  });
    }
    function chosenForDelete() {
      return { id: delId ? String(delId.value || '') : '', branch: delBranch ? String(delBranch.branch || '') : '', verb: delBranch ? String(delBranch.verb || '') : '' };
    }
    function isChosen(c, row) {
      if (!row || String(row[g.key]) !== c.id) return false;
      var p = String(row.path || '');
      if (c.branch && p !== c.branch && p.indexOf(c.branch + '.') !== 0) return false;
      return !c.verb || p === c.branch + '.' + c.verb;
    }
    function rowsOf(got) {
      return ((got && got.items) || []).map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean);
    }
    function deleteChosen() {
      var c = chosenForDelete();
      if (!c.id) { say('choose a contact to delete grants of', true); return Promise.resolve(); }
      var done = 0;
      var failed = 0;
      var text = [c.id, c.branch, c.verb].filter(function (w) { return !!w; }).join(' ');
      function round() {
        return Promise.resolve(g.search(text)).then(function (got) {
          var hits = rowsOf(got).filter(function (row) { return isChosen(c, row); });
          var before = done;
          return hits.reduce(function (p, row) {
            return p.then(function () {
              return Promise.resolve(g.revoke(String(row[g.key]), String(row.path))).then(function (a) { if (a && a.ok === true) done += 1; else failed += 1; }, function () { failed += 1; });
            });
          }, Promise.resolve()).then(function () { return done > before ? round() : null; });
        });
      }
      return round().then(function () {
        say(failed ? 'revoked ' + done + ' grants; ' + failed + ' refused' : 'revoked ' + done + ' grants', failed > 0);
        if (done) askAgain();
      }, function () { say('the search for the grants to delete was refused', true); });
    }


    function bundlePaths(bundle) {
      return ask('spirit/bundle/entry/script.js', 'search', { text: '', owner: String(bundle.owner || 'node'), label: String(bundle.label || '') }).then(function (a) {
        if (a.status !== 200) throw new Error(refusal(a.body));
        if (a.body && a.body.more) say('more entries than fit one answer: only the first are granted');
        return ((a.body && a.body.items) || []).map(function (i) {
          var b = null;
          try { b = JSON.parse(i.label); } catch (e) { b = null; }
          return b && b.path ? String(b.path) : '';
        }).filter(Boolean);
      });
    }

    var waiting = null;
    var unwatch = null;
    function watchGrants() {
      if (unwatch) return;
      unwatch = g.watch(function (k, v) {
        if (!waiting || !v) return;
        if (!waiting.want[k]) return;
        delete waiting.want[k];
        waiting.came += 1;
        say('granted ' + waiting.label + ': ' + waiting.came + ' of ' + waiting.of + ' paths arrived for ' + waiting.who);
        if (!Object.keys(waiting.want).length) waiting = null;
      });
    }
    function grantBundle() {
      var id = idSel ? idSel.value : '';
      var bundle = bundleSel ? bundleSel.row : null;
      if (!id || !bundle || !bundleSel.value) return Promise.resolve();
      var paths = [];
      return bundlePaths(bundle).then(function (got) {
        paths = got;
        return true;
      }, function (e) { say('the bundle could not be read: ' + ((e && e.message) || e), true); return null; }).then(function (read) {
        if (!read) return null;
        var done = 0;
        var refused = [];
        var who = (idSel.row && (idSel.row.name || idSel.row[ids.label])) || 'that ID';
        waiting = { want: {}, came: 0, of: paths.length, label: bundle.label || 'the bundle', who: who };
        paths.forEach(function (p) { waiting.want[String(id) + '\n' + String(p)] = true; });
        return paths.reduce(function (chain, p) {
          return chain.then(function () {
            return Promise.resolve().then(function () { return g.grant(id, p); }).then(function (a) {
              if (a && (a.ok !== false || a.code === 'already-granted')) { done += 1; if (a.code === 'already-granted' && waiting) delete waiting.want[String(id) + '\n' + String(p)]; return; }
              if (waiting) delete waiting.want[String(id) + '\n' + String(p)];
              refused.push(p + ': ' + refusal(a));
            }, function (e) {
              if (waiting) delete waiting.want[String(id) + '\n' + String(p)];
              refused.push(p + ': ' + ((e && e.message) || 'refused'));
            });
          });
        }, Promise.resolve()).then(function () {
          if (refused.length) say('not granted: ' + refused.join('; '), true);
          else say('granted ' + (bundle.label || 'the bundle') + ' (' + done + ' of ' + paths.length + ' paths) to ' + ((idSel.row && (idSel.row.name || idSel.row[ids.label])) || 'that ID'));
        });
      });
    }

    var listHost = document.createElement('div');
    listHost.className = 'fill';
    listHost.style.overflow = 'hidden';
    function say(text, isError) {
      said = String(text || '');
      saidError = !!isError;
      paint();
    }
    function paint() {
      if (gone || !form) return;
      host.innerHTML =
        '<div style="overflow:clip">' +
          '<div data-grants="line"></div>' +
          '<div data-grants="said" class="' + (saidError ? 'job-refusal' : 'job-manifest-note') + '">' + esc(said) + '</div>' +
        '</div>';
      host.querySelector('[data-grants="line"]').appendChild(form.root);
      host.appendChild(listHost);
      if (del) host.appendChild(del.root);
    }

    parts.then(function () {
      if (gone) return;
      var idTable = { table: ids.table, key: ids.key, label: ids.label };
      var slot = function () { return document.createElement('span'); };
      idSel = window.spirit.requireScript('spirit/element/search/contact/script.js').create(slot(), Object.assign({ placeholder: 'choose an ID…' }, idTable));
      bundleSel = window.spirit.requireScript('spirit/element/search/bundle/script.js').create(slot(), { placeholder: 'choose a bundle…' });
      filterId = window.spirit.requireScript('spirit/element/search/contact/script.js').create(slot(), Object.assign({ placeholder: 'every ID', all: 'every ID' }, idTable));
      filterBranch = window.spirit.requireScript('spirit/element/search/branch/script.js').create(slot(), { placeholder: 'every branch', all: 'every branch' });
      [filterId, filterBranch].forEach(function (s) { if (s && typeof s.addEventListener === 'function') s.addEventListener('change', askAgain); });
      form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(slot(), { icon: '➕', button: 'Grant', press: function () { return grantBundle(); } });
      form.span.appendChild(idSel);
      form.span.appendChild(bundleSel);
      del = window.spirit.requireScript('spirit/element/rowForm/script.js').create(slot(), { icon: '❌', button: 'Delete' });
      delId = window.spirit.requireScript('spirit/element/search/contact/script.js').create(slot(), Object.assign({ placeholder: 'choose an ID…' }, idTable));
      delBranch = window.spirit.requireScript('spirit/element/search/branch/script.js').create(slot(), { placeholder: 'every branch', all: 'every branch' });
      del.span.appendChild(delId);
      del.span.appendChild(delBranch);
      window.spirit.requireScript('spirit/element/armingButton/script.js').attach(del.button, { label: 'Delete', run: deleteChosen });
      paint();
      watchGrants();
      list = window.spirit.requireScript('spirit/element/search/grant/script.js').create(listHost, { grants: g, selectors: selectors() });
    });

    return {
      destroy: function () {
        gone = true;
        if (typeof unwatch === 'function') unwatch();
        unwatch = null;
        if (list) list.destroy();
        list = null;
        [filterId, filterBranch].forEach(function (s) { if (s && typeof s.removeEventListener === 'function') s.removeEventListener('change', askAgain); });
        [idSel, bundleSel, filterId, filterBranch, delId, delBranch].forEach(function (s) { if (s && typeof s.destroy === 'function') s.destroy(); });
        idSel = bundleSel = filterId = filterBranch = delId = delBranch = null;
        host.innerHTML = '';
      },
    };
  }

  module.exports = { create: create, nodeGrants: nodeGrants };
}());
