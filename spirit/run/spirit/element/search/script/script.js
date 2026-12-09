'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/row/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/script/row/script.js', 'spirit/app/testicle/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([keepAnswer('spirit/app/testicle/script.js')]));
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
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['script.search']({ text: String(text || '') })).then(function (b) {
          data.keep('script', rowsOf(b));
          return b;
        });
      };
      list = ANSWER['spirit/element/search/script.js'].create(container.firstElementChild, {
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
        element: function (row) { return ANSWER['spirit/element/search/script/row/script.js'].create(row); },
        face: o.face,
        placeholder: o.placeholder || 'choose a script…',
        all: o.all,
        name: function (row) { return String((row && row.name) || ''); },
        pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
        empty: 'No script matches.',
      });
      list.sort('name', 'asc');
      ask('').then(null, function () {  });
    }, function () { container.textContent = 'The scripts could not be loaded.'; });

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
