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
// goal/G49.54, Andy: "the agent-chat input, please 6em high, and all the controls and buttons on a row below it".
test.run('the input line is 6em high, as its own font draws an em', 0.2, function () {
  const m = X.m;
  if (!m || !m.made || !m.input || !(m.inputFont > 0)) return false;
  return m.input.h >= 6 * m.inputFont - 2 && m.input.h <= 6 * m.inputFont + 24 ? true : false;
}, test.limit.quick);
test.run('every button of the pane, Send among them, stands on a row below the input line', 0.2, function () {
  const m = X.m;
  if (!m || !m.made || !m.send || !m.input || !Array.isArray(m.buttons) || !m.buttons.length) return false;
  return m.buttons.every(function (b) { return b.top >= m.input.bottom - 1; }) && m.send.top >= m.input.bottom - 1 ? true : false;
}, test.limit.quick);
test.run('the row of controls is inside the input block, at the bottom of the centre', 0.2, function () {
  const m = X.m;
  if (!m || !m.made || !m.send || !m.row) return false;
  return near(m.send.bottom, m.row.bottom) || m.send.bottom <= m.row.bottom + 1 ? near(m.row.bottom, m.centre.bottom) : false;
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
    // A line carrying failline is refused by the provider: a send that fails.
    if (/completions$/.test(q.url) && Array.isArray(b.messages) && b.messages.length && String(b.messages[b.messages.length - 1].content).indexOf('failline') !== -1) { s.writeHead(500, { 'content-type': 'application/json' }); s.end('{"error":{"message":"planted failure"}}'); return; }
    s.writeHead(200, { 'content-type': 'application/json' });
    if (STAND.slow === q.url) { const late = setTimeout(function () { s.end(JSON.stringify({ object: 'list', data: [] })); }, 20000); late.unref(); return; }
    if (STAND.lists[q.url]) { s.end(JSON.stringify({ object: 'list', data: STAND.lists[q.url].map(function (id) { return typeof id === 'string' ? { id: id } : id; }) })); return; }
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    const n = STAND.asked.filter(function (x) { return /completions$/.test(x.url); }).length;
    const answer = function () { s.end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: 'replyword' + n }, finish_reason: 'stop' }] })); };
    if (said.indexOf('stopline') !== -1) { setTimeout(answer, 7000).unref(); return; }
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
  await call('spirit.app.agent.model.fill', {});
  const found = await call('spirit.app.agent.model.search', { text: 'm-other' });
  const model = found && found.items && found.items.map(shownRow).filter(function (i) { return i.label === 'm-other'; })[0];
  const made = await call('spirit.app.agent.persona.add', { icon: '🧙', label: 'red persona', persona: SYSTEM, model: (model || {}).id });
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
// goal/G49.49, box point 15 and test 12 (Andy: "ask on the first line and when an error occurs, then ask again"): "The persona
// chat asks which model the provider has loaded before a chat's first line, before the first line to another model, and before
// the next line after a send that failed or could not check; other lines go unasked."
const OTHERLIST = '/other/v1/models';
const completionsAt = function () { return STAND.asked.map(function (x, i) { return /completions$/.test(x.url) ? i : -1; }).filter(function (i) { return i !== -1; }); };
const asksIn = function (from, url) { return STAND.asked.slice(from).filter(function (x) { return x.url === url; }).length; };
test.run('a chat\'s second line goes without asking which model is loaded', 0.2, function () {
  const at = completionsAt();
  if (at.length !== 2) return false;
  return STAND.asked.slice(at[0] + 1, at[1]).every(function (x) { return x.url !== OTHERLIST; }) || false;
}, test.limit.quick);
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
// The chat closed and drawn anew for the persona: a chat with no line yet.
const redrawn = async function () {
  await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/chatPane/script.js'); }).then(function (P) { var old = document.getElementById('chat'); if (old) old.remove(); var d = document.createElement('div'); d.id = 'chat'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d); P.create(d, { persona: { id: '" + N.persona + "', label: 'red persona' } }); return true; })");
  await sleep(1500);
};
const lines = function (a, line) { return ((a && a.body.messages) || []).filter(function (x) { return x.content === line; }).length; };
test.run('with the persona\'s model not loaded, a line sent is held back and the pane names the loaded model', 0.2, async function () {
  await until(async function () { return (await text()).indexOf('replyword3') !== -1; }, 8000);
  STAND.lists[OTHER] = NOTLOADED;
  await redrawn();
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
  await redrawn();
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
  await redrawn();
  const n = chats().length;
  await send('blindslowline');
  const went = await until(function () { return Promise.resolve(chats().length === n + 1); }, 12000);
  const said = await until(async function () { return /(could not|couldn't) check/i.test(await text()); }, 8000);
  STAND.slow = '';
  STAND.lists[OTHER] = ['m-other'];
  return (!!went && !!said) || false;
}, test.limit.long, { why: 'it waits out a provider that does not answer' });
// A line sent and its answer awaited; answers how often url was asked for it.
const asksFor = async function (line, url) {
  const n = chats().length;
  const from = STAND.asked.length;
  await send(line);
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 12000);
  await until(async function () { return (await text()).indexOf('replyword' + (n + 1)) !== -1; }, 8000);
  await sleep(300);
  return chats().length === n + 1 ? asksIn(from, url) : -1;
};
// A line the provider refuses, and the refusal shown.
const failed = async function (line) {
  const n = chats().length;
  await send(line);
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 12000);
  await until(async function () { return (await text()).indexOf('planted failure') !== -1; }, 8000);
  await sleep(300);
  return chats().length === n + 1;
};
test.run('after a line it could not check, the next asks again, and the one after goes unasked', 0.2, async function () {
  await sleep(3500); // the line before is answered late, and a send while waiting is not taken
  const again = await asksFor('afterblind', OTHER);
  const quiet = await asksFor('quietone', OTHER);
  return (again === 1 && quiet === 0) || false;
}, test.limit.long, { why: 'lines go out and back' });
test.run('after a send that failed, the next line asks again, and the one after goes unasked', 0.2, async function () {
  const went = await failed('failline1');
  const again = await asksFor('afterfail', OTHER);
  const quiet = await asksFor('quiettwo', OTHER);
  return (went && again === 1 && quiet === 0) || false;
}, test.limit.long, { why: 'lines go out and back' });
test.run('before the first line to another model it asks, and again before the first line back', 0.2, async function () {
  const find = async function (name) { const f = await call('spirit.app.agent.model.search', { text: name }); const m = f && f.items && f.items.map(shownRow).filter(function (i) { return i.label === name; })[0]; return (m || {}).id || ''; };
  const one = await find('m-one');
  const other = await find('m-other');
  if (!one || !other) return false;
  await call('spirit.app.agent.persona.set', { id: N.persona, model: one });
  const first = await asksFor('toone', '/v1/models');
  const second = await asksFor('toonemore', '/v1/models');
  await call('spirit.app.agent.persona.set', { id: N.persona, model: other });
  const back = await asksFor('backagain', OTHER);
  return (first === 1 && second === 0 && back === 1) || false;
}, test.limit.long, { why: 'lines go out and back' });
test.run('with the pairing deleted, a line sent is refused and the pane says why', 0.2, async function () {
  const d = await call('spirit.provider.offer.delete', { id: N.other });
  const n = chats().length;
  await send('lastline');
  const said = await until(async function () { return /pairing|offer/i.test((await text()).split('lastline')[1] || ''); }, 8000);
  return (!!d && n > 0 && !!said && chats().length === n) || false;
}, test.limit.slow, { why: 'the node answers the refusal' });

// ── WHILE IT WAITS: THE TIME COUNTED, AND STOP (goal/G49.48, box point 7: "While it waits, the chat says so, names the model,
// counts the time waited and offers a Stop button. Stop ends the waiting: the line is back in the input and a later answer to it
// is ignored.") ── AND THE CONTEXT MANAGER (point 15). Both on a pane of their own, with a pairing, a model and a persona anew,
// since the pairing above is gone. The stand-in names a loaded model's context as Unsloth does.
const C = { offer: '', persona: '', cut: false };
const MODELS = '/other/v1/models';
const loadedAt = function (size) { return [{ id: 'm-other', loaded: true, status: 'loaded', context_length: size, max_context_length: size, native_context_length: size }, { id: 'm-busy', loaded: false }]; };
const SIZELESS = [{ id: 'm-other' }];
const elsewhere = function (size) { return [{ id: 'm-other', loaded: false }, { id: 'm-busy', loaded: true, status: 'loaded', context_length: size, max_context_length: size, native_context_length: size }]; };
// A line of some 190 bytes and some 70 characters, so bytes and characters are told apart.
const longLine = function (tag) { return tag + ' ' + '€'.repeat(60); };
const inputNow = function () { return page("(function () { var i = document.querySelector('#chat textarea'); return i ? i.value : null; })()"); };
const stopButton = function (press) {
  return page("(function () { var b = Array.prototype.filter.call(document.querySelectorAll('#chat button'), function (x) { return /\\bstop\\b/i.test(x.textContent) && !x.disabled && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden'; })[0]; if (!b) return false; if (" + (press ? 'true' : 'false') + ") b.click(); return true; })()");
};
// The line sent, and its answer awaited in the pane; answers what the provider was asked to complete.
async function exchanged(line) {
  const n = chats().length;
  await send(line);
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 8000);
  await until(async function () { return (await text()).indexOf('replyword' + (n + 1)) !== -1; }, 8000);
  await sleep(300);
  return chats().length === n + 1 ? chats()[n] : null;
}
// A send the provider refuses, so that the next line asks for the list again (goal/G49.49, point 15).
async function recheck() {
  const n = chats().length;
  await send('failline');
  await until(function () { return Promise.resolve(chats().length === n + 1); }, 8000);
  await until(async function () { return (await text()).indexOf('planted failure') !== -1; }, 8000);
  await sleep(300);
}
const messagesOf = function (a) { return (a && a.body.messages) || []; };
const bytesOf = function (m) { return m.reduce(function (n, x) { return n + Buffer.byteLength(String(x.content)); }, 0); };
const holds = function (m, line) { return m.some(function (x) { return x.content === line; }); };
// The persona first, the line being sent last, between them whole pieces: a line with its answer.
const inPieces = function (m) { return m.length >= 2 && m.length % 2 === 0 && m[0].content === SYSTEM && m.map(function (x) { return x.role; }).join(',') === 'system,' + 'user,assistant,'.repeat((m.length - 2) / 2) + 'user'; };
// Of a context of 400 tokens a quarter is kept for the answer: some 900 bytes go, at 3 a token.
const cutTo400 = function (m, line) {
  return inPieces(m) && m[m.length - 1].content === line && bytesOf(m) <= 920 && m.length >= 6 && holds(m, longLine('kept5')) && holds(m, longLine('kept4')) && !holds(m, longLine('kept1'));
};

