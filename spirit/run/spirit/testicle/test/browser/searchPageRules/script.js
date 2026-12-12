'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const SEARCH = 'spirit/element/search';
const SELF = 'spirit/element/search/script.js';
const SCOPE = /^spirit\/element\/search(\/(?!test\/)[^/]+)*(\/script)?\.js$/;
const selectorOf = function (n) { return SEARCH + '/' + n + '/script.js'; };
const nameOf = function (f) { const n = (new RegExp('^' + SEARCH + '/([^/.]+)/').exec(f) || [])[1] || ''; return n === 'test' ? '' : n; };
function namesOf(run) {
  const isFile = function (rel) { try { return fs.statSync(path.join(run, rel)).isFile(); } catch (e) { return false; } };
  return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: run, encoding: 'utf8' })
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
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // WAITED FOR WHAT IT DRAWS, NOT FOR A FIXED TIME (goal/G49.55, Andy: the browser rule red on one node and green on another, a
  // different check each run: a list of 60 rows had not finished drawing when 1500 ms were up): the probe is read every 100 ms
  // and the wait ends when its answer has stood still for 500 ms, or at the cap.
  function settle(probe, cap) {
    return new Promise(function (res) {
      var t0 = Date.now(), last = probe(), since = Date.now();
      (function tick() {
        var v = probe();
        if (v !== last) { last = v; since = Date.now(); }
        if (Date.now() - since >= 500 || Date.now() - t0 >= cap) return res();
        setTimeout(tick, 100);
      }());
    });
  }
  // What is seen of an element: its rect cut by every box above it, up to stop, that clips (overflow other than visible).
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
  // How many of box's contents show past its edge: each element with a rect, seen, against box's own rect.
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
  // A planted row: a copy of a row the branch holds, every text field of it (and of its label json) the long value.
  function plant(template, i) {
    function longer(o, keep) { var c = {}; Object.keys(o || {}).forEach(function (k) { var v = o[k]; c[k] = typeof v === 'string' && k !== 'key' && v !== keep && (KEEP[name] || []).indexOf(k) === -1 ? LONG + i : v; }); return c; }
    var row = template ? longer(template, template.key) : { label: LONG + i, name: LONG + i, title: LONG + i, text: LONG + i };
    if (template && typeof template.label === 'string' && /^\s*\{/.test(template.label)) {
      try { row.label = JSON.stringify(longer(JSON.parse(template.label), template.key)); } catch (e) { /* kept */ }
    }
    delete row.key;
    Object.assign(row, FORCE[name] || {});
    if (NAMED[name]) row[NAMED[name]] = LONG + i;
    Object.keys(ENDING[name] || {}).forEach(function (k) { row[k] = String(row[k]) + ENDING[name][k]; });
    return row;
  }
  return Promise.resolve(S.readyPromise).then(function () {
    return Promise.all([S.requireScript('spirit/element/search/script.js'), S.requireScript('spirit/element/panel/script.js')]);
  }).then(function () {
    // The probabilitySearch watched: the spirit.client branch each one is made with.
    // goal/G49.23: no spirit.required; what spirit.requireScript placed stands on the spirit object itself (spirit.element.<path>,
    // spirit.app.api, the store at spirit.client).
    var made = R.made = [];
    var f = S.element.search; var real = f.create;
    // goal/G49.23: a search is handed a handle on its branch (<client>.handle(branch)), no path; the branch's whole path is the handle's.
    f.create = function (host, o) { var x = o || {}; var at = x.data && typeof x.data === 'object' && typeof x.data.path === 'string' ? x.data.path : ''; made.push({ data: at, host: host }); return real.apply(this, arguments); };
    return S.requireScript('spirit/element/search/' + name + '/script.js').then(function () { return VIA_LIST[name] ? S.requireScript('spirit/element/search/' + name + '/list/script.js') : null; })
      // THE GRANT LIST NEEDS ITS TABLE (spirit/element/search/grant/list/script.js: "opts.grants the grants table, required"):
      // the node's own, as the Grants app hands it (grantsPanel.nodeGrants).
      .then(function () { return name === 'grant' ? S.requireScript('spirit/element/search/grant/grantsPanel/script.js').then(function () { OPTIONS.grant = { grants: S.element.search.grant.grantsPanel.nodeGrants }; }) : null; });
  }).then(function () {
    var box = document.createElement('div');
    box.id = 'zz-host';
    box.style.cssText = 'position:fixed;left:0;top:0;width:' + PANE_W + 'px;height:' + PANE_H + 'px;display:flex;flex-direction:column;overflow:hidden';
    document.body.innerHTML = '';
    document.body.appendChild(box);
    var pane = document.createElement('div'); pane.className = 'fill'; pane.id = 'zz-pane'; pane.style.cssText = 'display:flex;flex-direction:column;min-height:0';
    box.appendChild(pane);
    var under = document.createElement('div'); under.className = 'fill'; under.id = 'zz-under'; under.style.cssText = 'display:flex;flex-direction:column;min-height:0';
    pane.appendChild(under);
    R.stack = null;
    var stack = S.element.panel.create(pane, under);
    window.zzStack = stack;
    var sel = S.element.search[name];
    if (!sel || typeof sel.create !== 'function') { R.fail = true; return R; }
    // THE LIST IN PANE FACE (cw, checking these reds: "api: its selector is two dropdowns side by side by your ruling
    // (G29.7) and takes no face: pane, so it never draws a list. the test should judge api's list in pane face
    // instead"): a search whose selector draws no pane is judged by its own list.
    var maker = VIA_LIST[name] && sel.list && typeof sel.list.create === 'function' ? sel.list : sel;
    // Only the searches it makes in its own pane count (the face page makes its own).
    R.made.length = 0;
    // THE API LIST HANDED A TREE OF ITS OWN (goal/G49.41: its own tree is the node's, read again whole whenever a server job changes,
    // which wiped every row planted in it, and the list never grew; red on "the list scrolls"): another party's tree, as the
    // introSpector hands it (options.tree), kept and never read again, its branches the planted rows' keys. The answer is a list of
    // branch names (goal/G49.41, Q9: "the ask when empty should only return branches with permitted verbs").
    if (name === 'api') OPTIONS.api = { party: 'zzparty', tree: function () { var t = []; for (var j = 0; j < ROWS; j++) t.push('zz-plant-' + j); return Promise.resolve(t); } };
    try { window.zzMade = maker.create(under, Object.assign({ face: 'pane', open: stack.open }, OPTIONS[name] || {})); } catch (e) { R.fail = true; return R; }
    return settle(function () { return under.getElementsByTagName('*').length + '|' + R.made.length; }, 10000).then(function () {
      var mine = R.made.filter(function (x) { return x.host && under.contains(x.host); });
      // The search's own, not a filter's search in its selector row (made first by some lists).
      var outer = function (x) { return !(x.host && x.host.closest && x.host.closest('[id$="-selectors"]')); };
      var m = mine.filter(function (x) { return x.data && outer(x); })[0] || mine.filter(function (x) { return x.data; })[0] || null;
      R.data = m ? m.data : '';
      var list = m ? m.host : (mine[0] ? mine[0].host : null);
      // The list: the box the probabilitySearch draws its rows in (its id ends in list), whether it scrolls or not.
      // NOT A FILTER'S OWN LIST (cw: "the branch list has a selector row (🪣) on top of its own list, and in it the branch
      // selector, a search of its own with its own list. the test takes the first [id$=\"list\"] under the host"): the list
      // outside every probsearch-N-selectors row.
      var L = list ? Array.prototype.filter.call(list.querySelectorAll('[id$="list"]'), function (x) { return !x.closest('[id$="-selectors"]'); })[0] || null : null;
      if (!L) { R.noList = true; return R; }
      window.zzList = L;
      var before = L.getBoundingClientRect();
      R.listBefore = { h: before.height, w: before.width };
      var keysBefore = L.querySelectorAll('[data-key]').length;
      if (!R.data || !S.client || typeof S.client.setPath !== 'function') { R.noData = true; return R; }
      // A ROW OF ITS OWN SHAPE FIRST: a list whose rows read fields of their own (branch: branch and verb) draws no row
      // made of label, name, title and text alone; so the server's first answer is waited for, up to 8 s, and copied.
      function heldRow() { return (S.client.rowsOf(R.data) || []).filter(function (r) { return r && typeof r === 'object' && !/^zz-plant-/.test(String(r.key)); })[0] || null; }
      var t0 = Date.now();
      function shaped() { var t = heldRow(); if (t || Date.now() - t0 > 8000) return Promise.resolve(t); return wait(250).then(shaped); }
      return shaped().then(function (template) {
      template = template || SHAPES[name] || null;
      R.template = !!template;
      R.planted = [];
      for (var i = 0; i < ROWS; i++) { var k = 'zz-plant-' + i; R.planted.push(k); try { S.client.setPath(R.data + '/' + k, plant(template, i)); } catch (e) { R.plantError = true; } }
      return settle(function () { return L.querySelectorAll('[data-key]').length + '|' + L.scrollHeight; }, 15000).then(function () {
        var after = L.getBoundingClientRect();
        var p = pane.getBoundingClientRect();
        R.listAfter = { h: after.height, w: after.width, bottom: after.bottom, right: after.right };
        R.pane = { bottom: p.bottom, right: p.right };
        R.drawn = Array.prototype.filter.call(L.querySelectorAll('[data-key]'), function (el) { return /^zz-plant-/.test(el.getAttribute('data-key')); }).length;
        R.keysBefore = keysBefore;
        R.textHits = Array.prototype.filter.call(L.querySelectorAll('*'), function (el) { return !el.children.length && String(el.textContent || '').indexOf('zzLongValue') !== -1; }).length;
        R.held = (S.client.rowsOf(R.data) || []).filter(function (x) { return /^zz-plant-/.test(String(x.key)); }).length;
        R.scrolls = { sh: L.scrollHeight, ch: L.clientHeight, y: getComputedStyle(L).overflowY };
        // 3: the title and buttons: every button and input of the list's host outside the list.
        var fixed = Array.prototype.filter.call(list.querySelectorAll('button, input'), function (el) { return !L.contains(el) && el.getClientRects().length; });
        var tops = fixed.map(function (el) { return el.getBoundingClientRect().top; });
        L.scrollTop = L.scrollHeight;
        return wait(300).then(function () {
          R.fixedCount = fixed.length;
          R.moved = fixed.filter(function (el, i) { return Math.abs(el.getBoundingClientRect().top - tops[i]) > 1; }).length;
          L.scrollTop = 0;
          // 4: a planted row: what shows past its edge.
          var row = L.querySelector('[data-key="zz-plant-0"]');
          R.rowSpill = row ? spills(row) : null;
          R.rowWidth = row ? row.getBoundingClientRect().width : 0;
          return R;
        });
      });
      });
    });
  }).then(function () {
    // 5, 6, 8: the detail, by the search's detail, in a panel layer as the apps open one.
    return S.requireScript('spirit/element/search/' + name + '/detail/script.js').then(function () { return true; }, function () { return false; });
  }).then(function (has) {
    var D = has && S.element.search[name] && S.element.search[name].detail;
    if (!D || typeof D.create !== 'function') { R.noDetail = true; return R; }
    if (!R.data || !R.planted) { R.noDetailRow = true; return R; }
    var rowOf = function (k) { var r = S.client.getPath(R.data + '/' + k); return Object.assign({ key: k }, r || {}); };
    // WHAT THE LIST WAS HANDED, THE DETAIL IS TOO (the grant detail, handed no grants table, draws its not-configured note and
    // nothing of a grant): OPTIONS first, the row's own fields over them.
    var optsOf = function (row) { var o = Object.assign({}, OPTIONS[name] || {}, row); try { if (typeof row.label === 'string' && /^\s*\{/.test(row.label)) Object.assign(o, JSON.parse(row.label)); } catch (e) { /* kept */ } o.row = row; o.panel = true; return o; };
    var open = function (k) { return Promise.resolve(window.zzStack.open(k, { label: LONG, fill: function (p) { return D.create(p, optsOf(rowOf(k))); } })); };
    return open('zz-plant-1').then(function (a) {
      return settle(function () { return a.box.getElementsByTagName('*').length; }, 10000).then(function () {
        var pane = a.box.querySelector('.app-container-pane') || a.box.lastElementChild;
        R.detailDrew = !!pane && pane.childElementCount > 0;
        if (!R.detailDrew) return R;
        R.detailSpill = spills(pane);
        // Taller than its panel: some element reaches below it, and nothing between scrolls.
        var pr = pane.getBoundingClientRect();
        var tall = Array.prototype.filter.call(pane.querySelectorAll('*'), function (el) { return el.getClientRects().length && el.getBoundingClientRect().bottom > pr.bottom + 1; });
        R.detailTaller = tall.length > 0;
        R.detailNoScroll = tall.filter(function (el) { for (var n = el.parentElement; n; n = n.parentElement) { if (/auto|scroll/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1) return false; if (n === a.box) break; } return true; }).length;
        // 6: its title bar, the layer's first part, before and after its scrolling box is scrolled to its end. Made taller
        // than its panel by a part far taller put at the end of what it drew, as the browser general test grows a box.
        var bar = a.box.firstElementChild;
        var tallPart = document.createElement('div'); tallPart.style.cssText = 'height:5000px;width:1px;flex:none';
        (pane.lastElementChild || pane).appendChild(tallPart);
        var scroller = Array.prototype.filter.call(a.box.querySelectorAll('*'), function (n) { return /auto|scroll/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1; })[0] || null;
        R.detailScrolls = !!scroller;
        var top = bar.getBoundingClientRect().top;
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
        a.box.scrollTop = a.box.scrollHeight;
        return wait(300).then(function () {
          R.barMoved = Math.abs(bar.getBoundingClientRect().top - top) > 1;
          if (scroller) scroller.scrollTop = 0;
          if (tallPart.parentNode) tallPart.parentNode.removeChild(tallPart);
          // 8: two details open, one closed: the other still draws in its own panel.
          var aHtml = pane.innerHTML;
          a.hide();
          return open('zz-plant-2').then(function (b) {
            return settle(function () { return b.box.getElementsByTagName('*').length; }, 10000).then(function () {
              var bp = b.box.querySelector('.app-container-pane') || b.box.lastElementChild;
              R.secondDrew = !!bp && bp.childElementCount > 0 && Array.prototype.some.call(bp.querySelectorAll('*'), function (el) { return el.getClientRects().length > 0; });
              R.firstTouched = pane.innerHTML !== aHtml;
              return R;
            });
          });
        });
      });
    });
  }).then(function () {
    // 9: THE SELECTOR ITSELF IN PANE FACE (box v123: "every search supports both pane and dropdown; a selector with only one
    // is red"): mounted alone in a sized box, given face pane, it draws its own list there, outside any selector row.
    var paneBox = document.createElement('div');
    paneBox.style.cssText = 'position:fixed;left:0;top:0;width:' + PANE_W + 'px;height:' + PANE_H + 'px;display:flex;flex-direction:column;overflow:hidden';
    document.body.appendChild(paneBox);
    var selP = S.element.search[name];
    try { selP.create(paneBox, Object.assign({}, OPTIONS[name] || {}, { face: 'pane' })); } catch (e) { R.paneError = true; }
    return wait(1000).then(function () {
      R.selectorPane = Array.prototype.some.call(paneBox.querySelectorAll('[id$="list"]'), function (x) { return !x.closest('[id$="-selectors"]') && x.getClientRects().length > 0; });
      if (paneBox.parentNode) paneBox.parentNode.removeChild(paneBox);
    });
  }).then(function () {
    // 7: the dropdown, its field near the right and bottom edges of the window.
    var corner = document.createElement('div');
    corner.style.cssText = 'position:fixed;right:4px;bottom:4px';
    document.body.appendChild(corner);
    var sel = S.element.search[name];
    try { sel.create(corner, Object.assign({}, OPTIONS[name] || {}, { face: 'dropdown' })); } catch (e) { R.dropError = true; return R; }
    return wait(1000).then(function () {
      var field = corner.querySelector('button[id$="field"]');
      if (!field) { R.noDropdown = true; return R; }
      field.click();
      return wait(800).then(function () {
        var pop = corner.querySelector('[id$="popup"]');
        if (!pop || pop.hidden || !pop.getClientRects().length) { R.dropNotOpen = true; return R; }
        var r = pop.getBoundingClientRect();
        R.drop = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: innerWidth, h: innerHeight };
        return R;
      });
    });
  }).then(function () { delete R.made; return R; }, function () { delete R.made; R.fail = true; return R; });
})`;


let test = null;
const CHECKS = [];
const listOf = function (r) { return r.noList ? { skip: true } : r.noData ? { skip: true } : null; };
const plantedOf = function (r) { return listOf(r) || !r.drawn; };

CHECKS.push({ say: function (red) { test.run('the list\'s box has a stated size, from its pane and not from its rows', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    return Math.abs(r.listAfter.h - r.listBefore.h) > 1 || r.listAfter.bottom > r.pane.bottom + 1;
  } });
CHECKS.push({ say: function (red) { test.run('the list scrolls: its box keeps its size and its scrollHeight is greater than its clientHeight', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    return Math.abs(r.listAfter.h - r.listBefore.h) > 1 || !(r.scrolls.sh > r.scrolls.ch) || !/auto|scroll/.test(r.scrolls.y);
  } });
CHECKS.push({ say: function (red) { test.run('when the list is scrolled, its title and buttons stay at the top', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = plantedOf(r); if (pre) return pre;
    if (!r.fixedCount) return { skip: true };
    return r.moved > 0;
  } });
CHECKS.push({ say: function (red) { test.run('a planted long value in a row wraps or clips, and nothing shows past the row\'s edge', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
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
CHECKS.push({ say: function (red) { test.run('the detail keeps a planted long value inside its panel, and scrolls when taller', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    return r.detailSpill > 0 || (!!r.detailTaller && r.detailNoScroll > 0);
  } });
CHECKS.push({ say: function (red) { test.run('the detail\'s title bar stays pinned when it scrolls', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    if (!r.detailScrolls) return true;
    return !!r.barMoved;
  } });
CHECKS.push({ say: function (red) { test.run('the selector\'s dropdown stays inside the window when opened near the right and bottom edges', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    if (r.dropError) return true;
    if (r.noDropdown) return true;
    if (r.dropNotOpen) return true;
    const d = r.drop;
    return d.left < -1 || d.top < -1 || d.right > d.w + 1 || d.bottom > d.h + 1;
  } });
CHECKS.push({ say: function (red) { test.run('the selector, given the pane face, draws its own list in the pane', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    if (r.paneError) return true;
    return !r.selectorPane;
  } });
CHECKS.push({ say: function (red) { test.run('with two details open and one closed, the other still draws in its own panel in a page', 0.4, function () { return !red; }, test.limit.quick); }, why: function (r) {
    const pre = detailOf(r); if (pre) return pre;
    return !r.secondDrew || !!r.firstTouched;
  } });


function titleOf(c) {
  const real = test;
  let title = '';
  test = { run: function (t) { title = t; }, limit: real.limit };
  try { c.say(false); } finally { test = real; }
  return title;
}
async function openOne(tools, name) {
  const node = tools.node && tools.node.node;
  if (!node || !node.base) return { name: name, fail: true, world: true };
  const chrome = H.findChrome();
  if (!chrome) return { name: name, fail: true, world: true };
  const page = await H.chromePage(chrome);
  if (page.error) return { name: name, fail: true, world: true };
  try {
    await page.send('Page.navigate', { url: node.base + '/' });
    await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, 20000);
    let got = null;
    try { got = await Promise.race([page.evaluate('Promise.resolve(' + PAGE + '(' + JSON.stringify(name) + ',' + ROWS + ',' + JSON.stringify(LONG) + ',' + PANE_W + ',' + PANE_H + ',' + JSON.stringify(VIA_LIST) + ',' + JSON.stringify(OPTIONS) + ',' + JSON.stringify(SHAPES) + ',' + JSON.stringify(KEEP) + ',' + JSON.stringify(FORCE) + ',' + JSON.stringify(NAMED) + ',' + JSON.stringify(ENDING) + ')).then(function (r) { return JSON.stringify(r); })'), H.sleep(60000).then(function () { return null; })]); } catch (e) { got = null; }
    let r = null; try { r = JSON.parse(got); } catch (e) { r = null; }
    return r || { name: name, fail: true };
  } finally {
    try { page.sock.close(); } catch (e) { }
    try { page.kid.kill(); } catch (e) { }
  }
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
  const reportOf = function () { return world.reports[name] || (world.reports[name] = openOne(tools, name)); };
  const WHY = { why: 'it opens the search on a page of its own' };
  const redOf = function (r, c) {
    if (!r || r.fail) return true;
    const w = c.why(r);
    if (w && typeof w === 'object' && w.skip) return false;
    return !!w;
  };
  if (isSelf || rel === selectorOf(name)) {
    const T = tools.test;
    T.run('there are searches to judge, a scratch node and a Chrome page', 0.2, async function () { const r = await reportOf(); return !(r && r.world) || false; }, T.limit.slow, WHY);
    T.run('each search is mounted, planted and opened on a page of its own', 0.2, async function () { const r = await reportOf(); return !(!r || r.fail) || false; }, T.limit.slow, WHY);
    CHECKS.forEach(function (c) {
      T.run(titleOf(c), 0.4, async function () { return !redOf(await reportOf(), c) || false; }, T.limit.slow, WHY);
    });
    return;
  }
  tools.test.run('its search keeps the search rules', 0.4, async function () {
    const r = await reportOf();
    return !(!r || r.fail || CHECKS.some(function (c) { return redOf(r, c); })) || false;
  }, tools.test.limit.slow, WHY);
}

module.exports = { appliesTo: appliesTo, resource: 'browser', own: false, forbids: [], checks: checks };
