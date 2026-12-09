'use strict';


const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const G = LOADER.requireScript('spirit/sendMail/mailgun/script.js');

const netFetched = [];
const platformFetch = globalThis.fetch;
globalThis.fetch = function (url, init) {
  if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(String(url))) return platformFetch(url, init);
  netFetched.push(String(url));
  return Promise.reject(new Error('no network in this suite'));
};

const KEY = 'key-made-up-0123456789';
const SETTINGS = { url: 'https://mail.example.invalid/', domain: 'Relay.Example', key: ' ' + KEY + ' ' };
function planted(answer) {
  const asked = [];
  return {
    asked: asked,
    fetch: function (url, init) { asked.push({ url: url, init: init }); return typeof answer === 'function' ? answer() : answer; },
  };
}

test.run('create refuses with null when a setting is missing, whether no url, an url that is not https, no domain or no key', 0.2, function () {
  const bad = [{}, null, Object.assign({}, SETTINGS, { url: '' }), Object.assign({}, SETTINGS, { url: 'http://mail.example.invalid' }), Object.assign({}, SETTINGS, { domain: ' ' }), Object.assign({}, SETTINGS, { key: '' })];
  const made = bad.map(function (s) { return G.create(s, planted({ ok: true }).fetch); });
  return made.every(function (x) { return x === null; }) || false;
}, test.limit.quick);
test.run('create answers an object with a send over good settings', 0.2, function () {
  const s = G.create(SETTINGS, planted({ ok: true }).fetch);
  return (!!s && typeof s.send === 'function') || false;
}, test.limit.quick);

let A = null;
let R = null;
test.run('one mail is sent on a planted fetch that answers ok', 0.2, async function () {
  A = planted(Promise.resolve({ ok: true, status: 200 }));
  R = await G.create(SETTINGS, A.fetch).send({ to: 'friend@example.org', subject: 'your code', text: 'it is 1234' });
  return A.asked.length === 1 || false;
}, test.limit.quick);
test.run('it posts to <url>/v3/<domain>/messages, with the url\'s trailing slash and the domain\'s case gone', 0.2, function () {
  if (!A) return false;
  const a = A.asked[0];
  return (a.url === 'https://mail.example.invalid/v3/relay.example/messages' && a.init.method === 'POST') || false;
}, test.limit.quick);
test.run('it authorizes with HTTP basic, the user api and the key', 0.2, function () {
  if (!A) return false;
  const auth = A.asked[0].init.headers.Authorization;
  return auth === 'Basic ' + Buffer.from('api:' + KEY).toString('base64') || false;
}, test.limit.quick);
test.run('it sends the fields as a form, from postmaster@<domain>, to, subject and text', 0.2, function () {
  if (!A) return false;
  const init = A.asked[0].init;
  const f = new URLSearchParams(init.body);
  return (init.headers['Content-Type'] === 'application/x-www-form-urlencoded' && f.get('from') === 'postmaster@relay.example' && f.get('to') === 'friend@example.org' && f.get('subject') === 'your code' && f.get('text') === 'it is 1234') || false;
}, test.limit.quick);
test.run('a mail the service took answers ok true', 0.2, function () {
  if (!A) return false;
  return (R && R.ok === true) || false;
}, test.limit.quick);
test.run('a mail with no fields still posts, each field an empty string', 0.2, async function () {
  const p = planted(Promise.resolve({ ok: true }));
  await G.create(SETTINGS, p.fetch).send();
  const f = p.asked[0] ? new URLSearchParams(p.asked[0].init.body) : null;
  return (!!f && f.get('to') === '' && f.get('subject') === '' && f.get('text') === '') || false;
}, test.limit.quick);

test.run('a refusal by the service answers ok false, its status, and "the mail service refused the mail"', 0.2, async function () {
  const r = await G.create(SETTINGS, planted(Promise.resolve({ ok: false, status: 401 })).fetch).send({ to: 'a@b.c' });
  return (r && r.ok === false && r.status === 401 && r.error === 'the mail service refused the mail') || false;
}, test.limit.quick);
test.run('a refusal with no status is 502', 0.2, async function () {
  const r = await G.create(SETTINGS, planted(Promise.resolve(null)).fetch).send({ to: 'a@b.c' });
  return (r && r.ok === false && r.status === 502) || false;
}, test.limit.quick);
test.run('no answer from the service answers ok false, 502 and "the mail service did not answer", never a throw', 0.2, async function () {
  const p = planted(function () { return Promise.reject(new Error('ECONNREFUSED ' + KEY)); });
  let r = null;
  try { r = await G.create(SETTINGS, p.fetch).send({ to: 'a@b.c' }); } catch (e) { return false; }
  return (r && r.ok === false && r.status === 502 && r.error === 'the mail service did not answer') || false;
}, test.limit.quick);
test.run('the key is in no answer, neither on the sender nor in a success, a refusal or a failure', 0.2, async function () {
  const s = G.create(SETTINGS, planted(Promise.resolve({ ok: true })).fetch);
  const answers = [
    s,
    await s.send({ to: 'a@b.c' }),
    await G.create(SETTINGS, planted(Promise.resolve({ ok: false, status: 400 })).fetch).send({}),
    await G.create(SETTINGS, planted(function () { return Promise.reject(new Error(KEY)); }).fetch).send({}),
  ];
  const leaked = answers.filter(function (a) { return JSON.stringify(a || null).indexOf(KEY) !== -1 || JSON.stringify(a || null).indexOf(Buffer.from('api:' + KEY).toString('base64')) !== -1; });
  return leaked.length === 0 || false;
}, test.limit.quick);
test.run('no send in this suite reached the platform fetch', 0.2, function () {
  return (netFetched.length === 0 && A !== null) || false;
}, test.limit.quick);
