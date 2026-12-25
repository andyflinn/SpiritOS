'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const SEARCH = 'spirit/element/search';
const SELF = 'spirit/element/search/script.js';
const SCOPE = /^spirit\/element\/search(\/(?!test\/)[^/]+)*(\/script)?\.js$/;
const selectorOf = function (n) { return SEARCH + '/' + n + '/script.js'; };
const nameOf = function (f) { const n = (new RegExp('^' + SEARCH + '/([^/.]+)/').exec(f) || [])[1] || ''; return n === 'test' ? '' : n; };
function namesOf(run) {
  const isFile = function (rel) { try { return fs.statSync(path.join(run, rel)).isFile(); } catch (e) { return false; } };
  return jobRun.output({ command: 'git', args: ['ls-files', '--cached', '--others', '--exclude-standard'], cwd: run })
    .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile)
    .map(function (f) { const m = new RegExp('^' + SEARCH + '/([^/]+)/script\\.js$').exec(f); return m ? m[1] : ''; })
    .filter(function (n) { return n && n !== 'test'; }).sort();
}

const PANE_W = 640;
const PANE_H = 420;
const ROWS = 60;
const SERVERS = { servers: ['spirit.app.testicle', 'spirit.app.grants'] };
const OPTIONS = { suite: { script: 'spirit/script.js' } };
const VIA_LIST = { api: true };
const SHAPES = { branch: { kind: 'folder', branch: true, path: 'spirit/zzbranch' }, suite: { script: 'spirit/script.js', suite: 'spirit/test/zz.js', status: '' },
  testicle: { script: 'spirit/script.js', suite: 'spirit/test/zz.js', test: 'zz', current: true, verified: false, severity: 0.4 } };
const KEEP = { suite: ['script'] };
const FORCE = { testicle: { current: true, verified: false }, suite: { script: OPTIONS.suite.script }, contact: { relay: false, blocked: false, keep: true }, branch: { kind: 'folder', branch: true }, api: { kind: 'folder' } };
const LONG = 'zzLongValue' + 'W'.repeat(300);
const NAMED = { api: 'name' };
const ENDING = { script: { path: '.js' } };


