'use strict';
require('../../script.js');


const auth = spirit.requireScript('spirit/relayAuth/script.js');
const relayKeys = spirit.requireScript('spirit/peer/relay/key/script.js');
const contactBook = spirit.requireScript('spirit/contact/engine/script.js');
const ownerBadge = spirit.requireScript('spirit/contact/ownerBadge/script.js');

function facts(rootDir) {
  const out = { seated: false, relayUrl: '', contact: false, face: '', faceUrl: '' };
  let seated = [];
  try { seated = relayKeys.seatedUrls(rootDir); } catch (e) { seated = []; }
  out.seated = seated.length > 0;
  let listed = [];
  try { listed = ownerBadge.loadRelays(rootDir).map(function (r) { return r.url; }); } catch (e) { listed = []; }
  out.relayUrl = String(seated[0] || listed[0] || '');
  if (out.seated) {
    let kept = null;
    try { kept = relayKeys.faceOf(rootDir, out.relayUrl); } catch (e) { kept = null; }
    out.face = kept && kept.name ? String(kept.name) : '';
    if (out.face) {
      let host = '';
      try { host = new URL(out.relayUrl).host; } catch (e) { host = ''; }
      out.faceUrl = host ? 'https://' + out.face + '.' + host : '';
    }
  }
  try {
    const me = auth.loadIdentity(rootDir).publicKey;
    const relays = relayKeys.acceptedKeys(rootDir);
    out.contact = contactBook.addressBook(rootDir).some(function (row) { return row.publicKey !== me && !relays[row.publicKey]; });
  } catch (e) { out.contact = false; }
  return out;
}

function create(rootDir, jobs) {
  const job = jobs.ownNews('spirit', 'join', { join: facts(rootDir) });
  let last = JSON.stringify(job.data.join);
  function refresh(why) {
    const next = facts(rootDir);
    const asJson = JSON.stringify(next);
    if (asJson === last) return false;
    last = asJson;
    jobs.ownNews('spirit', 'join', { join: next });
    return true;
  }
  return { job: job, facts: function () { return facts(rootDir); }, refresh: refresh };
}

module.exports = { create: create, facts: facts };
