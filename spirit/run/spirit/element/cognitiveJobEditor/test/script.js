'use strict';


const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const PLACE = 'spirit/element/cognitiveJobEditor/script.js';
const RUN = path.resolve(__dirname, '..', '..', '..', '..');

const DIR = 'spirit/app/zzJobs/';
const ALPHA = DIR + 'cognitive/job/alpha.json', BETA = DIR + 'cognitive/job/beta.json';
const LEFT_OUT = [DIR + 'notes.json', DIR + 'cognitive/job/readme.md', DIR + 'cognitive/other/delta.json'];
const ALPHA_JOB = { prompt: 'Say alpha.', temperature: 0.3, maxTokens: 200 };
const BETA_JOB = { prompt: 'Say beta.' };

const X = { node: null, page: null, ready: false };
test.after(function () {
  const page = X.page, node = X.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (node && node.root) H.freeTree(node); } catch (e) {  }
});
const ev = function (expr) { return X.page.evaluate(expr).catch(function () { return null; }); };
const onDisk = function (rel) { try { return JSON.parse(fs.readFileSync(path.join(X.node.root, 'spirit', 'run', rel), 'utf8')); } catch (e) { return null; } };
const MOUNT = function (id, opts) {
  return '(function () { var c = document.createElement("div"); c.id = ' + JSON.stringify(id) + '; c.style.cssText = "width:700px;height:500px;position:relative"; document.body.appendChild(c);' +
    ' return window.spirit.readyPromise.then(function () { return spirit.requireScript(' + JSON.stringify(PLACE) + '); }).then(function (E) {' +
    '  window["e_" + ' + JSON.stringify(id) + '] = E.create(c, ' + JSON.stringify(opts || {}) + '); return !!window["e_" + ' + JSON.stringify(id) + '] && typeof window["e_" + ' + JSON.stringify(id) + '].destroy === "function"; }); }())';
};
const IN = function (id, sel) { return 'document.querySelector(' + JSON.stringify('#' + id + ' ' + sel) + ')'; };
const SET = function (id, field, value) { return '(function () { var i = ' + IN(id, '[data-text="' + field + '"]') + '; if (!i) return false; i.value = ' + JSON.stringify(String(value)) + '; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); return true; }())'; };
const PRESS_SAVE = function (id) { return '(function () { var b = ' + IN(id, '[data-text="save"]') + '; if (!b) return false; b.click(); return true; }())'; };
const CM = function (id) { return '(function () { var e = ' + IN(id, '.CodeMirror') + '; return e && e.CodeMirror ? { text: e.CodeMirror.getValue(), readOnly: !!e.CodeMirror.getOption("readOnly") } : null; }())'; };
const SET_PROMPT = function (id, text) { return '(function () { var e = ' + IN(id, '.CodeMirror') + '; if (!e || !e.CodeMirror) return false; e.CodeMirror.setValue(' + JSON.stringify(text) + '); return true; }())'; };

