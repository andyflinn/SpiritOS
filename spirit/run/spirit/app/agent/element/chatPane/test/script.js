'use strict';

// spirit/run/spirit/app/agent/element/chatPane/test/script.js
// The tests of spirit/app/agent/element/chatPane/script.js, and of no other module (spec: ./chatPane.md; goal/G41.26). Asked of a real
// browser, since a title pinned to the top, an input row pinned to the bottom and a log filling between are layout:
// ./chatPane-laid.html, on a scratch node with its DEBUG on, puts the chat pane in a centre of a stated size.
// One test.run per test (goal/G47.2).

// spirit.js first (goal/G47.1 box v73).
require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

const near = function (a, b) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 2; };

const ADDRESS = '/DEBUG/spirit/app/agent/element/chatPane/test/chatPane-laid.html';
// What the tests make, for the tests after them.
const X = { node: null, page: null, m: null };
test.after(function () {
  const page = X.page, node = X.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) { /* left */ }
  try { if (node && node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* left */ }
});

test.run('spirit/app/agent/element/chatPane/script.js exists', 0.2, function () {
  return fs.existsSync(FILE) ? true : false;
}, test.limit.quick);
// Andy, box: "NO component from \"desk\" will be used."
test.run('chatPane.js uses no component of the desk: its code names none', 0.2, function () {
  const code = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '') : '';
  return fs.existsSync(FILE) && !/desk/i.test(code) ? true : false;
}, test.limit.quick);

// ── /spirit/app/agent/element/chatPane/test/chatPane-laid.html: the chat pane in a centre of 500 by 400 ──
test.run('a scratch node comes up with its DEBUG on, and chatPane-laid.html is measured in Chrome', 0.2, async function () {
  const chrome = H.findChrome();
  if (!chrome) return false;
  const node = X.node = await H.scratchNode();
  if (!node.up || !node.debug) return false;
  const page = X.page = await H.chromePage(chrome);
  if (page.error) return false;
  await page.send('Page.navigate', { url: node.base + ADDRESS });
  await H.until(function () { return page.evaluate('typeof window.laid === "function" && !!window.spirit').then(Boolean); }, H.WAIT);
  const s = await page.evaluate('window.laid()').catch(function () { return ''; });
  let m = null;
  try { m = JSON.parse(s); } catch (e) { m = null; }
  X.m = m;
  return m ? true : false;
// A scratch node comes up inside this one: the long limit, as every world that boots one has (it hung at the slow one).
}, test.limit.long, { why: 'it starts a scratch node and opens a page in Chrome' });
test.run('chatPane.js adds chatPane.create, taking a container and a persona, at window.spirit.app.agent.element.chatPane', 0.2, function () {
  if (!X.m) return false;
  return X.m.made ? true : false;
}, test.limit.quick);
test.run('create answers the pane, drawn into the container it is given', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.answered && m.appended ? true : false;
}, test.limit.quick);

// ── its title, pinned to the top ──
// "titled: \"💬 Chat with <selected-persona-label>\". The title is pinned to the top of the center pane."
// The title row sets its icon apart from its words by its own gap, as every pane title does, so a space there is not asked.
test.run('the pane\'s title is 💬 Chat with, followed by the persona\'s label', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.titleText.replace(/^💬\s*/, '💬 ') === '💬 Chat with Ada <the reviewer>' ? true : false;
}, test.limit.quick);
test.run('the persona\'s label is escaped in the title', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return (/Ada &lt;the reviewer&gt;/).test(m.titleHtml) ? true : false;
}, test.limit.quick);
test.run('the title is at the top of the centre', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return !!m.title && near(m.title.top, m.centre.top) ? true : false;
}, test.limit.quick);
// Andy, on G41.26: "the title row in the chat panel (center or workBench) must have the same font size as all other
// pane-titles in the agent UI".
test.run('the page draws a pane title of the agent tables to measure against', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.paneTitleSize ? true : false;
}, test.limit.quick);
test.run('the pane\'s title has the font size of every other pane title of the agent UI', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return !!m.titleSize && m.titleSize === m.paneTitleSize ? true : false;
}, test.limit.quick);

