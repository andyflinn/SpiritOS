'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

function plain(l, label) { return !!l && l.disabled === false && l.kids === 0 && l.text === label; }
function busy(l, label) { return !!l && l.disabled === true && !!l.spin && l.spin.width > 0 && l.spin.height > 0 && l.label === label && l.labelLeft !== null && l.spin.right <= l.labelLeft + 1 && l.animation !== 'none' && l.shellSheet === true; }

const ADDRESS = '/spirit/element/busyButton/test/busyButton-pressed.html';
const W = {};
let m = null;
test.run('spirit/element/busyButton/script.js exists', 0.2, function () {
  return (fs.existsSync(FILE)) ? true : false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  W.chrome = H.findChrome();
  return !!W.chrome || false;
}, test.limit.quick);
test.run('the node testicle provides is there with its DEBUG on', 0.2, async function () {
  W.node = await H.providedNode();
  return (W.node.up && W.node.debug) || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
test.run('the page presses its buttons', 0.2, async function () {
  if (!W.chrome || !W.node || !W.node.up) return false;
  W.page = await H.providedPage(W.chrome);
  if (W.page.error) return false;
  await W.page.send('Page.navigate', { url: W.node.base + ADDRESS });
  await H.until(function () { return W.page.evaluate('typeof window.pressed === "function" && !!window.spirit').then(Boolean); }, H.WAIT);
  const s = await W.page.evaluate('window.pressed()').catch(function () { return ''; });
  try { m = JSON.parse(s); } catch (e) { m = null; }
  return !!m || false;
}, test.limit.slow, { why: 'it opens the page in Chrome and waits for it' });
test.after(function () {
  if (W.page && W.page.kid) W.page.kid.kill();
  if (W.node && W.node.child) W.node.child.kill();
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (W.node && W.node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(W.node); } catch (e) {  }
});
test.run('it adds busyButton with its create and its attach to window.spirit.element', 0.2, function () {
  if (!m) return false;
  return (m.made) ? true : false;
}, test.limit.quick);
test.run('create answers a button of type button, appended to the container it is given', 0.2, function () {
  if (!m) return false;
  return (m.create.button && m.create.appended) ? true : false;
}, test.limit.quick);
test.run('its title and class are put on it', 0.2, function () {
  if (!m) return false;
  return (m.create.title === 'ask the provider' && /\bmy-ask\b/.test(m.create.className)) ? true : false;
}, test.limit.quick);
test.run('before a press it is plain: enabled, its label alone', 0.2, function () {
  if (!m) return false;
  return (plain(m.create.before, 'Ask')) ? true : false;
}, test.limit.quick);
test.run('the press runs the request once', 0.2, function () {
  if (!m) return false;
  return (m.waiting.runs === 1) ? true : false;
}, test.limit.quick);
test.run('it greys out: disabled while it waits', 0.2, function () {
  if (!m) return false;
  return (m.waiting.disabled === true) ? true : false;
}, test.limit.quick);
test.run('an icon shows left of its label, and the label is still said', 0.2, function () {
  if (!m) return false;
  return (!!m.waiting.spin && m.waiting.spin.width > 0 && m.waiting.label === 'Ask' && m.waiting.labelLeft !== null && m.waiting.spin.right <= m.waiting.labelLeft + 1) ? true : false;
}, test.limit.quick);
test.run('the icon turns, by a keyframes rule of shell.css, the one sheet', 0.2, function () {
  if (!m) return false;
  return (m.waiting.animation !== 'none' && m.waiting.shellSheet === true) ? true : false;
}, test.limit.quick);
test.run('the element adds no sheet and no style of its own', 0.2, function () {
  if (!m) return false;
  return (m.sheets.after === m.sheets.before && m.sheets.stylesAfter === m.sheets.stylesBefore) ? true : false;
}, test.limit.quick);
test.run('pressed again while it waits, by a click and by a dispatched event: no request is sent twice', 0.2, function () {
  if (!m) return false;
  return (m.secondPress === 1) ? true : false;
}, test.limit.quick);
test.run('once the answer has come it is enabled, with no icon and its label', 0.2, function () {
  if (!m) return false;
  return (plain(m.answered, 'Ask')) ? true : false;
}, test.limit.quick);
test.run('the next press after the answer runs the request again', 0.2, function () {
  if (!m) return false;
  return (m.again === 2) ? true : false;
}, test.limit.quick);
test.run('a refusal, the promise rejecting, makes it plain again too', 0.2, function () {
  if (!m) return false;
  return (busy(m.refusedWaiting, 'Grant') && plain(m.refused, 'Grant')) ? true : false;
}, test.limit.quick);
test.run('a request that throws as it is called leaves it plain', 0.2, function () {
  if (!m) return false;
  return (plain(m.thrown, 'Throw')) ? true : false;
}, test.limit.quick);
test.run('a request that answers no promise leaves it plain', 0.2, function () {
  if (!m) return false;
  return (plain(m.atOnce, 'Now')) ? true : false;
}, test.limit.quick);
test.run('a request that answers no promise marks nothing, not even in the instant of its press', 0.2, function () {
  if (!m) return false;
  return (plain(m.atOnceNow, 'Now')) ? true : false;
}, test.limit.quick);
test.run('a second press at once, on a request that answers no promise, runs it again', 0.2, function () {
  if (!m) return false;
  return (m.nowRuns === 2) ? true : false;
}, test.limit.quick);
test.run('a refusal and a throw reach no further: nothing unhandled in the page', 0.2, function () {
  if (!m) return false;
  return (m.heard.unhandled === 0 && m.heard.errors === 0) ? true : false;
}, test.limit.quick);
test.run('attach answers the button it was handed', 0.2, function () {
  if (!m) return false;
  return (m.attach.same) ? true : false;
}, test.limit.quick);
test.run('an attached button, pressed, waits as a made one does, its own text the label, then is plain again', 0.2, function () {
  if (!m) return false;
  return (busy(m.attach.waiting, 'Reload') && plain(m.attach.answered, 'Reload')) ? true : false;
}, test.limit.quick);