test.run('a second pane, with a persona of a model anew, is drawn for the waiting and the context', 0.2, async function () {
  STAND.slow = '';
  STAND.lists[MODELS] = SIZELESS.map(function (x) { return x.id; });
  const rows = await call('spirit.provider.search', { text: 'other' });
  const q = rows && rows.items && rows.items[0];
  const made = await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: q && (q.key || q.id), icon: '🅲', label: 'three' });
  C.offer = (made || {}).id || '';
  await call('spirit.app.agent.model.fill', {});
  const found = await call('spirit.app.agent.model.search', { text: 'm-other' });
  const model = found && found.items && found.items.map(shownRow).filter(function (i) { return i.label === 'm-other'; })[0];
  const p = await call('spirit.app.agent.persona.add', { icon: '🧙', label: 'second persona', persona: SYSTEM, model: (model || {}).id });
  C.persona = (p || {}).id || '';
  const drawn = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/chatPane/script.js'); }).then(function (P) { var old = document.getElementById('chat'); if (old) old.remove(); var d = document.createElement('div'); d.id = 'chat'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d); P.create(d, { persona: { id: '" + C.persona + "', label: 'second persona' } }); return true; }, function () { return false; })");
  await sleep(1500);
  return (C.offer !== '' && C.persona !== '' && drawn === true) || false;
}, test.limit.slow, { why: 'the node is asked and the pane drawn' });
test.run('with no size ever shown for the model, nothing is cut', 0.2, async function () {
  let a = null;
  for (const tag of ['kept1', 'kept2', 'kept3', 'kept4', 'kept5', 'kept6']) a = await exchanged(longLine(tag));
  const m = messagesOf(a);
  return (inPieces(m) && m.length === 12 && holds(m, longLine('kept1'))) || false;
}, test.limit.long, { why: 'six lines go out and back' });
test.run('with a context of 400 tokens, the persona and the line go, the newest lines with their answers, in chat order, some 900 bytes at most, and the oldest are left out', 0.2, async function () {
  const before = [];
  await recheck();
  STAND.lists[MODELS] = loadedAt(100000);
  await exchanged('short');
  await recheck();
  STAND.lists[MODELS] = loadedAt(400);
  before.push(longLine('now1'));
  const a = await exchanged(before[0]);
  const m = messagesOf(a);
  C.cut = m.length > 0 && !holds(m, longLine('kept1'));
  return (inPieces(m) && m[m.length - 1].content === before[0] && bytesOf(m) <= 920 && m.length >= 6 && holds(m, 'short') && holds(m, longLine('kept6')) && !holds(m, longLine('kept1'))
    && m.findIndex(function (x) { return x.content === longLine('kept6'); }) < m.findIndex(function (x) { return x.content === 'short'; })) || false;
}, test.limit.long, { why: 'lines go out and back' });
test.run('the chat still shows the lines it left out', 0.2, async function () {
  const t = await text();
  return (C.cut && t.indexOf(longLine('kept1')) !== -1 && t.indexOf(longLine('now1')) !== -1) || false;
}, test.limit.quick);
test.run('every send fills anew: with a large context again, the lines left out before go again', 0.2, async function () {
  await recheck();
  STAND.lists[MODELS] = loadedAt(100000);
  const m = messagesOf(await exchanged('again'));
  return (C.cut && inPieces(m) && holds(m, longLine('kept1')) && holds(m, longLine('now1'))) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a list that names no size for the model leaves the size it last showed: the line that switches is cut to it', 0.2, async function () {
  await recheck();
  STAND.lists[MODELS] = loadedAt(400);
  for (const tag of ['kept1', 'kept2', 'kept3', 'kept4', 'kept5']) await exchanged(longLine(tag));
  await recheck();
  STAND.lists[MODELS] = elsewhere(100000);
  const n = chats().length;
  await send(longLine('switch'));
  await until(async function () { return (await text()).indexOf('m-busy') !== -1; }, 8000);
  await sleep(500);
  const held = chats().length === n;
  const m = messagesOf(await exchanged(longLine('switch')));
  return (held && cutTo400(m, longLine('switch'))) || false;
}, test.limit.long, { why: 'lines go out and back' });
test.run('when the persona and the line alone do not fit, nothing is sent and the chat says so', 0.2, async function () {
  STAND.lists[MODELS] = loadedAt(100000);
  await recheck();
  STAND.lists[MODELS] = loadedAt(20);
  const says = function (t) { return (t.match(/\bfit|context|too (long|big|large)/gi) || []).length; };
  const was = says(await text());
  const n = chats().length;
  await send(longLine('nofit'));
  const said = await until(async function () { return says(await text()) > was; }, 8000);
  await sleep(700);
  return (!!said && n > 0 && chats().length === n) || false;
}, test.limit.slow, { why: 'the provider is asked' });
const WAIT = { first: '', second: '', n: 0 };
test.run('while it waits, the pane counts the time waited', 0.2, async function () {
  STAND.lists[MODELS] = loadedAt(100000);
  await sleep(500);
  WAIT.n = chats().length;
  await send('stopline');
  await until(function () { return Promise.resolve(chats().length === WAIT.n + 1); }, 8000);
  await sleep(700);
  WAIT.first = await text();
  await sleep(2200);
  WAIT.second = await text();
  const old = WAIT.first.split('\n');
  const changed = function (from, not) { return from.split('\n').filter(function (l) { return not.indexOf(l) === -1; }).join(' '); };
  const seconds = function (s) { const m = /(\d+):(\d\d)/.exec(s); if (m) return Number(m[1]) * 60 + Number(m[2]); const d = /(\d+(\.\d+)?)\s*s/.exec(s); return d ? Number(d[1]) : NaN; };
  const later = changed(WAIT.second, old);
  const earlier = changed(WAIT.first, WAIT.second.split('\n'));
  return (chats().length === WAIT.n + 1 && seconds(later) > seconds(earlier) && WAIT.second.indexOf('m-other') !== -1) || false;
}, test.limit.long, { why: 'the stand-in answers late' });
test.run('while it waits, the pane offers a Stop button, and Stop gives the line back in the input', 0.2, async function () {
  const pressed = await stopButton(true);
  await sleep(400);
  return (chats().length === WAIT.n + 1 && pressed === true && (await inputNow()) === 'stopline') || false;
}, test.limit.quick);
test.run('after Stop the chat takes the next line, which does not carry the stopped one', 0.2, async function () {
  const m = messagesOf(await exchanged('afterstop'));
  return (m.length > 0 && m[m.length - 1].content === 'afterstop' && !holds(m, 'stopline')) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the late answer to the stopped line is ignored: not shown, and not sent with the next line', 0.2, async function () {
  const late = 'replyword' + (WAIT.n + 1);
  await sleep(6000); // the stopped line's answer comes
  const t = await text();
  const m = messagesOf(await exchanged('afterlate'));
  return (WAIT.n > 0 && chats().length === WAIT.n + 3 && !new RegExp(late + '(?!\\d)').test(t) && !holds(m, late) && !holds(m, 'stopline')) || false;
}, test.limit.long, { why: 'the stand-in answers late' });
// THE TEMPERATURE OF A PERSONA (goal/G49.51, box v18, point 11 and test 10: "sent to the model as temperature only when set, by a job's run
// and by a persona's chat, and left out of the request when not set"; "the same for a persona's chat"): a send asks the model with the
// persona's temperature, none in the request when it is -1; 0 is a value.
test.run('a persona with temperature 0.4, a line sent, asks its model with temperature 0.4', 0.2, async function () {
  await call('spirit.app.agent.persona.set', { id: C.persona, temperature: 0.4 }); await sleep(1500); // the page's row of the persona follows the stream
  const a = await exchanged('warmpersonaline');
  return (!!a && a.body.temperature === 0.4) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a persona with temperature 0, a line sent, asks its model with temperature 0, a value', 0.2, async function () {
  await call('spirit.app.agent.persona.set', { id: C.persona, temperature: 0 }); await sleep(1500); // the page's row of the persona follows the stream
  const a = await exchanged('coldpersonaline');
  return (!!a && a.body.temperature === 0) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a persona with temperature -1, a line sent, asks its model with no temperature in the request', 0.2, async function () {
  await call('spirit.app.agent.persona.set', { id: C.persona, temperature: 0.9 }); await sleep(1500); // the page's row of the persona follows the stream
  const warm = await exchanged('warmerpersonaline');
  await call('spirit.app.agent.persona.set', { id: C.persona, temperature: -1 }); await sleep(1500); // the page's row of the persona follows the stream
  const held = await call('spirit.app.agent.persona.get', { id: C.persona });
  const a = await exchanged('plainpersonaline');
  return (!!warm && warm.body.temperature === 0.9 && !!held && held.temperature === -1 && !!a && !('temperature' in a.body)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });

// ── the effort slider (goal/G49.54, box v9, point 3 and test 6): one step to each name of the persona's provider's list, in the
// input row, its name written beside it; moving it changes what the next send asks, as thinking.effort of the verb, which the provider's row then takes as it does ──
// The pane of N.persona is on a row of no plugin (steps off and on); a second pane is on a row whose plugin is anthropic (steps
// off, low, medium, high, extraHigh, max). The stand-in records what each is asked.
const TH = { ant: '' };
const rangeOf = function (id) { return "document.querySelector('#" + id + " input[type=range]')"; };
// The slider of a pane as a person sees it: its steps, whether it is on show, whether it stands in the input row.
const sliderOf = async function (id) {
  const s = await page("(function () { var r = " + rangeOf(id) + "; var l = document.querySelector('#" + id + " textarea'); var row = l && r ? l.parentElement : null; while (row && !row.contains(r)) row = row.parentElement; " +
    "return JSON.stringify(r ? { min: Number(r.min), max: Number(r.max), step: Number(r.step), shown: !r.closest('[hidden]'), inRow: !!row && row.contains(l), below: !!l && r.getBoundingClientRect().top >= l.getBoundingClientRect().bottom - 1 } : null); })()");
  return parsedBody(String(s));
};
// Moves a pane's slider to a step as a person lets go of it; what is written beside it then.
const moveTo = async function (id, n) {
  const s = await page("(function () { var r = " + rangeOf(id) + "; if (!r) return ''; r.value = '" + n + "'; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); " +
    "return (r.parentElement.textContent || '').replace(/Reset/, '').replace(/\\s+/g, ' ').trim(); })()");
  return String(s || '');
};
const sendIn = function (id, line) {
  return page("(function () { var i = document.querySelector('#" + id + " textarea'); if (!i) return false; i.focus(); i.value = '" + line + "'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); return true; })()");
};
// What the next send asks: the last request for work the stand-in was given after the line.
const asks = function () { return STAND.asked.filter(function (x) { return /(completions|messages)$/.test(x.url); }); };
const asking = async function (id, line) {
  const before = asks().length;
  await sendIn(id, line);
  await until(function () { return Promise.resolve(asks().length > before); }, 8000);
  const all = asks();
  return all.length > before ? all[all.length - 1] : null;
};

test.run('the pane of a persona on a row of no plugin has one slider in the row of controls below the input, on show, with two steps', 0.2, async function () {
  const s = await sliderOf('chat');
  return (!!s && s.shown === true && s.inRow === true && s.below === true && s.min === 0 && s.max === 1 && s.step === 1) || false;
}, test.limit.slow, { why: 'a page is read' });
test.run('at its first step it is written off, and a send then asks no thinking and no reasoning_effort', 0.2, async function () {
  const written = await moveTo('chat', 0);
  const a = await asking('chat', 'effortoffline');
  return (/off/.test(written) && !!a && !('thinking' in a.body) && !('reasoning_effort' in a.body)) || false;
}, test.limit.slow, { why: 'a line is sent from a page' });
test.run('moved to its second step it is written on, and the next send asks effort on of that row, which that row takes as reasoning_effort medium', 0.2, async function () {
  await sleep(300);
  const written = await moveTo('chat', 1);
  const a = await asking('chat', 'effortonline');
  return (/on/.test(written) && !/off/.test(written) && !!a && a.body.reasoning_effort === 'medium' && !('thinking' in a.body)) || false;
}, test.limit.slow, { why: 'a line is sent from a page' });
test.run('a persona on a row whose plugin is anthropic is drawn, with a model of that row', 0.2, async function () {
  STAND.lists['/ant/v1/models'] = ['claude-opus-5-5'];
  const p = await call('spirit.provider.add', { icon: '🅰', label: 'anthropic', url: 'http://127.0.0.1:' + STAND.server.address().port + '/ant/v1', plugin: 'anthropic', secrets: { key: 'sk-think-red-0123456789' } });
  const o = await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (p || {}).id, icon: '💬', label: 'ant chat' });
  await call('spirit.app.agent.model.fill', {});
  const found = await call('spirit.app.agent.model.search', { text: 'claude-opus-5-5' });
  const model = found && found.items && found.items.map(shownRow).filter(function (i) { return i.label === 'claude-opus-5-5'; })[0];
  const made = model ? await call('spirit.app.agent.persona.add', { icon: '🅰', label: 'ant persona', persona: SYSTEM, model: model.id }) : null;
  TH.ant = (made || {}).id || '';
  const drawn = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/chatPane/script.js'); }).then(function (C) { var d = document.createElement('div'); d.id = 'chat2'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d); C.create(d, { persona: { id: '" + TH.ant + "', label: 'ant persona' } }); return true; }, function () { return false; })");
  await sleep(1500);
  return ((o || {}).id !== undefined && TH.ant !== '' && drawn === true) || false;
}, test.limit.slow, { why: 'rows are made on the node and a pane is drawn in the browser' });
test.run('its pane has one slider in its input row, with six steps', 0.2, async function () {
  const s = await sliderOf('chat2');
  return (!!s && s.shown === true && s.inRow === true && s.min === 0 && s.max === 5 && s.step === 1) || false;
}, test.limit.slow, { why: 'a page is read' });
test.run('its fourth step is written high, and the next send asks Anthropic effort high, as it takes it for a newer model', 0.2, async function () {
  const written = await moveTo('chat2', 3);
  const a = await asking('chat2', 'efforthighline');
  return (/high/.test(written) && !/extraHigh/i.test(written) && !!a && !!a.body.output_config && a.body.output_config.effort === 'high') || false;
}, test.limit.slow, { why: 'a line is sent from a page' });
test.run('its fifth step is written extraHigh and its last step max', 0.2, async function () {
  const five = await moveTo('chat2', 4);
  const six = await moveTo('chat2', 5);
  return (/extraHigh/.test(five) && /max/.test(six)) || false;
}, test.limit.quick);
}