// ── its input row, pinned to the bottom ──
// "pinned to the bottom or that pane is a input block, which contains, for now a chat input line ... and a send
// button on the right edge of that row."
test.run('the input row is at the bottom of the centre', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return !!m.row && near(m.row.bottom, m.centre.bottom) ? true : false;
}, test.limit.quick);
test.run('the Send button is at the row\'s right edge, with the input line left of it', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return !!m.send && !!m.row && near(m.send.right, m.row.right) && !!m.input && m.input.right <= m.send.left + 1 ? true : false;
}, test.limit.quick);

// ── the log fills the space between, and scrolls ──
// "the space between the Title row and the Chat input row is filled by an upward scrolling chat log."
test.run('the log fills from below the title to above the input row', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return !!m.log && !!m.title && !!m.row && near(m.log.top, m.title.bottom) && near(m.log.bottom, m.row.top) && m.log.h > 0 ? true : false;
}, test.limit.quick);
test.run('the log scrolls in itself', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return (/^(auto|scroll)$/).test(m.logOverflow) ? true : false;
}, test.limit.quick);

// ── Enter and Shift+Enter ──
// "which sends when Enter is pressed, and adds \"\n\" when SHIFT.Enter is pressed". How the chat works is out of
// scope ("how the chat will work, is oos for this item"): Enter is the send, so its newline is held back.
test.run('the input line is a textarea, so it takes a newline', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.multiLine ? true : false;
}, test.limit.quick);
test.run('Enter is held back from the line, because it is the send', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.enterHeld === true ? true : false;
}, test.limit.quick);
test.run('Shift+Enter is left to the line, which adds the newline', 0.2, function () {
  const m = X.m;
  if (!m || !m.made) return false;
  return m.shiftHeld === false ? true : false;
}, test.limit.quick);

// ── THE CHAT WORKS (goal/G49.48; Andy: "of course I want to see a working ai chat in agent.") ──
// A scratch node with the agent on, a stand-in provider on this machine, one headless Chrome with the pane mounted on the node's
// own page: judged by what the provider is asked and what the pane shows.
{
const NODE = require('../../../../../script.js').requireScript('spirit/testicle/headLessChrome/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = NODE;
const N = { node: null, chrome: null, one: '', other: '', persona: '' };

const STAND = { server: null, port: 0, asked: [], slow: '', lists: { '/v1/models': ['m-one', 'm-two'], '/other/v1/models': ['m-other'] } };
const parsedBody = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    const b = parsedBody(raw) || {};
    STAND.asked.push({ url: q.url, body: b });
    s.writeHead(200, { 'content-type': 'application/json' });
    if (STAND.slow === q.url) { const late = setTimeout(function () { s.end(JSON.stringify({ object: 'list', data: [] })); }, 20000); late.unref(); return; }
    if (STAND.lists[q.url]) { s.end(JSON.stringify({ object: 'list', data: STAND.lists[q.url].map(function (id) { return typeof id === 'string' ? { id: id } : id; }) })); return; }
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    const n = STAND.asked.filter(function (x) { return /completions$/.test(x.url); }).length;
    const answer = function () { s.end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: 'replyword' + n }, finish_reason: 'stop' }] })); };
    if (said.indexOf('slowline') !== -1) setTimeout(answer, 2500); else answer();
  });
}

