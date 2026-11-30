'use strict';

// spirit/run/spirit/app/publishData/agentReadme/test/script.js
// The tests of spirit/app/publishData/agentReadme/script.js, and of no other module (spec: ./agentReadme.md; goal/G41.11). The
// module is required as publishData requires it; write() runs on a scratch agents/<agent>/ folder of the test's own,
// with a machine handed in, so what it writes is known. The relay's own rule (spirit/limits/script.js allowanceFor, since goal/G49.37 its one home) is the real
// one, as the module's members figure is.

const S = require('../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/publishData/test/agentReadme/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/publishData/test/agentReadme'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const FILE = path.join(__dirname, '..', 'script.js');
const TMP = ownTemp('agentReadme');
const limits = S.requireScript('spirit/limits/script.js');

const MB = 1048576;

const CAP = { relayAtRestRss: 100 * MB, perReachablePeerBytes: 2048, measuredAt: '2026-10-26T08:00:00Z', commit: 'abcdef1234567' };

// What the tests below make, each in order, read by the tests after it.
test.after(function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* scratch */ } });
let R, s, allowance, less, noWhen, m;
// ITS SCRATCH FOLDER IS OUTSIDE THE TREE (goal/G47.1; Andy: "an unknown script keeps re-creating the folder: run://test/ is
// remains empty, but this conflicts with the rule that the product only has one name in run:// and that is \"spirit\""):
// it was run://test/_tmp_agentReadme, and its cleanup left run://test/ behind.
test.run('its scratch folder lies outside the run folder, so no run://test/ is made', 0.2, function () {
  // Outside: above the run folder, or on another drive, where Windows answers an absolute path (the temp folder is C:, a tree
  // may be D:).
  const rel = path.relative(RUN, TMP);
  return (/^\.\.([\\/]|$)/.test(rel) || path.isAbsolute(rel)) || false;
}, test.limit.quick);
test.run('it exports write, summaryOf and machineOf', 0.2, function () {
  R = null;
  try { R = require(FILE); } catch (e) { return false; }
  return (R && typeof R.write === 'function' && typeof R.summaryOf === 'function' && typeof R.machineOf === 'function') ? true : false;
}, test.limit.quick);

// summaryOf: the relay's own rule at 512 MB
test.run('the members are the seats the relay allows in 512 MB of RAM', 0.2, function () {
  if (!R) return false;
  s = R.summaryOf(CAP);
  allowance = limits.allowanceFor(512, 100);
  return (s && s.members === Math.floor(allowance / limits.SEAT_STREAMS) && s.members > 0) ? true : false;
}, test.limit.quick);
test.run('the streams are the members times the streams of a seat, in 512 MB of RAM', 0.2, function () {
  if (!R) return false;
  return (s && s.streams === s.members * limits.SEAT_STREAMS && s.perMember === limits.SEAT_STREAMS && s.ramMB === 512) ? true : false;
}, test.limit.quick);
test.run('the peers are 512 MB of disk over the measured bytes of a peer', 0.2, function () {
  if (!R) return false;
  return (s && s.peers === Math.floor(512 * MB / 2048) && s.diskMB === 512) ? true : false;
}, test.limit.quick);
test.run('it carries when and at which commit capacity was measured', 0.2, function () {
  if (!R) return false;
  return (s && s.measuredAt === CAP.measuredAt && s.commit === CAP.commit) ? true : false;
}, test.limit.quick);
test.run('more memory at rest is fewer members', 0.2, function () {
  if (!R) return false;
  less = R.summaryOf(Object.assign({}, CAP, { relayAtRestRss: 400 * MB }));
  return (less && less.members < s.members) ? true : false;
}, test.limit.quick);
test.run('no measured peer bytes is 0 peers, not infinity', 0.2, function () {
  if (!R) return false;
  return (R.summaryOf(Object.assign({}, CAP, { perReachablePeerBytes: 0 })).peers === 0) ? true : false;
}, test.limit.quick);
test.run('no capacity, or no memory at rest measured, is null', 0.2, function () {
  if (!R) return false;
  return (R.summaryOf(null) === null && R.summaryOf({}) === null && R.summaryOf({ relayAtRestRss: 0 }) === null && R.summaryOf({ relayAtRestRss: 'x' }) === null) ? true : false;
}, test.limit.quick);
test.run('when and commit, left out, are empty strings', 0.2, function () {
  if (!R) return false;
  noWhen = R.summaryOf({ relayAtRestRss: 10 * MB });
  return (noWhen && noWhen.measuredAt === '' && noWhen.commit === '') ? true : false;
}, test.limit.quick);

// write's README is judged where publishData writes it, in ./publishData.js (goal/G47.1, box v170: the platform's README,
// its title, the machine, Summary and Details in that order); its old layout (the agent's name, Machine Description,
// Measurements, Studies) went with that box.
test.run('the machine\'s platform, arch and OS are this process\'s', 0.2, function () {
  if (!R) return false;
  fs.rmSync(TMP, { recursive: true, force: true });
  // machineOf: this machine now
  m = R.machineOf();
  return (m.platform === process.platform && m.arch === process.arch && m.os === os.type() + ' ' + os.release()) ? true : false;
}, test.limit.quick);
test.run('the machine carries its total RAM, and the RAM used within it', 0.2, function () {
  if (!R) return false;
  return (m.totalRamBytes === os.totalmem() && m.usedRamBytes > 0 && m.usedRamBytes <= m.totalRamBytes) ? true : false;
}, test.limit.quick);
test.run('the machine names node.js by its version and its path', 0.2, function () {
  if (!R) return false;
  return (m.node.version === process.version && m.node.path === process.execPath) ? true : false;
}, test.limit.quick);
test.run('the machine carries a count of SpiritOS node processes', 0.2, function () {
  if (!R) return false;
  return (Number.isInteger(m.spiritNodes) && m.spiritNodes >= 0) ? true : false;
}, test.limit.quick);
test.run('the machine carries when it was asked', 0.2, function () {
  if (!R) return false;
  return (!isNaN(Date.parse(m.at)) && Math.abs(Date.now() - Date.parse(m.at)) < 60000) ? true : false;
}, test.limit.quick);
