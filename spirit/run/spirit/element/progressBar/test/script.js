'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
test.run('spirit/element/progressBar/script.js exposes an object holding progressBar, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/element/progressBar/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['progressBar'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
const SUBJECT = 'spirit/element/progressBar/script.js';
const FILE = path.join(RUN, SUBJECT);

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

let P = null;
const tagOf = function (html) { return (/<progress[^>]*>/.exec(html) || [''])[0]; };
const wordsOf = function (html) { return ((/<span class="job-manifest-note">([^<]*)<\/span>/.exec(html)) || [null, null])[1]; };

test.run('it runs on a window of its own and places itself at spirit.element.progressBar', 0.2, async function () {
  const win = { Math: Math, Number: Number, String: String, Promise: Promise };
  win.window = win;
  win.spirit = { element: {} };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: [SUBJECT] });
  win.spirit.requireScript(SUBJECT);
  await settle();
  P = ((win.spirit.element || {}).progressBar || {}).progressBar;
  return typeof P === 'function' || false;
}, test.limit.quick);

test.run('done of total draws a progress tag with max the total and value the done, the words done/total and the text', 0.2, function () {
  if (!P) return false;
  const h = P(3, 10, 'files');
  return (/max="10"/.test(tagOf(h)) && /value="3"/.test(tagOf(h)) && wordsOf(h) === '3/10 files' && /^<span class="progress-bar">/.test(h)) || false;
}, test.limit.quick);
test.run('with no text the words are done/total alone', 0.2, function () {
  if (!P) return false;
  return wordsOf(P(1, 2)) === '1/2' || false;
}, test.limit.quick);
test.run('total 0 shows indeterminate: a progress tag with no value, and the text alone', 0.2, function () {
  if (!P) return false;
  const h = P(5, 0, 'waiting');
  return (!/value=/.test(tagOf(h)) && !/max=/.test(tagOf(h)) && tagOf(h) !== '' && wordsOf(h) === 'waiting') || false;
}, test.limit.quick);
test.run('total 0 and no text shows the bar alone, with no words', 0.2, function () {
  if (!P) return false;
  const h = P(0, 0);
  return (tagOf(h) !== '' && wordsOf(h) === null) || false;
}, test.limit.quick);
test.run('the bar never runs past the total, nor below 0', 0.2, function () {
  if (!P) return false;
  const over = tagOf(P(12, 10)), under = tagOf(P(-4, 10));
  return (/value="10"/.test(over) && /value="0"/.test(under)) || false;
}, test.limit.quick);
test.run('the text is escaped, never markup', 0.2, function () {
  if (!P) return false;
  const h = P(1, 2, '<b>"x" & y</b>');
  return (h.indexOf('<b>') === -1 && h.indexOf('&lt;b&gt;&quot;x&quot; &amp; y&lt;/b&gt;') !== -1) || false;
}, test.limit.quick);
