'use strict';
require('../../../script.js');

// spirit/run/spirit/contact/hub/test/script.js
// HUB.JS DECODES NO PACKET ITSELF (goal/G43.23, item 8; spec: ./script.md). The box: "hub.js decodes packets
// itself, against the one decoder (G16.5)." The one decoder is arrivals.js envelopeOf. hub.js's code
// is read with its comments left out. No node, no port.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
// The spirit object first: the reporter loads it for its reports and puts the global back as it found it, so a module
// that reads the global spirit (arrivals.js) finds it only when the suite loaded it before the reporter.
require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/hub/' + name + tempAsked); }
// THE DATABASES IT OPENS ARE CLOSED BEFORE ITS TEMP FOLDER GOES (goal/G47.1, no pollution; testicle's "it leaves no temp
// folder behind", red on Andy's node 2026-11-18): Windows deletes no open file, so a database still open kept the folder.
// Every DatabaseSync opened from here on, by the test or by what it requires, is recorded and closed first.
const OPEN_DBS = [];
{
  const sqlite = require('node:sqlite');
  const RealDb = sqlite.DatabaseSync;
  sqlite.DatabaseSync = class extends RealDb { constructor() { super(...arguments); OPEN_DBS.push(this); } };
}
test.after(function () {
  OPEN_DBS.forEach(function (d) { try { d.close(); } catch (e) { /* closed */ } });
  try { fs.rmSync(tempFolder.path('spirit/test/hub'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});
const HUB = path.join(RUN, 'spirit', 'contact', 'hub', 'script.js');

function code(file) {
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}

// The world.
const W = {};
test.run('spirit/contact/hub/script.js is there', 0.2, function () {
  W.there = fs.existsSync(HUB);
  W.c = W.there ? code(HUB) : '';
  return W.there || false;
}, test.limit.quick);
// The read sees code, not only comments: the hub's own functions are there. Its packet.encode went with the puppet sender
// (goal/G49.24, box v18), so that is no longer the mark.
test.run('hub.js\'s code, with its comments left out, still holds its functions (shadow, learnPresence), so the read sees code', 0.2, function () {
  return (/\bfunction shadow\(/.test(W.c || '') && /\bfunction learnPresence\(/.test(W.c || '')) || false;
}, test.limit.quick);
test.run('the one decoder, arrivals.js envelopeOf, is there', 0.2, function () {
  let envelopeOf = null;
  try { envelopeOf = SPIRIT.requireScript('spirit/peer/arrivals/script.js').envelopeOf; } catch (e) { envelopeOf = null; }
  return typeof envelopeOf === 'function' || false;
}, test.limit.quick);

// hub.js decodes no packet.
test.run('hub.js\'s code has no packet.decode, nor any decode of its own', 0.2, function () {
  if (!W.there) return false;
  let offenders = 0;
  W.c.split('\n').forEach(function (l) {
    // A TextDecoder's decoder.decode is bytes, not a packet.
    const s = l.replace(/\bdecoder\.decode\(/g, '');
    if (/\bpacket\.decode\b|\.decode\s*\(|\bdecode\s*\(/.test(s)) offenders++;
  });
  return !offenders || false;
}, test.limit.quick);

// THE ROUTE CACHING GOES (goal/G47.1, box v69; Andy: "We can probably shut down the \"route-caching\" crap"): "A post
// carries no hints: the node sends none". chooseRoute answers where a post goes: a peer the node once heard a route for
// (planted in node.db while the store still takes one), named by no relay, goes to the first relay held, with no hints.
const PEER_KEY = 'MCowBQYDK2VwAyEAROUTEROUTEROUTEROUTEROUTEROUTEROUTEROUTEROU=';
let chosen = null;
test.run('on a scratch node that once heard a route for a peer, chooseRoute for that peer with one relay held sends the post there', 0.2, function () {
  const os = require('os');
  W.routeHome = ownTemp('spirit-hub-route-');
  fs.mkdirSync(path.join(W.routeHome, 'spirit', 'state'), { recursive: true });
  try {
    const store = SPIRIT.requireScript('spirit/nodeStore/script.js').open(W.routeHome);
    const hub = require(HUB).createHub(W.routeHome);
    chosen = hub.chooseRoute({ relaysNaming: function () { return []; }, relaysHeld: function () { return ['https://held.example']; } }, PEER_KEY);
  } catch (e) { return false; }
  return (!!chosen && chosen.relayUrl === 'https://held.example') || false;
}, test.limit.quick);
test.run('a post carries no hints: chooseRoute answers none for a peer whose route the node once heard', 0.2, function () {
  if (!chosen) return false;
  return chosen.hints === undefined || false;
}, test.limit.quick);
test.after(function () { try { if (W.routeHome) fs.rmSync(W.routeHome, { recursive: true, force: true }); } catch (e) { /* scratch */ } });

// FORGETTING A CONTACT REVOKES ALL ITS GRANTS (goal/G47.4, Q3; Andy: "When you forget a contact, should the node revoke all
// of its grants at once?" "yes. it should."). On a scratch node with an identity of its own, a kept contact holding two
// grants is forgotten through the hub's forget, as the node's verb asks it; then the node's grants table holds none of
// that key's, and another key's grant stands.
const FORGOT_KEY = 'MCowBQYDK2VwAyEAFORGETFORGETFORGETFORGETFORGETFORGETFORGET=';
const KEPT_KEY = 'MCowBQYDK2VwAyEAKEPTKEPTKEPTKEPTKEPTKEPTKEPTKEPTKEPTKEPTKE=';
test.run('on a scratch node, forgetting a contact answers 200, forgotten', 0.2, async function () {
  try {
    W.forgetHome = ownTemp('forget');
    fs.mkdirSync(path.join(W.forgetHome, 'spirit', 'state'), { recursive: true });
    const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    relayAuth.saveIdentity(W.forgetHome, relayAuth.generateIdentity());
    const book = SPIRIT.requireScript('spirit/contact/engine/script.js');
    book.noteLabel(W.forgetHome, FORGOT_KEY, 'Gone');
    book.accept(W.forgetHome, FORGOT_KEY);
    W.store = SPIRIT.requireScript('spirit/nodeStore/script.js').open(W.forgetHome).auth;
    W.store.grant(FORGOT_KEY, 'desk.chat', 'Gone');
    W.store.grant(FORGOT_KEY, 'jobs.list', 'Gone');
    W.store.grant(KEPT_KEY, 'desk.chat', 'Kept');
    const hub = require(HUB).createHub(W.forgetHome);
    W.answer = await new Promise(function (resolve) {
      const res = { status: 0, body: '', writeHead: function (s) { res.status = s; }, setHeader: function () {}, end: function (b) { res.body = String(b || ''); resolve(res); } };
      hub.handlePeer({}, res, function () { return Promise.resolve({ publicKey: FORGOT_KEY }); }, 'forget');
      setTimeout(function () { resolve(res); }, 2000);
    });
  } catch (e) { return false; }
  let body = null; try { body = JSON.parse(W.answer.body); } catch (e) { body = null; }
  return (W.answer.status === 200 && !!body && body.forgotten === true) || false;
}, test.limit.quick);
test.run('forgetting a contact revokes every grant of its key', 0.2, function () {
  if (!W.store) return false;
  return W.store.paths(FORGOT_KEY).length === 0 || false;
}, test.limit.quick);
test.run('forgetting a contact leaves another key\'s grants', 0.2, function () {
  if (!W.store) return false;
  return JSON.stringify(W.store.paths(KEPT_KEY)) === '["desk.chat"]' || false;
}, test.limit.quick);

// A node's card, signed by that node, naming its owner (spirit/nodeCard/script.js, owner): what the star is read from (below).
const ownCardOf = function (id, owner) {
  const fields = { name: 'a node', description: 'd', publicKey: id.publicKey, sealKey: id.sealPublicKey || 'SEAL', at: 1, owner: owner };
  return JSON.stringify({ v: 1, body: Object.assign({ ok: true }, fields, { sig: SPIRIT.requireScript('spirit/relayAuth/script.js').sign(id.privateKey, SPIRIT.requireScript('spirit/nodeCard/script.js').signable(fields)) }) });
};

// 😏 FACEABLE, AND THE STAR FROM OWNERSHIP ALONE (goal/G47.4, box v33: "the star is shown as before on nodes and relays and
// is set only by true ownership (the signed card names this node as owner); no button or verb changes it", "😏 is the row
// field faceable, set by the new verb contact.faceable {key, faceable}, for a relay this node holds a seat on only; it does
// what own did", "contact.own goes"; Andy: "green? then go."). On a scratch node: a seated relay, a relay with no seat, and
// two nodes whose signed cards name this node and nobody. The hub's handler for faceable is found by its name.
const faceAsk = function (key, on) {
  return new Promise(function (resolve) {
    const res = { status: 0, body: '', writeHead: function (s) { res.status = s; }, setHeader: function () {}, end: function (b) { res.body = String(b || ''); resolve(res); } };
    try { W.faceHub[W.faceName]({}, res, function () { return Promise.resolve({ key: key, faceable: on }); }); } catch (e) { resolve(res); }
    setTimeout(function () { resolve(res); }, 2000);
  });
};
test.run('on a scratch node, the hub has a handler for faceable and none for own', 0.2, function () {
  try {
    W.faceHome = ownTemp('faceable');
    fs.mkdirSync(path.join(W.faceHome, 'spirit', 'state'), { recursive: true });
    const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    W.faceMe = relayAuth.generateIdentity();
    relayAuth.saveIdentity(W.faceHome, W.faceMe);
    const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.faceHome });
    W.seatedRelay = relayAuth.generateIdentity().publicKey; W.loneRelay = relayAuth.generateIdentity().publicKey;
    seen.set(W.seatedRelay, { relay: true, seated: true, label: 'seated' });
    seen.set(W.loneRelay, { relay: true, label: 'lone' });
    const book = SPIRIT.requireScript('spirit/contact/engine/script.js');
    W.ownedNode = relayAuth.generateIdentity(); W.freeNode = relayAuth.generateIdentity();
    book.setCard(W.faceHome, W.ownedNode.publicKey, ownCardOf(W.ownedNode, W.faceMe.publicKey));
    book.setCard(W.faceHome, W.freeNode.publicKey, ownCardOf(W.freeNode, ''));
    W.faceHub = require(HUB).createHub(W.faceHome);
    W.faceName = Object.keys(W.faceHub).filter(function (k) { return /faceable/i.test(k) && typeof W.faceHub[k] === 'function'; })[0] || '';
  } catch (e) { return false; }
  return (!!W.faceName && !('handleOwn' in W.faceHub)) || false;
}, test.limit.quick);
test.run('a relay this node holds a seat on takes 😏, and its row says faceable', 0.2, async function () {
  if (!W.faceName) return false;
  const a = await faceAsk(W.seatedRelay, true);
  const row = SPIRIT.requireScript('spirit/contact/engine/script.js').byPublicKey(W.faceHome, W.seatedRelay) || {};
  return (a.status === 200 && row.faceable === true) || false;
}, test.limit.quick);
test.run('a relay with no seat is refused 😏', 0.2, async function () {
  if (!W.faceName) return false;
  const a = await faceAsk(W.loneRelay, true);
  return (a.status >= 400 && a.status < 500) || false;
}, test.limit.quick);
test.run('a node is refused 😏, even one whose card names this node', 0.2, async function () {
  if (!W.faceName) return false;
  const a = await faceAsk(W.ownedNode.publicKey, true);
  return (a.status >= 400 && a.status < 500) || false;
}, test.limit.quick);
test.run('😏 always comes off', 0.2, async function () {
  if (!W.faceName) return false;
  const off = await faceAsk(W.seatedRelay, false);
  const row = SPIRIT.requireScript('spirit/contact/engine/script.js').byPublicKey(W.faceHome, W.seatedRelay) || {};
  return (off.status === 200 && row.faceable !== true) || false;
}, test.limit.quick);
test.run('the star stands on a node whose card names this node, with no verb asked', 0.2, function () {
  if (!W.faceHome) return false;
  const row = SPIRIT.requireScript('spirit/contact/engine/script.js').byPublicKey(W.faceHome, W.ownedNode.publicKey) || {};
  return row.mine === true || false;
}, test.limit.quick);
test.run('a node whose card names no owner has no star', 0.2, function () {
  if (!W.faceHome) return false;
  const row = SPIRIT.requireScript('spirit/contact/engine/script.js').byPublicKey(W.faceHome, W.freeNode.publicKey) || {};
  return row.mine !== true || false;
}, test.limit.quick);

// FORGETTING A RELAY (goal/G49.11, box v9: "contact.forget will be modified to implement the relay.remove part, if the contact
// row is a relay"; "that part: the relay off the node's list and its seat record cleared, with remove's refusals: noderoutes.net
// is never removed, nor your own relay, nor a relay still holding this node's seat, nor the node's last public relay"). On a
// scratch node: noderoutes.net, a relay this node is seated on, and a plain public relay, each a row of seen, kept.
const forgetRelay = function (key) {
  return new Promise(function (resolve) {
    const res = { status: 0, body: '', writeHead: function (s) { res.status = s; }, setHeader: function () {}, end: function (b) { res.body = String(b || ''); resolve(res); } };
    try { W.relayHub.handlePeer({}, res, function () { return Promise.resolve({ publicKey: key }); }, 'forget'); } catch (e) { resolve(res); }
    setTimeout(function () { resolve(res); }, 2000);
  });
};
const listedKeys = function () { try { return SPIRIT.requireScript('spirit/peer/relay/key/script.js').listed(W.relayHome).map(function (r) { return r.key; }); } catch (e) { return []; } };
test.run('on a scratch node with three relays listed, noderoutes.net, a seated one and a plain one', 0.2, function () {
  try {
    W.relayHome = ownTemp('forgetRelay');
    fs.mkdirSync(path.join(W.relayHome, 'spirit', 'state'), { recursive: true });
    const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    relayAuth.saveIdentity(W.relayHome, relayAuth.generateIdentity());
    const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.relayHome });
    W.kept = relayAuth.generateIdentity().publicKey; W.seatRelay = relayAuth.generateIdentity().publicKey; W.plainRelay = relayAuth.generateIdentity().publicKey;
    seen.set(W.kept, { relay: true, keep: true, url: 'https://noderoutes.net', label: 'noderoutes' });
    seen.set(W.seatRelay, { relay: true, keep: true, seated: true, url: 'https://seated.example', label: 'seated' });
    seen.set(W.plainRelay, { relay: true, keep: true, url: 'https://plain.example', label: 'plain' });
    W.relayHub = require(HUB).createHub(W.relayHome);
  } catch (e) { return false; }
  const keys = listedKeys();
  return [W.kept, W.seatRelay, W.plainRelay].every(function (k) { return keys.indexOf(k) !== -1; }) || false;
}, test.limit.quick);
test.run('forgetting noderoutes.net is refused, and it stays on the list', 0.4, async function () {
  if (!W.relayHub) return false;
  const a = await forgetRelay(W.kept);
  return (a.status >= 400 && a.status < 500 && listedKeys().indexOf(W.kept) !== -1) || false;
}, test.limit.quick);
// LEAVING AND FORGETTING A RELAY FAIL ONLY FOR ITS OWNER (goal/G49.55; Andy, 2026-12-08: "i can't leave/or forget a relay if the relay
// doesn't answer a call to remove me as member of that relay. if the relay call fails, my leave/forget must still succeed, it is the
// relay's problem to shed a member in time, or the relay owners problem to eject a member", and "leave and forget may only fail if
// you're the relays owner"). This replaces the refusal this test held for a relay still holding the seat.
test.run('forgetting a relay still holding this node\'s seat takes it off the list, the relay having been asked nothing', 0.4, async function () {
  if (!W.relayHub) return false;
  const a = await forgetRelay(W.seatRelay);
  return (a.status === 200 && listedKeys().indexOf(W.seatRelay) === -1) || false;
}, test.limit.quick);
test.run('leaving a relay that does not answer still clears the seat on this node, and succeeds', 0.4, async function () {
  if (!W.relayHub) return false;
  const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const relayKeys = SPIRIT.requireScript('spirit/peer/relay/key/script.js');
  const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.relayHome });
  const silent = relayAuth.generateIdentity().publicKey;
  seen.set(silent, { relay: true, keep: true, seated: true, url: 'https://silent.example', label: 'silent' });
  const a = await W.relayHub.relayLeave({ key: 'https://silent.example' }, { router: { post: function () { return Promise.reject(new Error('no answer')); }, relayStatus: function () { return {}; } } });
  const row = relayKeys.byUrl(W.relayHome, 'https://silent.example') || {};
  return (a.ok === true && !row.seated) || false;
}, test.limit.quick);
test.run('leaving a relay that answers with a refusal still clears the seat on this node, and succeeds', 0.4, async function () {
  if (!W.relayHub) return false;
  const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const relayKeys = SPIRIT.requireScript('spirit/peer/relay/key/script.js');
  const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.relayHome });
  const grumpy = relayAuth.generateIdentity().publicKey;
  seen.set(grumpy, { relay: true, keep: true, seated: true, url: 'https://grumpy.example', label: 'grumpy' });
  const a = await W.relayHub.relayLeave({ key: 'https://grumpy.example' }, { router: { post: function () { return Promise.resolve({ ok: false, status: 500, error: 'no' }); }, relayStatus: function () { return {}; } } });
  const row = relayKeys.byUrl(W.relayHome, 'https://grumpy.example') || {};
  return (a.ok === true && !row.seated) || false;
}, test.limit.quick);
// A RELAY THAT NEVER ANSWERS (Andy, 2026-12-08, 05:51, andy-ubuntu, on a node already running b952a58fc: "leave this relay
// (spirit.andyflinn.com) hangs"): the post is neither answered nor refused, it just stays pending. Leave still gives up on it and clears
// the seat, within a few seconds.
test.run('leaving a relay whose answer never comes still clears the seat on this node within five seconds, and succeeds', 0.4, async function () {
  if (!W.relayHub) return false;
  const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const relayKeys = SPIRIT.requireScript('spirit/peer/relay/key/script.js');
  const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.relayHome });
  seen.set(relayAuth.generateIdentity().publicKey, { relay: true, keep: true, seated: true, url: 'https://hanging.example', label: 'hanging' });
  const router = { post: function () { return new Promise(function () {}); }, relayStatus: function () { return {}; } };
  const a = await Promise.race([
    W.relayHub.relayLeave({ key: 'https://hanging.example' }, { router: router }),
    new Promise(function (resolve) { setTimeout(function () { resolve({ ok: false, hung: true }); }, 5000); }),
  ]);
  const row = relayKeys.byUrl(W.relayHome, 'https://hanging.example') || {};
  return (a.ok === true && !a.hung && !row.seated) || false;
}, test.limit.slow, { why: 'it waits seconds for a relay that never answers' });
test.run('leaving a relay this node owns is still refused', 0.4, async function () {
  if (!W.relayHub) return false;
  const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
  const seen = SPIRIT.requireScript('spirit/seenPeers/script.js').createSeenPeers({ rootDir: W.relayHome });
  seen.set(relayAuth.generateIdentity().publicKey, { relay: true, keep: true, seated: true, url: 'https://mine.example', label: 'mine' });
  const a = await W.relayHub.relayLeave({ key: 'https://mine.example' }, { router: { post: function () { return Promise.resolve({ ok: true }); }, relayStatus: function () { return { 'https://mine.example': {} }; } } });
  return (a.ok === false && a.status === 409) || false;
}, test.limit.quick);
test.run('forgetting a plain relay, with noderoutes.net still listed, takes it off the list', 0.4, async function () {
  if (!W.relayHub) return false;
  const a = await forgetRelay(W.plainRelay);
  return (a.status === 200 && listedKeys().indexOf(W.plainRelay) === -1 && listedKeys().indexOf(W.kept) !== -1) || false;
}, test.limit.quick);

