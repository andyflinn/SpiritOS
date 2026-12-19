'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([keepAnswer('spirit/element/rowForm/script.js'), keepAnswer('spirit/element/icon/script.js')]);

  function create(host, under) {
    var layers = Object.create(null);
    var open = null;
    var gone = false;
    function cover(on) { if (under) under.style.display = on ? 'none' : ''; }

    function make(key, spec) {
      var back = open;
      var box = document.createElement('div');
      box.className = 'app-container fill';
      var bar = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: spec.icon || '', button: '✕' });
      bar.button.className = 'app-container-close';
      bar.button.title = 'Close';
      bar.span.textContent = String(spec.label || '');
      var remoteList = null;
      if (spec.remote) {
        var server = String(spec.remote);
        var mid = document.createElement('span');
        mid.style.cssText = 'flex:1;display:flex;justify-content:center;min-width:0';
        bar.root.insertBefore(mid, bar.button);
        var current = '';
        var said = document.createElement('span');
        said.style.cssText = 'margin-left:0.5em;opacity:0.8';
        mid.appendChild(said);
        var opts = null;
        var labels = {};
        function showCurrent() {
          var label = labels[current] || '';
          if (!opts || !label) return;
          opts.placeholder = label;
          var fieldButton = mid.querySelector('button[id$="field"]');
          if (fieldButton) fieldButton.textContent = label + ' ▾';
        }
        function take(r) {
          if (!r || typeof r !== 'object') return;
          if (r.current) current = String(r.current);
          (Array.isArray(r.items) ? r.items : []).forEach(function (i) { labels[String(i.key)] = String(i.label || i.key); });
          showCurrent();
        }
        function nameCurrent() {
          Promise.resolve(S.readyPromise).then(function () { return Promise.all([S.requireScript('spirit/fs/script.js'), S.requireScript('spirit/script.js')]); }).then(function (got) {
            var held = Promise.resolve(got[0].loadFile(S.statePath(S.slashedPath(server)) + '/remote.json')).then(function (t) { return JSON.parse(t); }).then(null, function () { return null; });
            return Promise.all([held, got[1].card({})]);
          }).then(function (got) {
            if (dropped) return;
            var held = got[0] || {};
            var me = String((got[1] && got[1].publicKey) || '');
            take({ current: String(held.current || me), items: [{ key: me, label: String((got[1] && got[1].name) || '') }].concat(Array.isArray(held.known) ? held.known : []) });
          }).then(null, function () {  });
        }
        var unwatchRemote = null;
        Promise.resolve(keepAnswer('spirit/element/search/script.js')).then(function () {
          if (dropped) return;
          var serverFile = S.appParts(S.slashedPath(server)).script;
          var branchFile = Promise.resolve(serverFile);
          var fam = function () { return branchFile.then(function (p) { return S.requireScript(p); }); };
          fam().then(function (f) {
            var reads = f && f.client;
            if (dropped || !reads) return;
            if (reads.remote) take(reads.remote);
            if (typeof reads.watchRemote === 'function') unwatchRemote = reads.watchRemote(take);
          }, function () {  });
          opts = {
            face: 'dropdown', placeholder: 'remote…',
            search: function () {
              return fam().then(function (f) { return f.remote({}); }).then(function (r) {
                take(r);
                var items = ((r && r.items) || []).map(function (i) { return { key: String(i.key), label: JSON.stringify({ key: String(i.key), label: String(i.label || '') }) }; });
                return { status: 200, body: { items: items, more: !!(r && r.more) } };
              });
            },
            branch: serverFile, verb: 'remote',
            args: function () { return {}; },
            name: function (row) { return String((row && (row.label || row.key)) || ''); },
            columns: [{ field: 'label', label: 'Remote', sort: 'text' }],
            pick: function (row, k) {
              if (!k) return;
              said.textContent = '';
              fam().then(function (f) { return f.remote({ id: String(k) }); }).then(function (r) {
                var now = String((r && r.current) || (r && r.body && r.body.current) || '');
                var was = current;
                if (now) current = now;
                showCurrent();
                if (now && was && now !== was) window.location.reload();
              }, function (e) { said.textContent = 'not switched: ' + String((e && (e.message || e.code)) || 'refused'); showCurrent(); });
            },
            empty: 'No remote.',
          };
          remoteList = ANSWER['spirit/element/search/script.js'].create(mid, opts);
          mid.appendChild(said);
          nameCurrent();
          mid.addEventListener('click', function (e) {
            var t = e && e.target;
            if (t && typeof t.id === 'string' && /field$/.test(t.id) && remoteList) remoteList.refresh();
          });
        }, function () {  });
      }
      var pane = document.createElement('div');
      pane.className = 'app-container-pane fill';
      pane.style.marginTop = '1em';
      box.appendChild(pane);
      host.appendChild(box);
      var made = null;
      var dropped = false;
      var layer = {
        key: key,
        box: box,
        shown: function () { return open === layer; },
        show: function () {
          if (dropped) return;
          if (open && open !== layer) open.box.style.display = 'none';
          open = layer;
          box.style.display = '';
          cover(true);
        },
        hide: function () {
          box.style.display = 'none';
          if (open !== layer) return;
          open = null;
          if (back && layers[back.key] === back) back.show();
          else cover(false);
        },
        set: function (look) {
          if (!look) return;
          if (look.label !== undefined) bar.span.textContent = String(look.label);
          if (look.icon !== undefined) {
            var hold = document.createElement('span');
            ANSWER['spirit/element/icon/script.js'].create(hold, { glyph: look.icon });
            if (hold.firstChild) bar.root.replaceChild(hold.firstChild, bar.root.firstChild);
          }
        },
        destroy: function () {
          dropped = true;
          if (open === layer) { open = null; cover(false); }
          if (made && typeof made.destroy === 'function') made.destroy();
          made = null;
          if (remoteList && typeof remoteList.destroy === 'function') remoteList.destroy();
          remoteList = null;
          if (typeof unwatchRemote === 'function') unwatchRemote();
          if (box.parentNode) box.parentNode.removeChild(box);
          delete layers[key];
        },
      };
      bar.button.addEventListener('click', function () { layer.hide(); });
      layers[key] = layer;
      layer.show();
      Promise.resolve(typeof spec.fill === 'function' ? spec.fill(pane, function () { return dropped; }) : null).then(function (m) {
        if (dropped) { if (m && typeof m.destroy === 'function') m.destroy(); return; }
        made = m;
      });
      return layer;
    }

    return {
      open: function (key, spec) {
        var k = String(key);
        if (gone) return null;
        if (layers[k]) { layers[k].show(); return Promise.resolve(layers[k]); }
        return parts.then(function () { if (gone) return null; return layers[k] ? (layers[k].show(), layers[k]) : make(k, spec || {}); });
      },
      layer: function (key) { return layers[String(key)] || null; },
      close: function () {
        Object.keys(layers).forEach(function (k) { layers[k].box.style.display = 'none'; });
        open = null;
        cover(false);
      },
      destroy: function () {
        gone = true;
        Object.keys(layers).forEach(function (k) { layers[k].destroy(); });
        cover(false);
      },
    };
  }

  module.exports = { create: create };
}());
