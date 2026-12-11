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
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/suite/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/file/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/type/string/file/script/testicle/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/testicleWords/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/testicle/row/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/testicle/row/script.js', 'spirit/element/search/file/script.js',
    'spirit/element/search/suite/script.js', 'spirit/app/testicle/script.js', 'spirit/element/testicleWords/script.js'].map(function (p) { return S.requireScript(p); }).concat([keepAnswer('spirit/app/testicle/script.js')]));
  parts.catch(function () {});

  function rowOfItem(i) {
    var r = JSON.parse(i.label);
    if (!r || typeof r !== 'object') return null;
    var k = String(i.key == null ? '' : i.key);
    if (r.key === undefined) r.key = k;
    var a = k.indexOf('|'), b = a < 0 ? -1 : k.indexOf('|', a + 1), z = k.lastIndexOf('|');
    if (r.script === undefined && a > 0 && b > a && z > b) {
      r.script = k.slice(0, a); r.suite = k.slice(a + 1, b); r.test = k.slice(b + 1, z); r.id = Number(k.slice(z + 1));
    }
    return r;
  }
  function rowsOf(body) {
    return ((body && body.items) || []).map(function (i) { try { return rowOfItem(i); } catch (e) { return null; } }).filter(Boolean);
  }
  function production(row) {
    var p = String((row && row.path) || '');
    var K = ANSWER['spirit/type/string/file/script/testicle/script.js'];
    return /\.js$/.test(p) && !!K && !K.underTest(p);
  }
  var HELD_MAX = 100;
  function changed(el) { el.dispatchEvent(new Event('change', { bubbles: true })); }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var list = null;
    var scriptList = null;
    var suiteList = null;
    container.innerHTML = '<div data-tests="list" class="fill" style="overflow:hidden"></div>';
    var scriptSel = document.createElement('span');
    scriptSel.className = 'testicle-script-selector';
    scriptSel.value = '';
    var suiteSel = document.createElement('span');
    suiteSel.className = 'testicle-suite-selector';
    suiteSel.value = '';

    function drawSuites() {
      if (suiteList && typeof suiteList.destroy === 'function') suiteList.destroy();
      suiteList = null;
      suiteSel.innerHTML = '';
      suiteSel.value = '';
      suiteList = ANSWER['spirit/element/search/suite/script.js'].create(suiteSel, {
        script: scriptSel.value, face: 'dropdown', placeholder: 'all suites', all: 'all suites',
        pick: function (row) { suiteSel.value = row && row.suite ? String(row.suite) : ''; changed(suiteSel); },
      });
    }

    parts.then(function () {
      if (gone) return;
      var data = keptRows('spirit/app/testicle/script.js');
      var argsOf = function (text, values) {
        var a = { text: String(text || '') };
        var off = (values && values.result) || {};
        if (off.red && !off.green) a.result = 'green';
        if (off.green && !off.red) a.result = 'red';
        if (scriptSel.value) a.script = String(scriptSel.value);
        if (suiteSel.value) a.suite = String(suiteSel.value);
        return a;
      };
      var ask = function (args) {
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['testicle.search'](Object.assign({}, args))).then(function (b) {
          data.keep('testicle', rowsOf(b));
          return { items: (b && b.items) || [], more: !!(b && b.more) };
        });
      };
      scriptList = ANSWER['spirit/element/search/file/script.js'].create(scriptSel, {
        face: 'dropdown', accept: production, flat: true, placeholder: 'all scripts', all: 'all scripts',
        pick: function (row, key) { scriptSel.value = row && key ? String(key) : ''; drawSuites(); changed(scriptSel); },
      });
      drawSuites();
      list = ANSWER['spirit/element/search/script.js'].create(container.firstElementChild, {
        data: data.handle('testicle'),
        face: o.face === 'dropdown' ? 'dropdown' : 'pane',
        search: function (args) {
          return ask(args || { text: '' }).then(function (b) { return { status: 200, body: { items: b.items, more: b.more } }; });
        },
        branch: 'spirit/app/testicle/script.js',
        verb: 'testicle.search',
        args: argsOf,
        columns: [
          { field: 'verified', label: 'Result', sort: 'number' },
          { field: 'severity', label: 'Severity', sort: 'number' },
          { field: 'test', label: 'Title', sort: 'text' },
          { field: 'script', from: 'scriptName', label: 'Script', sort: 'text' },
          { field: 'suite', from: 'suiteName', label: 'Suite', sort: 'text' },
        ],
        filters: [
          { name: 'current', when: function () { return false; }, test: function (row) { return row && row.current === true ? 1 : 0; } },
          { name: 'result', multi: true, keepOne: true, off: ['green'],
            choices: [{ value: 'red', icon: ANSWER['spirit/element/testicleWords/script.js'].result(false), word: 'red' }, { value: 'green', icon: ANSWER['spirit/element/testicleWords/script.js'].result(true), word: 'green' }],
            test: function (row, off) { var o2 = off || {}; return row && (row.verified ? !o2.green : !o2.red) ? 1 : 0; } },
        ],
        selectors: [
          { name: 'script', element: scriptSel, test: function (row) { return !scriptSel.value || (row && row.script === scriptSel.value) ? 1 : 0; } },
          { name: 'suite', element: suiteSel, test: function (row) { return !suiteSel.value || (row && row.suite === suiteSel.value) ? 1 : 0; } },
        ],
        order: function (a, b) { return (a.verified ? 1 : 0) - (b.verified ? 1 : 0) || Number(b.severity || 0) - Number(a.severity || 0); },
        most: HELD_MAX,
        element: function (row) { return ANSWER['spirit/element/search/testicle/row/script.js'].create(row); },
        pick: function (row, key) { if (row && typeof o.pick === 'function') o.pick(row, key); },
        empty: 'No test matches.',
      });
      var again = function () { if (list && typeof list.refresh === 'function') list.refresh(); };
      scriptSel.addEventListener('change', again);
      suiteSel.addEventListener('change', again);
      ask({ text: '', result: 'red' }).then(null, function () {  });
    }, function () { container.textContent = 'The tests could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        [list, scriptList, suiteList].forEach(function (x) { if (x && typeof x.destroy === 'function') x.destroy(); });
        list = scriptList = suiteList = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
