'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const ADDRESS = '/spirit/element/faceForm/test/faceForm-laid.html';
const W = {};
let m = null;
let code, rPane, rFixed, of, n;
test.run('it loads the rowForm itself', 0.2, function () {
  code = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8').replace(/\/\/.*$/gm, '');
  return (/spirit\.requireScript\(\s*['"]spirit\/element\/rowForm\/script\.js['"]/.test(code) ||
    (/function keepAnswer\(p\)[\s\S]*?spirit\.requireScript\(p\)/.test(code) && /keepAnswer\(\s*['"]spirit\/element\/rowForm\/script\.js['"]\s*\)/.test(code))) ? true : false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  W.chrome = H.findChrome();
  return !!W.chrome || false;
}, test.limit.quick);
test.run('the node testicle provides is there with its DEBUG on', 0.2, async function () {
  W.node = await H.providedNode();
  return (W.node.up && W.node.debug) || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
test.run('the page lays out its forms', 0.2, async function () {
  if (!W.chrome || !W.node || !W.node.up) return false;
  W.page = await H.providedPage(W.chrome);
  if (W.page.error) return false;
  await W.page.send('Page.navigate', { url: W.node.base + ADDRESS });
  await H.until(function () { return W.page.evaluate('typeof window.laid === "function" && !!window.spirit').then(Boolean); }, H.WAIT);
  const s = await W.page.evaluate('window.laid()').catch(function () { return ''; });
  try { m = JSON.parse(s); } catch (e) { m = null; }
  return !!m && !!m.made || false;
}, test.limit.slow, { why: 'it opens the page in Chrome and waits for it' });
test.after(function () {
  if (W.page && W.page.kid) W.page.kid.kill();
  if (W.node && W.node.child) W.node.child.kill();
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (W.node && W.node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(W.node); } catch (e) {  }
});
test.run('it draws one rowForm, with its icon ❓ and its button Ask', 0.2, function () {
  if (!m) return false;
  rPane = m.pane || {};
  return (rPane.forms === 1 && rPane.icon === '❓' && rPane.button === 'Ask') ? true : false;
}, test.limit.quick);
test.run('its span holds the relay dropdown, then the face name input, and nothing else', 0.2, function () {
  if (!m) return false;
  return ((rPane.span || []).length === 2 && rPane.span[0].tag === 'SELECT' && rPane.span[1].tag === 'INPUT' && rPane.span[1].type === 'text') ? true : false;
}, test.limit.quick);
test.run('the dropdown offers the relays this node is seated on and faceable, to pick, and not Delta, seated and not faceable', 0.2, function () {
  if (!m) return false;
  return (!!(rPane.span || [])[0] && JSON.stringify(rPane.span[0].options) === JSON.stringify(['wss://b.example', 'wss://c.example']) && rPane.span[0].disabled === false) ? true : false;
}, test.limit.quick);
test.run('the words Relay and Face name are gone from the bubble', 0.2, function () {
  if (!m) return false;
  return (rPane.forms === 1 && !/\bRelay\b|Face name/.test(rPane.bubbleWords || '')) ? true : false;
}, test.limit.quick);
test.run('its title, A face name on one relay, stands above the bubble', 0.2, function () {
  if (!m) return false;
  return (rPane.titleAbove) ? true : false;
}, test.limit.quick);
test.run('what this node holds on the relay stands below the bubble, not in it', 0.2, function () {
  if (!m) return false;
  return (rPane.holdsBelow) ? true : false;
}, test.limit.quick);
test.run('its Ask is the rowForm\'s button, the only one', 0.2, function () {
  if (!m) return false;
  return (rPane.forms === 1 && rPane.others === 0) ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay, it draws one rowForm, with its icon ❓ and its button Ask', 0.2, function () {
  if (!m) return false;
  rFixed = m.fixed || {};
  return (rFixed.forms === 1 && rFixed.icon === '❓' && rFixed.button === 'Ask') ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay: its span holds the relay dropdown, then the face name input, and nothing else', 0.2, function () {
  if (!m) return false;
  return ((rFixed.span || []).length === 2 && rFixed.span[0].tag === 'SELECT' && rFixed.span[1].tag === 'INPUT' && rFixed.span[1].type === 'text') ? true : false;
}, test.limit.quick);
test.run('the dropdown holds its one relay, fixed', 0.2, function () {
  if (!m) return false;
  return (!!(rFixed.span || [])[0] && JSON.stringify(rFixed.span[0].options) === JSON.stringify(['wss://c.example']) && rFixed.span[0].disabled === true) ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay: the words Relay and Face name are gone from the bubble', 0.2, function () {
  if (!m) return false;
  return (rFixed.forms === 1 && !/\bRelay\b|Face name/.test(rFixed.bubbleWords || '')) ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay: its title, A face name on one relay, stands above the bubble', 0.2, function () {
  if (!m) return false;
  return (rFixed.titleAbove) ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay: what this node holds on the relay stands below the bubble, not in it', 0.2, function () {
  if (!m) return false;
  return (rFixed.holdsBelow) ? true : false;
}, test.limit.quick);
test.run('fixed to its one relay: its Ask is the rowForm\'s button, the only one', 0.2, function () {
  if (!m) return false;
  return (rFixed.forms === 1 && rFixed.others === 0) ? true : false;
}, test.limit.quick);
test.run('offers says a seated faceable relay can be offered', 0.2, function () {
  if (!m) return false;
  of = m.offers || {};
  return (of.faceable === true) ? true : false;
}, test.limit.quick);
test.run('offers says a seated relay that is not faceable cannot be offered', 0.2, function () {
  if (!m) return false;
  return (of.notFaceable === false) ? true : false;
}, test.limit.quick);
test.run('with no relay this node is seated on and faceable, it draws nothing: Alpha faceable with no seat, Delta seated and not faceable', 0.2, function () {
  if (!m) return false;
  n = m.none || {};
  return (n.forms === 0 && n.text === '' && n.kids === 0) ? true : false;
}, test.limit.quick);
test.run('pressed with a face name, Ask stays busy while the relay is asked: disabled, with its turning mark', 0.2, function () {
  if (!m || !m.asking) return false;
  return (m.asking.disabled === true && m.asking.mark === true) ? true : false;
}, test.limit.quick);
test.run('pressed with no face name, it says so on a line below the bubble, not in it', 0.2, function () {
  if (!m) return false;
  return (/a face name is needed/.test(m.said || '') && m.saidBelow) ? true : false;
}, test.limit.quick);
