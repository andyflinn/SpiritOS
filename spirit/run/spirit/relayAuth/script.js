'use strict';


const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const DESCRIPTION = spirit.requireScript('spirit/type/string/description/script.js');


function claimMessage(name) {
  return 'claim\n' + name;
}


function streamMessage(key, relayKey, atMs) {
  var minute = Math.floor((atMs == null ? Date.now() : atMs) / 60000);
  return 'stream\n' + String(key || '') + '\n' + String(relayKey || '') + '\n' + minute;
}

function streamSignatureOk(publicKey, key, relayKey, sig, atMs) {
  if (!publicKey || !sig || !relayKey) return false;
  var now = atMs == null ? Date.now() : atMs;
  for (var step = -1; step <= 1; step += 1) {
    if (verify(publicKey, streamMessage(key, relayKey, now + step * 60000), sig)) return true;
  }
  return false;
}

function faceMessage(key, relayKey, id, atMs) {
  var minute = Math.floor((atMs == null ? Date.now() : atMs) / 60000);
  return 'face\n' + String(key || '') + '\n' + String(relayKey || '') + '\n' + String(id || '') + '\n' + minute;
}

function faceSignatureOk(publicKey, key, relayKey, id, sig, atMs) {
  if (!publicKey || !sig || !relayKey || !id) return false;
  var now = atMs == null ? Date.now() : atMs;
  for (var step = -1; step <= 1; step += 1) {
    if (verify(publicKey, faceMessage(key, relayKey, id, now + step * 60000), sig)) return true;
  }
  return false;
}


function postMessage(from, to, text, atMs) {
  var minute = Math.floor((atMs == null ? Date.now() : atMs) / 60000);
  return 'post\n' + String(from || '') + '\n' + String(to || '') + '\n' +
    minute + '\n' + String(text == null ? '' : text);
}

function postSignatureFor(publicKey, from, to, text, sig, atMs) {
  if (!publicKey || !sig) return '';
  var now = atMs == null ? Date.now() : atMs;
  for (var step = -1; step <= 1; step += 1) {
    var message = postMessage(from, to, text, now + step * 60000);
    if (verify(publicKey, message, sig)) return message;
  }
  return '';
}


function requestHash(message) {
  return crypto.createHash('sha256').update(String(message || ''), 'utf8').digest('hex');
}

function receiptMessage(hash, text, atMs) {
  var minute = Math.floor((atMs == null ? Date.now() : atMs) / 60000);
  return 'receipt\n' + String(hash || '') + '\n' + requestHash(String(text == null ? '' : text)) + '\n' + minute;
}

function receiptSignatureOk(publicKey, hash, text, sig, atMs) {
  if (!publicKey || !sig) return false;
  var now = atMs == null ? Date.now() : atMs;
  for (var step = -1; step <= 1; step += 1) {
    if (verify(publicKey, receiptMessage(hash, text, now + step * 60000), sig)) return true;
  }
  return false;
}


function generateIdentity(name) {
  const pair = crypto.generateKeyPairSync('ed25519');
  const seal = crypto.generateKeyPairSync('x25519');
  return {
    name: name,
    publicKey: pair.publicKey.export({ type: 'spki', format: 'der' }).toString('base64'),
    privateKey: pair.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'),
    sealPublicKey: seal.publicKey.export({ type: 'spki', format: 'der' }).toString('base64'),
    sealPrivateKey: seal.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'),
  };
}

function privateKeyFromB64(b64) {
  return crypto.createPrivateKey({
    key: Buffer.from(b64, 'base64'),
    format: 'der',
    type: 'pkcs8',
  });
}

function publicKeyFromB64(b64) {
  return crypto.createPublicKey({
    key: Buffer.from(b64, 'base64'),
    format: 'der',
    type: 'spki',
  });
}

function sign(privateKeyB64, message) {
  return crypto.sign(null, Buffer.from(message, 'utf8'), privateKeyFromB64(privateKeyB64)).toString('base64');
}

function verify(publicKeyB64, message, sigB64) {
  try {
    return crypto.verify(
      null,
      Buffer.from(message, 'utf8'),
      publicKeyFromB64(publicKeyB64),
      Buffer.from(sigB64, 'base64')
    );
  } catch (e) {
    return false;
  }
}


