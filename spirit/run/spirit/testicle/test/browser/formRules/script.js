'use strict';
const SPIRIT = require('../../../../script.js');

const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const APP = /^spirit\/app\/([^/]+)\/element\/script\.js$/;
function appliesTo(scriptPath) { return APP.test(String(scriptPath || '')); }

const PER_PANEL = 8;
const SEND_WORDS = '^(add|send|ask|save|create|post|log ?in|join|invite|claim|redeem|accept|connect|rename|change|set|apply|ok|go)\\b';

const PAGE = "(function () { if (window.zzF) return true; var Z = window.zzF = { calls: [], n: 0 };" +
  " var f = window.fetch; window.fetch = function (u, o) { var c = { body: String((o && o.body) || ''), refused: false, done: false }; var p = f.apply(this, arguments); Z.inflight = (Z.inflight || 0) + 1; var out = function () { Z.inflight -= 1; }; p.then(out, out); if (c.body) { Z.calls.push(c); p.then(function (r) { return r.clone().json().then(function (b) { c.refused = !r.ok || (!!b && b.ok === false); c.done = true; }, function () { c.refused = !r.ok; c.done = true; }); }, function () { c.refused = true; c.done = true; }); } return p; };" +
  " Z.seen = function (e) { return !!e && e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };" +
  " Z.root = function () { return document.getElementById('zzapp'); };" +
  " Z.id = function (e) { if (!e.zzId) e.zzId = ++Z.n; Z.held = Z.held || {}; Z.held[e.zzId] = e; return e.zzId; };" +
  " Z.words = function (e) { var l = e.id ? document.querySelector('label[for=\"' + CSS.escape(e.id) + '\"]') : null; if (l) return l.textContent.trim(); if (e.classList.contains('CodeMirror')) { var h = e.parentElement && e.parentElement.previousElementSibling; return 'code ' + (h ? h.textContent.trim().slice(0, 40) : ''); } return (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.getAttribute('name') || e.type || e.tagName); };" +
  " Z.fields = function () { var all = Array.prototype.slice.call(Z.root().querySelectorAll('input, textarea, .CodeMirror'));" +
  "  return all.filter(function (e) { if (!Z.seen(e)) return false; if (e.classList.contains('CodeMirror')) return !!e.CodeMirror && !e.CodeMirror.getOption('readOnly'); if (e.closest('.CodeMirror')) return false; if (e.disabled || e.readOnly) return false; return e.tagName === 'TEXTAREA' || /^(text|email|search|url|tel|password|number)$/.test(e.type); })" +
  "  .map(function (e) { var code = e.classList.contains('CodeMirror'); return { id: Z.id(e), code: code, search: !code && e.classList.contains('ps-text'), type: e.zzType || '', input: code ? '' : e.type, words: Z.words(e) }; }); };" +
  " Z.value = function (id) { var e = Z.held[id]; if (!e) return null; return e.CodeMirror ? e.CodeMirror.getValue() : String(e.value); };" +
  " Z.here = function (id) { return !!Z.held[id] && Z.held[id].isConnected; };" +
  " Z.focused = function (id) { var e = Z.held[id]; return !!e && (document.activeElement === e || e.contains(document.activeElement)); };" +
  " Z.enter = function (id, over) { var e = Z.held[id]; if (!Z.seen(e)) return false; e.scrollIntoView({ block: 'center' }); if (e.CodeMirror) { e.CodeMirror.focus(); e.CodeMirror.setCursor(e.CodeMirror.lineCount(), 0); } else { e.focus(); if (over) e.select(); else if (e.type !== 'number' && e.type !== 'email') e.setSelectionRange(e.value.length, e.value.length); } return Z.focused(id); };" +
  " Z.leave = function () { if (document.activeElement) document.activeElement.blur(); return true; };" +
  " Z.mark = function () { return Z.calls.length; };" +
  " Z.quiet = function () { var still = 0; var end = Date.now() + 2000; return new Promise(function (r) { (function look() { requestAnimationFrame(function () { still = (Z.inflight || 0) === 0 ? still + 1 : 0; if (still >= 2 || Date.now() > end) r(true); else look(); }); }()); }); };" +
  " Z.sent = function (from, words) { return Z.calls.slice(from).filter(function (c) { return c.body.indexOf(words) !== -1; }).map(function (c) { return { refused: c.refused, done: c.done }; }); };" +
  " Z.sender = function (id) { var e = Z.held[id]; var row = e && e.closest('form, .shell-row-form'); for (var n = e && e.parentElement, i = 0; n && n !== Z.root() && i < 5; n = n.parentElement, i++) { var own = n === row; var b = Array.prototype.filter.call(n.querySelectorAll('button'), function (x) { return Z.seen(x) && !x.disabled && !x.closest('.CodeMirror') && !x.hasAttribute('data-tool') && !/-(field|clear)$/.test(x.id) && ((own && !/^(delete|remove|cancel|close|clear)/i.test(x.textContent.trim())) || new RegExp('" + SEND_WORDS.replace(/\\/g, '\\\\') + "', 'i').test(x.textContent.trim())); })[0]; if (b) return { button: Z.id(b), picks: Array.prototype.filter.call(n.querySelectorAll('button[id$=field]'), Z.seen).map(Z.id), group: Z.fields().filter(function (f) { return !f.search && n.contains(Z.held[f.id]); }) }; } return null; };" +
  " Z.first = function () { var r = Array.prototype.filter.call(document.querySelectorAll(':popover-open tr[data-key]'), Z.seen)[0]; if (!r) return false; (r.querySelector('td[data-field=label]') || r.querySelector('td') || r).click(); return true; };" +
  " Z.adds = function () { return Array.prototype.filter.call(Z.root().querySelectorAll('button'), function (b) { return Z.seen(b) && !b.disabled && /^add\\b/i.test(b.textContent.trim()); }).map(Z.id); };" +
  " Z.press = function (id) { var e = Z.held[id]; if (!Z.seen(e)) return false; e.click(); return true; };" +
  " Z.tools = function () { return Array.prototype.filter.call(Z.root().querySelectorAll('[data-tool]'), Z.seen).map(function (b) { return b.getAttribute('data-tool'); }); };" +
  " Z.tool = function (name) { var b = Array.prototype.filter.call(Z.root().querySelectorAll('[data-tool]'), function (x) { return x.getAttribute('data-tool') === name && Z.seen(x); })[0]; if (!b) return false; if (!b.hasAttribute('data-current')) b.click(); return true; };" +
  " Z.rows = function () { var tables = []; return Array.prototype.filter.call(Z.root().querySelectorAll('tr[data-key]'), function (r) { var t = r.closest('table'); if (!Z.seen(r) || tables.indexOf(t) !== -1) return false; tables.push(t); return true; }).map(function (r) { return Z.id(r.querySelector('td[data-field=label]') || r.querySelector('td') || r); }); };" +
  " return true; }())";

