'use strict';
const SPIRIT = require('../../../../../script.js');


const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/formRules/script.js');
const { providedPage, findChrome } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const W = { page: null };
test.after(async function () { try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) {  } });

const STAND = "window.answer = true; window.fetch = function () { return Promise.resolve(new Response(JSON.stringify({ ok: window.answer }))); };" +
  " window.ask = function (v) { return fetch('/spirit', { method: 'POST', body: JSON.stringify(v) }); };" +
  " window.input = function (at, cls) { var i = document.createElement('input'); i.type = 'text'; if (cls) i.className = cls; at.appendChild(i); return i; };" +
  " window.button = function (at, words, run) { var b = document.createElement('button'); b.textContent = words; b.onclick = run; at.appendChild(b); return b; }; true";
async function walked(script) {
  if (!W.page) return null;
  await W.page.send('Page.navigate', { url: 'about:blank' });
  await W.page.evaluate('(function () { document.body.innerHTML = "<div id=zzapp></div>"; return true; }())');
  await W.page.evaluate(STAND);
  await W.page.evaluate('(function () { var root = document.getElementById("zzapp"); ' + script + ' return true; }())');
  try { return await RULE.walk(W.page); } catch (e) { return null; }
}
const none = function (f) { return f.lost.length + f.replaced.length + f.cursor.length + f.stuck.length === 0; };
const SLOW = { why: 'a form is built in the page and typed into' };
const GOOD = "[1, 2].forEach(function () { var i = input(root); i.onchange = function () { var v = i.value; i.value = ''; ask(v); }; });";

test.run('it judges an app\'s own face, and no other script, on the node its runner hands it (own false)', 0.2, function () {
  return (RULE.appliesTo('spirit/app/agent/element/script.js') === true && RULE.appliesTo('spirit/element/table/row/script.js') === false && RULE.appliesTo('spirit/element/search/script.js') === false && RULE.resource === 'browser' && RULE.own === false) || false;
}, test.limit.quick);
test.run('handed no node, it starts none of its own: its one test, the world, is red at once', 0.2, async function () {
  const ran = [];
  const fake = { limit: test.limit, run: function (title, severity, body) { ran.push({ title: title, ok: body() }); } };
  const t0 = Date.now();
  await RULE.checks('spirit/app/agent/element/script.js', { test: fake, spirit: SPIRIT, node: { node: null } });
  return (Date.now() - t0 < 1000 && ran.length === 1 && /^the world/.test(ran[0].title) && ran[0].ok === false) || false;
}, test.limit.slow, { why: 'it hands the rule no node and times it' });
test.run('a headless Chrome comes up', 0.2, async function () {
  W.page = await providedPage(findChrome());
  return (!!W.page && !W.page.error) || false;
}, test.limit.slow, { why: 'a browser is started' });
test.run('fields saved when they are left, showing their old value again at once, are faulted in nothing', 0.2, async function () {
  const f = await walked(GOOD);
  return (!!f && f.fields === 2 && f.saved === 2 && none(f)) || false;
}, test.limit.slow, SLOW);
test.run('a field saved through the page\'s one door, spirit\'s transport, is answered by the rules\' stand-in at once, with no node', 0.2, async function () {
  const f = await walked("window.fetch = function () { return new Promise(function () {}); }; var i = input(root); i.onchange = function () { var v = i.value; i.value = ''; self.transport.ask('zz.set', { v: v }).then(function (r) { window.zzAnswered = !!r && r.status === 200; }); };");
  return (!!f && f.saved === 1 && none(f) && (await W.page.evaluate('window.zzAnswered === true'))) || false;
}, test.limit.slow, SLOW);
test.run('a field saved through fetch, a call posted to the node, is answered by the rules\' stand-in at once with what it was given, and nothing leaves the page', 0.2, async function () {
  const f = await walked("window.zzNet = false; window.fetch = function () { window.zzNet = true; return new Promise(function () {}); }; var i = input(root); i.onchange = function () { var v = i.value; i.value = ''; fetch('/spirit', { method: 'POST', body: JSON.stringify({ call: 'zz.set', args: { v: v } }) }).then(function (r) { return r.json(); }).then(function (b) { window.zzAnswered = !!b && b.v === v; }); };");
  return (!!f && f.saved === 1 && none(f) && (await W.page.evaluate('window.zzAnswered === true && window.zzNet === false'))) || false;
}, test.limit.slow, SLOW);
test.run('a field that sends nothing when left, with no button to send it, is faulted', 0.2, async function () {
  const f = await walked("input(root);");
  return (!!f && f.fields === 1 && f.lost.length === 1) || false;
}, test.limit.slow, SLOW);
test.run('a form drawn anew after a save is faulted for the replaced fields and the lost cursor', 0.2, async function () {
  const f = await walked("function draw(a, b) { root.innerHTML = ''; [a, b].forEach(function (v) { var i = input(root); i.value = v; i.onchange = function () { ask(i.value).then(function () { var all = root.querySelectorAll('input'); draw(all[0].value, all[1].value); }); }; }); } draw('', '');");
  return (!!f && f.replaced.length > 0 && f.cursor.length > 0 && f.lost.length === 0) || false;
}, test.limit.slow, SLOW);
test.run('a group sent by its button is faulted in nothing', 0.2, async function () {
  const f = await walked("var g = document.createElement('div'); root.appendChild(g); var a = input(g); var b = input(g); button(g, 'Send', function () { ask([a.value, b.value]); });");
  return (!!f && f.fields === 2 && f.saved === 1 && none(f)) || false;
}, test.limit.slow, SLOW);
test.run('a button that sends nothing and says nothing leaves its field faulted', 0.2, async function () {
  const f = await walked("var g = document.createElement('div'); root.appendChild(g); input(g); button(g, 'Send', function () {});");
  return (!!f && f.lost.length === 1) || false;
}, test.limit.slow, SLOW);
test.run('a send refused before it leaves, said and with the input kept, is not faulted', 0.2, async function () {
  const f = await walked("var g = document.createElement('div'); root.appendChild(g); input(g); var n = document.createElement('span'); g.appendChild(n); button(g, 'Send', function () { n.textContent = 'pick a model first'; });");
  return (!!f && f.refusals === 1 && none(f)) || false;
}, test.limit.slow, SLOW);
test.run('a field that saves when left but keeps the typed value on screen, before the node\'s data brings it, is faulted', 0.2, async function () {
  const f = await walked("var i = input(root); i.onchange = function () { ask(i.value); };");
  return (!!f && f.saved === 1 && f.stuck.length === 1) || false;
}, test.limit.slow, SLOW);
test.run('a search\'s own box is not faulted for saving nothing', 0.2, async function () {
  const f = await walked(GOOD + " input(root, 'ps-text');");
  return (!!f && f.fields === 2 && none(f)) || false;
}, test.limit.slow, SLOW);
test.run('Add is pressed, and the form it opens is walked', 0.2, async function () {
  const f = await walked("button(root, 'Add a thing', function () { if (!root.querySelector('input')) input(root); });");
  return (!!f && f.fields === 1 && f.lost.length === 1) || false;
}, test.limit.slow, SLOW);
test.run('the first row of a list is pressed, and the form it opens is walked', 0.2, async function () {
  const f = await walked("var t = document.createElement('table'); t.innerHTML = '<tr data-key=a><td data-field=label>row</td></tr>'; root.appendChild(t); t.querySelector('td').onclick = function () { if (!root.querySelector('input')) input(root); };");
  return (!!f && f.fields === 1 && f.lost.length === 1) || false;
}, test.limit.slow, SLOW);
