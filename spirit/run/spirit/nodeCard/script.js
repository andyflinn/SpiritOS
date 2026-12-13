'use strict';
require('../script.js');


const crypto = require('crypto');
const auth = spirit.requireScript('spirit/relayAuth/script.js');
const LABEL = spirit.requireScript('spirit/type/string/label/script.js');
const DESCRIPTION = spirit.requireScript('spirit/type/string/description/script.js');
function problemOf(T, v) { try { T.isValid(v); return ''; } catch (e) { return (e && e.message) || 'not valid'; } }
const arrivals = spirit.requireScript('spirit/peer/arrivals/script.js');

function asks(text) {
  const info = arrivals.envelopeOf(text);
  if (!info || info.app) return false;
  const body = info.body;
  return !!(body && body.card);
}

function cardFields(id) {
  return {
    name: String(id.name || ''),
    description: String(id.description || ''),
    publicKey: String(id.publicKey || ''),
    sealKey: String(id.sealPublicKey || ''),
    at: Number(id.cardAt || 1),
    owner: String(id.owner || ''),
  };
}

function ownerOf(rootDir, id) {
  const owner = auth.loadOwner(String(rootDir || ''), function () {});
  return owner && id && owner !== String(id.publicKey || '') ? owner : '';
}

function signable(fields) {
  return 'card\n' +
    fields.name + '\n' +
    fields.description + '\n' +
    fields.publicKey + '\n' +
    fields.sealKey + '\n' +
    fields.at + '\n' +
    fields.owner;
}

function cardFrom(id) {
  if (!id || !id.privateKey) return '';
  const fields = cardFields(id);
  return JSON.stringify({
    v: 1,
    body: Object.assign({ ok: true }, fields, {
      sig: auth.sign(id.privateKey, signable(fields)),
    }),
  });
}

function describe(rootDir) {
  const id = auth.loadIdentity(rootDir);
  const owner = ownerOf(rootDir, id);
  return cardFrom(Object.assign({}, advance(rootDir, id, owner), { owner: owner }));
}

function cardContents(fields) {
  return [fields.name, fields.description, fields.publicKey, fields.sealKey, fields.owner].join('\n');
}

function advance(rootDir, id, owner) {
  const said = cardContents(cardFields(Object.assign({}, id, { owner: String(owner || '') })));
  if (Number(id.cardAt) > 0 && String(id.cardSaid || '') === said) return id;

  id.cardAt = Number(id.cardAt || 0) + 1;
  id.cardSaid = said;
  try { auth.saveIdentity(rootDir, id); } catch (e) {  }
  return id;
}

function verify(text) {
  const info = arrivals.envelopeOf(text);
  const body = info && info.body;
  if (!body || !body.publicKey || !body.sig) return null;
  const fields = {
    name: String(body.name || ''),
    description: String(body.description || ''),
    publicKey: String(body.publicKey || ''),
    sealKey: String(body.sealKey || ''),
    at: Number(body.at || 0),
    owner: String(body.owner || ''),
  };
  if (typeof body.owner !== 'string') return null;
  if (!(fields.at > 0)) return null;
  if (!auth.verify(fields.publicKey, signable(fields), body.sig)) return null;
  return fields;
}

function read(rootDir) {
  const id = auth.loadIdentity(rootDir);
  return {
    name: String(id.name || ''),
    description: String(id.description || ''),
    publicKey: String(id.publicKey || ''),
    descriptionMax: DESCRIPTION.MAX_BYTES,
  };
}


function setName(rootDir, text) {
  const id = auth.loadIdentity(rootDir);
  const bad = problemOf(LABEL, text);
  if (bad) return { ok: false, status: 400, error: bad };

  id.name = spirit.normalizeString(text);
  try { auth.saveIdentity(rootDir, id); }
  catch (e) { return { ok: false, status: 500, error: 'could not write identity.json' }; }
  return { ok: true, status: 200, name: id.name };
}

function setDescription(rootDir, text) {
  const bad = problemOf(DESCRIPTION, text);
  if (bad) return { ok: false, status: 400, error: bad };

  const saved = auth.setDescription(rootDir, spirit.normalizeString(text));
  return { ok: true, status: 200, description: String(saved.description || '') };
}

function rotate(rootDir) {
  const id = auth.loadIdentity(rootDir);
  const pair = crypto.generateKeyPairSync('x25519');
  id.sealPublicKey = pair.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
  id.sealPrivateKey = pair.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  id.cardAt = Math.max(Number(id.cardAt) || 0, 1);
  try { auth.saveIdentity(rootDir, id); }
  catch (e) { return { ok: false, status: 500, code: 'rotate-not-saved', error: 'the new cipher key could not be saved' }; }
  const fields = verify(describe(rootDir));
  return { ok: true, at: fields ? fields.at : 0 };
}

module.exports = {
  asks: asks,
  rotate: rotate,
  describe: describe,
  cardFrom: cardFrom,
  verify: verify,
  signable: signable,
  read: read,
  'set.name': setName,
  'set.description': setDescription,
};