function wordsFor(field, n) {
  if (field.input === 'number') return String(7000 + n);
  if (field.input === 'email' || /\/email\//.test(field.type)) return 'zz' + n + '@zz.example';
  if (field.input === 'url' || /\/URL\//.test(field.type)) return 'http://127.0.0.1:1/zz' + n;
  if (/\/glyph\//.test(field.type)) return '★';
  return 'zz' + n + 'zz';
}

async function walk(page) {
  const ev = function (x) { return page.evaluate(x); };
  const frame = function () { return ev("zzF.quiet()"); };
  const Z = function (fn, ...args) { return ev('zzF.' + fn + '(' + args.map(function (a) { return JSON.stringify(a); }).join(',') + ')'); };
  const answered = function (from, words) { return H.until(function () { return Z('sent', from, words).then(function (c) { return c.every(function (x) { return x.done; }); }); }, 2000); };
  const found = { fields: 0, saved: 0, refusals: 0, judged: [], tools: [], lost: [], replaced: [], cursor: [], dropped: [] };
  const done = new Set();
  let n = 0;
  await ev(PAGE);
  const type = async function (field, over) {
    if (!(await Z('enter', field.id, over))) return '';
    const words = wordsFor(field, ++n);
    await page.send('Input.insertText', { text: field.code ? ' ' + words : words });
    await H.until(function () { return Z('value', field.id).then(function (v) { return String(v).indexOf(words) !== -1; }); }, 2000);
    return words;
  };
  const sig = function (f) { return f.words + '|' + f.input + '|' + f.code + '|' + f.nth; };
  const counted = function (all) { const n = {}; all.forEach(function (f) { const k = f.words + '|' + f.input + '|' + f.code; f.nth = n[k] = (n[k] || 0) + 1; }); return all; };
  async function panel(where) {
    for (let turn = 0; turn < PER_PANEL; turn++) {
      const all = counted((await Z('fields')) || []);
      const f = all.filter(function (x) { return !x.search && !done.has(where + sig(x)) && !done.has(where + '#' + x.id); })[0];
      if (!f) return;
      done.add(where + sig(f));
      done.add(where + '#' + f.id);
      const label = where + ' ' + f.words;
      found.judged.push(label);
      const mark = await Z('mark');
      const words = await type(f, true);
      if (!words) continue;
      found.fields += 1;
      const next = all.filter(function (x) { return x.id !== f.id && !x.code; }).sort(function (a, b) { return Number(a.search) - Number(b.search); })[0];
      const here = ((await Z('fields')) || []).map(function (x) { return x.id; });
      const key = next && next.input === 'number' ? '1' : 'k';
      const was = next ? String(await Z('value', next.id)) : '';
      const ahead = next && (await Z('enter', next.id, false)) ? next : null;
      if (ahead) await page.send('Input.insertText', { text: key });
      else await Z('leave');
      const kept = ahead ? was + key : '';
      await frame();
      let calls = await Z('sent', mark, words);
      if (calls.length) {
        await answered(mark, words);
        await frame();
        calls = await Z('sent', mark, words);
        found.saved += 1;
        const gone = [];
        for (const id of here) if (!(await Z('here', id))) gone.push(id);
        if (gone.length) found.replaced.push(label);
        if (ahead && !((await Z('focused', ahead.id)) && (await Z('value', ahead.id)) === kept)) found.cursor.push(label);
        if (calls.some(function (c) { return c.refused; })) {
          found.refusals += 1;
          if (!((await Z('here', f.id)) && String(await Z('value', f.id)).indexOf(words) !== -1)) found.dropped.push(label);
        }
        continue;
      }
      const send = (await Z('here', f.id)) ? await Z('sender', f.id) : null;
      if (!send) { found.lost.push(label); continue; }
      const given = [[f, words]];
      for (const p of send.picks) {
        if (!(await Z('press', p))) continue;
        await frame();
        await Z('first');
        await frame();
      }
      for (const g of send.group) {
        if (g.id === f.id || !((ahead && g.id === ahead.id) || (await Z('value', g.id)) === '')) continue;
        const twin = counted((await Z('fields')) || []).filter(function (x) { return x.id === g.id; })[0];
        if (twin) done.add(where + sig(twin));
        done.add(where + '#' + g.id);
        const w = await type(g, true);
        if (w) { found.fields += 1; given.push([g, w]); }
      }
      const before = (await Z('fields')).map(function (x) { return x.id; });
      const from = await Z('mark');
      const said = await ev('zzF.root().innerText');
      await Z('press', send.button);
      await frame();
      let out = await Z('sent', from, words);
      if (out.length) { await answered(from, words); await frame(); out = await Z('sent', from, words); }
      const standing = async function () { for (const [g, w] of given) if (!((await Z('here', g.id)) && String(await Z('value', g.id)).indexOf(w) !== -1)) return false; return true; };
      if (!out.length) { if ((await ev('zzF.root().innerText')) !== said && (await standing())) found.refusals += 1; else found.lost.push(label); continue; }
      found.saved += 1;
      const gone = [];
      for (const id of before) if (!(await Z('here', id))) gone.push(id);
      if (gone.length) found.replaced.push(label);
      if (out.some(function (c) { return c.refused; })) {
        found.refusals += 1;
        if (!(await standing())) found.dropped.push(label);
      }
    }
  }
  const tools = (await Z('tools')) || [];
  found.tools = tools;
  for (const tool of tools.length ? tools : ['']) {
    if (tool) { if (!(await Z('tool', tool))) continue; await frame(); }
    await panel(tool);
    for (const add of (await Z('adds')) || []) {
      if (done.has('add ' + add)) continue;
      done.add('add ' + add);
      if (!(await Z('press', add))) continue;
      await frame();
      await panel(tool + ' add');
      if (tool) await Z('tool', tool);
    }
    const rows = (await Z('rows')) || [];
        for (let i = 0; i < rows.length; i++) {
      if (tool) await Z('tool', tool);
      if (!(await Z('press', rows[i]))) continue;
      await frame();
      await panel(tool + ' row' + i);
    }
  }
  return found;
}

async function session(tools, rel) {
  const W = { node: null, page: null, found: null };
  try {
    W.node = tools.node && tools.node.node;
    if (!W.node || !W.node.base) return W;
    W.page = await H.chromePage(H.findChrome());
    if (!W.page || W.page.error) return W;
    await W.page.send('Page.navigate', { url: W.node.base + '/' });
    await H.until(function () { return W.page.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
    const made = await W.page.evaluate("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/element/fieldInput/script.js').then(function (F) { var a = F.attach; F.attach = function (i, t) { if (i) i.zzType = String(t); return a.apply(this, arguments); };" +
      " var d = document.createElement('div'); d.id = 'zzapp'; d.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;background:#fff;z-index:9999;display:flex;flex-direction:column'; d.className = 'fill'; document.body.appendChild(d);" +
      " return s.requireScript(" + JSON.stringify(rel) + ").then(function (A) { var stack = null; return s.requireScript('spirit/element/script.js').then(function () { A.create(d, {}); return true; }); }); }); })");
    if (made !== true) return W;
    await H.until(function () { return W.page.evaluate("!!document.getElementById(\"zzapp\") && document.getElementById(\"zzapp\").childElementCount > 0"); }, 2000);
    await W.page.evaluate("new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () { r(true); }); }); })");
    W.found = await walk(W.page);
    return W;
  } finally {
    try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) {  }
  }
}

function checks(scriptPath, tools) {
  if (!appliesTo(scriptPath)) return undefined;
  const test = tools.test;
  return session(tools, scriptPath).then(function (W) {
    const f = W.found;
    if (!f) { test.run('the world: the app is mounted on the node the runner handed and walked', 0.4, function () { return false; }, test.limit.quick); return; }
    if (process.env.SPIRIT_SHOW_FORMS) console.log(JSON.stringify(f, null, 1));
    if (!f.fields) return;
    test.run('every field typed into reaches the node, saved when it is left or sent by the button beside it', 0.4, function () { return f.lost.length === 0; }, test.limit.quick);
    if (!f.saved) return;
    test.run('a save or a send replaces no field on screen', 0.4, function () { return f.replaced.length === 0; }, test.limit.quick);
    test.run('while a field left is saved, the cursor and the typing stay in the next field', 0.4, function () { return f.cursor.length === 0; }, test.limit.quick);
    if (f.refusals) test.run('what a refused save was given stays on screen', 0.4, function () { return f.dropped.length === 0; }, test.limit.quick);
  });
}

module.exports = { appliesTo: appliesTo, resource: 'browser', own: false, forbids: [], checks: checks, walk: walk };
