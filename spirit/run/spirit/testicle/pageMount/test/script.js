'use strict';
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const M = SPIRIT.requireScript('spirit/testicle/pageMount/script.js');

test.run('it hands out WATCH, quietOf, loadMount and staged', 0.4, function () {
  return (typeof M.WATCH === 'string' && M.WATCH.length > 0 && typeof M.quietOf === 'function' && typeof M.loadMount === 'function' && typeof M.staged === 'function') || false;
}, test.limit.quick);
test.run('staged leaves a load whose mount page did not answer 200 as it was', 0.4, function () {
  const P = { stage: 'debug page', debugStatus: 404 };
  return (M.staged(P) === P && P.stage === 'debug page' && !P.noElement) || false;
}, test.limit.quick);
test.run('staged calls a load mounted when the mount page says mounted', 0.4, function () {
  const P = { stage: 'debug page', debugStatus: 200, report: { state: 'mounted', error: '' } };
  return (M.staged(P).stage === 'mounted') || false;
}, test.limit.quick);
test.run('staged calls a load no element when the script places or hands back no element with a create', 0.4, function () {
  const P = { stage: 'debug page', debugStatus: 200, report: { state: 'failed', error: 'it places no element with a create' } };
  return (M.staged(P).stage === 'no element' && P.noElement === true) || false;
}, test.limit.quick);
test.run('staged leaves a load that failed otherwise as it was', 0.4, function () {
  const P = { stage: 'debug page', debugStatus: 200, report: { state: 'failed', error: 'boom' } };
  return (M.staged(P).stage === 'debug page' && !P.noElement) || false;
}, test.limit.quick);
test.run('its loadMount loads a script alone on the mount page, counts only that load\'s errors, and takes its watch script off the page after', 0.4, async function () {
  const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
  const node = await H.providedNode({});
  const page = node.up ? await H.providedPage(H.findChrome()) : null;
  try {
    if (!node.up || !page || page.error || typeof M.loadMount !== 'function') return false;
    page.heard.push({ method: 'Runtime.consoleAPICalled', params: { type: 'error', args: [] } });
    const P = await M.loadMount({ stage: 'chrome', fail: false }, page, node, 'spirit/element/busyButton/script.js');
    await page.send('Page.navigate', { url: node.base + '/' });
    const settled = await H.until(function () { return page.evaluate('document.readyState === "complete"'); }, 20000);
    const watchGone = settled && (await page.evaluate('document["spirit/testicle/test/browser/pageRules"] === undefined')) === true;
    return (P.debugStatus === 200 && !!P.report && P.report.state === 'mounted' && Array.isArray(P.errors) && P.errors.length === 0 && watchGone) || false;
  } finally {
    try { if (page && page.sock) page.sock.close(); } catch (e) {  }
  }
}, test.limit.long, { why: 'it loads a script in Chrome on the provided node' });

const vm = require('vm');
const ELEMENT = 'spirit/zz/element/script';
const BRANCH = 'spirit/fs/script.js';
function XHR() {}
XHR.prototype.open = function () {};
XHR.prototype.send = function () {};
XHR.prototype.setRequestHeader = function () {};
XHR.prototype.addEventListener = function () {};
function watched() {
  const doc = { addEventListener: function () {}, removeEventListener: function () {}, getElementById: function () { return { report: null }; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; }, body: { click: function () {} } };
  const win = { document: doc, location: { search: '?module=' + ELEMENT }, URLSearchParams: URLSearchParams, setInterval: setInterval, clearInterval: clearInterval, setTimeout: setTimeout,
    addEventListener: function () {}, removeEventListener: function () {}, fetch: function () { return Promise.resolve({}); }, XMLHttpRequest: XHR, navigator: {}, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String, Error: Error, RegExp: RegExp };
  win.window = win;
  vm.createContext(win);
  vm.runInContext(M.WATCH, win, { filename: 'spiritWatch.js' });
  vm.runInContext('window.spirit = { element: {}, requireScript: function (p) { return { at: p }; } };', win, { filename: 'http://127.0.0.1/spirit/zz/page/setup.js' });
  const asker = function (rel) { return vm.runInContext('(function (p, n) { for (var i = 0; i < n; i += 1) window.spirit.requireScript(p); })', win, { filename: 'http://127.0.0.1/' + rel }); };
  return { W: doc['spirit/testicle/test/browser/pageRules'].watch, element: asker(ELEMENT + '.js'), other: asker('spirit/zz/other/script.js') };
}
test.run('the watch records a path the element under test asks itself, and nothing another script asks', 0.5, function () {
  const w = watched();
  w.other('spirit/time/script.js', 3);
  w.element(BRANCH, 1);
  return (w.W.asked.indexOf(BRANCH) !== -1 && w.W.asked.indexOf('spirit/time/script.js') === -1 && w.W.unjudged.length === 0) || false;
}, test.limit.quick);
test.run('a path the element asked first stays recorded as its own however often others ask it after, and is never not judged', 0.5, function () {
  const w = watched();
  w.element(BRANCH, 1);
  w.other(BRANCH, 30);
  w.element(BRANCH, 5);
  return (w.W.asked.filter(function (p) { return p === BRANCH; }).length === 1 && w.W.unjudged.indexOf(BRANCH) === -1) || false;
}, test.limit.quick);
test.run('a path other scripts asked past the watch\'s 20 walks before the element asked it is recorded as not judged, not as the element\'s own', 0.6, function () {
  const w = watched();
  w.other(BRANCH, 25);
  w.element(BRANCH, 1);
  return (w.W.unjudged.indexOf(BRANCH) !== -1 && w.W.asked.indexOf(BRANCH) === -1) || false;
}, test.limit.quick);
test.run('a path other scripts asked fewer times than the walks before the element asked it is still recorded as the element\'s own', 0.5, function () {
  const w = watched();
  w.other(BRANCH, 19);
  w.element(BRANCH, 1);
  return (w.W.asked.indexOf(BRANCH) !== -1 && w.W.unjudged.length === 0) || false;
}, test.limit.quick);
