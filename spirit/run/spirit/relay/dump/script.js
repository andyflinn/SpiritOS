'use strict';


const fs = require('fs');
const path = require('path');
const sqlite = require('node:sqlite');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');

function ownerKeyOf(rootDir) {
  return auth.loadOwner(rootDir);
}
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
      const rows = db.prepare('SELECT * FROM contact WHERE trim(label) = ? AND member = 1').all(String(args[1]).trim());
      if (!rows.length) { out('nobody holds that label'); return 1; }
      const ownerKey = ownerKeyOf(rootDir);
      rows.forEach(function (m) {
        out((m.publicKey === ownerKey ? 'owner  ' : 'member ') + m.label + '  ' + m.publicKey);
      });
      return 0;
    }
    out('usage: node spirit/relay/dump/script.js [key <publicKey> | label <label>]');
    return 1;
  } finally {
    db.close();
  }
}

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/relay/dump/script.js')) {
  process.exitCode = run(path.join(__dirname, '..', '..', '..'), process.argv.slice(2), console.log);
}

module.exports = { run: run };
