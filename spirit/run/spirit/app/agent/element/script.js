'use strict';
(function () {
['spirit/app/agent/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var TABLES = [
    { name: 'model', icon: '🧠', title: 'Models', one: 'Model', load: function () { return window.spirit.requireScript('spirit/element/table/model/list/script.js'); } },
    { name: 'persona', icon: '🎭', title: 'Personas', one: 'Persona', load: function () { return window.spirit.requireScript('spirit/element/table/persona/list/script.js'); } },
  ];


  function create(container) {
      window.spirit.requireScript('spirit/element/table/list/script.js');
      var gone = false;
      var serverPanel = null;

      container.innerHTML = '<div id="agent-bench" class="fill" style="overflow:hidden"></div>';
      var benchBox = container.querySelector('#agent-bench');
      var loaded = Promise.all([window.spirit.requireScript('spirit/element/workBench/script.js'), window.spirit.requireScript('spirit/element/icon/script.js'), window.spirit.requireScript('spirit/element/tabContainer/script.js')]).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); });
      loaded.then(function () { if (gone) return; build(); }, function (e) { benchBox.textContent = (e && e.message) || 'The workbench could not be loaded.'; });
      var bench = null;
      var tabs = null;
      var unsaved = 0;
      var owned = [];
      function own(m) {
        if (!m || typeof m.destroy !== 'function') return m;
        if (gone) m.destroy(); else owned.push(m);
        return m;
      }
      function header(spec, row) {
        var r = row || {};
        var icon = spec.chat ? '💬' : String(r.icon || (detail.look(spec.table).icon || ''));
        return (icon ? icon + ' ' : '') + String(r.label || '');
      }
      function follow(spec, name) {
        var B = (keptRows('spirit/app/agent/script.js') || {})[spec.table];
        if (!B) return function () {};
        return B.watch(spec.id, function (value) {
          if (value === undefined) { tabs.close(name); return; }
          if (value && value.label) tabs.rename(name, { label: header(spec, value) });
        });
      }
      var detail = {
        open: function (make, spec) {
          if (!tabs) return;
          var s = spec || {};
          var adding = !s.id;
          var name = adding ? s.table + '/new' + (++unsaved) : (s.chat ? 'chat/' : s.table + '/') + s.id;
          var T = window.spirit.requireScript('spirit/element/table/list/script.js');
          if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
          var kept = !adding && keptRows('spirit/app/agent/script.js') ? keptRows('spirit/app/agent/script.js').row(s.table, s.id) : null;
          var off = null;
          tabs.add({ name: name, label: adding ? 'new ' + s.table + '*' : header(s, Object.assign({}, s.row || {}, kept || {})), closable: true, mount: function (box) {
            if (!adding) off = follow(s, name);
            var made = make(box);
            if (adding) box.addEventListener('agent-row-added', function (e) {
              var d = (e && e.detail) || {};
              var was = name;
              var row = Object.assign({ id: d.id }, d.row || {});
              s = { table: s.table, id: d.id, row: row };
              name = s.table + '/' + d.id;
              tabs.rename(was, { name: name, label: header(s, row) });
              off = follow(s, name);
            });
            return { destroy: function () { if (off) off(); if (made && typeof made.destroy === 'function') made.destroy(); } };
          } });
        },
        look: function (table) {
          var t = TABLES.filter(function (x) { return x.name === table; })[0];
          return t ? { icon: t.icon, name: t.one, title: t.title } : { icon: '', name: table, title: table };
        },
      };
      function build() {
      bench = window.spirit.requireScript('spirit/element/workBench/script.js').create(benchBox, {
        left: TABLES.map(function (t) {
          return { name: t.name, icon: t.icon, title: t.title, mount: function (box) {
            box.className = 'fill';
            Promise.resolve(t.load()).then(function (table) {
              if (table instanceof Error) { box.textContent = table.message; return; }
              own(table.create(box, detail));
            }, function (e) { box.textContent = (e && e.message) || 'The ' + t.name + ' table could not be loaded.'; });
          } };
        }).concat([{ name: 'chat', icon: '💬', title: 'Select Persona', mount: function (box) {
          box.className = 'fill';
          Promise.resolve(window.spirit.requireScript('spirit/element/table/list/script.js')).then(function (m) {
            if (m instanceof Error) { box.textContent = m.message; return; }
            var D = window.spirit.requireScript('spirit/element/table/list/script.js');
            if (D instanceof Error || typeof (D && D.then) === 'function') D = null;
            box.innerHTML = '<div class="fill">' + D.titleRow({ icon: '💬' }, ['Select Persona']) + '<div id="agent-personas" class="fill" style="margin-top:1em"></div></div>';
            own(D.search(box.querySelector('#agent-personas'), { table: 'persona' }, { face: 'pane', pick: function (row, key) {
              var picked = { id: String((row && row.id) || key || ''), label: String((row && row.label) || '') };
              detail.open(function (centre) {
                var pane = null;
                var closed = false;
                Promise.resolve(window.spirit.requireScript('spirit/element/chatPane/script.js')).then(function () {
                  if (!closed) pane = window.spirit.requireScript('spirit/element/chatPane/script.js').create(centre, { persona: picked });
                });
                return { destroy: function () { closed = true; if (pane) pane.destroy(); } };
              }, { table: 'persona', id: picked.id, row: picked, chat: true });
            } }));
          }, function (e) { box.textContent = (e && e.message) || 'The persona table could not be loaded.'; });
        } }]),
        right: [{ name: 'server', icon: '⚙', title: 'The agent server', mount: function (box) {
          Promise.all([window.spirit.requireScript('spirit/element/search/app/changeAppIcon/script.js'), window.spirit.requireScript('spirit/element/search/app/changeAppLabel/script.js'), window.spirit.requireScript('spirit/element/search/app/serverDEBUG/script.js')]).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; }).then(function (parts) {
            if (gone) return;
            var hosts = [0, 1, 2].map(function () { var d = document.createElement('div'); box.appendChild(d); return d; });
            var made = parts.map(function (part, i) { return part.create(hosts[i], { key: 'spirit.app.agent' }); });
            serverPanel = { destroy: function () { made.forEach(function (m) { m.destroy(); }); } };
          }, function (e) { box.textContent = (e && e.message) || 'The server panel could not be loaded.'; });
        } }, { name: 'bundles', icon: '📦', title: 'Bundles', mount: function (box) {
          box.className = 'fill';
          Promise.resolve(window.spirit.requireScript('spirit/element/bundleEditor/script.js')).then(function (m) {
            if (m instanceof Error) { box.textContent = m.message; return; }
            own(window.spirit.requireScript('spirit/element/bundleEditor/script.js').create(box, { tabs: tabs, tabLabel: function (row) {
              var label = String(row.label || '');
              return String(row.owner || 'node') === 'node' ? label : { label: '(' + label + ')', italic: true };
            } }));
          }, function (e) { box.textContent = (e && e.message) || 'The bundle editor could not be loaded.'; });
        } }],
      });
      tabs = window.spirit.requireScript('spirit/element/tabContainer/script.js').create(bench.center, { tabs: [] });
      }

      return {
        destroy: function () {
          gone = true;
          if (serverPanel) serverPanel.destroy();
          owned.splice(0).forEach(function (m) { try { m.destroy(); } catch (e) {  } });
          if (tabs) tabs.destroy();
          tabs = null;
          if (bench && typeof bench.destroy === 'function') bench.destroy();
          container.innerHTML = '';
        },
      };
  }

  module.exports = { create: create };
}());
}());
