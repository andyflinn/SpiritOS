'use strict';
(function () {


const limits = spirit.requireScript('spirit/limits/script.js');
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;

const BUNDLE_ROOM = Math.floor(limits.SEALED_MAX / 2) - 512;

function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function pack(entries) {
  const rows = Array.isArray(entries) ? entries : [];
  if (!rows.length) return [];
  const bucket = createProbabilityBucket(Infinity);
  rows.forEach(function (e) { bucket.seatFor(0, e); });
  const room = BUNDLE_ROOM - Buffer.byteLength(JSON.stringify({ json: '' }), 'utf8');
  const fit = bucket.serialize(null, Math.floor(room / 2)).items.length;
  return rows.slice(0, Math.max(1, fit));
}

function unpack(json) {
  let bundle = null;
  try { bundle = JSON.parse(String(json)); } catch (e) { bundle = null; }
  if (!Array.isArray(bundle)) return null;
  return bundle.filter(isPlain);
}

if (typeof module !== 'undefined' && module) module.exports = { pack: pack, unpack: unpack, BUNDLE_ROOM: BUNDLE_ROOM };
}());