const SYSTEM = 'you are the persona of the red';
// A search answers each row as {key, label}, the label the shown fields in JSON text, as the agent's tables always have.
const shownRow = function (i) { let o = {}; try { o = JSON.parse(i.label); } catch (e) { o = {}; } return Object.assign({ id: i.key }, o); };
test.after(async function () {
  try { if (N.chrome && N.chrome.kid) N.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (STAND.server) STAND.server.close(); } catch (e) { /* gone */ }
  try { if (N.node) await N.node.release(); } catch (e) { /* gone */ }
});
async function call(name, args) {
  if (!N.node || !N.node.up) return null;
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    return r.status === 200 ? await r.json() : null;
  } catch (e) { return null; }
}
const page = function (x) { return N.chrome && N.chrome.evaluate ? N.chrome.evaluate(x) : Promise.resolve(undefined); };
const text = async function () { return String(await page("(document.getElementById('chat') || {}).innerText || ''")); };
const chats = function () { return STAND.asked.filter(function (x) { return /completions$/.test(x.url); }); };
// A line typed in the pane's input and sent with Enter.
const send = function (line) {
  return page("(function () { var i = document.querySelector('#chat textarea') || document.querySelector('#chat input[type=text]'); if (!i) return false; i.focus(); i.value = '" + line + "'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); return true; })()");
};

