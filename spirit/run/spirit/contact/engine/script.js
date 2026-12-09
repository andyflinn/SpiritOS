'use strict';
require('../../script.js');


const nodeCard = spirit.requireScript('spirit/nodeCard/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');
const ownerBadge = spirit.requireScript('spirit/contact/ownerBadge/script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

function contactTable(rootDir) { return nodeStore.open(rootDir).contact; }

function shaped(r) {
  if (!r) return null;
  return {
    publicKey: r.publicKey, publicLabel: r.label || '', myLabel: r.myLabel || '', card: r.card || '',
    keep: r.keep, mine: r.mine, blocked: r.blocked, relay: r.relay, seated: r.seated, ignored: r.ignored, faceable: r.faceable,
    present: r.present, lastSeen: r.lastSeen,
  };
}

function isBlocked(row) {
  return !!(row && row.blocked);
}

function listens(row) {
  return !!(row && (row.keep || row.mine) && !row.blocked);
}

function load(rootDir) {
  const S = contactTable(rootDir);
  const out = [];
  const have = Object.create(null);
  S.listed().concat(S.flagged('blocked')).forEach(function (r) {
    if (have[r.publicKey]) return;
    have[r.publicKey] = true;
    out.push(shaped(r));
  });
  return out;
}
function addressBook(rootDir) { return load(rootDir); }

function contacts(rootDir) {
  return load(rootDir).filter(listens);
}

function byPublicKey(rootDir, publicKey) {
  return shaped(contactTable(rootDir).get(String(publicKey == null ? '' : publicKey)));
}

function byMyLabel(rootDir, myLabel) {
  const want = String(myLabel || '').trim();
  return load(rootDir).filter(function (r) { return r.myLabel === want; });
}

function noteLabel(rootDir, publicKey, publicLabel) {
  const label = String(publicLabel || '').trim();
  if (!label) return;
  const was = contactTable(rootDir).get(publicKey);
  contactTable(rootDir).put(publicKey, { label: label, labelRank: 4, labelAt: Date.now(), seen: was ? was.lastSeen : 0 });
}

function acquire(rootDir, peer) {
  if (!peer || !peer.publicKey) throw new Error('acquire needs publicKey');
  noteLabel(rootDir, peer.publicKey, peer.publicLabel);
  return shaped(contactTable(rootDir).set(peer.publicKey, { keep: true }));
}

function setBlocked(rootDir, publicKey, blocked) {
  if (!publicKey) return null;
  return shaped(contactTable(rootDir).set(publicKey, { blocked: !!blocked }));
}

function accept(rootDir, publicKey) {
  const was = contactTable(rootDir).get(publicKey);
  if (!was) return null;
  return shaped(contactTable(rootDir).set(publicKey, { keep: true, blocked: false }));
}

function setMyLabel(rootDir, publicKey, myLabel) {
  if (!contactTable(rootDir).get(publicKey)) return null;
  return shaped(contactTable(rootDir).set(publicKey, { myLabel: String(myLabel || '').trim() }));
}

function labelForKey(rootDir, publicKey, fallbackPublicLabel) {
  const row = byPublicKey(rootDir, publicKey);
  const mine = row && String(row.myLabel || '').trim();
  if (mine) return mine;
  const theirs = String((row && row.publicLabel) || fallbackPublicLabel || '').trim();
  if (theirs) return theirs;
  return String(publicKey || '');
}

function forget(rootDir, publicKey) {
  const was = contactTable(rootDir).get(publicKey);
  if (!was || !(was.keep || was.blocked || was.myLabel)) return null;
  const row = contactTable(rootDir).set(publicKey, { keep: false, myLabel: '' });
  if (row.blocked) return shaped(row);
  return { publicKey: publicKey, forgotten: true };
}


function cardOf(row) {
  if (!row || !row.card) return null;
  const fields = nodeCard.verify(row.card);
  return fields && fields.publicKey === row.publicKey ? fields : null;
}

function sealKeyOf(row) {
  const card = cardOf(row);
  return (card && card.sealKey) || null;
}

function setCard(rootDir, publicKey, cardText) {
  const fields = nodeCard.verify(cardText);
  if (!fields) return { ok: false, why: 'not a card' };
  if (fields.publicKey !== publicKey) return { ok: false, why: 'wrong key', signedBy: fields.publicKey };
  const held = cardOf(byPublicKey(rootDir, publicKey));
  if (held && !(fields.at > held.at)) {
    return { ok: false, why: 'not newer', held: held.at, offered: fields.at };
  }
  let me = '';
  try { me = auth.loadIdentity(rootDir).publicKey || ''; } catch (e) { me = ''; }
  contactTable(rootDir).set(publicKey, { card: String(cardText), mine: !!me && ownerBadge.ownedBy(fields.owner, me) });
  return { ok: true, first: !held, at: fields.at };
}

const PUSH_RETRY_MS = 500;
const PUSH_TRIES = 6;
const PUSH_WAIT_MS = 10000;
const pushing = Object.create(null);
function pushOne(S, relayKey, body) {
  let tries = 0;
  const go = function () {
    const late = new Promise(function (r) { setTimeout(function () { r({ ok: false, code: 'no-answer' }); }, PUSH_WAIT_MS); });
    return Promise.race([Promise.resolve(S.peerPost(relayKey, 'call', body)), late]).then(function (a) {
      if (a && a.ok === false && a.code === 'post-open' && ++tries < PUSH_TRIES) {
        return new Promise(function (r) { setTimeout(r, PUSH_RETRY_MS); }).then(go);
      }
      return a;
    });
  };
  pushing[relayKey] = (pushing[relayKey] || Promise.resolve()).then(go, go).then(null, function () {  });
  return pushing[relayKey];
}
function pushOwnNames(rootDir, key, toRelayKey) {
  const S = spirit;
  if (typeof S.peerPost !== 'function') return 0;
  const T = contactTable(rootDir);
  const owned = T.flagged('mine').filter(function (r) { return r.relay && (!toRelayKey || r.publicKey === toRelayKey); });
  if (!owned.length) return 0;
  const rows = key ? [T.get(key)].filter(Boolean) : T.listed();
  let sent = 0;
  rows.forEach(function (r) {
    if (!r.myLabel) return;
    owned.forEach(function (relay) {
      if (relay.publicKey === r.publicKey) return;
      sent += 1;
      pushOne(S, relay.publicKey, { call: 'spirit.contact.label', args: { publicKey: r.publicKey, myLabel: r.myLabel } });
    });
  });
  return sent;
}

module.exports = {
  pushOwnNames: pushOwnNames,
  forget: forget,
  load: load,
  contacts: contacts,
  addressBook: addressBook,
  listens: listens,
  isBlocked: isBlocked,
  setBlocked: setBlocked,
  accept: accept,
  acquire: acquire,
  noteLabel: noteLabel,
  setCard: setCard,
  cardOf: cardOf,
  sealKeyOf: sealKeyOf,
  setMyLabel: setMyLabel,
  byMyLabel: byMyLabel,
  byPublicKey: byPublicKey,
  labelForKey: labelForKey,
};
