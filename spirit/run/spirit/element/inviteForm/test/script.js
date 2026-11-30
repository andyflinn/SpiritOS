'use strict';

// spirit/run/spirit/element/inviteForm/test/script.js
// The tests of spirit/element/inviteForm/script.js, and of no other module (spec: ./script.md; goal/G49.37; Andy, of lifting the
// relay details' redeem-invite form into a shell element of its own, shared by Join and the relay details: "yes."). The browser
// file runs in node on a window and a document of its own, a small stub of the DOM calls the form makes; the contact branch is a
// recorder handed as requireScript's answer (goal/G49.9, box v5), and the word and label types are the real ones.

// spirit.js first (goal/G47.1 box v73, Andy: "if a module requires anything, it must require spirit.js first").
const LOADER = require('../../../script.js');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

// The DOM the form touches: elements found by class, inputs with values, listeners and clicks.
function node(tag) {
  const n = { tagName: String(tag || '').toUpperCase(), className: '', textContent: '', value: '', hidden: false, children: [], parentNode: null, listeners: {}, html: '' };
  n.addEventListener = function (t, fn) { (n.listeners[t] = n.listeners[t] || []).push(fn); };
  n.fire = function (t, ev) { const e = Object.assign({ preventDefault: function () {} }, ev || {}); (n.listeners[t] || []).slice().forEach(function (fn) { fn(e); }); };
  n.click = function () { n.fire('click'); };
  n.closest = function (sel) { let at = n; while (at) { if (sel.charAt(0) === '.' && (' ' + at.className + ' ').indexOf(' ' + sel.slice(1) + ' ') !== -1) return at; at = at.parentNode; } return null; };
  return n;
}
// innerHTML is parsed only as far as the form needs: each tag with a class becomes an element of that class, nested in order.
function box() {
  const b = node('div');
  Object.defineProperty(b, 'innerHTML', {
    get: function () { return b.html; },
    set: function (h) {
      b.html = String(h); b.children = []; b.made = [];
      const stack = [b];
      String(h).replace(/<(\/?)(\w+)([^>]*)>/g, function (m, close, tag, attrs) {
        if (close) { if (stack.length > 1) stack.pop(); return m; }
        const el = node(tag);
        const c = /class="([^"]*)"/.exec(attrs); el.className = c ? c[1] : '';
        const v = /value="([^"]*)"/.exec(attrs); if (v) el.value = v[1];
        el.parentNode = stack[stack.length - 1]; el.parentNode.children.push(el); b.made.push(el);
        if (!/^(input|br|img)$/i.test(tag)) stack.push(el);
        return m;
      });
    },
  });
  b.querySelector = function (sel) { return (b.made || []).filter(function (e) { return (' ' + e.className + ' ').indexOf(' ' + sel.slice(1) + ' ') !== -1; })[0] || null; };
  return b;
}

const claims = [];
let answer = null; let refusal = null;
const contactBranch = { claim: function (body) { claims.push(body); return refusal ? Promise.reject(refusal) : Promise.resolve(answer || {}); } };
global.window = { spirit: {} };
PAGE_LOAD.pageSpirit(window.spirit);
global.spirit = window.spirit;
window.spirit.readyPromise = Promise.resolve({});
window.spirit.escapeHtml = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
const LABEL = LOADER.requireScript('spirit/type/string/label/script.js');
// Its fields' types, the real ones: the invite name and token are words, the public label a label.
const WORD = LOADER.requireScript('spirit/type/string/word/script.js');
const STANDS = { 'spirit/contact/script.js': contactBranch, 'spirit/type/string/label/script.js': LABEL, 'spirit/type/string/word/script.js': WORD };
window.spirit.requireScript = function (p) {
  if (Object.prototype.hasOwnProperty.call(STANDS, String(p))) return Promise.resolve(STANDS[String(p)]);
  return Promise.reject(new Error('no stand-in for ' + p));
};
const tick = function () { return new Promise(function (r) { setTimeout(r, 0); }); };

let F = null; let b = null; let made = null; let heard = [];
const fill = function (name, token, mine) { b.querySelector('.sp-invite-label').value = name; b.querySelector('.sp-invite-token').value = token; b.querySelector('.sp-invite-mine').value = mine; };
const press = async function () { b.querySelector('.sp-invite-go').click(); await tick(); await tick(); };
const said = function () { return b.querySelector('.sp-invite-out').textContent; };