test.run('spirit/element/cognitiveJobEditor/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'element', 'cognitiveJobEditor', 'script.js')) || false;
}, test.limit.quick);
test.run('a scratch node with two planted jobs comes up and its face page opens in Chrome', 0.2, async function () {
  const chrome = H.findChrome();
  if (!chrome) return false;
  const node = X.node = await H.providedNode();
  if (!node.up) return false;
  const run = path.join(node.root, 'spirit', 'run');
  const put = function (rel, text) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.writeFileSync(path.join(run, rel), text); };
  put(ALPHA, JSON.stringify(ALPHA_JOB, null, 2)); put(BETA, JSON.stringify(BETA_JOB, null, 2));
  put(LEFT_OUT[0], '{}'); put(LEFT_OUT[1], '# not a job\n'); put(LEFT_OUT[2], JSON.stringify({ prompt: 'x' }));
  const found = async function () { try { const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.fs.search', args: { q: 'zzJobs' } }) }); const t = await r.text(); return t.indexOf(ALPHA) !== -1 && t.indexOf(BETA) !== -1; } catch (e) { return false; } };
  await H.until(found, 8000);
  const page = await H.providedPage(chrome);
  if (!page || page.error) { if (page && page.kid) X.page = page; return false; }
  X.page = page;
  await page.send('Page.navigate', { url: node.base + '/' });
  X.ready = await H.until(function () { return page.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  return X.ready ? true : false;
}, test.limit.slow, { why: 'it starts a node and a browser' });
test.run('create(container, {}) answers an object with a destroy', 0.2, async function () {
  if (!X.ready) return false;
  return (await ev(MOUNT('zzNone', {}))) === true || false;
}, test.limit.slow, { why: 'it loads the element in the page' });
test.run('mounted with no file, it shows the file picker, a search field, above its editor', 0.2, async function () {
  if (!X.ready) return false;
  return (await H.until(function () { return ev('!!' + IN('zzNone', 'input[id$=text]')).then(Boolean); }, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for the picker to be drawn' });
test.run('Save pressed with no job open saves nothing and says no job is open', 0.2, async function () {
  if (!X.ready) return false;
  if (!(await ev(PRESS_SAVE('zzNone')))) return false;
  const said = await H.until(function () { return ev('String((' + IN('zzNone', '[data-text="status"]') + ' || {}).textContent || "")').then(function (t) { return /no job is open/.test(String(t)); }); }, 5000);
  return !!said || false;
}, test.limit.slow, { why: 'it presses Save and waits for the editor to say why it saved nothing' });
test.run('with no job open its temperature and maxTokens fields are disabled', 0.2, async function () {
  if (!X.ready) return false;
  return (await ev('(function () { var t = ' + IN('zzNone', '[data-text="temperature"]') + ', m = ' + IN('zzNone', '[data-text="maxTokens"]') + '; return !!t && !!m && t.disabled === true && m.disabled === true; }())')) === true || false;
}, test.limit.slow, { why: 'it reads the fields in the page' });
test.run('the picker lists the planted jobs, by their paths, and no folder', 0.2, async function () {
  if (!X.ready) return false;
  await ev('(function () { var i = ' + IN('zzNone', 'input[id$=text]') + '; i.value = "zzJobs"; i.dispatchEvent(new Event("input", { bubbles: true })); return true; }())');
  const keys = function () { return ev('Array.prototype.slice.call(document.querySelectorAll("#zzNone tr[data-key]")).map(function (r) { return r.getAttribute("data-key"); })'); };
  const ok = await H.until(function () { return keys().then(function (k) { return Array.isArray(k) && k.indexOf(ALPHA) !== -1 && k.indexOf(BETA) !== -1; }); }, H.WAIT);
  const k = (await keys()) || [];
  return (!!ok && k.every(function (x) { return /\/cognitive\/job\/[^/]+\.json$/.test(x); })) || false;
}, test.limit.slow, { why: 'it types into the picker and waits for the rows' });
test.run('the picker lists no other file: not a notes.json, not a .md, not a json outside cognitive/job/', 0.2, async function () {
  if (!X.ready) return false;
  const k = (await ev('Array.prototype.slice.call(document.querySelectorAll("#zzNone tr[data-key]")).map(function (r) { return r.getAttribute("data-key"); })')) || [];
  return (k.length >= 2 && LEFT_OUT.every(function (x) { return k.indexOf(x) === -1; })) || false;
}, test.limit.quick);
test.run('mounted with a job\'s path, its prompt shows in an editable CodeMirror', 0.2, async function () {
  if (!X.ready) return false;
  if ((await ev(MOUNT('zzAlpha', { path: ALPHA }))) !== true) return false;
  const ok = await H.until(function () { return ev(CM('zzAlpha')).then(function (r) { return !!r && r.text === ALPHA_JOB.prompt; }); }, H.WAIT);
  const r = await ev(CM('zzAlpha'));
  return (!!ok && !!r && r.readOnly === false) || false;
}, test.limit.slow, { why: 'it mounts the editor and waits for the job to load' });
test.run('its temperature and its maxTokens show in their own fields, with the job\'s values, the fields enabled', 0.2, async function () {
  if (!X.ready) return false;
  const v = await ev('({ t: ' + IN('zzAlpha', '[data-text="temperature"]') + ' ? ' + IN('zzAlpha', '[data-text="temperature"]') + '.value : null, m: ' + IN('zzAlpha', '[data-text="maxTokens"]') + ' ? ' + IN('zzAlpha', '[data-text="maxTokens"]') + '.value : null, on: !!' + IN('zzAlpha', '[data-text="temperature"]') + ' && !' + IN('zzAlpha', '[data-text="temperature"]') + '.disabled && !' + IN('zzAlpha', '[data-text="maxTokens"]') + '.disabled })');
  return (!!v && Number(v.t) === ALPHA_JOB.temperature && Number(v.m) === ALPHA_JOB.maxTokens && v.on === true) || false;
}, test.limit.quick);
test.run('a changed temperature, saved, lands in the file, and the prompt and maxTokens stay as they were', 0.2, async function () {
  if (!X.ready) return false;
  if (!(await ev(SET('zzAlpha', 'temperature', 0.5))) || !(await ev(PRESS_SAVE('zzAlpha')))) return false;
  const ok = await H.until(function () { const j = onDisk(ALPHA); return Promise.resolve(!!j && j.temperature === 0.5); }, H.WAIT);
  const j = onDisk(ALPHA);
  return (!!ok && !!j && j.prompt === ALPHA_JOB.prompt && j.maxTokens === ALPHA_JOB.maxTokens) || false;
}, test.limit.slow, { why: 'it saves and waits for the file' });
test.run('a changed prompt, saved, lands in the file, and the temperature stays', 0.2, async function () {
  if (!X.ready) return false;
  if (!(await ev(SET_PROMPT('zzAlpha', 'Say alpha, twice.'))) || !(await ev(PRESS_SAVE('zzAlpha')))) return false;
  const ok = await H.until(function () { const j = onDisk(ALPHA); return Promise.resolve(!!j && j.prompt === 'Say alpha, twice.'); }, H.WAIT);
  const j = onDisk(ALPHA);
  return (!!ok && !!j && j.temperature === 0.5) || false;
}, test.limit.slow, { why: 'it saves and waits for the file' });
test.run('a temperature that is none (7), saved, is refused: the file is as it was, and the editor says so', 0.2, async function () {
  if (!X.ready) return false;
  const before = JSON.stringify(onDisk(ALPHA));
  if (!(await ev(SET('zzAlpha', 'temperature', 7))) || !(await ev(PRESS_SAVE('zzAlpha')))) return false;
  await H.until(function () { return ev('String((' + IN('zzAlpha', '[data-text="status"]') + ' || {}).textContent || "")').then(function (t) { return typeof t === 'string' && /7|temperature|refus|fail|not/i.test(t); }); }, 8000);
  const said = await ev('String((' + IN('zzAlpha', '[data-text="status"]') + ' || {}).textContent || "")');
  return (JSON.stringify(onDisk(ALPHA)) === before && typeof said === 'string' && said.length > 0 && /7|temperature|refus|fail|not/i.test(said)) || false;
}, test.limit.slow, { why: 'it saves a wrong value and waits for the editor to say it is refused' });
test.run('what the editor saves holds the members of cognitiveJob only', 0.2, function () {
  const j = onDisk(ALPHA);
  return (!!j && j.temperature === 0.5 && Object.keys(j).every(function (k) { return ['prompt', 'temperature', 'maxTokens'].indexOf(k) !== -1; })) || false;
}, test.limit.quick);
test.run('a job with a prompt alone shows its two fields empty, and saves with a temperature added', 0.2, async function () {
  if (!X.ready) return false;
  if ((await ev(MOUNT('zzBeta', { path: BETA }))) !== true) return false;
  if (!(await H.until(function () { return ev(CM('zzBeta')).then(function (r) { return !!r && r.text === BETA_JOB.prompt; }); }, H.WAIT))) return false;
  if (!(await ev(SET('zzBeta', 'temperature', 1))) || !(await ev(PRESS_SAVE('zzBeta')))) return false;
  const ok = await H.until(function () { const j = onDisk(BETA); return Promise.resolve(!!j && j.temperature === 1); }, H.WAIT);
  const j = onDisk(BETA);
  return (!!ok && !!j && j.prompt === BETA_JOB.prompt && !('maxTokens' in j)) || false;
}, test.limit.slow, { why: 'it mounts, saves and waits for the file' });
test.run('destroy leaves its container empty', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { window.e_zzAlpha.destroy(); return document.getElementById("zzAlpha").innerHTML; }())');
  return r === '' || false;
}, test.limit.quick);
