'use strict';
require('../../../script.js');


const fs = require('fs');
const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');

function normalizeUrl(url) {
  return String(url == null ? '' : url).trim().replace(/\/+$/, '');
}

function contactTable(rootDir) { return nodeStore.open(rootDir).contact; }

function urlOf(rootDir, key) {
  const r = contactTable(rootDir).get(String(key == null ? '' : key).trim());
  return (r && r.url) || '';
}

function shaped(rootDir, r, url) {
  if (!r) return null;
  const u = url || urlOf(rootDir, r.publicKey);
  return {
    key: r.publicKey, url: u, label: r.myLabel || r.label || u, myLabel: r.myLabel, publicLabel: r.label,
    keep: r.keep, seated: r.seated, mine: r.mine, blocked: r.blocked, faceable: r.faceable,
  };
}

function byUrl(rootDir, url) {
  const u = normalizeUrl(url);
  if (!u) return null;
  return shaped(rootDir, contactTable(rootDir).byUrl(u), u);
}
function byKey(rootDir, key) {
  const r = contactTable(rootDir).get(String(key == null ? '' : key).trim());
  return r && r.relay ? shaped(rootDir, r) : null;
}
function rowFor(rootDir, keyOrUrl) {
  const k = String(keyOrUrl == null ? '' : keyOrUrl).trim();
  if (!k) return null;
  return byKey(rootDir, k) || byUrl(rootDir, k);
}

function pinned(rootDir, url) {
  const row = byUrl(rootDir, url);
  return (row && row.key) || '';
}

function check(rootDir, url, publicKey) {
  const given = String(publicKey == null ? '' : publicKey).trim();
  if (!given) return 'nokey';
  const have = pinned(rootDir, url);
  if (!have) return 'new';
  return have === given ? 'match' : 'changed';
}

function accept(rootDir, url, publicKey, atMs) {
  const u = normalizeUrl(url);
  const given = String(publicKey == null ? '' : publicKey).trim();
  if (!u || !given) return false;
  const S = contactTable(rootDir);
  const here = S.byUrl(u);
  nodeStore.open(rootDir).transaction(function () {
    if (here && here.publicKey !== given) S.set(here.publicKey, { url: '' });
    S.set(given, { relay: true, url: u, firstSeen: atMs == null ? Date.now() : atMs });
  });
  return true;
}

function acceptedKeys(rootDir) {
  const out = Object.create(null);
  contactTable(rootDir).flagged('relay').forEach(function (r) {
    const u = urlOf(rootDir, r.publicKey);
    if (u) out[r.publicKey] = u;
  });
  return out;
}

function setSeated(rootDir, keyOrUrl, on) {
  const row = rowFor(rootDir, keyOrUrl);
  if (!row) return false;
  if (row.seated === !!on) return false;
  contactTable(rootDir).set(row.key, on ? { seated: true } : { seated: false, faceable: false });
  return true;
}
function seat(rootDir, url) { return setSeated(rootDir, url, true) || !!(byUrl(rootDir, url) || {}).seated; }
function unseat(rootDir, url) { return setSeated(rootDir, url, false); }

function ownerSeat(rootDir, url, label) {
  if (!String(label == null ? '' : label)) return false;
  const row = byUrl(rootDir, url);
  if (!row || row.seated) return false;
  contactTable(rootDir).set(row.key, { seated: true });
  return true;
}

function seatedUrls(rootDir) {
  return contactTable(rootDir).flagged('seated')
    .filter(function (r) { return r.relay; })
    .map(function (r) { return urlOf(rootDir, r.publicKey); })
    .filter(Boolean);
}

function seatLabel(rootDir, url) {
  const row = byUrl(rootDir, url);
  if (!row || !row.seated) return '';
  try { return String(auth.loadIdentity(rootDir).name || ''); }
  catch (e) { return ''; }
}

function keepFace(rootDir, url, name) {
  const row = byUrl(rootDir, url);
  if (!row) return false;
  try { contactTable(rootDir).set(row.key, { face: String(name || '') }); } catch (e) { if (/UNIQUE/i.test(String(e && e.message))) return false; throw e; }
  return true;
}
function faceOf(rootDir, url) {
  const row = byUrl(rootDir, url);
  const r = row && contactTable(rootDir).get(row.key);
  return r && r.face ? { name: r.face } : null;
}

function listed(rootDir) {
  return contactTable(rootDir).flagged('keep')
    .filter(function (r) { return r.relay && !r.blocked; })
    .sort(function (a, b) { return (b.seated - a.seated) || (a.firstSeen - b.firstSeen) || (a.lastSeen - b.lastSeen); })
    .map(function (r) {
      const u = urlOf(rootDir, r.publicKey);
      return { label: r.myLabel || r.label || u, url: u, key: r.publicKey };
    })
    .filter(function (r) { return !!r.url; });
}

function list(rootDir, url, label, publicKey) {
  const u = normalizeUrl(url);
  if (!u) return false;
  if (!byUrl(rootDir, u) && !accept(rootDir, u, publicKey)) return false;
  const row = byUrl(rootDir, u);
  const fields = { keep: true };
  if (!row.myLabel && label && String(label) !== u) fields.myLabel = String(label);
  contactTable(rootDir).set(row.key, fields);
  return true;
}

function unlist(rootDir, url) {
  const row = byUrl(rootDir, url);
  if (!row || !row.keep) return false;
  contactTable(rootDir).set(row.key, { keep: false });
  return true;
}

function assertSeeds(rootDir, seeds, atMs) {
  (seeds || []).forEach(function (s) {
    const key = String((s && s.key) || '').trim();
    const u = normalizeUrl(s && s.url);
    if (!key || !u || byKey(rootDir, key) || byUrl(rootDir, u)) return;
    accept(rootDir, u, key, atMs);
    contactTable(rootDir).set(key, { keep: true, myLabel: String(s.label || '') });
  });
}

module.exports = {
  normalizeUrl: normalizeUrl,
  byUrl: byUrl,
  byKey: byKey,
  pinned: pinned,
  check: check,
  accept: accept,
  acceptedKeys: acceptedKeys,
  seat: seat,
  unseat: unseat,
  setSeated: setSeated,
  ownerSeat: ownerSeat,
  seatedUrls: seatedUrls,
  seatLabel: seatLabel,
  listed: listed,
  list: list,
  unlist: unlist,
  assertSeeds: assertSeeds,
  keepFace: keepFace,
  faceOf: faceOf,
};
