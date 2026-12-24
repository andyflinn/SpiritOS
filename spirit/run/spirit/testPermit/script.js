'use strict';

const fs = require('fs');
const path = require('path');

const FACTOR = 1.5;
function fileOf(runRoot) { return path.join(runRoot || spirit.runRoot, 'spirit', 'repo', 'testPermits.json'); }
function ownerKeyOf(runRoot) {
  try { return String(JSON.parse(fs.readFileSync(path.join(runRoot || spirit.runRoot, 'spirit', 'repo', 'owner.json'), 'utf8')).key || ''); } catch (e) { return ''; }
}
function message(e) { return ['spirit.testPermit', e.suite, e.title, e.testHash, String(e.ms), String(e.grantMs), String(e.at)].join('\n'); }
function entries(runRoot) {
  try { const v = JSON.parse(fs.readFileSync(fileOf(runRoot), 'utf8')); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function signed(e, ownerKey) {
  if (!e || !ownerKey || typeof e.sig !== 'string') return false;
  return spirit.requireScript('spirit/relayAuth/script.js').verify(ownerKey, message(e), e.sig) === true;
}
function grantFor(suite, title, testHash, runRoot) {
  const owner = ownerKeyOf(runRoot);
  let ms = 0;
  entries(runRoot).forEach(function (e) {
    if (e && e.suite === suite && e.title === title && e.testHash === testHash && signed(e, owner)) ms = Math.max(ms, Number(e.grantMs) || 0);
  });
  return ms;
}
function make(row, privateKey) {
  const ms = Math.max(1, Math.ceil(Number(row.ms) || 0));
  const e = { suite: String(row.suite), title: String(row.title), testHash: String(row.testHash), ms: ms, grantMs: Math.ceil(ms * FACTOR), at: Date.now() };
  e.sig = spirit.requireScript('spirit/relayAuth/script.js').sign(privateKey, message(e));
  return e;
}
function put(e, runRoot) {
  const kept = entries(runRoot).filter(function (x) { return !(x && x.suite === e.suite && x.title === e.title); });
  kept.push(e);
  fs.mkdirSync(path.dirname(fileOf(runRoot)), { recursive: true });
  fs.writeFileSync(fileOf(runRoot), JSON.stringify(kept, null, 2) + '\n');
  return kept.length;
}

module.exports = { grantFor: grantFor, make: make, put: put, entries: entries, signed: signed, message: message, fileOf: fileOf, ownerKeyOf: ownerKeyOf, FACTOR: FACTOR };