const PAGE = String.raw`(function (name, ROWS, LONG, PANE_W, PANE_H, VIA_LIST, OPTIONS, SHAPES, KEEP, FORCE, NAMED, ENDING) {
  var S = window.spirit;
  var R = { name: name };
  function frame() { return new Promise(function (r) { requestAnimationFrame(function () { r(); }); }); }
  function idle(L) { return !!L && L.getAttribute('data-idle') === 'yes'; }
  function drawnOf(L) { return Number(L && L.getAttribute('data-drawn')) || 0; }
  function outerLists(root) { return Array.prototype.filter.call(root.querySelectorAll('[id$="list"]'), function (x) { return !x.closest('[id$="-selectors"]'); }); }
  function until(probe, cap) {
    var t0 = Date.now();
    return (function look() { var v = probe(); if (v || Date.now() - t0 >= cap) return Promise.resolve(v); return frame().then(look); }());
  }
  function seen(el, stop) {
    var r = el.getBoundingClientRect(); var v = { top: r.top, left: r.left, bottom: r.bottom, right: r.right };
    for (var n = el.parentElement; n; n = n.parentElement) {
      var cs = getComputedStyle(n); var c = n.getBoundingClientRect();
      if (cs.overflowX !== 'visible') { v.left = Math.max(v.left, c.left); v.right = Math.min(v.right, c.right); }
      if (cs.overflowY !== 'visible') { v.top = Math.max(v.top, c.top); v.bottom = Math.min(v.bottom, c.bottom); }
      if (n === stop) break;
    }
    return v;
  }
  function spills(box) {
    var b = box.getBoundingClientRect(); var out = 0;
    Array.prototype.forEach.call(box.querySelectorAll('*'), function (el) {
      if (!el.getClientRects().length) return;
      var v = seen(el, box);
      if (v.right <= v.left || v.bottom <= v.top) return;
      if (v.right > b.right + 1 || v.bottom > b.bottom + 1 || v.left < b.left - 1) out++;
    });
    return out;
  }
  function plant(template, i) {
    function longer(o, keep) { var c = {}; Object.keys(o || {}).forEach(function (k) { var v = o[k]; c[k] = typeof v === 'string' && k !== 'key' && v !== keep && (KEEP[name] || []).indexOf(k) === -1 ? LONG + i : v; }); return c; }
    var row = template ? longer(template, template.key) : { label: LONG + i, name: LONG + i, title: LONG + i, text: LONG + i };
    if (template && typeof template.label === 'string' && /^\s*\{/.test(template.label)) {
      try { row.label = JSON.stringify(longer(JSON.parse(template.label), template.key)); } catch (e) { row.label = LONG + i; }
    }
    delete row.key;
    Object.assign(row, FORCE[name] || {});
    if (NAMED[name]) row[NAMED[name]] = LONG + i;
    Object.keys(ENDING[name] || {}).forEach(function (k) { row[k] = String(row[k]) + ENDING[name][k]; });
    return row;
  }
  var loaded = null;
  function load() {
    if (loaded) return loaded;
    return loaded = Promise.resolve(S.readyPromise).then(function () {
      return Promise.all([S.requireScript('spirit/element/search/script.js'), S.requireScript('spirit/element/panel/script.js'), S.requireScript('spirit/element/search/' + name + '/script.js'), VIA_LIST[name] ? S.requireScript('spirit/element/search/' + name + '/list/script.js') : null, name === 'grant' ? S.requireScript('spirit/element/search/grant/grantsPanel/script.js') : null]);
    }).then(function () {
      var made = R.made = [];
      var f = S.element.search; var real = f.create;
      f.create = function (host, o) {
        var x = o || {}; var at = x.data && typeof x.data === 'object' && typeof x.data.path === 'string' ? x.data.path : '';
        var rec = { data: at, host: host };
        if (x.data && typeof x.data.seat === 'function') { var seat = x.data.seat; x.data.seat = function () { rec.answered = true; return seat.apply(this, arguments); }; }
        if (typeof x.search === 'function') { var own = x.search; x.search = function () { var p = own.apply(this, arguments); Promise.resolve(p).then(function () { rec.answered = true; }, function () { rec.answered = true; }); return p; }; }
        made.push(rec);
        return real.apply(this, arguments);
      };
      if (name === 'grant') OPTIONS.grant = { grants: S.element.search.grant.grantsPanel.nodeGrants };
    });
  }
  function list() {
    return load().then(function () {
      var box = document.createElement('div');
      box.id = 'zz-host';
      box.style.cssText = 'position:fixed;left:0;top:0;width:' + PANE_W + 'px;height:' + PANE_H + 'px;display:flex;flex-direction:column;overflow:hidden';
      document.body.innerHTML = '';
      document.body.appendChild(box);
      var pane = document.createElement('div'); pane.className = 'fill'; pane.id = 'zz-pane'; pane.style.cssText = 'display:flex;flex-direction:column;min-height:0';
      box.appendChild(pane);
      var under = document.createElement('div'); under.className = 'fill'; under.id = 'zz-under'; under.style.cssText = 'display:flex;flex-direction:column;min-height:0';
      pane.appendChild(under);
      var stack = S.element.panel.create(pane, under);
      window.zzStack = stack;
      var sel = S.element.search[name];
      if (!sel || typeof sel.create !== 'function') { R.fail = true; return R; }
      var maker = VIA_LIST[name] && sel.list && typeof sel.list.create === 'function' ? sel.list : sel;
      R.made.length = 0;
      if (name === 'api') OPTIONS.api = { party: 'zzparty', tree: function () { var t = []; for (var j = 0; j < ROWS; j++) t.push('zz-plant-' + j); return Promise.resolve(t); } };
      try { window.zzMade = maker.create(under, Object.assign({ face: 'pane', open: stack.open }, OPTIONS[name] || {})); } catch (e) { R.fail = true; return R; }
      return until(function () { var ls = outerLists(under); return ls.length > 0 && ls.every(idle); }, 10000).then(function () {
        var mine = R.made.filter(function (x) { return x.host && under.contains(x.host); });
        var outer = function (x) { return !(x.host && x.host.closest && x.host.closest('[id$="-selectors"]')); };
        var m = mine.filter(function (x) { return x.data && outer(x); })[0] || mine.filter(function (x) { return x.data; })[0] || null;
        R.data = m ? m.data : '';
        var host = m ? m.host : (mine[0] ? mine[0].host : null);
        var L = host ? Array.prototype.filter.call(host.querySelectorAll('[id$="list"]'), function (x) { return !x.closest('[id$="-selectors"]'); })[0] || null : null;
        if (!L) { R.noList = true; return R; }
        window.zzList = L;
        var before = L.getBoundingClientRect();
        R.listBefore = { h: before.height, w: before.width };
        var keysBefore = L.querySelectorAll('[data-key]').length;
        if (!R.data || !S.client || typeof S.client.setPath !== 'function') { R.noData = true; return R; }
        function heldRow() { return (S.client.rowsOf(R.data) || []).filter(function (r) { return r && typeof r === 'object' && !/^zz-plant-/.test(String(r.key)); })[0] || null; }
        return until(function () { return heldRow() || m.answered; }, 8000).then(function () {
          var template = heldRow() || SHAPES[name] || null;
          R.template = !!template;
          R.planted = [];
          var d0 = drawnOf(L);
          for (var i = 0; i < ROWS; i++) { var k = 'zz-plant-' + i; R.planted.push(k); try { S.client.setPath(R.data + '/' + k, plant(template, i)); } catch (e) { R.plantError = true; } }
          return until(function () { return drawnOf(L) > d0 && idle(L); }, 15000).then(frame);
        }).then(function () {
          var mineDrawn = function () { return L.querySelector('[data-key^="zz-plant-"]'); };
          if (mineDrawn()) return null;
          var box = Array.prototype.filter.call(host.querySelectorAll('input[id$="text"]'), function (x) { return !x.closest('[id$="-selectors"]'); })[0];
          if (!box) return null;
          R.typed = true;
          box.value = 'zzLongValue';
          box.dispatchEvent(new Event('input', { bubbles: true }));
          return until(function () { return mineDrawn() && idle(L); }, 8000).then(frame);
        }).then(function () {
          var after = L.getBoundingClientRect();
          var p = pane.getBoundingClientRect();
          R.listAfter = { h: after.height, w: after.width, bottom: after.bottom, right: after.right };
          R.pane = { bottom: p.bottom, right: p.right };
          R.drawn = Array.prototype.filter.call(L.querySelectorAll('[data-key]'), function (el) { return /^zz-plant-/.test(el.getAttribute('data-key')); }).length;
          R.keysBefore = keysBefore;
          R.textHits = Array.prototype.filter.call(L.querySelectorAll('*'), function (el) { return !el.children.length && String(el.textContent || '').indexOf('zzLongValue') !== -1; }).length;
          R.held = (S.client.rowsOf(R.data) || []).filter(function (x) { return /^zz-plant-/.test(String(x.key)); }).length;
          R.scrolls = { sh: L.scrollHeight, ch: L.clientHeight, y: getComputedStyle(L).overflowY };
          var fixed = Array.prototype.filter.call(host.querySelectorAll('button, input'), function (el) { return !L.contains(el) && el.getClientRects().length; });
          var tops = fixed.map(function (el) { return el.getBoundingClientRect().top; });
          L.scrollTop = L.scrollHeight;
          return frame().then(function () {
            R.fixedCount = fixed.length;
            R.moved = fixed.filter(function (el, i) { return Math.abs(el.getBoundingClientRect().top - tops[i]) > 1; }).length;
            L.scrollTop = 0;
            var row = L.querySelector('[data-key="zz-plant-0"]');
            R.rowSpill = row ? spills(row) : null;
            R.rowWidth = row ? row.getBoundingClientRect().width : 0;
            return R;
          });
        });
      });
    });
  }
  function detail() {
    return Promise.resolve(S.requireScript('spirit/element/search/' + name + '/detail/script.js')).then(function (m) { return !(m instanceof Error); }).then(function (has) {
      var D = has && S.element.search[name] && S.element.search[name].detail;
      if (!D || typeof D.create !== 'function') { R.noDetail = true; return R; }
      if (!R.data || !R.planted) { R.noDetailRow = true; return R; }
      var rowOf = function (k) { var r = S.client.getPath(R.data + '/' + k); return Object.assign({ key: k }, r || {}); };
      var optsOf = function (row) { var o = Object.assign({}, OPTIONS[name] || {}, row); try { if (typeof row.label === 'string' && /^\s*\{/.test(row.label)) Object.assign(o, JSON.parse(row.label)); } catch (e) { o.label = row.label; } o.row = row; o.panel = true; return o; };
      var open = function (k) { return Promise.resolve(window.zzStack.open(k, { label: LONG, fill: function (p) { return D.create(p, optsOf(rowOf(k))); } })); };
      return open('zz-plant-1').then(function (a) {
        return until(function () { var p = a.box.querySelector('.app-container-pane') || a.box.lastElementChild; return !!p && p.childElementCount > 0; }, 10000).then(frame).then(function () {
          var pane = a.box.querySelector('.app-container-pane') || a.box.lastElementChild;
          R.detailDrew = !!pane && pane.childElementCount > 0;
          if (!R.detailDrew) return R;
          R.detailSpill = spills(pane);
          var pr = pane.getBoundingClientRect();
          var tall = Array.prototype.filter.call(pane.querySelectorAll('*'), function (el) { return el.getClientRects().length && el.getBoundingClientRect().bottom > pr.bottom + 1; });
          R.detailTaller = tall.length > 0;
          R.detailNoScroll = tall.filter(function (el) { for (var n = el.parentElement; n; n = n.parentElement) { if (/auto|scroll/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1) return false; if (n === a.box) break; } return true; }).length;
          var bar = a.box.firstElementChild;
          var tallPart = document.createElement('div'); tallPart.style.cssText = 'height:5000px;width:1px;flex:none';
          (pane.lastElementChild || pane).appendChild(tallPart);
          var scroller = Array.prototype.filter.call(a.box.querySelectorAll('*'), function (n) { return /auto|scroll/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1; })[0] || null;
          R.detailScrolls = !!scroller;
          var top = bar.getBoundingClientRect().top;
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          a.box.scrollTop = a.box.scrollHeight;
          return frame().then(function () {
            R.barMoved = Math.abs(bar.getBoundingClientRect().top - top) > 1;
            if (scroller) scroller.scrollTop = 0;
            if (tallPart.parentNode) tallPart.parentNode.removeChild(tallPart);
            var aHtml = pane.innerHTML;
            a.hide();
            return open('zz-plant-2').then(function (b) {
              return until(function () { var p = b.box.querySelector('.app-container-pane') || b.box.lastElementChild; return !!p && p.childElementCount > 0; }, 10000).then(frame).then(function () {
                var bp = b.box.querySelector('.app-container-pane') || b.box.lastElementChild;
                R.secondDrew = !!bp && bp.childElementCount > 0 && Array.prototype.some.call(bp.querySelectorAll('*'), function (el) { return el.getClientRects().length > 0; });
                R.firstTouched = pane.innerHTML !== aHtml;
                return R;
              });
            });
          });
        });
      });
    });
  }
  function shown(box) { return Array.prototype.some.call(box.querySelectorAll('[id$="list"]'), function (x) { return !x.closest('[id$="-selectors"]') && x.getClientRects().length > 0; }); }
  function pane() {
    var paneBox = document.createElement('div');
    paneBox.style.cssText = 'position:fixed;left:0;top:0;width:' + PANE_W + 'px;height:' + PANE_H + 'px;display:flex;flex-direction:column;overflow:hidden';
    document.body.appendChild(paneBox);
    try { S.element.search[name].create(paneBox, Object.assign({}, OPTIONS[name] || {}, { face: 'pane' })); } catch (e) { R.paneError = true; }
    return until(function () { return shown(paneBox); }, 3000).then(function (v) {
      R.selectorPane = !!v;
      if (paneBox.parentNode) paneBox.parentNode.removeChild(paneBox);
      return R;
    });
  }
  function drop() {
    var corner = document.createElement('div');
    corner.style.cssText = 'position:fixed;right:4px;bottom:4px';
    document.body.appendChild(corner);
    try { S.element.search[name].create(corner, Object.assign({}, OPTIONS[name] || {}, { face: 'dropdown' })); } catch (e) { R.dropError = true; return Promise.resolve(R); }
    return until(function () { return corner.querySelector('button[id$="field"]'); }, 3000).then(function (field) {
      if (!field) { R.noDropdown = true; return R; }
      field.click();
      var popOf = function () { var p = corner.querySelector('[id$="popup"]'); return p && !p.hidden && p.getClientRects().length ? p : null; };
      return until(popOf, 3000).then(function (pop) {
        if (!pop) { R.dropNotOpen = true; return R; }
        return frame().then(function () {
          var r = pop.getBoundingClientRect();
          R.drop = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: innerWidth, h: innerHeight };
          return R;
        });
      });
    });
  }
  function staged(fn) { return function () { return Promise.resolve().then(fn).then(function () { var c = Object.assign({}, R); delete c.made; return c; }, function () { R.fail = true; var c = Object.assign({}, R); delete c.made; return c; }); }; }
  window.zzLoad = function () { return load().then(function () { return 'true'; }); };
  window.zzStages = { list: staged(list), detail: staged(detail), pane: staged(pane), drop: staged(drop) };
  return true;
})`;


