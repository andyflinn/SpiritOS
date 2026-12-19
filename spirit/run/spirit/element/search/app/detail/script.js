'use strict';
(function () {
  window.spirit.requireScript('spirit/element/search/app/row/script.js');
  window.spirit.requireScript('spirit/element/appInstaller/script.js');
  window.spirit.requireScript('spirit/element/search/app/rowFormAppActive/script.js');
  window.spirit.requireScript('spirit/element/search/app/serverDEBUG/script.js');
  window.spirit.requireScript('spirit/element/search/app/changeAppIcon/script.js');
  window.spirit.requireScript('spirit/element/search/app/changeAppLabel/script.js');
  window.spirit.requireScript('spirit/element/monitor/task/script.js');

  function createPanel(host, row) {
    var S = window.spirit;
    var key = String(row.key || '');
    var box = document.createElement('div');
    box.className = 'app-detail fill';
    if (box.style) box.style.overflow = 'auto';
    var iconBox = document.createElement('div');
    var labelBox = document.createElement('div');
    var activeBox = document.createElement('div');
    var debugBox = document.createElement('div');
    var runBox = document.createElement('div');
    box.appendChild(iconBox);
    box.appendChild(labelBox);
    box.appendChild(activeBox);
    box.appendChild(debugBox);
    box.appendChild(runBox);
    host.appendChild(box);
    var icon = window.spirit.requireScript('spirit/element/search/app/changeAppIcon/script.js').create(iconBox, { key: key });
    var label = window.spirit.requireScript('spirit/element/search/app/changeAppLabel/script.js').create(labelBox, { key: key });
    var active = window.spirit.requireScript('spirit/element/search/app/rowFormAppActive/script.js').create(activeBox, { key: key });
    var debug = window.spirit.requireScript('spirit/element/search/app/serverDEBUG/script.js').create(debugBox, { key: key });
    var task = null;
    var gone = false;
    var parts = S.appParts(S.slashedPath(key));
    function plain() { if (!gone) task = window.spirit.requireScript('spirit/element/monitor/task/script.js').create(runBox, { id: key }); }
    Promise.resolve(S.requireScript('spirit/fs/script.js')).then(function (fs) { return fs.loadFile(parts.manifest); }).then(function (text) {
      if (gone) return null;
      var m = null;
      try { m = JSON.parse(String(text || '')); } catch (e) { m = null; }
      if (!m || m.runArguments !== true) { plain(); return null; }
      return Promise.resolve(S.requireScript(parts.face)).then(function (el) { if (!gone) task = el.create(runBox, { id: key, app: parts.script }); });
    }).then(null, plain);
    return { destroy: function () { gone = true; if (task) task.destroy(); icon.destroy(); label.destroy(); active.destroy(); debug.destroy(); host.innerHTML = ''; } };
  }

  function create(host, opts) {
    if (!opts || !opts.row) return { destroy: function () { host.innerHTML = ''; } };
    if (opts.panel) return createPanel(host, opts.row);
    var row = window.spirit.requireScript('spirit/element/search/app/row/script.js').create(opts.row);
    var box = document.createElement('div');
    box.className = 'app-detail';
    var hosts = {};
    row.cells().forEach(function (c) {
      var cell = document.createElement('span');
      if (c.name !== 'icon') cell.style.marginLeft = '0.5em';
      box.appendChild(cell);
      hosts[c.name] = cell;
    });
    row.mount(hosts);
    var key = String(opts.row.key || '');
    var button = document.createElement('span');
    button.style.marginLeft = '0.5em';
    box.appendChild(button);
    var installer = window.spirit.requireScript('spirit/element/appInstaller/script.js').create(button, { path: window.spirit.slashedPath(key) });
    host.appendChild(box);
    return {
      destroy: function () { installer.destroy(); row.destroy(); host.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}());
