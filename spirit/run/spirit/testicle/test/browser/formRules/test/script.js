'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/browser/formRules/test/script.js
// THE FORM RULES MODULE ON FORMS OF ITS OWN (goal/G49.48; spec: ./script.md). Small forms are planted in a blank page of
// headless Chrome, each keeping a rule or breaking one, and ../script.js walks each: a module that passes everything is red,
// and so is one that faults a good form. The node is stood in for by the page's own fetch, which each form calls.

const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/formRules/script.js');
const { chromePage, findChrome } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const W = { page: null };
test.after(async function () { try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) { /* gone */ } });

// In the page: the node stood in for, answering as asked; and the forms' two tools.
const STAND = "window.answer = true; window.fetch = function () { return Promise.resolve(new Response(JSON.stringify({ ok: window.answer }))); };" +
  " window.ask = function (v) { return fetch('/spirit', { method: 'POST', body: JSON.stringify(v) }); };" +
  " window.input = function (at, cls) { var i = document.createElement('input'); i.type = 'text'; if (cls) i.className = cls; at.appendChild(i); return i; };" +
  " window.button = function (at, words, run) { var b = document.createElement('button'); b.textContent = words; b.onclick = run; at.appendChild(b); return b; }; true";
// One planted form, walked.
async function walked(script) {
  if (!W.page) return null;
  await W.page.send('Page.navigate', { url: 'about:blank' });
  await W.page.evaluate('(function () { document.body.innerHTML = "<div id=zzapp></div>"; return true; }())');
  await W.page.evaluate(STAND);
  await W.page.evaluate('(function () { var root = document.getElementById("zzapp"); ' + script + ' return true; }())');
  try { return await RULE.walk(W.page, { settle: 250 }); } catch (e) { return null; }
}
const none = function (f) { return f.lost.length + f.replaced.length + f.cursor.length + f.dropped.length === 0; };
const SLOW = { why: 'a form is typed into and given time to save' };
const GOOD = "[1, 2].forEach(function () { var i = input(root); i.onchange = function () { ask(i.value); }; });";

test.run('it judges an app\'s own face, and no other script', 0.2, function () {
  return (RULE.appliesTo('spirit/app/agent/element/script.js') === true && RULE.appliesTo('spirit/app/agent/element/table/row/script.js') === false && RULE.appliesTo('spirit/element/search/script.js') === false && RULE.resource === 'browser' && RULE.own === true) || false;
}, test.limit.quick);
test.run('a headless Chrome comes up', 0.2, async function () {
  W.page = await chromePage(findChrome());
  return (!!W.page && !W.page.error) || false;
}, test.limit.slow, { why: 'a browser is started' });
test.run('fields saved when they are left are faulted in nothing', 0.2, async function () {
  const f = await walked(GOOD);
  return (!!f && f.fields === 2 && f.saved === 2 && none(f)) || false;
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
test.run('a refused send that empties its field is faulted', 0.2, async function () {
  const f = await walked("window.answer = false; var g = document.createElement('div'); root.appendChild(g); var a = input(g); button(g, 'Send', function () { ask(a.value).then(function () { a.value = ''; }); });");
  return (!!f && f.refusals === 1 && f.dropped.length === 1) || false;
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
