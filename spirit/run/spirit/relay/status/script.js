'use strict';
(function () {
const spiritTime = spirit.requireScript('spirit/time/script.js');


function liveInvites(rows, nowMs) {
  return (Array.isArray(rows) ? rows : []).filter(function (row) {
    if (!row || !row.label) return false;
    if (row.consumedAt) return false;
    var expires = Number(row.expiresAt) || 0;
    return !(expires < nowMs);
  });
}

function report(opts) {
  var o = opts || {};
  var nowMs = typeof o.now === 'number' ? o.now : Date.now();
  var snap = o.snapshot || {};
  var proc = o.proc || {};

  var peerCount = typeof snap.peers === 'number' ? snap.peers
    : (Array.isArray(snap.peers) ? snap.peers.length : 0);
  var present = Array.isArray(o.present) ? o.present : [];

  return {
    created: nowMs,
    owner: snap.owner || '',
    mode: snap.mode || '',
    key: snap.relayPublicKey || '',
    version: o.version || '',

    peers: peerCount,
    present: present.length,

    routes: typeof o.routes === 'number' ? o.routes : 0,

    meter: o.meter || undefined,

    caps: o.caps || undefined,

    ramLimitMB: typeof o.ramLimitMB === 'number' ? o.ramLimitMB : undefined,

    seats: o.seats || undefined,
    discLimitMB: typeof o.discLimitMB === 'number' ? o.discLimitMB : undefined,
    discUsedMB: typeof o.discUsedMB === 'number' ? o.discUsedMB : undefined,
    binding: o.binding || undefined,

    capacity: o.capacity || undefined,
    created: o.created || undefined,
    decision: o.decision || undefined,

    messages: typeof snap.messages === 'number' ? snap.messages : 0,


    invites: liveInvites(o.invites, nowMs).map(function (row) {
      return {
        label: String(row.label),
        expires: Number(row.expiresAt) || 0,
        invitedBy: String(row.invitedBy || ''),
      };
    }),

    memory: {
      rss: typeof proc.rss === 'number' ? proc.rss : 0,
      heapUsed: typeof proc.heapUsed === 'number' ? proc.heapUsed : 0,
      heapTotal: typeof proc.heapTotal === 'number' ? proc.heapTotal : 0,
    },
    uptimeSec: Math.floor(typeof proc.uptime === 'number' ? proc.uptime : 0),
  };
}

if (typeof module !== 'undefined' && module) module.exports = {
  report: report,
  liveInvites: liveInvites,
};
}());
