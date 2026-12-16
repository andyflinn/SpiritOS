'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = require('../../../tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/contact/engine/test/script/' + name + tempAsked); }
test.after(function () { try { if (W.store) W.store.close(); } catch (e) {  } try { fs.rmSync(tempFolder.path('spirit/contact/engine/test/script'), { recursive: true, force: true }); } catch (e) {  } });
let contacts = {};
try { contacts = LOADER.requireScript('spirit/contact/engine/script.js'); } catch (e) { contacts = {}; }
const nodeStore = LOADER.requireScript('spirit/nodeStore/script.js');
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const auth = LOADER.requireScript('spirit/relayAuth/script.js');
const { providedNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');


function cardOf(id, owner, at) {
  const fields = { name: 'a puppet', description: 'd', publicKey: id.publicKey, sealKey: id.sealPublicKey || 'SEAL', at: at, owner: owner };
  return JSON.stringify({ v: 1, body: Object.assign({ ok: true }, fields, { sig: auth.sign(id.privateKey, nodeCard.signable(fields)) }) });
}

const W = {};

test.run('a signed card naming this node as its owner is kept', 0.2, function () {
  W.home = ownTemp('spirit-contacts-');
  fs.mkdirSync(path.join(W.home, 'spirit', 'state'), { recursive: true });
  W.me = auth.generateIdentity('me');
  fs.writeFileSync(path.join(W.home, 'spirit', 'state', 'identity.json'), JSON.stringify(W.me));
  W.store = nodeStore.open(W.home);
  W.contact = W.store.contact;
  W.puppet = auth.generateIdentity('puppet');
  W.contact.set(W.puppet.publicKey, { keep: true });
  const said = contacts.setCard(W.home, W.puppet.publicKey, cardOf(W.puppet, W.me.publicKey, 1));
  W.row = W.contact.get(W.puppet.publicKey) || {};
  return (said.ok === true && !!W.row.card) || false;
}, test.limit.quick);
test.run('a card naming this node as its owner sets the star', 0.8, function () {
  if (!W.row) return false;
  return W.row.mine === true || false;
}, test.limit.quick);
test.run('a newer card naming another owner takes the star away', 0.8, function () {
  if (!W.contact) return false;
  const other = auth.generateIdentity('other');
  const said2 = contacts.setCard(W.home, W.puppet.publicKey, cardOf(W.puppet, other.publicKey, 2));
  return (said2.ok === true && (W.contact.get(W.puppet.publicKey) || {}).mine === false) || false;
}, test.limit.quick);
test.run('a newer card naming nobody leaves no star', 0.8, function () {
  if (!W.contact) return false;
  contacts.setCard(W.home, W.puppet.publicKey, cardOf(W.puppet, W.me.publicKey, 3));
  const said3 = contacts.setCard(W.home, W.puppet.publicKey, cardOf(W.puppet, '', 4));
  return (said3.ok === true && (W.contact.get(W.puppet.publicKey) || {}).mine === false) || false;
}, test.limit.quick);

const call = async function (name, args) {
  const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args }) });
  const text = await r.text(); let body = null; try { body = JSON.parse(text); } catch (e) { body = null; }
  return { status: r.status, body: body, text: text };
};
const starred = async function (key) { const g = await call('spirit.contact.search', { q: '', mine: true }); return ((g.body && g.body.items) || []).some(function (i) { return i.key === key; }); };
const refused = function (r) { return r.status >= 400 && r.status < 500 && !!(r.body && r.body.code) && r.body.code !== 'no-such-verb' && r.body.code !== 'no-such-branch'; };
function noNode() { return !(W.node && W.node.up); }
test.run('the scratch node comes up', 0.2, async function () {
  W.node = await providedNode();
  return W.node.up || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
test.after(function () {
  try { if (W.home) fs.rmSync(W.home, { recursive: true, force: true }); } catch (e) {  }
  const node = W.node || {};
  try { if (node.child) node.child.kill(); } catch (e) {  }
  try { if (node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
const runOf = function () { return W.node.run || path.join(W.node.root, 'spirit', 'run'); };
const rowWithCard = async function (label, owner) {
  const id = auth.generateIdentity(label);
  await call('spirit.contact.block', { publicKey: id.publicKey, publicLabel: label });
  await call('spirit.contact.unblock', { publicKey: id.publicKey });
  const said = contacts.setCard(runOf(), id.publicKey, cardOf(id, owner, 1));
  return said.ok === true ? id.publicKey : '';
};
test.run('a node whose card names the scratch node is starred, with no verb asked', 0.4, async function () {
  if (noNode()) return false;
  W.KEY = await rowWithCard('ours', auth.loadIdentity(runOf()).publicKey);
  return (!!W.KEY && await starred(W.KEY)) || false;
}, test.limit.quick);
test.run('a node whose card names another owner has no star', 0.4, async function () {
  if (noNode()) return false;
  const theirs = await rowWithCard('not ours', auth.generateIdentity('someone else').publicKey);
  return (!!theirs && !(await starred(theirs))) || false;
}, test.limit.quick);
test.run('spirit.contact.own is no verb', 0.2, async function () {
  if (noNode()) return false;
  const gone = await call('spirit.contact.own', { key: W.KEY, own: false });
  return (gone.status >= 400 && await starred(W.KEY)) || false;
}, test.limit.quick);
test.run('spirit.contact.faceable refuses a node with a code, and its star stays', 0.2, async function () {
  if (noNode()) return false;
  const onNode = await call('spirit.contact.faceable', { key: W.KEY, faceable: true });
  return (refused(onNode) && await starred(W.KEY)) || false;
}, test.limit.quick);
test.run('spirit.contact.faceable taking 😏 off changes no star', 0.2, async function () {
  if (noNode()) return false;
  const off = await call('spirit.contact.faceable', { key: W.KEY, faceable: false });
  return (off.status === 200 && await starred(W.KEY)) || false;
}, test.limit.quick);
test.run('a key with no row is refused with a code', 0.2, async function () {
  if (noNode()) return false;
  const unknown = await call('spirit.contact.faceable', { key: auth.generateIdentity('nobody').publicKey, faceable: true });
  return refused(unknown) || false;
}, test.limit.quick);
test.run('faceable that is not true or false is refused', 0.2, async function () {
  if (noNode()) return false;
  const notBool = await call('spirit.contact.faceable', { key: W.KEY, faceable: 'yes' });
  return refused(notBool) || false;
}, test.limit.quick);
test.run('a key of the wrong type is refused', 0.2, async function () {
  if (noNode()) return false;
  const badKey = await call('spirit.contact.faceable', { key: 12345, faceable: true });
  return refused(badKey) || false;
}, test.limit.quick);
