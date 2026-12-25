'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fieldInput/script.js');
  var DRAW_GAP_MS = 50;
  function viewOf(d) { return d && typeof d === 'object' && typeof d.whole === 'function' ? d : null; }
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/description/script.js'); }
  var fieldInputIn = null;
  if (window.spirit && typeof window.spirit.requireScript === 'function') {
    ['spirit/search/string/script.js', 'spirit/search/object/script.js', 'spirit/listLimiter/script.js', 'spirit/element/icon/script.js',
      'spirit/element/fieldInput/script.js', 'spirit/limits/script.js'].forEach(function (p) { var got = window.spirit.requireScript(p); if (p === 'spirit/element/fieldInput/script.js') fieldInputIn = got; });
  }
  function P() {
    var o = window.spirit.requireScript('spirit/search/object/script.js') || {};
    return { probabilityStringObjectMatch: o.probabilityStringObjectMatch, measureObject: o.measureObject, createProbabilityBucket: (window.spirit.requireScript('spirit/listLimiter/script.js') || {}).createProbabilityBucket };
  }
  function viaSpirit(branch, verb, args) {
    var S = window.spirit;
    return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(String(branch)); }).then(function (f) {
      if (f && typeof f[verb] === 'function') return f[verb](args || {});
      var at = String(verb || '').split('.');
      var owner = f;
      for (var i = 0; i < at.length - 1; i++) owner = owner ? owner[at[i]] : null;
      return owner[at[at.length - 1]](args || {});
    }));
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function valueOf(entry, field) {
    var row = entry.el ? entry.el.row : entry.row;
    return row ? row[field] : undefined;
  }
  function filtered(entry, state) {
    if (entry.gone) return -1;
    var f = 1;
    var filters = state.filters || [];
    for (var i = 0; i < filters.length; i++) {
      var t = filters[i].test;
      if (typeof t !== 'function') continue;
      var v = Number(t(entry.el ? entry.el.row : entry.row, (state.values || {})[filters[i].name]));
      if (!(v > 0)) return -1;
      f *= Math.min(1, v);
    }
    return f;
  }
  function against(entry) {
    return entry.el ? entry.el.row : entry.row;
  }
  function comparePaths(x, y) {
    var a = x.toLowerCase().split('/');
    var b = y.toLowerCase().split('/');
    for (var i = 0; i < Math.min(a.length, b.length); i++) { if (a[i] !== b[i]) return a[i].localeCompare(b[i]); }
    return a.length - b.length;
  }
  function compareBy(column, direction) {
    var dir = direction === 'desc' ? -1 : 1;
    var how = (column && column.sort) || 'text';
    return function (a, b) {
      var x = valueOf(a, column.from || column.field);
      var y = valueOf(b, column.from || column.field);
      var d;
      if (how === 'number') d = (Number(x) || 0) - (Number(y) || 0);
      else if (how === 'path') d = comparePaths(String(x == null ? '' : x), String(y == null ? '' : y));
      else if (how === 'date') d = (Number(x) || 0) - (Number(y) || 0);
      else d = String(x == null ? '' : x).toLowerCase().localeCompare(String(y == null ? '' : y).toLowerCase());
      return d * dir || a.at - b.at;
    };
  }

  function order(entries, state) {
    var s = state || {};
    var text = String(s.words || '').trim();
    var list = (entries || []).map(function (e) { return { e: e, f: filtered(e, s) }; }).filter(function (x) { return x.f >= 0; });
    if (text) {
      list.forEach(function (x) {
        var given = typeof s.score === 'function' ? s.score(x.e.el ? x.e.el.row : x.e.row, s.values || {}) : null;
        var m = given !== null && given !== undefined ? Number(given) || 0
          : (typeof P().probabilityStringObjectMatch === 'function' ? Number(P().probabilityStringObjectMatch(text, against(x.e, s))) || 0 : 0);
        x.rank = Math.max(0, Math.min(1, m)) * x.f;
      });
      list.sort(function (a, b) { return b.rank - a.rank || a.e.at - b.e.at; });
    } else {
      var col = s.sort && (s.columns || []).filter(function (c) { return c.field === s.sort.field && c.sort; })[0];
      var own = typeof s.order === 'function' ? function (a, b) { return s.order(a.el ? a.el.row : a.row, b.el ? b.el.row : b.row) || a.at - b.at; } : null;
      var cmp = col ? compareBy(col, s.sort.direction) : own || function (a, b) { return a.at - b.at; };
      list.sort(function (a, b) { return cmp(a.e, b.e); });
      list.forEach(function (x) { x.rank = x.f; });
    }
    return list.map(function (x) { return { key: x.e.key, row: x.e.el ? x.e.el.row : x.e.row, rank: x.rank, entry: x.e }; });
  }

  var made = 0;
  var ROWS_MAX = 128;

  function create(container, options) {
    var o = options || {};
    var pre = 'probsearch-' + (++made) + '-';
    var columns = Array.isArray(o.columns) ? o.columns : [];
    var filters = Array.isArray(o.filters) ? o.filters : [];
    var selectors = (Array.isArray(o.selectors) ? o.selectors : []).filter(function (s) { return s && s.element; });
    filters = filters.concat(selectors.map(function (s) {
      return { name: s.name, when: function () { return false; }, test: function (row) { return typeof s.test === 'function' ? s.test(row) : 1; } };
    }));
    var values = Object.create(null);
    filters.forEach(function (f) {
      var startOff = function () { var o2 = {}; (Array.isArray(f.off) ? f.off : []).forEach(function (v) { o2[String(v)] = true; }); return o2; };
      values[f.name] = f.toggle ? false : f.multi ? startOff() : (Array.isArray(f.choices) && f.choices.length ? f.choices[0].value : '');
    });
    var bucket = null;
    function seat(entry) {
      if (!bucket) { var make = P().createProbabilityBucket; if (typeof make !== 'function') return; bucket = make(Infinity); }
      bucket.seatFor(0, entry);
    }
    var byKey = Object.create(null);
    var seated = 0;
    var sortBy = null;
    var live = true;
    var busy = false;
    var again = false;
    var off = null;
    var currentKey = null;
    var shown = [];
    var snap = false;
    var dropdown = o.face === 'dropdown';
    var tilePart = typeof o.tile === 'function';
    var tiles = o.face === 'tiles' && tilePart;
    var toggling = tilePart && !dropdown;
    function toggleGlyph() { return tiles ? '☰' : '▦'; }
    var open = !dropdown;
    var self = { value: '', row: null };

    function el(name) {
      return typeof container.querySelector === 'function' ? container.querySelector('#' + pre + name) : null;
    }
    function words() { var t = el('text'); return t ? String(t.value || '').trim() : ''; }
    function cachedRows() { return Object.keys(byKey).map(function (k) { return byKey[k].row; }); }
    function choicesOf(f) {
      if (f.toggle) return [{ value: 'toggle', word: f.word || f.name, icon: f.icon }];
      return (typeof f.choices === 'function' ? f.choices(cachedRows()) : f.choices) || [];
    }
    var ROW = 'display:flex;flex-wrap:wrap;align-items:center;';
    function iconHtml(glyph) {
      var I = window.spirit.requireScript('spirit/element/icon/script.js');
      if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
      if (!I || typeof I.create !== 'function' || typeof document === 'undefined') return '<span>' + esc(glyph) + '</span>';
      var hold = document.createElement('span');
      I.create(hold, { glyph: glyph });
      return hold.innerHTML;
    }
    var filtersDrawn = null;
    function filterHtml() {
      var row = filters.filter(function (f) { return typeof f.when !== 'function' || !!f.when(cachedRows()); }).map(function (f) {
        return '<span data-filter="' + esc(f.name) + '">' + choicesOf(f).map(function (c) {
          var on = f.toggle ? values[f.name] === true : f.multi ? !values[f.name][c.value] : values[f.name] === c.value;
          return '<button type="button" data-filter="' + esc(f.name) + '" data-value="' + esc(c.value) + '" class="ps-filter" style="' +
            (on ? 'font-weight:bold;outline:1px solid currentColor' : 'opacity:0.6') + '">' + esc((c.icon ? c.icon + ' ' : '') + (c.word || '')) + '</button>';
        }).join('') + '</span>';
      }).join('');
      return row ? '<div class="ps-row ps-below" style="' + ROW + '">' + iconHtml('🗜') + row + '</div>' : '';
    }
    var paneHtml =
      '<div style="display:flex;flex-direction:column;height:100%;min-height:0;flex:1 1 auto;overflow:hidden">' +
      '<div class="shell-bubble ps-above">' +
      (selectors.length ? '<div id="' + pre + 'selectors" class="ps-row ps-below" style="' + ROW + '">' + iconHtml('🪣') +
        selectors.map(function (s, i) { return '<span id="' + pre + 'selector' + i + '"></span>'; }).join('') + '</div>' : '') +
      '<div id="' + pre + 'filters">' + filterHtml() + '</div>' +
      '<div class="ps-row" style="' + ROW + 'flex-wrap:nowrap">' +
        iconHtml('🔎') +
        '<span style="position:relative;display:inline-block;flex:1">' +
          '<input id="' + pre + 'text" type="text" autocomplete="off" class="ps-text" style="width:100%;box-sizing:border-box">' +
          '<button id="' + pre + 'clear" type="button" title="Clear" style="position:absolute;right:0.3em;top:50%;transform:translateY(-50%);border:none;background:none;cursor:pointer">✕</button>' +
        '</span>' +
        '<button id="' + pre + 'search" type="button">Search</button>' +
        (toggling ? '<button id="' + pre + 'toggle" class="list-toggle" type="button" title="List or tiles">' + toggleGlyph() + '</button>' : '') +
      '</div>' +
      '</div>' +
      '<div id="' + pre + 'list" tabindex="0" class="ps-above" style="overflow:auto;' + (dropdown ? 'max-height:20em' : 'flex:1;min-height:0') + '"></div>' +
      '</div>';
    container.innerHTML = dropdown
      ? '<span style="position:relative;display:inline-block">' +
          '<button id="' + pre + 'field" type="button" style="text-align:left"></button>' +
          '<div id="' + pre + 'popup" popover="manual" class="stat-tile wide ps-popup" style="position:fixed;inset:auto;color:inherit;overflow:auto;box-sizing:border-box;min-width:min(24em,calc(100vw - 16px));width:max-content;max-width:calc(100vw - 16px);z-index:10;' +
            'background:linear-gradient(rgba(255,255,255,0.06),rgba(255,255,255,0.06)),#1a1a2e;box-shadow:0 6px 24px rgba(0,0,0,0.5)" hidden>' + paneHtml + '</div>' +
        '</span>'
      : paneHtml;
    if (dropdown) { var p0 = el('popup'); if (p0) p0.hidden = true; }
    var own = container.firstElementChild || container;
    function holdWords() {
      var FI = window.spirit.requireScript('spirit/element/fieldInput/script.js');
      if (FI instanceof Error || typeof (FI && FI.then) === 'function') FI = null;
      if (FI && live && el('text')) { FI.attach(el('text'), 'spirit/type/string/description/script.js'); return true; }
      return false;
    }
    if (!holdWords()) Promise.resolve(fieldInputIn).then(holdWords, function () {});
    function onSelector() { draw(); }
    selectors.forEach(function (s, i) {
      var slot = el('selector' + i);
      if (slot) slot.appendChild(s.element);
      if (typeof s.element.addEventListener === 'function') s.element.addEventListener('change', onSelector);
    });

    function cellHtml(value) {
      var s = String(value == null ? '' : value);
      var bare = s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\s]/gu, '');
      return s.trim() && !bare && /\p{Extended_Pictographic}/u.test(s) ? iconHtml(s.trim()) : mark(s);
    }
    function mark(text) {
      var s = String(text == null ? '' : text);
      var ranges = matchRanges(s, words());
      var out = '';
      var at = 0;
      ranges.forEach(function (r) { out += esc(s.slice(at, r[0])) + '<mark>' + esc(s.slice(r[0], r[1])) + '</mark>'; at = r[1]; });
      return out + esc(s.slice(at));
    }
    var pageKeys = Object.create(null);
    function pageRows() {
      if (viewOf(o.data)) {
        var held = o.data.whole() || {};
        return Object.keys(held).map(function (id) { return { id: id, row: Object.assign({ key: id }, held[id]) }; });
      }
      return null;
    }
    function takePage() {
      var page = pageRows();
      if (!page) return;
      var now = Object.create(null);
      page.forEach(function (e, i) {
        var r = e.row;
        if (!r || e.id == null) return;
        var key = String(e.id);
        now[key] = true;
        if (byKey[key]) { byKey[key].row = r; byKey[key].gone = false; byKey[key].at = i; if (byKey[key].el) byKey[key].el.apply(r); return; }
        byKey[key] = { key: key, row: r, at: i };
        seat(byKey[key]);
      });
      Object.keys(pageKeys).forEach(function (k) { if (!now[k] && byKey[k]) byKey[k].gone = true; });
      pageKeys = now;
    }
    function elementOf(entry) {
      if (typeof o.element !== 'function') return null;
      if (!entry.el) { try { entry.el = o.element(entry.row, entry.key) || null; } catch (e) { entry.el = null; } }
      return entry.el;
    }
    function headHtml(searching) {
      if (!columns.length) return '';
      return '<thead><tr>' + (searching ? '<th></th>' : '') + columns.map(function (c) {
        var on = !searching && sortBy && sortBy.field === c.field;
        var arrow = on ? (sortBy.direction === 'desc' ? ' ▼' : ' ▲') : '';
        var trigger = c.sort && !searching ? ' data-sort="' + esc(c.field) + '" style="cursor:pointer' + (c.width ? ';width:' + esc(c.width) : '') + '"'
          : (c.width ? ' style="width:' + esc(c.width) + '"' : '');
        return '<th' + trigger + (c.align ? ' align="' + esc(c.align) + '"' : '') + '>' + (c.icon ? iconHtml(c.icon) : esc(c.label != null ? c.label : c.field)) + arrow + '</th>';
      }).join('') + '</tr></thead>';
    }
    var drawnCount = 0;
    function markIdle() {
      var l = el('list');
      if (!l || typeof l.setAttribute !== 'function' || typeof l.getAttribute !== 'function') return;
      var d = String(drawnCount), i = !busy && !again && !lent.length && !drawOwed ? 'yes' : 'no';
      if (l.getAttribute('data-drawn') !== d) l.setAttribute('data-drawn', d);
      if (l.getAttribute('data-idle') !== i) l.setAttribute('data-idle', i);
    }
    function draw() {
      drawnCount += 1;
      if (!live || !open) { markIdle(); return; }
      takePage();
      var fs0 = el('filters');
      if (filters.length && fs0) { var fh = filterHtml(); if (fh !== filtersDrawn) { fs0.innerHTML = fh; filtersDrawn = fh; } }
      var entries = Object.keys(byKey).map(function (k) { var e = byKey[k]; elementOf(e); return e; });
      if (typeof o.visible === 'function') entries = entries.filter(function (e) { return o.visible(e.row); });
      var searching = !!words();
      var rows = order(entries, { words: words(), values: values, filters: filters, sort: sortBy, columns: columns, score: o.score, order: o.order });
      rows = rows.slice(0, Number(o.most) > 0 ? Math.min(ROWS_MAX, Number(o.most)) : ROWS_MAX);
      shown = rows;
      var top = 0;
      if (searching) rows.forEach(function (w) { if (w.rank > top) top = w.rank; });
      if (snap && rows.length) currentKey = rows[0].key;
      function bar(w) {
        var pct = top > 0 ? Math.round((w.rank / top) * 1000) / 10 : 0;
        return { title: (top > 0 ? w.rank / top : 0).toFixed(2),
          html: '<div style="width:3em"><div class="ps-rank-right" style="width:' + pct + '%;height:0;border-top:0.8em solid var(--spirit-match, rgba(130,180,240,0.55))"></div></div>' };
      }
      function tileBar(w) {
        var pct = top > 0 ? Math.round((w.rank / top) * 1000) / 10 : 0;
        return '<div class="list-rank" style="width:3em;height:0.8em;flex:none"' + (searching ? ' title="' + esc((top > 0 ? w.rank / top : 0).toFixed(2)) + '"' : '') + '>' +
          '<div class="ps-rank-centre" style="width:' + pct + '%;height:0;border-top:0.8em solid var(--spirit-match, rgba(130,180,240,0.55))"></div></div>';
      }
      function tileTip(row) {
        return (typeof P().measureObject === 'function' ? P().measureObject(row || {}) : []).filter(function (r) {
          return (!r.isKey || r.flag) && r.path !== 'icon';
        }).map(function (r) { return r.path + ': ' + (r.isKey ? 'true' : r.objectString); }).join('\n');
      }
      var list = el('list');
      if (!list) return;
      if (snap) list.scrollTop = 0;
      keep(list, rows, {
        searching: searching,
        bar: bar, tileBar: tileBar, tileTip: tileTip,
      });
      markIdle();
    }

    var held = null;
    function make(tag, css) { var x = document.createElement(tag); if (css) x.style.cssText = css; return x; }
    function frame(list) {
      var face = tiles ? 'tiles' : 'pane';
      if (held && held.face === face && held.root.parentNode === list) return held;
      Object.keys(byKey).forEach(function (k) { byKey[k].node = null; byKey[k].painted = null; });
      list.innerHTML = '';
      var h = { face: face, note: make('div') };
      h.note.className = 'job-manifest-note';
      if (dropdown && o.all && !tiles) {
        h.none = make('button');
        h.none.className = 'ps-none';
        h.none.id = pre + 'none';
        h.none.type = 'button';
        h.none.textContent = 'None';
        list.appendChild(h.none);
      }
      if (tiles) {
        h.root = make('div', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));align-content:start');
        h.root.className = 'ps-tiles';
        h.body = h.root;
      } else {
        h.root = make('table');
        h.root.className = 'jobs-table';
        if (dropdown) h.root.style.width = 'auto';
        h.head = make('thead');
        h.body = make('tbody');
        h.root.appendChild(h.head);
        h.root.appendChild(h.body);
      }
      list.appendChild(h.root);
      list.appendChild(h.note);
      held = h;
      return h;
    }
    function rowNode(w) {
      var entry = w.entry;
      if (entry.node) return entry.node;
      var n;
      if (tiles) {
        n = o.tile(w.row || {}, w.key);
        if (!n || typeof n.setAttribute !== 'function') n = make('div');
      } else {
        n = make('tr', 'cursor:pointer');
        columns.forEach(function (c) {
          var td = make('td');
          td.setAttribute('data-field', c.field);
          if (c.align) td.setAttribute('align', c.align);
          n.appendChild(td);
        });
        if (entry.el) {
          var hosts = {};
          Array.prototype.forEach.call(n.querySelectorAll('td[data-field]'), function (td) { hosts[td.getAttribute('data-field')] = td; });
          entry.el.mount(hosts);
        }
      }
      n.setAttribute('data-key', w.key);
      entry.node = n;
      entry.painted = null;
      return n;
    }
    function paintRow(w, how, typed) {
      var entry = w.entry;
      var n = entry.node;
      var rowNow = entry.el ? entry.el.row : entry.row;
      if (tiles) {
        var tileWas = entry.painted;
        var json = JSON.stringify(rowNow || null);
        if (tileWas && tileWas.json !== json) {
          var fresh = o.tile(w.row || {}, w.key);
          if (fresh && typeof fresh.setAttribute === 'function') {
            fresh.setAttribute('data-key', w.key);
            if (n.parentNode) n.parentNode.replaceChild(fresh, n);
            entry.node = n = fresh;
            tileWas = null;
          }
        }
        var slot = typeof n.querySelector === 'function' ? n.querySelector('.tile-bar') : null;
        if (slot && (!tileWas || tileWas.words !== typed || tileWas.rank !== w.rank)) slot.innerHTML = how.tileBar(w);
        if (!n.title || (tileWas && n.title === tileWas.tip)) { var tip = how.tileTip(w.row); n.title = tip; entry.painted = { row: rowNow, json: json, words: typed, rank: w.rank, tip: tip }; return; }
        entry.painted = { row: rowNow, json: json, words: typed, rank: w.rank };
        return;
      }
      var first = n.firstElementChild;
      var hasBar = !!(first && first.classList && first.classList.contains('list-rank'));
      if (how.searching) {
        var cell = hasBar ? first : make('td', 'width:3em;min-width:3em');
        if (!hasBar) { cell.className = 'list-rank'; n.insertBefore(cell, first); }
        var b = how.bar(w);
        cell.title = b.title;
        cell.innerHTML = b.html;
      } else if (hasBar) n.removeChild(first);
      if (entry.el) return;
      var was = entry.painted;
      if (was && was.row === rowNow && was.words === typed) return;
      var tds = n.querySelectorAll('td[data-field]');
      columns.forEach(function (c, i) { if (tds[i]) tds[i].innerHTML = cellHtml(typeof c.show === 'function' ? c.show(rowNow) : valueOf(entry, c.from || c.field)); });
      entry.painted = { row: rowNow, words: typed };
    }
    function showNode(n, on) {
      if (n.shownDisplay === undefined) n.shownDisplay = n.style.display === 'none' ? '' : n.style.display;
      n.hidden = !on;
      n.style.display = on ? n.shownDisplay : 'none';
    }
    function letGo(entry) {
      var n = entry.node;
      entry.node = null;
      entry.painted = null;
      if (n && n.parentNode) n.parentNode.removeChild(n);
      if (n && !tiles && entry.el) entry.el.mount(null);
    }
    function keep(list, rows, how) {
      var h = frame(list);
      if (h.head) h.head.innerHTML = headHtml(how.searching).replace(/^<thead>|<\/thead>$/g, '');
      var typed = words();
      var showing = Object.create(null);
      var at = h.body.firstChild;
      rows.forEach(function (w) {
        var n = rowNode(w);
        showing[w.key] = true;
        showNode(n, true);
        paintRow(w, how, typed);
        var cur = w.key === currentKey;
        if (n.classList) n.classList.toggle('current', cur);
        n.style.background = cur ? 'rgba(255,255,255,0.12)' : '';
        if (n !== at) h.body.insertBefore(n, at); else at = at.nextSibling;
      });
      var child = at;
      while (child) {
        var next = child.nextSibling;
        var k = child.getAttribute ? child.getAttribute('data-key') : null;
        if (k == null || !byKey[k] || byKey[k].node !== child) h.body.removeChild(child);
        else if (!showing[k]) showNode(child, false);
        child = next;
      }
      var room = ROWS_MAX - rows.length;
      Object.keys(byKey).forEach(function (k2) {
        var e2 = byKey[k2];
        if (!e2.node || showing[k2]) return;
        if (e2.gone || room <= 0) { letGo(e2); return; }
        room -= 1;
        if (!e2.node.parentNode) { showNode(e2.node, false); h.body.appendChild(e2.node); }
      });
      showNode(h.root, !!rows.length);
      showNode(h.note, !rows.length);
      if (!rows.length) h.note.textContent = o.empty || 'Nothing matches.';
    }
    function take(answer) {
      if (viewOf(o.data)) { o.data.seat(answer && answer.items); return; }
      (answer && Array.isArray(answer.items) ? answer.items : []).forEach(function (it) {
        var row = null;
        try { row = JSON.parse(it.label); } catch (e) { row = null; }
        if (!row || it.key == null) return;
        var key = String(it.key);
        if (byKey[key]) { byKey[key].row = row; if (byKey[key].el) byKey[key].el.apply(row); return; }
        byKey[key] = { key: key, row: row, at: seated++ };
        seat(byKey[key]);
      });
    }

    var lent = [];
    var asks = typeof o.search === 'function' || (!!o.branch && !!o.verb);
    function send(verb, args) {
      var asked = typeof o.search === 'function' ? Promise.resolve(o.search(args, verb)) : viaSpirit(o.branch, verb, args);
      return asked.then(function (r) {
        var body = r && r.body;
        if (!r || r.status !== 200 || !body || body.ok === false) throw new Error((body && (body.error || body.code)) || 'no answer');
        return body;
      });
    }
    function pump() {
      if (busy || !live || !asks) return;
      var finish = function () { busy = false; pump(); markIdle(); };
      if (again) {
        again = false;
        busy = true;
        markIdle();
        send(o.verb, typeof o.args === 'function' ? o.args(words(), Object.assign({}, values)) : { text: words() })
          .then(take, function () {  })
          .then(function () { draw(); finish(); });
        return;
      }
      var job = lent.shift();
      if (!job) return;
      busy = true;
      markIdle();
      send(job.verb, job.args).then(job.resolve, job.reject).then(finish);
    }
    var asked = false;
    function ask() { asked = true; again = true; pump(); }
    function lend(verb, args) {
      return new Promise(function (resolve, reject) { lent.push({ verb: verb, args: args || {}, resolve: resolve, reject: reject }); pump(); });
    }
    function typed() { snap = true; setOpen(true); draw(); ask(); }

    function nameOf(row) { return typeof o.name === 'function' ? String(o.name(row)) : String((row && (row.name || row.key)) || ''); }
    function paintField(showing) {
      var f = el('field');
      if (!f) return;
      var row = showing || self.row;
      f.innerHTML = esc(row ? nameOf(row) : (o.all || o.placeholder || 'choose…')) + ' ▾';
    }
    function setOpen(want) {
      if (!dropdown || open === want) return;
      open = want;
      var pop = el('popup');
      if (pop) pop.hidden = !open;
      if (pop && typeof pop.showPopover === 'function') {
        try { if (open) pop.showPopover(); else pop.hidePopover(); } catch (e) {  }
      }
      floating(open);
      if (open) { draw(); place(); var box = el('text'); if (box && typeof box.focus === 'function') box.focus({ preventScroll: true }); }
      else paintField();
    }
    var EDGE = 8;
    function place() {
      var pop = el('popup');
      var f = el('field');
      if (!open || !pop || !f || typeof f.getBoundingClientRect !== 'function' || typeof window.innerHeight !== 'number') return;
      var r = f.getBoundingClientRect();
      pop.style.maxHeight = '';
      var h = pop.offsetHeight;
      var w = pop.offsetWidth;
      var below = window.innerHeight - r.bottom - EDGE;
      var above = r.top - EDGE;
      var top;
      if (h <= below || below >= above) { top = r.bottom; if (h > below) pop.style.maxHeight = Math.max(0, below) + 'px'; }
      else { if (h > above) pop.style.maxHeight = Math.max(0, above) + 'px'; top = r.top - Math.min(h, above); }
      pop.style.top = Math.round(top) + 'px';
      pop.style.left = Math.round(Math.max(EDGE, Math.min(r.left, window.innerWidth - w - EDGE))) + 'px';
    }
    var placing = false;
    function floating(on) {
      if (typeof window.addEventListener !== 'function' || placing === on) return;
      placing = on;
      if (on) { window.addEventListener('scroll', onScroll, true); window.addEventListener('resize', place); }
      else { window.removeEventListener('scroll', onScroll, true); window.removeEventListener('resize', place); }
    }
    var sized = dropdown && typeof ResizeObserver === 'function' && el('popup') ? new ResizeObserver(function () { if (open) place(); }) : null;
    if (sized) sized.observe(el('popup'));
    function onScroll(e) { var pop = el('popup'); if (pop && e && e.target && typeof pop.contains === 'function' && pop.contains(e.target)) return; place(); }
    function choose(row, key) {
      self.value = key == null ? '' : String(key);
      self.row = row || null;
      if (dropdown) { setOpen(false); paintField(); }
      if (typeof o.pick === 'function') o.pick(row || null, self.value);
    }

    function rowOf(target) {
      var tr = target && typeof target.closest === 'function' ? target.closest('[data-key]') : null;
      var key = tr && typeof tr.getAttribute === 'function' ? tr.getAttribute('data-key') : null;
      return key != null && byKey[key] ? byKey[key] : null;
    }
    function pressRow(w) {
      if (!w) return;
      snap = false;
      currentKey = w.key;
      var l = el('list');
      if (l && typeof l.focus === 'function') l.focus();
      if (typeof o.fold === 'function' && o.fold(w.row, w.key) === true) { draw(); return; }
      draw();
      if (!dropdown && typeof o.details === 'function') { o.details(w.row, w.key, w.el || null); return; }
      choose(w.el ? w.el.row : w.row, w.key);
    }
    function rowsPerPage() {
      var l = el('list');
      var row = l && typeof l.querySelector === 'function' ? l.querySelector('tr') : null;
      var h = row && row.offsetHeight ? row.offsetHeight : 0;
      return l && l.clientHeight && h ? Math.max(1, Math.floor(l.clientHeight / h) - 1) : 10;
    }
    function move(to) {
      if (!shown.length) return;
      snap = false;
      if (to === 'pagedown') to = rowsPerPage();
      else if (to === 'pageup') to = -rowsPerPage();
      var at = shown.map(function (w) { return w.key; }).indexOf(currentKey);
      var next = to === 'top' ? 0 : to === 'bottom' ? shown.length - 1
        : Math.max(0, Math.min(shown.length - 1, (at === -1 ? (to > 0 ? -1 : shown.length) : at) + to));
      currentKey = shown[next].key;
      setOpen(true);
      draw();
      var l = el('list');
      var cur = l && typeof l.querySelector === 'function' ? l.querySelector('[data-key].current') : null;
      if (cur && typeof cur.scrollIntoView === 'function') cur.scrollIntoView({ block: 'nearest' });
      if (tiles && l && typeof l.focus === 'function') l.focus();
      if (dropdown) { if (l && typeof l.focus === 'function') l.focus(); if (byKey[currentKey]) paintField(byKey[currentKey].row); }
    }
    function sort(field, direction) {
      if (!field) { sortBy = null; draw(); return; }
      sortBy = { field: field, direction: direction === 'desc' ? 'desc' : 'asc' };
      draw();
    }
    own.addEventListener('input', function (e) { var t = e && e.target; if (t && t.id === pre + 'text') typed(); });
    function onKeys(e) {
      var stop = function () { if (typeof e.preventDefault === 'function') e.preventDefault(); };
      if (tiles && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target && e.target.id === pre + 'text' && words())) {
        stop(); move(e.key === 'ArrowRight' ? 1 : -1); return true;
      }
      if (e.key === 'ArrowDown') { stop(); move(1); return true; }
      if (e.key === 'ArrowUp') { stop(); move(-1); return true; }
      if (e.key === 'PageDown') { stop(); move('pagedown'); return true; }
      if (e.key === 'PageUp') { stop(); move('pageup'); return true; }
      if (e.key === 'Home' || e.key === 'End') { stop(); move(e.key === 'Home' ? 'top' : 'bottom'); return true; }
      return false;
    }
    function onScreen() {
      var l = el('list');
      return !!(l && typeof l.getClientRects === 'function' && l.getClientRects().length);
    }
    function typesElsewhere(t) {
      if (!t || (typeof container.contains === 'function' && container.contains(t))) return false;
      var tag = String(t.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable === true;
    }
    var keysDoc = container.ownerDocument && typeof container.ownerDocument.addEventListener === 'function' ? container.ownerDocument : null;
    function docKeys(e) {
      if (e.defaultPrevented || (typeof container.contains === 'function' && container.contains(e.target))) return;
      if (typesElsewhere(e.target) || !onScreen()) return;
      onKeys(e);
    }
    if (keysDoc) keysDoc.addEventListener('keydown', docKeys);
    function inSelectors(t) { var row = selectors.length ? el('selectors') : null; return !!(row && t && typeof row.contains === 'function' && row.contains(t)); }
    own.addEventListener('keydown', function (e) {
      var stop = function () { if (typeof e.preventDefault === 'function') e.preventDefault(); };
      if (inSelectors(e && e.target)) return;
      if (onKeys(e)) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key === 'Enter' && !e.repeat) {
        if (e.target && e.target.id === pre + 'text') { stop(); ask(); return; }
        if (currentKey != null && byKey[currentKey]) { stop(); if (tiles) { var tn = byKey[currentKey].node; if (tn && typeof tn.click === 'function') tn.click(); return; } pressRow(byKey[currentKey]); return; }
      }
    });
    own.addEventListener('click', function (e) {
      var t = e && e.target;
      if (!t || inSelectors(t)) return;
      if (t.id === pre + 'field') { setOpen(!open); return; }
      if (t.id === pre + 'none') { currentKey = null; choose(null, ''); return; }
      if (t.id === pre + 'clear') { var box = el('text'); if (box) box.value = ''; typed(); return; }
      if (t.id === pre + 'search') { ask(); return; }
      if (t.id === pre + 'toggle') {
        tiles = !tiles;
        t.textContent = toggleGlyph();
        if (typeof o.onFace === 'function') o.onFace(tiles ? 'tiles' : 'pane');
        draw();
        return;
      }
      var th = typeof t.closest === 'function' ? t.closest('th[data-sort]') : null;
      if (th) {
        var field = th.getAttribute('data-sort');
        sort(field, sortBy && sortBy.field === field && sortBy.direction === 'asc' ? 'desc' : 'asc');
        return;
      }
      var name = typeof t.getAttribute === 'function' ? t.getAttribute('data-filter') : null;
      var value = typeof t.getAttribute === 'function' ? t.getAttribute('data-value') : null;
      if (name != null && value != null) {
        var toggle = filters.filter(function (f) { return f.name === name && f.toggle; })[0];
        var multi = filters.filter(function (f) { return f.name === name && f.multi; })[0];
        if (toggle) values[name] = !values[name];
        else if (multi) {
          var stillOn = choicesOf(multi).filter(function (c) { return !values[name][c.value]; }).length;
          if (values[name][value]) delete values[name][value];
          else if (!(multi.keepOne && stillOn <= 1)) values[name][value] = true;
        }
        else values[name] = value;
        typed();
        return;
      }
      if (typeof t.closest === 'function' && t.closest('[data-action]')) return;
      if (tiles) return;
      pressRow(rowOf(t));
    });
    function outside(e) {
      if (!open || !e || !e.target || e.target.isConnected === false) return;
      if (typeof container.contains === 'function' && !container.contains(e.target)) setOpen(false);
    }
    if (dropdown && typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', outside);
    function received(said) {
      if (!live || !said || !Array.isArray(said.items)) return;
      var here = Object.create(null);
      said.items.forEach(function (it) {
        if (!it || it.key == null) return;
        var row = null;
        try { row = JSON.parse(it.label); } catch (e) { row = null; }
        if (!row || typeof row !== 'object') row = it;
        var key = String(it.key);
        here[key] = true;
        if (byKey[key]) { byKey[key].row = row; if (byKey[key].el) byKey[key].el.apply(row); return; }
        byKey[key] = { key: key, row: row, at: seated++ };
        seat(byKey[key]);
      });
      Object.keys(byKey).forEach(function (key) { if (!here[key]) delete byKey[key]; });
      draw();
    }
    if (o.branch && o.verb && !viewOf(o.data) && window.spirit && typeof window.spirit.requireScript === 'function') {
      Promise.resolve(window.spirit.requireScript(o.branch)).then(function (f) {
        var reads = f && f.client;
        if (live && reads && typeof reads.watchList === 'function') off = reads.watchList(o.verb, received);
      }, function () {  });
    }
    var drawLater = null;
    var drawOwed = false;
    var unwatch = viewOf(o.data) ? o.data.watch(function () { if (drawLater) { drawOwed = true; markIdle(); return; } draw(); drawLater = setTimeout(function again() { drawLater = null; if (!drawOwed || !live) return; drawOwed = false; draw(); drawLater = setTimeout(again, DRAW_GAP_MS); }, 0); }) : null;
    var unreconnect = null;
    if (viewOf(o.data) && typeof o.data.whenReconnected === 'function') unreconnect = o.data.whenReconnected(function () { if (live) ask(); });
    else if (window.spirit && window.spirit.eventStream && typeof window.spirit.eventStream.subscribe === 'function') {
      var wasUp = null;
      unreconnect = window.spirit.eventStream.subscribe({ onConnection: function (up) { if (up && wasUp === false && live) ask(); wasUp = !!up; } });
    }

    self.refresh = function () { draw(); ask(); };
    self.redraw = function () { draw(); };
    self.words = function () { return words(); };
    self.ask = function (verb, args) { return lend(verb, args); };
    self.sort = sort;
    self.press = function (key) { if (key != null && byKey[key]) pressRow(byKey[key]); };
    self.destroy = function () {
      live = false;
      if (drawLater) { clearTimeout(drawLater); drawLater = null; }
      selectors.forEach(function (s) { if (typeof s.element.removeEventListener === 'function') s.element.removeEventListener('change', onSelector); });
      if (typeof off === 'function') off();
      if (typeof unwatch === 'function') unwatch();
      if (typeof unreconnect === 'function') unreconnect();
      if (dropdown && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('click', outside);
      if (keysDoc && typeof keysDoc.removeEventListener === 'function') keysDoc.removeEventListener('keydown', docKeys);
      floating(false);
      if (sized) sized.disconnect();
      off = null;
      Object.keys(byKey).forEach(function (k) { if (byKey[k].el) byKey[k].el.destroy(); });
      container.innerHTML = '';
    };
    paintField();
    if (o.data) draw();
    if (!dropdown && asks) setTimeout(function () { if (live && !asked) ask(); }, 0);
    return self;
  }

  function matchRanges(text, words) {
    var s = String(text == null ? '' : text);
    var ws = String(words || '').split(/\s+/).filter(Boolean).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    if (!ws.length) return [];
    var re = new RegExp(ws.join('|'), 'ig');
    var out = [];
    var hit;
    while ((hit = re.exec(s)) !== null) {
      if (!hit[0]) { re.lastIndex += 1; continue; }
      out.push([hit.index, hit.index + hit[0].length]);
    }
    return out;
  }
  module.exports = { create: create, order: order, matchRanges: matchRanges };
}());