test.run('it loads and hands out create and send', 0.2, async function () {
  F = PAGE_LOAD.runAsPage(FILE);
  await tick();
  return (!!F && typeof F.create === 'function' && typeof F.send === 'function') || false;
}, test.limit.quick);
// "the order of the phone call": invite name, invite token, then the optional public label, and its button.
test.run('its fields stand in Andy\'s order: invite name, invite token, my public label, then Claim', 0.2, function () {
  if (!F) return false;
  b = box();
  made = F.create(b, { key: function () { return 'KR'; }, claimed: function (r) { heard.push(r); } });
  const order = ['sp-invite-label', 'sp-invite-token', 'sp-invite-mine', 'sp-invite-go'].map(function (c) { return b.html.indexOf(c); });
  return (order.every(function (i) { return i !== -1; }) && order[0] < order[1] && order[1] < order[2] && order[2] < order[3] && /Invite name[\s\S]*Invite token[\s\S]*My public label/.test(b.html)) || false;
}, test.limit.quick);
test.run('a claim goes through contact.claim with the relay\'s key, the token as invite and the name on it as inviteLabel', 0.2, async function () {
  if (!made) return false;
  answer = { ok: true };
  fill('zzWord', 'zzToken', 'Me');
  await press();
  const c = claims[claims.length - 1] || {};
  return (c.key === 'KR' && c.invite === 'zzToken' && c.inviteLabel === 'zzWord' && c.name === 'Me') || false;
}, test.limit.quick);
test.run('a seat taken is said and heard by the mounter', 0.2, function () {
  return (/claimed/.test(said()) && heard.length === 1) || false;
}, test.limit.quick);
test.run('left empty, the public label is the invite name', 0.2, async function () {
  fill('zzWord', 'zzToken', '');
  await press();
  return ((claims[claims.length - 1] || {}).name === 'zzWord') || false;
}, test.limit.quick);
test.run('a token without the name on it is refused before the wire', 0.2, async function () {
  const n = claims.length;
  fill('', 'zzToken', 'Me');
  await press();
  return (claims.length === n && /name the owner put on it/.test(said())) || false;
}, test.limit.quick);
test.run('nothing typed at all is refused before the wire', 0.2, async function () {
  const n = claims.length;
  fill('', '', '');
  await press();
  return (claims.length === n && /invite name/.test(said())) || false;
}, test.limit.quick);
test.run('a public label the label type refuses is said and not sent', 0.2, async function () {
  const n = claims.length;
  fill('zzWord', 'zzToken', 'x'.repeat(500));
  await press();
  return (claims.length === n && said() !== '' && !/claimed/.test(said())) || false;
}, test.limit.quick);
test.run('the owner claims with no token: the name alone is sent, with no invite', 0.2, async function () {
  fill('', '', 'Owner');
  await press();
  const c = claims[claims.length - 1] || {};
  return (c.name === 'Owner' && !('invite' in c) && !('inviteLabel' in c)) || false;
}, test.limit.quick);
test.run('a refusal from the node is said, and the mounter hears nothing', 0.2, async function () {
  const before = heard.length;
  refusal = { body: { ok: false, error: 'invite already used' } };
  fill('zzWord', 'zzToken', 'Me');
  await press();
  refusal = null;
  return (/already used/.test(said()) && heard.length === before) || false;
}, test.limit.quick);
test.run('a seat already this node\'s, a 409 with mine, counts as taken', 0.2, async function () {
  refusal = { status: 409, body: { ok: false, mine: true } };
  fill('zzWord', 'zzToken', 'Me');
  await press();
  refusal = null;
  return /already yours/.test(said()) || false;
}, test.limit.quick);
test.run('with relays and no key handed, it draws a dropdown of them and claims on the one picked', 0.2, async function () {
  const b2 = box();
  F.create(b2, { relays: [{ key: 'KA', url: 'wss://a', label: 'A' }, { key: 'KB', url: 'wss://b', label: 'B' }] });
  const sel = b2.querySelector('.sp-invite-relay');
  if (!sel) return false;
  sel.value = 'KB';
  b2.querySelector('.sp-invite-label').value = 'w'; b2.querySelector('.sp-invite-token').value = 't'; b2.querySelector('.sp-invite-mine').value = 'Me';
  b2.querySelector('.sp-invite-go').click(); await tick(); await tick();
  return ((claims[claims.length - 1] || {}).key === 'KB') || false;
}, test.limit.quick);
test.run('Enter in one of its fields is the button', 0.2, async function () {
  const n = claims.length;
  fill('zzWord', 'zzToken', 'Me');
  const field = b.querySelector('.sp-invite-mine');
  b.fire('keydown', { key: 'Enter', target: field });
  await tick(); await tick();
  return (claims.length === n + 1) || false;
}, test.limit.quick);
test.run('destroy leaves the container empty', 0.2, function () {
  made.destroy();
  return (b.html === '') || false;
}, test.limit.quick);