let test = null;
const CHECKS = [];
const WHY = { why: 'it opens the search on a page of its own' };
const listOf = function (r) { return r.noList ? { skip: true } : r.noData ? { skip: true } : null; };
const plantedOf = function (r) { return listOf(r) || !r.drawn; };

CHECKS.push({ stage: 'list', say: function (body) { test.run('the list\'s box has a stated size, from its pane and not from its rows', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    return Math.abs(r.listAfter.h - r.listBefore.h) > 1 || r.listAfter.bottom > r.pane.bottom + 1;
  } });
CHECKS.push({ stage: 'list', say: function (body) { test.run('the list scrolls: its box keeps its size and its scrollHeight is greater than its clientHeight', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    return Math.abs(r.listAfter.h - r.listBefore.h) > 1 || !(r.scrolls.sh > r.scrolls.ch) || !/auto|scroll/.test(r.scrolls.y);
  } });
CHECKS.push({ stage: 'list', say: function (body) { test.run('when the list is scrolled, its title and buttons stay at the top', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    if (!r.fixedCount) return { skip: true };
    return r.moved > 0;
  } });
CHECKS.push({ stage: 'list', say: function (body) { test.run('a planted long value in a row wraps or clips, and nothing shows past the row\'s edge', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    if (r.rowSpill === null) return true;
    return r.rowSpill > 0;
  } });
const detailOf = function (r) {
  if (r.noDetail) return { skip: true };
  if (r.noDetailRow) return { skip: true };
  if (!r.detailDrew) return { skip: true };
  return null;
};
CHECKS.push({ stage: 'detail', say: function (body) { test.run('the detail keeps a planted long value inside its panel, and scrolls when taller', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    return r.detailSpill > 0 || (!!r.detailTaller && r.detailNoScroll > 0);
  } });
CHECKS.push({ stage: 'detail', say: function (body) { test.run('the detail\'s title bar stays pinned when it scrolls', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    if (!r.detailScrolls) return true;
    return !!r.barMoved;
  } });
CHECKS.push({ stage: 'drop', say: function (body) { test.run('the selector\'s dropdown stays inside the window when opened near the right and bottom edges', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    if (r.dropError) return true;
    if (r.noDropdown) return true;
    if (r.dropNotOpen) return true;
    const d = r.drop;
    return d.left < -1 || d.top < -1 || d.right > d.w + 1 || d.bottom > d.h + 1;
  } });
CHECKS.push({ stage: 'pane', say: function (body) { test.run('the selector, given the pane face, draws its own list in the pane', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    if (r.paneError) return true;
    return !r.selectorPane;
  } });
CHECKS.push({ stage: 'detail', say: function (body) { test.run('with two details open and one closed, the other still draws in its own panel in a page', 0.4, body, test.limit.slow, WHY); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    return !r.secondDrew || !!r.firstTouched;
  } });


const STAGES = ['list', 'detail', 'pane', 'drop'];
const ARGS = function (name) { return [JSON.stringify(name), ROWS, JSON.stringify(LONG), PANE_W, PANE_H, JSON.stringify(VIA_LIST), JSON.stringify(OPTIONS), JSON.stringify(SHAPES), JSON.stringify(KEEP), JSON.stringify(FORCE), JSON.stringify(NAMED), JSON.stringify(ENDING)].join(','); };
async function evaluated(page, expr) {
  let timer = null;
  const late = new Promise(function (res) { timer = setTimeout(function () { res(null); }, 60000); });
  try { const got = await Promise.race([page.evaluate(expr), late]); return got ? JSON.parse(got) : null; } catch (e) { return null; } finally { clearTimeout(timer); }
}
async function openPage(tools, name) {
  const node = tools.node && tools.node.node;
  if (!node || !node.base) return { name: name, fail: true, world: true };
  const chrome = H.findChrome();
  if (!chrome) return { name: name, fail: true, world: true };
  const page = await H.providedPage();
  if (page.error) return { name: name, fail: true, world: true };
  try {
    await page.send('Page.navigate', { url: node.base + '/' });
    await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, 20000);
    const put = await evaluated(page, 'JSON.stringify(' + PAGE + '(' + ARGS(name) + '))');
    if (put !== true) throw new Error('not put');
    if (await evaluated(page, 'window.zzLoad()') !== true) throw new Error('not loaded');
  } catch (e) {
    try { page.sock.close(); } catch (e2) { }
    try { page.kid.kill(); } catch (e2) { }
    return { name: name, fail: true };
  }
  return { name: name, page: page };
}
function openOne(tools, name) {
  const opened = openPage(tools, name);
  const out = {};
  let dead = false;
  let prev = opened;
  STAGES.forEach(function (s) {
    out[s] = prev.then(function () { return opened; }).then(function (o) {
      if (!o.page) return o;
      if (dead) return { name: name, fail: true };
      return evaluated(o.page, 'window.zzStages.' + s + '().then(function (r) { return JSON.stringify(r); })').then(function (r) { if (!r) dead = true; return r || { name: name, fail: true }; });
    });
    prev = out[s];
  });
  out.drop.then(function () { return opened; }).then(function (o) {
    if (!o.page) return;
    try { o.page.sock.close(); } catch (e) { }
    try { o.page.kid.kill(); } catch (e) { }
  });
  return out;
}

function appliesTo(scriptPath) {
  return SCOPE.test(String(scriptPath || ''));
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '');
  if (!rel) return;
  test = tools.test;
  const names = namesOf(tools.run);
  const isSelf = rel === SELF;
  const name = isSelf ? names[0] || '' : nameOf(rel);
  if (!name || names.indexOf(name) === -1) return;
  const world = tools.searchWorld || (tools.searchWorld = { reports: {} });
  const reportOf = function (stage) { const all = world.reports[name] || (world.reports[name] = openOne(tools, name)); return all[stage || 'drop']; };
  const redOf = function (r, c) {
    if (!r || r.fail) return true;
    const w = c.why(r);
    if (w && typeof w === 'object' && w.skip) return false;
    return !!w;
  };
  if (isSelf || rel === selectorOf(name)) {
    test.run('there are searches to judge, a scratch node and a Chrome page', 0.2, async function () { const r = await reportOf('list'); return !(r && r.world) || false; }, test.limit.slow, WHY);
    test.run('each search is mounted, planted and opened on a page of its own', 0.2, async function () { const r = await reportOf('list'); return !(!r || r.fail) || false; }, test.limit.slow, WHY);
    CHECKS.forEach(function (c) {
      c.say(async function () { return !redOf(await reportOf(c.stage), c) || false; });
    });
    return;
  }
  test.run('its search keeps the search rules', 0.4, async function () {
    const r = await reportOf();
    return !(!r || r.fail || CHECKS.some(function (c) { return redOf(r, c); })) || false;
  }, test.limit.slow, WHY);
}

module.exports = { appliesTo: appliesTo, resource: 'browser', own: false, forbids: [], checks: checks };
