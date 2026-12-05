'use strict';
require('../../script.js');

// spirit/run/spirit/relay/dump/script.js
// WHAT A RELAY HOLDS, ASKED OVER SSH — read-only, until cycle 4's monitor.
//
// The relay's members are the member rows of node.db's contact table, its invites a table beside it (spirit/nodeStore/script.js;
// goal/G49.43). This is what an owner types to read them:
//
//   node spirit/relay/dump/script.js                 counts: members, invites   (from spirit/run)
//   node spirit/relay/dump/script.js key <publicKey> one member
//
// (Partners were counted here until the partner roll went, goal/G22.6.)
//   node spirit/relay/dump/script.js label <label>   who holds a label (at most 10)
//
// NEVER A WHOLE-ROLL PRINT. The roll is not served to anybody (0012
// widened), and a dump that printed it would be the member list back again
// for whoever holds a shell. Counts and lookups answer every question an
// owner has over SSH without it.
//
// READS ONLY: node.db asked by SELECTs alone, through a connection of its own, so it is safe beside a running relay and the file is left
// byte for byte as it was (no table made, no pragma set); a root with no node.db is said so and none is made.

const fs = require('fs');
const path = require('path');
const sqlite = require('node:sqlite');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');

const LABEL_LIMIT = 10;

function ownerKeyOf(rootDir) {
  return auth.loadOwner(rootDir);
}
// A member row as the dump shows it: what the roll says of the key, never its face logins.
function shown(r) {
  return { publicKey: r.publicKey, label: r.label, claimedAt: r.claimedAt, card: r.card, face: r.face, email: r.email, emailVerified: !!r.emailVerified };
}

function run(rootDir, args, out) {
  if (!nodeStore.available()) {
    out('node:sqlite is not available in Node ' + process.version + ' (22.13 or later)');
    return 2;
  }
  const file = nodeStore.dbPath(rootDir);
  if (!fs.existsSync(file)) {
    out('no node.db under ' + path.join(rootDir, 'spirit', 'state'));
    return 1;
  }
  const db = new sqlite.DatabaseSync(file);
  try {
    db.exec('PRAGMA busy_timeout = 100');
    const verb = args[0];
    if (!verb) {
      out('members   ' + db.prepare('SELECT COUNT(*) AS n FROM contact WHERE member = 1').get().n);
      out('invites   ' + db.prepare('SELECT COUNT(*) AS n FROM invites').get().n);
      return 0;
    }
    if (verb === 'key' && args[1]) {
      const m = db.prepare('SELECT * FROM contact WHERE publicKey = ? AND member = 1').get(String(args[1]));
      if (!m) { out('no member with that key'); return 1; }
      out(JSON.stringify(shown(m), null, 2));
      return 0;
    }
    if (verb === 'label' && args[1]) {
      const rows = db.prepare('SELECT * FROM contact WHERE trim(label) = ? AND member = 1 LIMIT ?').all(String(args[1]).trim(), LABEL_LIMIT);
      if (!rows.length) { out('nobody holds that label'); return 1; }
      // THE OWNER IS owner.json's ONE KEY (relayAuth.loadOwner), not a mark on a
      // row (2026-09-19 — "a row in the roll doesn't know who the owner is").
      const ownerKey = ownerKeyOf(rootDir);
      rows.forEach(function (m) {
        out((m.publicKey === ownerKey ? 'owner  ' : 'member ') + m.label + '  ' + m.publicKey);
      });
      if (rows.length === LABEL_LIMIT) out('(first ' + LABEL_LIMIT + ' shown)');
      return 0;
    }
    out('usage: node spirit/relay/dump/script.js [key <publicKey> | label <label>]');
    return 1;
  } finally {
    db.close();
  }
}

if (require.main === module) {
  process.exitCode = run(path.join(__dirname, '..', '..', '..'), process.argv.slice(2), console.log);
}

module.exports = { run: run };
