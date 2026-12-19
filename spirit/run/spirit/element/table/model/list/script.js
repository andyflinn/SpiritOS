'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/element/table/list/script.js')).catch(function () {});
(function () {
  function counted(n) { return n === 1 ? '1 model' : n + ' models'; }
  module.exports = {
    create: function (container, detail) {
      var table = null;
      var gone = false;
      var pick = null;
      var said = document.createElement('div');
      said.className = 'job-manifest-note';
      said.style.overflow = 'hidden';
      function say(text) { if (!gone) said.textContent = text; }
      function ask() {
        var provider = pick && pick.value ? String(pick.value) : '';
        say(provider ? 'Asking the provider…' : 'Asking all providers…');
        var T = window.spirit.requireScript('spirit/element/table/list/script.js');
        if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
        return T.call('model', 'fill', provider ? { provider: provider } : {}).then(function (r) {
          if (r.refused) { say('Not answered: ' + r.refused); return; }
          say('Added ' + counted(r.added) + ', removed ' + r.removed + '.' + (r.failed && r.failed.length ? ' Not answered: ' + r.failed.join('; ') : ''));
        });
      }
      Promise.all([window.spirit.requireScript('spirit/element/table/list/script.js'), window.spirit.requireScript('spirit/element/table/model/row/script.js'),
        window.spirit.requireScript('spirit/element/rowForm/script.js'), window.spirit.requireScript('spirit/element/search/provider/script.js')]).then(function () {
        if (gone) return;
        table = window.spirit.requireScript('spirit/element/table/list/script.js').create(container, {
          table: 'model', detail: detail,
          row: function (box, id, added) { return window.spirit.requireScript('spirit/element/table/model/row/script.js').create(box, id, added, detail); },
          add: false,
        });
        var host = document.createElement('div');
        var form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(host, { icon: '❓', button: 'Ask', press: ask });
        pick = window.spirit.requireScript('spirit/element/search/provider/script.js').create(form.span, { ofApi: 'spirit/api/openaichat', placeholder: 'all providers', all: 'all providers' });
        var title = container.querySelector('.agent-title');
        if (title) { title.parentNode.insertBefore(said, title.nextSibling); title.parentNode.insertBefore(host, title.nextSibling); }
      });
      return {
        refresh: function () { if (table) table.refresh(); },
        destroy: function () { gone = true; if (pick) pick.destroy(); if (table) table.destroy(); container.innerHTML = ''; },
      };
    },
  };
}());
