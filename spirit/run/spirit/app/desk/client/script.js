'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ITEMS = 'desk';
  var PARTS = 'deskItem';
  var STATE = 'deskState';
  var DOORS = 'deskDoors';
  var DOOR_RUNS = 'deskDoorRuns';
  var cache = typeof module !== 'undefined' && module && module.exports && typeof require === 'function'
    ? spirit.requireScript('spirit/app/desk/client/cacheRules/script.js').rules({ items: ITEMS, parts: PARTS, state: STATE }) : null;
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.app.desk', function (HOME) {
    var V = HOME;

    function facts(x) {
      if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { x = null; } }
      return x && typeof x === 'object' && x.id ? x : null;
    }
    function keep(id, fields) { if (id) V.merge(PARTS + '/' + id, fields); }
    function sameLine(a, b) { return a && b && a.created === b.created && a.by === b.by && a.text === b.text; }
    function goalOf(f) { return f.goal === '' ? f.id : f.goal; }

    function rowOf(o, f) {
      V.set(ITEMS + '/' + f.id, f);
    }

    function side(o) {
      var id = String(o.id || '');
      var whole = id ? V.get(PARTS + '/' + id) : null;
      if (!whole && id && o.row && !o.removed && o.table === 'box') { keep(id, { box: String(o.row.text || ''), version: Number(o.row.version) || 0 }); return; }
      if (!whole && id && o.row && !o.removed && o.table === 'chat') { keep(id, { chat: [o.row], chatMore: true }); return; }
      if (!whole) return;
      if (o.table === 'box') {
        if (o.row) keep(id, { box: String(o.row.text || ''), version: Number(o.row.version) || 0 });
        return;
      }
      if (o.table === 'chat') {
        if (o.removed || !o.row) return;
        if (!Array.isArray(whole.chat)) { keep(id, { chat: [o.row], chatMore: true }); return; }
        var lines = (whole.chat || []).slice();
        var at = -1;
        lines.forEach(function (l, i) { if (sameLine(l, o.row)) at = i; });
        if (at === -1) lines.push(o.row); else lines[at] = o.row;
        keep(id, { chat: lines });
        return;
      }
      if (o.table === 'checks') {
        var number = o.removed ? String(o.at || '') : String((o.row && o.row.number) || '');
        var checks = (whole.checks || []).filter(function (c) { return c.number !== number; });
        if (!o.removed && o.row && o.row.state !== 'answered' && o.row.state !== 'cleared') {
          var all = (whole.checks || []).slice();
          var was = -1;
          all.forEach(function (c, i) { if (c.number === number) was = i; });
          if (was === -1) all.push(o.row); else all[was] = o.row;
          checks = all;
        }
        keep(id, { checks: checks });
        return;
      }
    }
    function published(o) {
      if (!o || typeof o !== 'object') return;
      if (typeof o.change === 'number' && o.change > (Number(V.get(STATE + '/change')) || 0)) V.set(STATE + '/change', o.change);
      if (typeof o.current === 'string' && !o.item && !o.table) { if (o.current) V.set(STATE + '/current', o.current); return; }
      if (o.plugin === 'stackFrameChecks') {
        var door = o.data && o.data.id ? String(o.data.id) : '';
        if (!door) return;
        V.del(DOOR_RUNS + '/' + door);
        if (o.data.what !== 'run') V.del(DOORS + '/' + door);
        return;
      }
      if (o.table) { side(o); return; }
      var it = facts(o.item);
      if (!it) return;
      if (o.removed) { V.del(ITEMS + '/' + it.id); V.del(PARTS + '/' + it.id); return; }
      rowOf(o, it);
    }

    function took(verb, args, answer) {
      var id = String((args && args.id) || '');
      if (!id || !answer || typeof answer !== 'object') return;
      var row = V.get(ITEMS + '/' + id);
      var current = V.get(STATE + '/current');
      if (!row || !current) return;
      var g = goalOf(row);
      if (g !== current) return;
      if (verb === 'item.box' && typeof answer.box === 'string') keep(id, { box: answer.box, version: Number(answer.version) || 0 });
      else if (verb === 'item.chat' && Array.isArray(answer.chat)) keep(id, { chat: answer.chat, chatMore: answer.chatMore === true });
      else if (verb === 'item.checks' && Array.isArray(answer.checks)) keep(id, { checks: answer.checks, checksMore: answer.checksMore === true });
    }

    var hearers = [];
    D.addTranslator({
      onJob: function (job) {
        if (!(job && job.module === 'spirit.app.desk' && job.app && typeof job.app === 'object')) return;
        V = HOME;
        try { published(job.app); } finally { V = HOME; }
        hearers.slice().forEach(function (h) { try { h(job.app); } catch (e) {  } });
      },
    });
    function rowTable(branch) {
      return {
        watch: function (id, fn) { return HOME.watch(branch + '/' + String(id), function (whole, v) { if (typeof fn === 'function') fn(v); }); },
      };
    }
    var doors = rowTable(DOORS);
    doors.keep = function (door) { if (door && door.id) V.set(DOORS + '/' + String(door.id), door); };
    var doorRuns = rowTable(DOOR_RUNS);
    doorRuns.keep = function (id, run) { if (id && run && typeof run === 'object') V.set(DOOR_RUNS + '/' + String(id), run); };
    var deskReads = {
      seat: function (items) { HOME.seat(ITEMS, items || []); },
      hear: function (fn) {
        if (typeof fn !== 'function') return function () {};
        hearers.push(fn);
        return function () { var i = hearers.indexOf(fn); if (i !== -1) hearers.splice(i, 1); };
      },
      parts: rowTable(PARTS),
      doors: doors,
      doorRuns: doorRuns,
      published: published, took: took,
      get branch() { return HOME.path(ITEMS); },
      item: function (id) { return id ? V.get(ITEMS + '/' + id) || null : null; },
      items: function () { return V.branch(ITEMS); },
      part: function (id) { return id ? V.get(PARTS + '/' + id) || null : null; },
      keepPart: function (id, fields) { keep(String(id || ''), fields); },
      forget: function (id) { if (id) V.del(PARTS + '/' + id); },
      forgetAll: function () { Object.keys(V.branch(PARTS)).forEach(function (id) { V.del(PARTS + '/' + id); }); },
      current: function () { return String(V.get(STATE + '/current') || ''); },
      change: function () { return Number(V.get(STATE + '/change')) || 0; },
      answer: function (verb, args, room) { return cache ? cache.answer(verb, args, HOME, room) : null; },
    };
    return deskReads;
  });
  OUT.cache = cache;
}());
