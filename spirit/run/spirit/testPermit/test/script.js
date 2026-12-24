'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const P = spirit.requireScript('spirit/testPermit/script.js');
const A = spirit.requireScript('spirit/relayAuth/script.js');
const RUN = fs.mkdtempSync(path.join(os.tmpdir(), 'spirit-testPermit-'));
test.after(function () { try { fs.rmSync(RUN, { recursive: true, force: true }); } catch (e) {  } });
const OWNER = A.generateIdentity('zzowner');
const OTHER = A.generateIdentity('zzother');
fs.mkdirSync(path.join(RUN, 'spirit', 'repo'), { recursive: true });
fs.writeFileSync(path.join(RUN, 'spirit', 'repo', 'owner.json'), JSON.stringify({ key: OWNER.publicKey }));
const ROW = { suite: 'spirit/zz/test/script.js', title: 'zz slow check', testHash: 'zzhash', ms: 400 };

test.run('a grant the repo owner signed gives its check the measured time times 1.5', 0.4, function () {
  P.put(P.make(ROW, OWNER.privateKey), RUN);
  return P.grantFor(ROW.suite, ROW.title, ROW.testHash, RUN) === 600 || false;
}, test.limit.quick);
test.run('the grant counts for that check only: another title or a changed check gets none', 0.4, function () {
  return (P.grantFor(ROW.suite, 'zz other check', ROW.testHash, RUN) === 0 && P.grantFor(ROW.suite, ROW.title, 'zzchanged', RUN) === 0) || false;
}, test.limit.quick);
test.run('a grant signed by any key but the repo owner\'s counts for nothing', 0.4, function () {
  P.put(P.make(Object.assign({}, ROW, { title: 'zz forged check' }), OTHER.privateKey), RUN);
  return P.grantFor(ROW.suite, 'zz forged check', ROW.testHash, RUN) === 0 || false;
}, test.limit.quick);
test.run('a signed grant edited afterwards counts for nothing', 0.4, function () {
  const all = P.entries(RUN).map(function (e) { return e.title === ROW.title ? Object.assign({}, e, { grantMs: 99999 }) : e; });
  fs.writeFileSync(P.fileOf(RUN), JSON.stringify(all));
  return P.grantFor(ROW.suite, ROW.title, ROW.testHash, RUN) === 0 || false;
}, test.limit.quick);
test.run('a new grant for the same check replaces the old one in spirit/repo/testPermits.json', 0.4, function () {
  P.put(P.make(ROW, OWNER.privateKey), RUN);
  P.put(P.make(Object.assign({}, ROW, { ms: 1000 }), OWNER.privateKey), RUN);
  const mine = P.entries(RUN).filter(function (e) { return e.suite === ROW.suite && e.title === ROW.title; });
  return (mine.length === 1 && mine[0].grantMs === 1500 && path.resolve(P.fileOf(RUN)) === path.resolve(RUN, 'spirit', 'repo', 'testPermits.json')) || false;
}, test.limit.quick);
test.run('with no grants file every check gets no grant', 0.2, function () {
  return P.grantFor(ROW.suite, ROW.title, ROW.testHash, path.join(RUN, 'none')) === 0 || false;
}, test.limit.quick);
