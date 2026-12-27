'use strict';
(function () {
  function rules(N) {
    var ITEMS = N.items;
    var PARTS = N.parts;
    var STATE = N.state;
    function place(row) {
      if (row && row.key && typeof row.key.goal === 'number' && !row.table) return { goal: row.key.goal, item: Number(row.key.item) || 0 };
      if (row && row.table && typeof row.goal === 'number') return { goal: row.goal, item: Number(row.item) || 0 };
      var id = row && (row.table ? row.id : row.item && row.item.id);
      var m = /^goal\/G(\d+)(?:\.(\d+))?$/.exec(String(id || ''));
      return m ? { goal: Number(m[1]), item: m[2] ? Number(m[2]) : 0 } : null;
    }
    function sideKey(row) {
      if (row.removed) return String(row.at || '');
      var r = row.row || {};
      if (row.table === 'box') return '';
      if (row.table === 'chat') return String(r.created || 0) + '|' + String(r.by || '');
      if (row.table === 'checks') return String(r.number || '');
      return null;
    }
    function identity(row) {
      if (!row || typeof row !== 'object') return '';
      if (typeof row.current === 'string' && !row.item && !row.table) return 'current';
      if (row.table) { var k = sideKey(row); return k === null ? '' : 'side ' + row.table + ' ' + String(row.id || '') + ' ' + k; }
      if (row.item && row.item.id) return 'item ' + row.item.id;
      return '';
    }
    function keep(rows, row) {
      var p = place(row);
      var id = identity(row);
      return rows.filter(function (r) { return !id || identity(r) !== id; }).concat([row]);
    }
    function touched(rows, groupOf) {
      var at = new Map();
      rows.forEach(function (r, i) { var g = groupOf(r); if (g !== null) at.set(g, i); });
      return at;
    }
    function oldest(at) {
      var pick = null; var low = Infinity;
      at.forEach(function (i, g) { if (i < low) { low = i; pick = g; } });
      return pick;
    }
    function shed(rows, limit, bytes) {
      var kept = rows.slice();
      while (bytes(kept) > limit) {
        var goals = touched(kept, function (r) { var p = place(r); return p ? p.goal : null; });
        if (goals.size >= 2) {
          var g = oldest(goals);
          kept = kept.filter(function (r) { var p = place(r); return !p || p.goal !== g; });
          continue;
        }
        if (goals.size !== 1) break;
        var items = touched(kept, function (r) { var p = place(r); return p && p.item !== 0 ? p.item : null; });
        if (items.size >= 2) {
          var it = oldest(items);
          kept = kept.filter(function (r) { var p = place(r); return !p || p.item !== it; });
          continue;
        }
        var line = -1;
        kept.forEach(function (r, i) { if (line === -1 && r.table === 'chat' && !r.removed && place(r)) line = i; });
        if (line === -1) break;
        kept.splice(line, 1);
      }
      return kept;
    }
    function bytes(x) { return Buffer.byteLength(JSON.stringify(x), 'utf8'); }
    function answer(verb, args, D, room) {
      var id = String((args && args.id) || '');
      var row = id ? D.get(ITEMS + '/' + id) : null;
      var whole = id ? D.get(PARTS + '/' + id) : null;
      if (verb === 'item.get' && row && typeof row.version === 'number') return { item: JSON.stringify(row), version: row.version, change: Number(D.get(STATE + '/change')) || 0 };
      if (!row || !whole) return null;
      if (verb === 'item.box' && typeof whole.box === 'string') return { box: whole.box, version: Number(whole.version) || 0 };
      if (verb === 'item.checks' && Array.isArray(whole.checks)) {
        var open = function (k) { return k && (k.state === 'open' || k.state === 'failed') ? 1 : 0; };
        var order = whole.checks.map(function (k, n) { return n; }).sort(function (x, y) { return (open(whole.checks[y]) - open(whole.checks[x])) || (y - x); });
        var taken = [];
        for (var c = 0; c < order.length; c++) {
          var tried = taken.concat([order[c]]).sort(function (x, y) { return x - y; });
          if (bytes({ checks: tried.map(function (n) { return whole.checks[n]; }), checksMore: true }) > room) break;
          taken = tried;
        }
        var checks = taken.map(function (n) { return whole.checks[n]; });
        return { checks: checks, checksMore: checks.length < whole.checks.length || whole.checksMore === true };
      }
      if (verb === 'item.chat' && Array.isArray(whole.chat)) {
        var lines = [];
        for (var i = whole.chat.length - 1; i >= 0; i--) {
          if (bytes({ chat: [whole.chat[i]].concat(lines), chatMore: true }) > room) break;
          lines.unshift(whole.chat[i]);
        }
        return { chat: lines, chatMore: lines.length < whole.chat.length || whole.chatMore === true };
      }
      return null;
    }
    return { keep: keep, shed: shed, answer: answer };
  }
  if (typeof module === 'object' && module && module.exports) module.exports = { rules: rules };
}());
