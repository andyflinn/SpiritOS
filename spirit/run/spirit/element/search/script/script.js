'use strict';
(function () {
['spirit/app/testicle/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script/row/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/script/row/script.js', 'spirit/app/testicle/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([window.spirit.requireScript('spirit/app/testicle/script.js')])).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  parts.catch(function () {});

  function rowsOf(body) {
    return ((body && body.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }).filter(Boolean);
  }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var list = null;
    container.innerHTML = '<div data-scripts="list" class="fill" style="overflow:hidden"></div>';

    parts.then(function () {
      if (gone) return;
      var data = keptRows('spirit/app/testicle/script.js');
      var ask = function (text) {
        return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')['script.search']({ text: String(text || '') })).then(function (b) {
          data.keep('script', rowsOf(b));
          return b;
        });
      };
      list = window.spirit.requireScript('spirit/element/search/script.js').create(container.firstElementChild, {
        data: data.handle('script'),
        search: function (args) {
          return ask((args && args.text) || '').then(function (b) { return { status: 200, body: { items: (b && b.items) || [], more: !!(b && b.more) } }; });
        },
        branch: 'spirit/app/testicle/script.js',
        verb: 'script.search',
        args: function (text) { return { text: text }; },
        columns: [
          { field: 'name', label: 'Script', sort: 'path' },
          { field: 'class', label: 'Class' },
        ],
        element: function (row) { return window.spirit.requireScript('spirit/element/search/script/row/script.js').create(row); },
        face: o.face,
        placeholder: o.placeholder || 'choose a script…',
        all: o.all,
        name: function (row) { return String((row && row.name) || ''); },
        pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
        empty: 'No script matches.',
      });
      list.sort('name', 'asc');
      ask('').then(null, function () {  });
    }, function (e) { container.textContent = (e && e.message) || 'The scripts could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (list && typeof list.destroy === 'function') list.destroy();
        list = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
