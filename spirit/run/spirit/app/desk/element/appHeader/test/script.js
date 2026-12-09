'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const ADDRESS = '/DEBUG/spirit/app/desk/element/appHeader/test/appHeader-pinned.html';
const W = {};

test.run('Chrome is on this machine', 0.2, function () {
  W.chrome = H.findChrome();
  return !!W.chrome || false;
}, test.limit.quick);
test.run('a scratch node comes up with its DEBUG on', 0.2, async function () {
  W.node = await H.scratchNode();
  return (W.node.up && W.node.debug) || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.run('the page measures its header', 0.2, async function () {
  if (!W.chrome || !W.node || !W.node.up) return false;
  W.page = await H.chromePage(W.chrome);
  if (W.page.error) return false;
  await W.page.send('Page.navigate', { url: W.node.base + ADDRESS });
  await H.until(function () { return W.page.evaluate('typeof window.pinned === "function" && !!window.spirit').then(Boolean); }, H.WAIT);
  const s = await W.page.evaluate('window.pinned()').catch(function () { return ''; });
  try { W.m = JSON.parse(s); } catch (e) { W.m = null; }
  return !!W.m || false;
}, test.limit.slow, { why: 'it opens the page in Chrome and waits for it' });
test.run('the header sits at the top of its app\'s pane, right under the title bar', 0.2, function () {
  const m = W.m;
  if (!m) return false;
  return (m.paneTop >= m.titleBar && Math.abs(m.head.top - m.paneTop) <= 1) || false;
}, test.limit.quick);
test.run('the header overlaps nothing under it: the content starts below the header', 0.2, function () {
  const m = W.m;
  if (!m) return false;
  return m.content >= m.head.bottom - 1 || false;
}, test.limit.quick);
test.run('when the pane is scrolled, the header stays at its top', 0.2, function () {
  const m = W.m;
  if (!m) return false;
  return (m.scrolled > 0 && Math.abs(m.headAfterScroll - m.paneTop) <= 1) || false;
}, test.limit.quick);
test.after(function () {
  if (W.page && W.page.kid) W.page.kid.kill();
  if (W.node && W.node.child) W.node.child.kill();
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (W.node && W.node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(W.node); } catch (e) {  }
});
