'use strict';
require('../script.js');


const crypto = require('crypto');

const LABEL = 'spirit-seal-v1';

const NONCE_BYTES = 12;
const KEY_BYTES = 32;

function pubFrom(b64) {
  return crypto.createPublicKey({ key: Buffer.from(String(b64 || ''), 'base64'), format: 'der', type: 'spki' });
}
function privFrom(b64) {
  return crypto.createPrivateKey({ key: Buffer.from(String(b64 || ''), 'base64'), format: 'der', type: 'pkcs8' });
}

function associated(fromKey, toKey) {
  return Buffer.from(LABEL + '\n' + String(fromKey || '') + '\n' + String(toKey || ''), 'utf8');
}

function derive(secret, ephemeralPub, toSealKey, fromKey, toKey) {
  const salt = Buffer.concat([
    Buffer.from(String(ephemeralPub), 'base64'),
    Buffer.from(String(toSealKey), 'base64'),
  ]);
  const info = associated(fromKey, toKey);
  return Buffer.from(crypto.hkdfSync('sha256', secret, salt, info, KEY_BYTES));
}

function sealedDocument(text, at) {
  return JSON.stringify({ at: at, text: String(text) });
}

function seal(toSealKey, fromKey, toKey, text, now) {
  if (!toSealKey || !fromKey || !toKey) return null;
  let recipient;
  try { recipient = pubFrom(toSealKey); }
  catch (e) { return null; }

  const ephemeral = crypto.generateKeyPairSync('x25519');
  const ephemeralPub = ephemeral.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');

  let secret;
  try { secret = crypto.diffieHellman({ privateKey: ephemeral.privateKey, publicKey: recipient }); }
  catch (e) { return null; }

  const key = derive(secret, ephemeralPub, toSealKey, fromKey, toKey);
  const nonce = crypto.randomBytes(NONCE_BYTES);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(associated(fromKey, toKey));
  const at = now instanceof Date ? now.getTime() : Date.now();
  const body = Buffer.concat([
    cipher.update(Buffer.from(sealedDocument(text, at), 'utf8')),
    cipher.final(),
  ]);

  return {
    sealed: 1,
    e: ephemeralPub,
    n: nonce.toString('base64'),
    c: Buffer.concat([body, cipher.getAuthTag()]).toString('base64'),
  };
}

function isSealed(value) {
  let v = value;
  if (typeof v === 'string') {
    try { v = JSON.parse(v); } catch (e) { return false; }
  }
  return !!(v && v.sealed === 1 && v.e && v.n && v.c);
}

function open(mySealPrivate, fromKey, toKey, value) {
  let v = value;
  if (typeof v === 'string') {
    try { v = JSON.parse(v); } catch (e) { return null; }
  }
  if (!isSealed(v) || !mySealPrivate) return null;

  try {
    const secret = crypto.diffieHellman({
      privateKey: privFrom(mySealPrivate),
      publicKey: pubFrom(v.e),
    });
    const myPublic = crypto.createPublicKey(privFrom(mySealPrivate))
      .export({ type: 'spki', format: 'der' }).toString('base64');
    const key = derive(secret, v.e, myPublic, fromKey, toKey);

    const raw = Buffer.from(String(v.c), 'base64');
    if (raw.length < 17) return null;
    const tag = raw.slice(raw.length - 16);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(String(v.n), 'base64'));
    decipher.setAAD(associated(fromKey, toKey));
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([
      decipher.update(raw.slice(0, raw.length - 16)),
      decipher.final(),
    ]).toString('utf8');

    const doc = JSON.parse(plain);
    if (!doc || typeof doc.text !== 'string') return null;
    return { at: Number(doc.at) || 0, text: doc.text };
  } catch (e) {
    return null;
  }
}

module.exports = {
  LABEL: LABEL,
  seal: seal,
  open: open,
  isSealed: isSealed,
};