const OWNER_KEY = /^MCowBQYDK2VwAyEA[A-Za-z0-9+/]{43}=$/;
function loadOwner(rootDir, onBroken) {
  let raw = null;
  try { raw = fs.readFileSync(path.join(rootDir, 'spirit', 'state', 'owner.json'), 'utf8'); } catch (e) { return ''; }
  let doc = null;
  try { doc = JSON.parse(raw); } catch (e) { doc = null; }
  const key = doc && typeof doc.owner === 'string' ? doc.owner.trim() : '';
  if (OWNER_KEY.test(key)) return key;
  if (onBroken && String(raw).trim()) onBroken(raw);
  return '';
}

function writeOwner(rootDir, key) {
  const dir = path.join(rootDir, 'spirit', 'state');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'owner.json'), JSON.stringify({ owner: String(key) }, null, 2));
}

const identityKept = new Map();
function identityFile(rootDir) { return path.join(rootDir, 'spirit', 'state', 'identity.json'); }
function loadIdentity(rootDir) {
  const file = identityFile(rootDir);
  let stamp = '';
  try { const st = fs.statSync(file); stamp = st.ino + ':' + st.size + ':' + st.mtimeMs; } catch (e) { identityKept.delete(file); return null; }
  const kept = identityKept.get(file);
  if (kept && kept.stamp === stamp) return Object.assign({}, kept.id);
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.privateKey) return null;
    privateKeyFromB64(parsed.privateKey);
    identityKept.set(file, { stamp: stamp, id: parsed });
    return Object.assign({}, parsed);
  } catch (e) {  }
  return null;
}

var DESCRIPTION_MAX = DESCRIPTION.MAX_BYTES;

function setDescription(rootDir, text) {
  const id = loadIdentity(rootDir);
  if (!id) return null;
  const next = String(text == null ? '' : text).trim();
  if (Buffer.byteLength(next, 'utf8') > DESCRIPTION_MAX) return id;
  id.description = next;
  saveIdentity(rootDir, id);
  return id;
}

function protectFile(file) {
  try { fs.chmodSync(file, 0o600); } catch (e) {  }
}
function protectDir(dir) {
  try { fs.chmodSync(dir, 0o700); } catch (e) {  }
}

function saveIdentity(rootDir, id) {
  const dir = path.join(rootDir, 'spirit', 'state');
  fs.mkdirSync(dir, { recursive: true });
  protectDir(dir);
  const file = path.join(dir, 'identity.json');
  const tmp = file + '.tmp';
  identityKept.delete(identityFile(rootDir));
  fs.writeFileSync(tmp, JSON.stringify(id, null, 2), { mode: 0o600 });
  protectFile(tmp);
  fs.renameSync(tmp, file);
  protectFile(file);
  identityKept.delete(identityFile(rootDir));
}

function nameFor(stored, given) {
  var machine = os.hostname();
  var have = typeof stored === 'string' ? stored.trim() : '';
  if (!have) return given || machine;
  if (given && have === machine) return given;
  return have;
}

function ensureIdentity(rootDir) {
  var existing = loadIdentity(rootDir);
  if (existing && existing.privateKey && existing.publicKey) {
    var next = existing;
    var stored = typeof next.name === 'string' ? next.name.trim() : '';
    var wanted = nameFor(next.name, '');
    if (wanted !== stored) next = Object.assign({}, next, { name: wanted });
    if (next === existing) return existing;
    saveIdentity(rootDir, next);
    return next;
  }
  var id = generateIdentity(nameFor('', ''));
  saveIdentity(rootDir, id);
  return id;
}

function nameIdentity(rootDir, name) {
  var id = loadIdentity(rootDir);
  if (!id) return null;
  var given = String(name == null ? '' : name).trim();
  var stored = typeof id.name === 'string' ? id.name.trim() : '';
  var wanted = nameFor(id.name, given);
  if (wanted === stored) return id;
  var next = Object.assign({}, id, { name: wanted });
  saveIdentity(rootDir, next);
  return next;
}





module.exports = {
  setDescription,
  DESCRIPTION_MAX: DESCRIPTION_MAX,
  claimMessage,
  streamMessage,
  streamSignatureOk,
  faceMessage,
  faceSignatureOk,
  postMessage,
  postSignatureFor,
  requestHash,
  receiptMessage,
  receiptSignatureOk,
  generateIdentity,
  sign,
  verify,
  loadOwner,
  writeOwner,
  loadIdentity,
  saveIdentity,
  nameIdentity,
};

try { ensureIdentity(spirit.runRoot); }
catch (e) {  }
