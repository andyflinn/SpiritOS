'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/provider/script.js');
  var AGENT = 'spirit/app/agent/script.js';
  var made = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function agent() { return Promise.resolve(spirit.requireScript(AGENT)); }
  function whyOf(e) {
    var why = e && e.body && e.body.extra && e.body.extra.why;
    return String(why || (e && e.message) || 'refused');
  }
  function call(table, action, args) {
    return agent().then(function (a) { return a[table + '.' + action](args || {}); }).then(function (body) { return body || {}; }, function (e) { return { refused: whyOf(e) }; });
  }
  function needs(paths) { return Promise.all(paths.map(function (p) { return spirit.requireScript(p); })); }
  Promise.resolve(spirit.requireScript('spirit/app/agent/script.js')).catch(function () {  });
  function whenBranch() {
    return Promise.resolve(spirit.requireScript('spirit/app/agent/script.js')).then(function (b) { if (b) KEPT_BRANCHES['spirit/app/agent/script.js'] = b; return !!keptRows('spirit/app/agent/script.js'); }, function () { return !!keptRows('spirit/app/agent/script.js'); });
  }
  function branchOf(table) {
    if (!keptRows('spirit/app/agent/script.js')) throw new Error('the agent branch\'s cache manager is not on this page: the agent server does not run on this node');
    return keptRows('spirit/app/agent/script.js').branch(table);
  }
  function handleOf(table) {
    if (!keptRows('spirit/app/agent/script.js')) throw new Error('the agent branch\'s cache manager is not on this page: the agent server does not run on this node');
    return keptRows('spirit/app/agent/script.js').handle(table);
  }

  function iconHtml(glyph, size) {
    var I = ANSWER['spirit/element/icon/script.js'];
    if (!I || typeof I.create !== 'function') return '<span style="font-size:' + size + 'em">' + esc(glyph) + '</span>';
    var hold = document.createElement('span');
    I.create(hold, { glyph: String(glyph || ''), size: size });
    return hold.innerHTML;
  }
  function titleRow(look, words) {
    var l = look || {};
    return '<div class="agent-title" style="display:flex;align-items:center;font-size:1.3em;font-weight:600">' + iconHtml(l.icon || '', 1.2) +
      words.map(function (w, i) { return i === 0 && words.length > 1 ? '<b>' + esc(w) + '</b>' : '<span>' + esc(w) + '</span>'; }).join('') + '</div>';
  }
  var STRETCH = 'width:100%;box-sizing:border-box';
  function fieldLine(labelHtml, inputHtml) {
    return '<div class="agent-line" style="display:flex;align-items:center"><span style="flex:none">' + labelHtml + '</span>' +
      '<div style="flex:1 1 0;min-width:0">' + inputHtml + '</div></div>';
  }
  var LIST_COLUMNS = [{ field: 'icon', label: '' }, { field: 'label', label: 'Label', sort: 'text' }];
  var RATED_MARK = '🟢';
  var COLUMNS_OF = { model: [{ field: 'rated', label: '', show: function (row) { return row && Number(row.useProbability) > 0 ? RATED_MARK : ''; } }, { field: 'icon', from: 'offerIcon', label: '' }, { field: 'label', label: 'Model', sort: 'text' }] };
  function columnsOf(table) { return COLUMNS_OF[table] || LIST_COLUMNS; }
  function nameOf(r, columns) {
    if (!r) return '';
    var cols = columns;
    var valueOf = function (field) { var c = cols.filter(function (k) { return k.field === field; })[0]; return r[(c && c.from) || field]; };
    return (valueOf('icon') ? valueOf('icon') + ' ' : '') + String(valueOf('label') || r.key || '');
  }
  function providerNarrowing() {
    var P = ANSWER['spirit/element/search/provider/script.js'];
    if (!P || typeof P.create !== 'function') return null;
    var element = P.create(document.createElement('span'), { ofApi: 'spirit/api/openaiChat', placeholder: 'all providers', all: 'all providers' });
    var byOffer = {};
    var ofProvider = null;
    var searched = null;
    function redraw() { if (searched && typeof searched.redraw === 'function') searched.redraw(); }
    function picked() {
      var id = String(element.value || '');
      if (!id) { ofProvider = null; redraw(); return; }
      ofProvider = {};
      Promise.all(Object.keys(byOffer).filter(function (k) { return byOffer[k] === id; }).map(function (k) {
        return call('model', 'search', { offer: k }).then(function (r) { return (r && r.items) || []; });
      })).then(function (lists) {
        if (String(element.value || '') !== id) return;
        var ids = {};
        lists.forEach(function (l) { l.forEach(function (it) { ids[String(it.key)] = true; }); });
        ofProvider = ids;
        redraw();
      });
    }
    if (typeof element.addEventListener === 'function') element.addEventListener('change', picked);
    Promise.resolve(spirit.requireScript('spirit/provider/offer/script.js')).then(function (offers) { return offers.search({}); }).then(function (r) {
      ((r && r.items) || []).forEach(function (it) { try { byOffer[String(it.key)] = String(JSON.parse(it.label).provider || ''); } catch (e) {  } });
    }, function () {  });
    return {
      selector: { name: 'provider', element: element, test: function (row) { return !ofProvider || (row && ofProvider[String(row.id || row.key || '')]) ? 1 : 0; } },
      attach: function (s) { searched = s; },
      destroy: function () { if (typeof element.destroy === 'function') element.destroy(); },
    };
  }
  function search(host, o, more) {
    var columns = o.columns || columnsOf(o.table);
    var narrowing = o.table === 'model' ? providerNarrowing() : null;
    var s = ANSWER['spirit/element/search/script.js'].create(host, Object.assign({
      branch: 'spirit/app/agent/script.js', verb: o.table + '.search', data: handleOf(o.table),
      args: function (text) { return { text: text }; },
      columns: columns,
      name: function (r) { return nameOf(r, columns); },
      order: o.table === 'model' ? function (a, b) { return Number((b && b.useProbability) || 0) - Number((a && a.useProbability) || 0); } : undefined,
    }, more, narrowing ? { selectors: [narrowing.selector].concat((more && more.selectors) || []) } : {}));
    if (narrowing) {
      narrowing.attach(s);
      var ended = s.destroy;
      s.destroy = function () { narrowing.destroy(); if (typeof ended === 'function') return ended.apply(s, arguments); };
    }
    s.refresh();
    return s;
  }
  var parts = { titleRow: titleRow, fieldLine: fieldLine, stretch: STRETCH, search: search, branchOf: branchOf, whyOf: whyOf,
    esc: esc, call: call, needs: needs, nameOf: nameOf, columnsOf: columnsOf, whenBranch: whenBranch };

  function createTable(container, options) {
    var o = options || {};
    if (!o.table) {
      container.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">not configured: a table of the agent server is required</div>';
      return { refresh: function () {}, destroy: function () { container.innerHTML = ''; } };
    }
    var pre = 'at' + (++made) + '-';
    var gone = false;
    var list = null;
    var look = o.detail && o.detail.look ? o.detail.look(o.table) : { name: o.table };
    var buttons = Array.isArray(o.buttons) ? o.buttons : [];
    container.innerHTML = '<div class="fill" style="overflow:hidden">' + titleRow(look, [look.title || look.name || o.table]) +
      '<div class="agent-block">' + (o.add === false ? '' : '<button type="button" id="' + pre + 'add">Add a ' + esc(o.table) + '</button> ') +
      buttons.map(function (b, i) { return '<button type="button" id="' + pre + 'button' + i + '">' + esc(b.label) + '</button> '; }).join('') +
      '<span id="' + pre + 'note"></span></div>' +
      '<div id="' + pre + 'list" class="fill" style="min-height:12em"></div></div>';
    buttons.forEach(function (b, i) {
      container.querySelector('#' + pre + 'button' + i).addEventListener('click', function () { if (typeof b.press === 'function') b.press(); });
    });
    function open(key, added, row) {
      if (typeof o.row === 'function' && o.detail) o.detail.open(function (box) { return o.row(box, key, added === true, row || null); }, { table: o.table, id: key, row: row || null });
    }
    if (o.add !== false) container.querySelector('#' + pre + 'add').addEventListener('click', function () {
      if (typeof o.add === 'function') { o.add(open); return; }
      open('', true);
    });
    needs(['spirit/element/search/script.js', 'spirit/element/search/provider/script.js', 'spirit/element/icon/script.js']).then(whenBranch).then(function (here) {
      if (gone) return;
      if (!here) { var box = container.querySelector('#' + pre + 'list'); if (box) box.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">the agent server does not run on this node</div>'; return; }
      var title = container.querySelector('.agent-title');
      if (title && title.firstElementChild && !title.querySelector('.shell-icon')) title.firstElementChild.outerHTML = iconHtml(look.icon || '', 1.2);
      list = search(container.querySelector('#' + pre + 'list'), o, {
        pick: function (row, key) { open(key, false, row); },
        empty: 'No ' + o.table + ' yet.',
      });
    });
    return {
      refresh: function () { if (list) list.refresh(); },
      destroy: function () { gone = true; if (list) list.destroy(); container.innerHTML = ''; },
    };
  }

  module.exports = Object.assign({ create: createTable }, parts);
}());
}());