test.run('a scratch node with the agent, a persona with a model, and the chat pane drawn in Chrome', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  N.node = await scratchNode({ servers: ['spirit.app.agent'] });
  if (!N.node || !N.node.up) return false;
  await until(async function () { return !!(await call('spirit.app.agent.DEBUG', {})); }, 30000);
  const p = await call('spirit.provider.add', { icon: '🦙', label: 'local', url: at + '/v1' });
  const q = await call('spirit.provider.add', { icon: '🦙', label: 'other', url: at + '/other/v1' });
  await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (p || {}).id, icon: '🅰', label: 'one', default: true });
  const two = await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (q || {}).id, icon: '🅱', label: 'two' });
  N.other = (two || {}).id || '';
  await call('spirit.app.agent.model', { op: 'fill' });
  const found = await call('spirit.app.agent.model', { op: 'search', text: 'm-other' });
  const model = found && found.items && found.items.map(shownRow).filter(function (i) { return i.label === 'm-other'; })[0];
  const made = await call('spirit.app.agent.persona', { op: 'add', icon: '🧙', label: 'red persona', persona: SYSTEM, model: (model || {}).id });
  N.persona = (made || {}).id || '';
  N.chrome = await chromePage(findChrome());
  if (!N.chrome || N.chrome.error) return false;
  await N.chrome.send('Page.navigate', { url: N.node.base + '/' });
  await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  const drawn = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/chatPane/script.js'); }).then(function (C) { var d = document.createElement('div'); d.id = 'chat'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d); C.create(d, { persona: { id: '" + N.persona + "', label: 'red persona' } }); return true; }, function () { return false; })");
  await sleep(1500);
  return (N.persona !== '' && drawn === true) || false;
}, test.limit.slow, { why: 'a node, the agent server and a browser are started' });
test.run('a line sent goes to the pairing of the persona\'s model, naming that model', 0.2, async function () {
  const sent = await send('firstline');
  const came = await until(function () { return Promise.resolve(chats().length === 1); }, 8000);
  const a = chats()[0];
  return (sent === true && !!came && a.url === '/other/v1/chat/completions' && a.body.model === 'm-other') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('it carries the persona\'s text as system, then the line', 0.2, function () {
  const a = chats()[0];
  const m = (a && a.body.messages) || [];
  return (m.length === 2 && m[0].role === 'system' && m[0].content === SYSTEM && m[1].role === 'user' && m[1].content === 'firstline') || false;
}, test.limit.quick);
test.run('the pane shows the line and the answer', 0.2, async function () {
  return (await until(async function () { const t = await text(); return t.indexOf('firstline') !== -1 && t.indexOf('replyword1') !== -1; }, 8000)) || false;
}, test.limit.slow, { why: 'the page draws the answer' });
test.run('the next line carries the conversation so far', 0.2, async function () {
  await send('secondline');
  await until(function () { return Promise.resolve(chats().length === 2); }, 8000);
  const m = (chats()[1] && chats()[1].body.messages) || [];
  return (m.map(function (x) { return x.role; }).join(',') === 'system,user,assistant,user' && m[1].content === 'firstline' && m[2].content === 'replyword1' && m[3].content === 'secondline') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('while it waits, the pane names the model it waits for', 0.2, async function () {
  await until(async function () { return (await text()).indexOf('replyword2') !== -1; }, 8000);
  await send('slowline');
  await until(function () { return Promise.resolve(chats().length === 3); }, 8000);
  await sleep(400);
  const t = await text();
  return (chats().length === 3 && t.indexOf('replyword3') === -1 && t.indexOf('m-other') !== -1) || false;
}, test.limit.slow, { why: 'the stand-in answers late' });
// ASKED BEFORE IT IS SENT (goal/G49.48, box v13, point 13: "the chat asks the provider which models it has loaded. If the
// provider says and the persona's model is not loaded, the chat says so, names the loaded one, and sends only when Andy
// sends again"). The stand-in marks its list as Unsloth does: loaded true, status loaded.
const OTHER = '/other/v1/models';
const NOTLOADED = [{ id: 'm-other', loaded: false }, { id: 'm-busy', loaded: true, status: 'loaded' }];
const lastAsk = function (from) { return STAND.asked.slice(from).map(function (x) { return x.url; }); };
const lines = function (a, line) { return ((a && a.body.messages) || []).filter(function (x) { return x.content === line; }).length; };
test.run('with the persona\'s model not loaded, a line sent is held back and the pane names the loaded model', 0.2, async function () {
  await until(async function () { return (await text()).indexOf('replyword3') !== -1; }, 8000);
  STAND.lists[OTHER] = NOTLOADED;
  const n = chats().length;
  const from = STAND.asked.length;
  await send('heldline');
  const named = await until(async function () { return (await text()).indexOf('m-busy') !== -1; }, 8000);
  await sleep(500);
  return (!!named && lastAsk(from).indexOf(OTHER) !== -1 && chats().length === n) || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('sent again, the line goes, once, to the persona\'s model', 0.2, async function () {
  const n = chats().length;
  await send('heldline');
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 8000);
  await sleep(500);
  const a = chats()[n];
  const m = (a && a.body.messages) || [];
  return (chats().length === n + 1 && a.body.model === 'm-other' && m.length > 0 && m[m.length - 1].content === 'heldline' && lines(a, 'heldline') === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('with the persona\'s model loaded, the provider is asked first and the line goes at once', 0.2, async function () {
  await sleep(500);
  STAND.lists[OTHER] = [{ id: 'm-other', loaded: true, status: 'loaded' }, { id: 'm-busy', loaded: false }];
  const n = chats().length;
  const from = STAND.asked.length;
  await send('readyline');
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 8000);
  const urls = lastAsk(from);
  return (chats().length === n + 1 && urls.indexOf(OTHER) !== -1 && urls.indexOf(OTHER) < urls.indexOf('/other/v1/chat/completions')) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a provider that does not answer which is loaded gets the line within a few seconds, and the pane says it could not check', 0.2, async function () {
  await sleep(500);
  STAND.slow = OTHER;
  const n = chats().length;
  await send('blindslowline');
  const went = await until(function () { return Promise.resolve(chats().length === n + 1); }, 12000);
  const said = await until(async function () { return /(could not|couldn't) check/i.test(await text()); }, 8000);
  STAND.slow = '';
  STAND.lists[OTHER] = ['m-other'];
  return (!!went && !!said) || false;
}, test.limit.long, { why: 'it waits out a provider that does not answer' });
test.run('with the pairing deleted, a line sent is refused and the pane says why', 0.2, async function () {
  await sleep(3500); // the line before is answered late, and a send while waiting is not taken
  const d = await call('spirit.provider.offer.delete', { id: N.other });
  const n = chats().length;
  await send('lastline');
  const said = await until(async function () { return /pairing|offer/i.test((await text()).split('lastline')[1] || ''); }, 8000);
  return (!!d && n > 0 && !!said && chats().length === n) || false;
}, test.limit.slow, { why: 'the node answers the refusal' });
}
