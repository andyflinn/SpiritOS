'use strict';


const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');
const LABEL_HOLDERS = 100;

function ownerKeyOf(rootDir) {
  return auth.loadOwner(rootDir);
}
function shown(m) {
  return { publicKey: m.publicKey, label: m.publicLabel, claimedAt: m.claimedAt, card: m.card, face: m.faceName, email: m.email, emailVerified: m.emailVerified };
}

function run(rootDir, args, out) {
  if (!nodeStore.available()) {
    out('node:sqlite is not available in Node ' + process.version + ' (22.13 or later)');
    return 2;
  }
  const db = nodeStore.read(rootDir);
  if (!db) {
    out('no node.db under ' + path.join(rootDir, 'spirit', 'state'));
    return 1;
  }
  try {
    const verb = args[0];
    if (!verb) {
      out('members   ' + db.members.count());
      out('invites   ' + db.invites.all().length);
      return 0;
    }
    if (verb === 'key' && args[1]) {
      const m = db.members.get(String(args[1]));
      if (!m) { out('no member with that key'); return 1; }
      out(JSON.stringify(shown(m), null, 2));
      return 0;
    }
    if (verb === 'label' && args[1]) {
      const rows = db.members.byLabel(String(args[1]), LABEL_HOLDERS);
      if (!rows.length) { out('nobody holds that label'); return 1; }
      const ownerKey = ownerKeyOf(rootDir);
      rows.forEach(function (m) {
        out((m.publicKey === ownerKey ? 'owner  ' : 'member ') + m.publicLabel + '  ' + m.publicKey);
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
  process.exitCode = run(spirit.runRoot, process.argv.slice(2), console.log);
}

module.exports = { run: run };
