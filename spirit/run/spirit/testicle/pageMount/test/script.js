'use strict';
const SPIRIT = require('../../../script.js');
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
