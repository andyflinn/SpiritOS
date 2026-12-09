'use strict';


const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const SUBJECT = 'spirit/shell/seal/script.js';
const FILE = path.join(RUN, SUBJECT);
const FROM = 'MCowBQYDK2VwAyEAsealTestFromAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
const TO = 'MCowBQYDK2VwAyEAsealTestToAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

const W = {};

test.run('face/seal.js is gone', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'face', 'seal.js')) || false;
}, test.limit.quick);
test.run('in a page, run as the loader runs it, the browser seal puts out supported, newKey, seal and open', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const win = vm.createContext({ crypto: globalThis.crypto, TextEncoder: TextEncoder, TextDecoder: TextDecoder, btoa: btoa, atob: atob, Uint8Array: Uint8Array, Promise: Promise, JSON: JSON, Buffer: Buffer, spirit: {} });
  win.window = win;
  let S;
  try { S = LOADER.requireScript('spirit/testicle/headLessChrome/script.js').runAsPage(SUBJECT, win); }
  catch (e) { return false; }
  W.S = S;
  return S && ['supported', 'newKey', 'seal', 'open'].every(function (f) { return typeof S[f] === 'function'; }) ? true : false;
}, test.limit.quick);
test.run('the browser seal says it is supported where WebCrypto has X25519', 0.2, async function () {
  if (!W.S) return false;
  return await W.S.supported() === true || false;
}, test.limit.quick);

test.run('what the page seals to a node\'s key, the node\'s seal opens to the same text', 0.2, async function () {
  if (!W.S) return false;
  const node = LOADER.requireScript('spirit/seal/script.js');
  W.node = node;
  const pair = crypto.generateKeyPairSync('x25519');
  const nodePub = pair.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
  const nodePriv = pair.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  const sealed = await W.S.seal(nodePub, FROM, TO, 'from the page');
  const opened = node.open(nodePriv, FROM, TO, sealed);
  const openedText = opened && typeof opened === 'object' ? opened.text : opened;
  return sealed && sealed.sealed === 1 && openedText === 'from the page' ? true : false;
}, test.limit.quick);
test.run('what the node\'s seal seals to the page\'s key, the page opens', 0.2, async function () {
  if (!W.S || !W.node) return false;
  W.mine = await W.S.newKey();
  W.back = W.node.seal(W.mine.publicKey, FROM, TO, 'from the node');
  const read = await W.S.open(W.mine.privateKey, W.mine.publicKey, FROM, TO, W.back);
  return read === 'from the node' || (read && read.text === 'from the node') ? true : false;
}, test.limit.quick);

test.run('a different pair, with from and to swapped, opens nothing', 0.8, async function () {
  if (!W.back) return false;
  const wrongPair = await W.S.open(W.mine.privateKey, W.mine.publicKey, TO, FROM, W.back);
  return wrongPair === null ? true : false;
}, test.limit.quick);
test.run('one changed byte of the ciphertext opens nothing', 0.8, async function () {
  if (!W.back) return false;
  const c = Buffer.from(W.back.c, 'base64'); c[0] = c[0] ^ 1;
  const changed = await W.S.open(W.mine.privateKey, W.mine.publicKey, FROM, TO, Object.assign({}, W.back, { c: c.toString('base64') }));
  return changed === null ? true : false;
}, test.limit.quick);
