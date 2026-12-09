'use strict';
require('../../script.js');


const crypto = require('crypto');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

function load(rootDir) {
  return nodeStore.open(rootDir).invites.all();
}

function newToken() {
  return crypto.randomBytes(16).toString('hex');
}

function normalizeDays(days) {
  var d = Math.floor(Number(days));
  if (!isFinite(d) || d <= 0) return 7;
  if (d < 1) return 1;
  if (d > 15) return 15;
  return d;
}

function normalizeToken(token) {
  return String(token == null ? '' : token).trim();
}

function add(rootDir, opts) {
  const label = String((opts && opts.label) || '').trim();
  if (!label) throw new Error('invite label required');
  const days = normalizeDays(opts && opts.days);
  const row = {
    token: normalizeToken(opts && opts.token) || newToken(),
    label: label,
    expiresAt: Number(opts && opts.expiresAt) || (Date.now() + days * 86400000),
    invitedBy: (opts && opts.invitedBy) || '',
  };
  nodeStore.open(rootDir).invites.add(row);
  return row;
}


function match(rootDir, token, label) {
  const t = String(token || '').trim();
  const n = String(label || '').trim();
  if (!t || !n) return { ok: false, status: 403, error: 'invite required' };
  const row = nodeStore.open(rootDir).invites.get(t);
  if (!row) return { ok: false, status: 403, error: 'invite not found' };

  if (row.label !== n) return { ok: false, status: 403, error: 'invite label mismatch' };
  if (Number(row.expiresAt) < Date.now()) {
    return { ok: false, status: 403, error: 'invite expired' };
  }
  return { ok: true, invite: row };
}

function consume(rootDir, token) {
  const store = nodeStore.open(rootDir);
  const row = store.invites.get(token);
  if (!row) return null;
  store.invites.remove(token);
  return row;
}

function revokeInvite(rootDir, label) {
  const n = String(label || '').trim();
  if (!n) return 0;
  return nodeStore.open(rootDir).invites.removeLabel(n);
}

function sweepExpired(rootDir, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  return nodeStore.open(rootDir).invites.sweepExpired(Number(now));
}

module.exports = {
  load: load,
  add: add,
  revokeInvite: revokeInvite,
  sweepExpired: sweepExpired,
  match: match,
  consume: consume,
  newToken: newToken,
  normalizeDays: normalizeDays,
  normalizeToken: normalizeToken,
};