// ── THE OWNER'S OWN NODE LETS HIS JOIN BY EMAIL THROUGH (goal/G49.37, box v6: "the owner's own node lets his join by email through: its
// own check, which refuses a join on a relay whose card says no sendMail ("this relay sends no mail, so it takes no join",
// spirit/contact/hub/script.js), passes the owner, known by the card's ownerKey, as the form does") ── A node of its own, seated on
// no relay; its router a stand-in that answers the relay's card and keeps every join it is asked for.
const J = { hub: null, me: '' };
function joinWith(ownerKey) {
  const joins = [];
  const router = {
    relayKey: function () { return Promise.resolve({ ownerKey: ownerKey, services: { sendMail: false, face: true } }); },
    join: function (url, email, link, code) { joins.push({ url: url, email: email }); return Promise.resolve({ ok: true, status: 200 }); },
  };
  return Promise.resolve(J.hub.joinAtStart('owner@example.org', { router: router, keptUrl: 'https://relay.example', port: 65432 })).then(function (r) {
    return { lines: (r && r.lines) || [], joins: joins };
  }, function () { return { lines: [], joins: joins }; });
}
test.run('on a scratch node seated on no relay, its own key known', 0.2, function () {
  try {
    J.home = ownTemp('ownerJoin');
    fs.mkdirSync(path.join(J.home, 'spirit', 'state'), { recursive: true });
    const relayAuth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    const id = relayAuth.generateIdentity();
    relayAuth.saveIdentity(J.home, id);
    J.me = id.publicKey;
    J.hub = require(HUB).createHub(J.home);
  } catch (e) { return false; }
  return (!!J.hub && typeof J.hub.joinAtStart === 'function' && !!J.me) || false;
}, test.limit.quick);
test.run('a card saying no sendMail whose ownerKey is this node\'s own lets its join by email through to the relay', 0.4, async function () {
  if (!J.hub) return false;
  const r = await joinWith(J.me);
  return (r.joins.length === 1 && r.joins[0].email === 'owner@example.org' && !r.lines.some(function (l) { return /sends no mail/.test(l); })) || false;
}, test.limit.quick);
test.run('the same card with another ownerKey is still refused: this relay sends no mail, so it takes no join', 0.4, async function () {
  if (!J.hub) return false;
  const other = SPIRIT.requireScript('spirit/relayAuth/script.js').generateIdentity().publicKey;
  const r = await joinWith(other);
  return (r.joins.length === 0 && r.lines.some(function (l) { return /this relay sends no mail, so it takes no join/.test(l); })) || false;
}, test.limit.quick);
test.after(function () { try { if (J.home) fs.rmSync(J.home, { recursive: true, force: true }); } catch (e) { /* scratch */ } });

// 16. THE PARTNERS' RANKING GOES (goal/G49.43, box: "hub.js's ranking of rows viaPartner, left from before partners went (goal/G22.6),
// goes."): the code of spirit/contact/hub/script.js, its comments aside, names no viaPartner.
test.run('hub.js ranks no row viaPartner: the code names it nowhere', 0.2, function () {
  let t = '';
  try { t = fs.readFileSync(path.join(RUN, 'spirit', 'contact', 'hub', 'script.js'), 'utf8'); } catch (e) { return false; }
  const code = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  return (code.length > 0 && !/viaPartner/.test(code)) || false;
}, test.limit.quick);
